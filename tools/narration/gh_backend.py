#!/usr/bin/env python3
"""Gemini narration backend that runs in GitHub Actions (where GEMINI_API_KEY works).

Transport is plain git, so a production session only needs push access to the repo
(no GitHub API token, no Gemini key):

  session  --push-->  branch narration-queue: requests/<job>.req   (script sealed to the backend key)
  Actions  (narration-backend.yml, on push)  -> budget check -> cache -> Gemini -> results/<job>.res
  session  <-fetch--  results/<job>.res     (FLAC sealed to the session's one-time key)

Privacy on a PUBLIC repo: scripts and audio are encrypted (X25519 sealed boxes). The backend
key pair is derived from GEMINI_API_KEY inside Actions, so no new secret is needed and nothing
secret is stored. Only the public key, job ids, channel, voice and cost appear in clear text.

Budget: one shared ledger (ledger.json on the queue branch) written only by the backend, whose
runs are serialised by a concurrency group, so concurrent channels cannot overspend.
"""
import base64, datetime, hashlib, hmac, io, json, os, re, secrets, shutil, subprocess, sys, time

QUEUE_BRANCH = os.environ.get("NARRATION_QUEUE_BRANCH", "narration-queue")
CHANNELS = {"wondersynapse", "secretfootfiles", "historicalmysteries", "daftarnoor", "moneytrap", "fibaldatina", "selftest"}
MODELS = {"gemini-3.8-flash-tts", "gemini-3.8-flash-lite-tts"}
MAX_TEXT_CHARS = 2500
MAX_STYLE_CHARS = 900
MONTHLY_CAP_USD = float(os.environ.get("NARRATION_MONTHLY_USD", "6"))
# Kept back from the cap for billable calls the ledger cannot see (manual preview workflows, AI Studio tests).
RESERVE_USD = float(os.environ.get("NARRATION_RESERVE_USD", "0.40"))
MAX_JOBS_PER_CHANNEL_DAY = int(os.environ.get("NARRATION_MAX_JOBS_PER_CHANNEL_DAY", "6"))
TOKENS_PER_AUDIO_SECOND = 25  # Google: audio is billed at 25 tokens per second
# USD per 1M tokens (input text, output audio). Verified 29 Nov 2026 on Google's pricing pages:
# promotional until 31 Dec 2026, doubled from 1 Jan 2027.
PRICES = [
    ("2027-01-01", {"gemini-3.8-flash-tts": (1.00, 18.00), "gemini-3.8-flash-lite-tts": (1.00, 12.00)}),
    ("0000-00-00", {"gemini-3.8-flash-tts": (0.50, 9.00), "gemini-3.8-flash-lite-tts": (0.50, 6.00)}),
]
RESULT_TTL_H = 48
CACHE_TTL_D = 7
API = "https://generativelanguage.googleapis.com/v1beta/interactions"


# ----------------------------------------------------------------- shared helpers
def now():
    return datetime.datetime.now(datetime.timezone.utc)


def pacific(dt=None):
    return (dt or now()) - datetime.timedelta(hours=8)


def price(model, dt=None):
    day = (dt or now()).strftime("%Y-%m-%d")
    for start, table in PRICES:
        if day >= start:
            return table[model]
    raise KeyError(model)


def estimate_usd(text, model, dt=None):
    """Deliberately pessimistic pre-request estimate."""
    words = len(text.split())
    secs = max(words / 2.3, len(text) / 13.0) * 1.35 + 3
    pin, pout = price(model, dt)
    in_tok = len(text) / 2 + 200
    return round((in_tok * pin + secs * TOKENS_PER_AUDIO_SECOND * pout) / 1e6, 5)


def b64e(b):
    return base64.b64encode(b).decode()


def b64d(s):
    return base64.b64decode(s, validate=True)


def request_hash(req):
    keep = {k: req[k] for k in ("channel", "model", "voice", "style", "text")}
    return hashlib.sha256(json.dumps(keep, ensure_ascii=False, sort_keys=True).encode()).hexdigest()


def new_job_id(channel):
    return f"{now().strftime('%Y%m%dT%H%M%S')}-{channel[:12]}-{secrets.token_hex(4)}"


def job_time(job_id):
    try:
        return datetime.datetime.strptime(job_id[:15], "%Y%m%dT%H%M%S").replace(tzinfo=datetime.timezone.utc)
    except ValueError:
        return now()


def git(cwd, *args, check=True, quiet=False):
    p = subprocess.run(["git", "-C", cwd, *args], capture_output=True, text=True)
    if check and p.returncode:
        raise RuntimeError(f"git {' '.join(args[:2])}: {p.stderr.strip()[-300:]}")
    return p


# ----------------------------------------------------------------- client (production session)
class BackendError(Exception):
    """Generic failure: caller falls back to the existing narrator."""


class BudgetRefused(BackendError):
    pass


def _origin_url(repo_dir):
    return git(repo_dir, "remote", "get-url", "origin").stdout.strip()


def _queue_dir(origin, tag):
    # One checkout per job: safe even if several channels narrate in the same machine at once.
    d = os.path.join(os.path.expanduser(os.environ.get("NARRATION_QUEUE_DIR", "~/.cache/narration-queue")), tag)
    if not os.path.isdir(os.path.join(d, ".git")):
        shutil.rmtree(d, ignore_errors=True)
        p = subprocess.run(["git", "clone", "-q", "--depth", "1", "--single-branch", "--branch", QUEUE_BRANCH, origin, d],
                           capture_output=True, text=True)
        if p.returncode:
            raise BackendError(f"queue branch not reachable (backend not bootstrapped?): {p.stderr.strip()[-200:]}")
        git(d, "config", "user.name", "narration-client")
        git(d, "config", "user.email", "narration-client@users.noreply.github.com")
    return d


def _sync(d):
    git(d, "fetch", "-q", "--depth", "1", "origin", QUEUE_BRANCH)
    git(d, "reset", "-q", "--hard", "FETCH_HEAD")


def synthesize(text, voice, model, style, channel, repo_dir=None, timeout_s=None, poll_s=12):
    """Returns (flac_bytes, meta). Raises BackendError / BudgetRefused so the caller falls back."""
    try:
        return _synthesize(text, voice, model, style, channel, repo_dir, timeout_s, poll_s)
    except BackendError:
        raise
    except Exception as e:  # git/network/crypto problems must never break production: fall back
        raise BackendError(f"{type(e).__name__}: {e}"[:300])


def _synthesize(text, voice, model, style, channel, repo_dir, timeout_s, poll_s):
    from nacl.public import PrivateKey, PublicKey, SealedBox
    if channel not in CHANNELS or model not in MODELS:
        raise BackendError(f"not allowed: {channel}/{model}")
    if len(text) > MAX_TEXT_CHARS:
        raise BackendError("script too long for one request")
    timeout_s = timeout_s or int(os.environ.get("NARRATION_BACKEND_TIMEOUT", "540"))
    repo_dir = repo_dir or os.environ.get("NARRATION_REPO_DIR") or git(os.path.dirname(os.path.abspath(__file__)), "rev-parse", "--show-toplevel").stdout.strip()
    job = new_job_id(channel)
    d = _queue_dir(_origin_url(repo_dir), job)
    _sync(d)
    try:
        server_pub = PublicKey(bytes.fromhex(open(os.path.join(d, "pubkey.txt")).read().split()[0]))
    except (OSError, ValueError) as e:
        raise BackendError(f"backend public key missing: {e}")
    eph = PrivateKey.generate()
    req = {"v": 1, "job_id": job, "channel": channel, "model": model, "voice": voice, "style": style[:MAX_STYLE_CHARS],
           "text": text, "reply_pub": eph.public_key.encode().hex(), "ts": now().isoformat()}
    sealed = SealedBox(server_pub).encrypt(json.dumps(req, ensure_ascii=False).encode())
    envelope = {"v": 1, "job_id": job, "channel": channel, "box": b64e(sealed)}
    rel = f"requests/{job}.req"
    for attempt in range(6):  # push, retrying on races with other channels or the backend's snapshot
        _sync(d)
        os.makedirs(os.path.join(d, "requests"), exist_ok=True)
        json.dump(envelope, open(os.path.join(d, rel), "w"))
        git(d, "add", rel)
        git(d, "commit", "-q", "-m", f"narration request {job}")
        if git(d, "push", "-q", "origin", f"HEAD:{QUEUE_BRANCH}", check=False).returncode == 0:
            break
        time.sleep(2 + attempt * 3)
    else:
        raise BackendError("could not push the narration request")
    t0, repushes = time.time(), 0
    res_rel = f"results/{job}.res"
    while time.time() - t0 < timeout_s:
        time.sleep(poll_s)
        try:
            _sync(d)
        except RuntimeError:
            continue
        rp = os.path.join(d, res_rel)
        if os.path.exists(rp):
            env = json.load(open(rp))
            if env.get("job_id") != job:
                raise BackendError("result job id mismatch")
            if env.get("status") == "budget":
                raise BudgetRefused(env.get("reason", "budget"))
            if env.get("status") != "ok":
                raise BackendError(f"backend {env.get('status')}: {env.get('reason', '')}"[:300])
            body = json.loads(SealedBox(eph).decrypt(b64d(env["box"])))
            if body.get("job_id") != job or body.get("req_hash") != request_hash(req):
                raise BackendError("result does not match this request (job id / content hash)")
            meta = {k: body.get(k) for k in ("model", "usd", "cached", "usage", "attempts", "month_spent_usd")}
            meta.update(job_id=job, backend="github-actions")
            shutil.rmtree(d, ignore_errors=True)
            return b64d(body["audio"]), meta
        if not os.path.exists(os.path.join(d, rel)) and repushes < 2:  # lost in a snapshot race: re-queue
            repushes += 1
            os.makedirs(os.path.join(d, "requests"), exist_ok=True)
            json.dump(envelope, open(os.path.join(d, rel), "w"))
            git(d, "add", rel); git(d, "commit", "-q", "-m", f"narration request {job} (requeue)")
            git(d, "push", "-q", "origin", f"HEAD:{QUEUE_BRANCH}", check=False)
    raise BackendError(f"no result within {timeout_s}s (job {job})")


# ----------------------------------------------------------------- server (GitHub Actions)
def _keys(api_key):
    from nacl.public import PrivateKey
    from nacl.secret import SecretBox
    seed = hmac.new(api_key.encode(), b"narration-backend-v1-x25519", hashlib.sha256).digest()
    ck = hmac.new(api_key.encode(), b"narration-backend-v1-cache", hashlib.sha256).digest()
    return PrivateKey(seed), SecretBox(ck), hmac.new(api_key.encode(), b"narration-backend-v1-cachekey", hashlib.sha256).digest()


def _gemini(api_key, req, timeout=120, opener=None):
    """One Interactions API call (the format verified by gemini-tts-smoke-test.yml). Returns (wav, usage_dict)."""
    import urllib.request, urllib.error
    body = {"model": req["model"],
            "input": [{"type": "user_input", "content": [{"type": "text", "text": req["text"],
                       "annotations": [{"type": "speech_metadata", "style": req["style"].strip()}]}]}],
            "response_format": {"type": "audio"},
            "generation_config": {"speech_config": [{"voice": req["voice"]}]}}
    r = urllib.request.Request(API, data=json.dumps(body).encode(), headers={"x-goog-api-key": api_key, "Content-Type": "application/json"})
    with (opener or urllib.request.urlopen)(r, timeout=timeout) as resp:
        result = json.load(resp)
    blocks = [c for s in result.get("steps", []) if s.get("type") == "model_output" for c in s.get("content", []) if c.get("type") == "audio"]
    if not blocks:
        raise ValueError("no audio in response")
    return b64d(blocks[-1]["data"]), (result.get("usage") or result.get("usageMetadata") or {})


def _tokens(usage, keys):
    for k in keys:
        if isinstance(usage.get(k), (int, float)):
            return usage[k]
    return 0


def _to_flac(wav):
    import soundfile as sf
    a, sr = sf.read(io.BytesIO(wav), dtype="int16")
    if len(a) == 0:
        raise ValueError("empty audio")
    out = io.BytesIO()
    sf.write(out, a, sr, format="FLAC")
    return out.getvalue(), len(a) / sr


def _load(p, default):
    try:
        return json.load(open(p, encoding="utf-8"))
    except (OSError, ValueError):
        return default


def process(queue_dir, api_key, call=None, sleep=time.sleep):
    """Handle every pending request in queue_dir. Pure file work; git is done by serve()."""
    from nacl.public import PublicKey, SealedBox
    priv, cachebox, ckey = _keys(api_key)
    call = call or _gemini
    os.makedirs(os.path.join(queue_dir, "results"), exist_ok=True)
    os.makedirs(os.path.join(queue_dir, "cache"), exist_ok=True)
    open(os.path.join(queue_dir, "pubkey.txt"), "w").write(priv.public_key.encode().hex() + "\n")
    lp = os.path.join(queue_dir, "ledger.json")
    ledger = _load(lp, {})
    ledger.setdefault("months", {})
    ledger.update(cap_usd=MONTHLY_CAP_USD, reserve_usd=RESERVE_USD, prices_verified="2026-11-29",
                  note="Spend estimated from token usage; Google's billing page is the source of truth.")
    done = []
    reqdir = os.path.join(queue_dir, "requests")
    for name in sorted(os.listdir(reqdir)) if os.path.isdir(reqdir) else []:
        if not name.endswith(".req"):
            continue
        job = name[:-4]
        if not re.fullmatch(r"[0-9T]{15}-[a-z]{1,12}-[0-9a-f]{8}", job):
            continue
        rp = os.path.join(queue_dir, "results", job + ".res")
        if os.path.exists(rp):
            continue
        month = ledger["months"].setdefault(pacific().strftime("%Y-%m"), {"spent_usd": 0.0, "jobs": []})

        def finish(status, reason="", box=None, entry=None):
            env = {"v": 1, "job_id": job, "status": status}
            if reason:
                env["reason"] = reason[:300]
            if box:
                env["box"] = box
            json.dump(env, open(rp, "w"))
            if entry:
                month["jobs"].append(entry)
            done.append((job, status))

        try:
            env = json.load(open(os.path.join(reqdir, name)))
            req = json.loads(SealedBox(priv).decrypt(b64d(env["box"])))
            assert req["job_id"] == job == env["job_id"]
            assert req["channel"] in CHANNELS and req["model"] in MODELS
            assert re.fullmatch(r"[A-Za-z]{2,20}", req["voice"])
            assert 0 < len(req["text"]) <= MAX_TEXT_CHARS and len(req["style"]) <= MAX_STYLE_CHARS
            reply = SealedBox(PublicKey(bytes.fromhex(req["reply_pub"])))
        except Exception as e:
            finish("error", f"invalid request: {type(e).__name__}")
            continue
        rh = request_hash(req)
        base = {"job_id": job, "channel": req["channel"], "model": req["model"], "voice": req["voice"], "ts": now().isoformat(timespec="seconds")}
        ck = hmac.new(ckey, rh.encode(), hashlib.sha256).hexdigest()[:32]
        cp = os.path.join(queue_dir, "cache", ck + ".bin")
        if os.path.exists(cp):
            try:
                cached = json.loads(cachebox.decrypt(open(cp, "rb").read()))
                body = {**cached, "job_id": job, "req_hash": rh, "usd": 0.0, "cached": True, "attempts": 0,
                        "month_spent_usd": round(month["spent_usd"], 4)}
                finish("ok", box=b64e(reply.encrypt(json.dumps(body).encode())), entry={**base, "usd": 0.0, "status": "ok", "cached": True})
                continue
            except Exception:
                os.remove(cp)
        today = [j for j in month["jobs"] if j["channel"] == req["channel"] and j["ts"][:10] == now().strftime("%Y-%m-%d") and not j.get("cached")]
        if len(today) >= MAX_JOBS_PER_CHANNEL_DAY:
            finish("budget", f"{req['channel']}: {MAX_JOBS_PER_CHANNEL_DAY} Gemini jobs today already", entry={**base, "usd": 0.0, "status": "refused_daily"})
            continue
        est = estimate_usd(req["text"], req["model"])
        # Worst case is every attempt being billed, so reserve for all of them up front.
        attempts_max = 3
        if month["spent_usd"] + est * attempts_max > MONTHLY_CAP_USD - RESERVE_USD:
            finish("budget", f"monthly cap: spent ${month['spent_usd']:.2f}, est ${est:.3f}/attempt, cap ${MONTHLY_CAP_USD} - reserve ${RESERVE_USD}",
                   entry={**base, "usd": 0.0, "status": "refused_budget"})
            continue
        usd_total, attempts, wav, usage, err = 0.0, 0, None, {}, ""
        for attempt in range(attempts_max):
            attempts += 1
            try:
                wav, usage = call(api_key, req)
                flac, secs = _to_flac(wav)
                pin, pout = price(req["model"])
                out_tok = max(_tokens(usage, ("total_output_tokens", "output_tokens", "candidatesTokenCount")), secs * TOKENS_PER_AUDIO_SECOND)
                in_tok = max(_tokens(usage, ("total_input_tokens", "input_tokens", "promptTokenCount")), len(req["text"]) / 2)
                usd_total += (in_tok * pin + out_tok * pout) / 1e6
                break
            except Exception as e:
                code = getattr(e, "code", None)
                err = f"{type(e).__name__} {code or ''}".strip()
                if code in (400, 401, 403, 404):
                    wav = None
                    break  # not billed, not retryable
                if code is None:
                    usd_total += est  # timeout / bad audio after a possibly billed call: count it
                wav = None
                if attempt + 1 < attempts_max:
                    sleep(15 * (attempt + 1) if code == 429 else 5 * (attempt + 1))
        month["spent_usd"] = round(month["spent_usd"] + usd_total, 5)
        if wav is None:
            status = "auth" if err.endswith(("401", "403")) else "error"
            finish(status, err, entry={**base, "usd": round(usd_total, 5), "status": status, "attempts": attempts})
            continue
        payload = {"audio": b64e(flac), "format": "flac", "model": req["model"], "usage": usage}
        open(cp, "wb").write(cachebox.encrypt(json.dumps(payload).encode()))
        body = {**payload, "job_id": job, "req_hash": rh, "usd": round(usd_total, 5), "cached": False,
                "attempts": attempts, "month_spent_usd": month["spent_usd"]}
        finish("ok", box=b64e(reply.encrypt(json.dumps(body).encode())),
               entry={**base, "usd": round(usd_total, 5), "status": "ok", "attempts": attempts, "audio_s": round(secs, 2)})
    # Prune: old requests/results, old cache, keep 3 months of ledger.
    for sub, ttl in (("requests", RESULT_TTL_H), ("results", RESULT_TTL_H)):
        p = os.path.join(queue_dir, sub)
        for n in os.listdir(p) if os.path.isdir(p) else []:
            if now() - job_time(n) > datetime.timedelta(hours=ttl):
                os.remove(os.path.join(p, n))
    cdir = os.path.join(queue_dir, "cache")
    for n in os.listdir(cdir):
        if time.time() - os.path.getmtime(os.path.join(cdir, n)) > CACHE_TTL_D * 86400:
            os.remove(os.path.join(cdir, n))
    ledger["months"] = {k: ledger["months"][k] for k in sorted(ledger["months"])[-3:]}
    json.dump(ledger, open(lp, "w"), indent=1, ensure_ascii=False)
    return done


def serve(origin, workflow_src, api_key, call=None, work="/tmp/narration-queue"):
    """Fetch queue, process, publish one squashed snapshot with --force-with-lease; retry on races."""
    for attempt in range(6):
        shutil.rmtree(work, ignore_errors=True)
        os.makedirs(work)
        git(work, "init", "-q")
        git(work, "config", "user.name", "narration-backend")
        git(work, "config", "user.email", "narration-backend@users.noreply.github.com")
        git(work, "remote", "add", "origin", origin)
        has = git(work, "fetch", "-q", "--depth", "1", "origin", QUEUE_BRANCH, check=False).returncode == 0
        lease = None
        if has:
            git(work, "checkout", "-q", "FETCH_HEAD")
            lease = git(work, "rev-parse", "HEAD").stdout.strip()
        # cache mtimes are lost by git; restore from the ledger-independent stamp file
        stamps = _load(os.path.join(work, "cache", "stamps.json"), {})
        for n, t in stamps.items():
            p = os.path.join(work, "cache", n)
            if os.path.exists(p):
                os.utime(p, (t, t))
        done = process(work, api_key, call=call)
        cdir = os.path.join(work, "cache")
        json.dump({n: int(os.path.getmtime(os.path.join(cdir, n))) for n in os.listdir(cdir) if n.endswith(".bin")},
                  open(os.path.join(cdir, "stamps.json"), "w"))
        wf = os.path.join(work, ".github", "workflows")
        os.makedirs(wf, exist_ok=True)
        shutil.copy(workflow_src, os.path.join(wf, os.path.basename(workflow_src)))
        open(os.path.join(work, "README.md"), "w").write(
            "Machine-managed narration queue (encrypted). Do not edit by hand. See tools/narration/gh_backend.py on main.\n")
        git(work, "checkout", "-q", "--orphan", "snapshot")
        git(work, "add", "-A")
        git(work, "commit", "-q", "-m", f"narration backend: {len(done)} job(s)")
        lease_arg = f"--force-with-lease={QUEUE_BRANCH}:{lease}" if lease else f"--force-with-lease={QUEUE_BRANCH}:"
        if git(work, "push", "-q", lease_arg, "origin", f"HEAD:refs/heads/{QUEUE_BRANCH}", check=False).returncode == 0:
            return done
        time.sleep(3 + attempt * 2)  # a client pushed meanwhile: redo with its request included
    raise RuntimeError("could not publish queue snapshot")


if __name__ == "__main__":
    if sys.argv[1:2] == ["serve"]:
        key = os.environ.get("GEMINI_API_KEY", "")
        if not key:
            sys.exit("GEMINI_API_KEY secret missing")
        res = serve(sys.argv[2], sys.argv[3], key)
        print(json.dumps({"processed": [s for _, s in res]}))
    else:
        print(__doc__)

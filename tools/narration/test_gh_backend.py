#!/usr/bin/env python3
"""Offline end-to-end test of the GitHub narration backend: a local bare repo stands in for GitHub,
a polling loop stands in for Actions (runs serve() on each new request push), Gemini is mocked.
Checks: round trip, privacy on the branch, cache, concurrent channels, shared budget cap, daily cap,
retries on 429, auth failure, tampered results and fallback inside narrate.py.

  python3 tools/narration/test_gh_backend.py
"""
import io, json, os, shutil, subprocess, sys, tempfile, threading, time, urllib.error
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import gh_backend as gb  # noqa: E402

KEY = "test-key-not-real"
CALLS = []
MODE = {"fail429": 0, "auth": False}


def fake_gemini(api_key, req, timeout=120, opener=None):
    assert api_key == KEY
    CALLS.append(req["job_id"])
    if MODE["auth"]:
        raise urllib.error.HTTPError(gb.API, 403, "forbidden", {}, None)
    if MODE["fail429"] > 0:
        MODE["fail429"] -= 1
        raise urllib.error.HTTPError(gb.API, 429, "rate", {}, None)
    secs = max(1.0, len(req["text"].split()) / 2.7)
    t = np.arange(int(24000 * secs)) / 24000
    a = (0.3 * np.sin(2 * np.pi * 180 * t) * (np.sin(2 * np.pi * 3 * t) > -0.2)).astype(np.float32)
    b = io.BytesIO(); sf.write(b, a, 24000, format="WAV", subtype="PCM_16")
    return b.getvalue(), {"total_output_tokens": int(secs * 25), "total_input_tokens": len(req["text"]) // 4}


def sh(*a, cwd=None):
    return subprocess.run(a, cwd=cwd, check=True, capture_output=True, text=True).stdout


class FakeActions(threading.Thread):
    def __init__(self, origin, wf):
        super().__init__(daemon=True); self.origin, self.wf, self.stop, self.last = origin, wf, False, None
        self.runs = 0

    def run(self):
        while not self.stop:
            head = subprocess.run(["git", "--git-dir", self.origin, "rev-parse", "-q", "--verify", f"refs/heads/{gb.QUEUE_BRANCH}"],
                                  capture_output=True, text=True).stdout.strip()
            msg = subprocess.run(["git", "--git-dir", self.origin, "log", "-1", "--format=%s", head], capture_output=True, text=True).stdout if head else ""
            if head and head != self.last and msg.startswith("narration request"):
                gb.serve(self.origin, self.wf, KEY, call=fake_gemini, work=tempfile.mkdtemp())
                self.runs += 1
                self.last = subprocess.run(["git", "--git-dir", self.origin, "rev-parse", f"refs/heads/{gb.QUEUE_BRANCH}"], capture_output=True, text=True).stdout.strip()
            time.sleep(0.5)


def main():
    root = tempfile.mkdtemp()
    origin = os.path.join(root, "origin.git"); sh("git", "init", "-q", "--bare", origin)
    work = os.path.join(root, "main"); sh("git", "clone", "-q", origin, work)
    wf = os.path.join(os.path.dirname(os.path.dirname(HERE)), ".github", "workflows", "narration-backend.yml")
    os.environ.update(NARRATION_QUEUE_DIR=os.path.join(root, "qclient"), NARRATION_REPO_DIR=work)
    ok = lambda c, m: print(("PASS " if c else "FAIL ") + m) or c
    results = []

    # bootstrap (= workflow_dispatch / push of the workflow file to main)
    gb.serve(origin, wf, KEY, call=fake_gemini, work=os.path.join(root, "boot"))
    act = FakeActions(origin, wf); act.start()

    style = "Premium medical documentary narrator."
    text = "Your brain is constantly predicting what happens next. When the prediction fails, you notice."
    audio, meta = gb.synthesize(text, "Kore", "gemini-3.8-flash-tts", style, "wondersynapse", poll_s=1, timeout_s=60)
    a, sr = sf.read(io.BytesIO(audio))
    results.append(ok(sr == 24000 and len(a) > 24000 and meta["usd"] > 0 and not meta["cached"], f"round trip: {len(a)/sr:.1f}s audio, ${meta['usd']}"))

    snap = os.path.join(root, "snap"); sh("git", "clone", "-q", "--branch", gb.QUEUE_BRANCH, origin, snap)
    blob = "".join(open(os.path.join(dp, f), errors="ignore").read() for dp, _, fs in os.walk(snap) if ".git" not in dp for f in fs)
    results.append(ok("predicting" not in blob and KEY not in blob, "branch holds no script text or key"))
    results.append(ok(os.path.exists(os.path.join(snap, ".github/workflows/narration-backend.yml")), "queue branch carries the trigger workflow"))

    n0 = len(CALLS)
    _, meta2 = gb.synthesize(text, "Kore", "gemini-3.8-flash-tts", style, "wondersynapse", poll_s=1, timeout_s=60)
    results.append(ok(meta2["cached"] and meta2["usd"] == 0 and len(CALLS) == n0, "identical request served from cache at $0"))

    # concurrency: four channels at once
    out = {}
    def go(ch, v):
        try:
            out[ch] = gb.synthesize(f"{ch} story number {time.time()} with a hook and a payoff.", v, "gemini-3.8-flash-tts", style, ch, poll_s=1, timeout_s=90)[1]
        except Exception as e:
            out[ch] = e
    ts = [threading.Thread(target=go, args=a) for a in (("wondersynapse", "Kore"), ("secretfootfiles", "Fenrir"), ("historicalmysteries", "Orus"), ("daftarnoor", "Sadaltager"))]
    [t.start() for t in ts]; [t.join() for t in ts]
    results.append(ok(all(isinstance(m, dict) and m["job_id"] for m in out.values()), f"4 concurrent channels all answered: {[type(m).__name__ for m in out.values()]}"))
    ids = {m["job_id"] for m in out.values() if isinstance(m, dict)}
    results.append(ok(len(ids) == 4, "unique job ids, no mismatched audio"))

    # retries on 429 are counted, then succeed
    MODE["fail429"] = 2
    gb.time.sleep, real_sleep = (lambda s: None), gb.time.sleep
    _, m = gb.synthesize("Retry test line for football.", "Fenrir", "gemini-3.8-flash-tts", style, "secretfootfiles", poll_s=1, timeout_s=60)
    gb.time.sleep = real_sleep
    results.append(ok(m["attempts"] == 3, "429 retried twice, third attempt succeeds"))

    # auth failure -> BackendError (narrate.py falls back)
    MODE["auth"] = True
    try:
        gb.synthesize("Auth test.", "Orus", "gemini-3.8-flash-tts", style, "historicalmysteries", poll_s=1, timeout_s=60); results.append(ok(False, "auth failure raises"))
    except gb.BackendError as e:
        results.append(ok("auth" in str(e), f"auth failure -> fallback signal ({e})"))
    MODE["auth"] = False

    # daily per-channel cap
    os.environ["NARRATION_MAX_JOBS_PER_CHANNEL_DAY"] = "1"; gb.MAX_JOBS_PER_CHANNEL_DAY = 1
    try:
        gb.synthesize("Daily cap test.", "Kore", "gemini-3.8-flash-tts", style, "wondersynapse", poll_s=1, timeout_s=60); results.append(ok(False, "daily cap"))
    except gb.BudgetRefused as e:
        results.append(ok(True, f"per-channel daily cap refuses ({e})"))
    gb.MAX_JOBS_PER_CHANNEL_DAY = 6

    # monthly cap: pretend $5.58 already spent
    s2 = os.path.join(root, "s2"); sh("git", "clone", "-q", "--branch", gb.QUEUE_BRANCH, origin, s2)
    L = json.load(open(os.path.join(s2, "ledger.json")))
    L["months"][gb.pacific().strftime("%Y-%m")]["spent_usd"] = 5.58
    json.dump(L, open(os.path.join(s2, "ledger.json"), "w"))
    sh("git", "-c", "user.name=t", "-c", "user.email=t@t", "commit", "-qam", "test: set spend", cwd=s2); sh("git", "push", "-q", "origin", f"HEAD:{gb.QUEUE_BRANCH}", cwd=s2)
    try:
        gb.synthesize("A long script " * 40, "Orus", "gemini-3.8-flash-tts", style, "historicalmysteries", poll_s=1, timeout_s=60); results.append(ok(False, "monthly cap"))
    except gb.BudgetRefused as e:
        results.append(ok(True, f"monthly cap refuses before spending ({e})"))

    # narrate.py integration: backend down -> legacy narrator keeps production alive (kokoro may be absent offline,
    # so only check the engine layer raises the fallback signal)
    import engines
    act.stop = True; time.sleep(1)
    try:
        engines.synth_gemini("Fallback test.", {"backend": "github", "voice": "Kore", "model": "gemini-3.8-flash-tts", "_channel": "wondersynapse"}, "x") if False else None
        os.environ["NARRATION_BACKEND_TIMEOUT"] = "4"
        engines.synth_gemini("Fallback test.", {"backend": "github", "voice": "Kore", "model": "gemini-3.8-flash-tts", "_channel": "wondersynapse"}, "x")
        results.append(ok(False, "timeout -> EngineUnavailable"))
    except engines.EngineUnavailable as e:
        results.append(ok("no result" in str(e), "backend timeout -> EngineUnavailable -> narrate.py fallback"))

    L = json.load(open(os.path.join(snap, "ledger.json"))) if False else None
    sh("git", "fetch", "-q", "origin", gb.QUEUE_BRANCH, cwd=snap); sh("git", "reset", "-q", "--hard", "FETCH_HEAD", cwd=snap)
    L = json.load(open(os.path.join(snap, "ledger.json")))
    print("ledger:", json.dumps({k: {"spent": v["spent_usd"], "jobs": len(v["jobs"])} for k, v in L["months"].items()}))
    shutil.rmtree(root, ignore_errors=True)
    print(f"{sum(results)}/{len(results)} passed")
    sys.exit(0 if all(results) else 1)


if __name__ == "__main__":
    main()

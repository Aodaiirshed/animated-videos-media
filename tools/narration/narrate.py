#!/usr/bin/env python3
"""One narration entry point for all four channels.

  python3 tools/narration/narrate.py --channel daftarnoor --lines lines.json --out out/ [--key noor]
        [--use primary|legacy|candidate:N] [--no-master]

lines.json: [["scene_id", "text", pause_seconds], ...]
Writes <out>/<key>_vo.wav (24 kHz, kit-compatible), <key>_scenes.json (same shape as kit tts.py),
<key>_vo_master.wav (48 kHz, -16 LUFS, -1.5 dBTP) and <key>_narration.json (review-pack fields).
Falls back automatically: primary -> fallback list -> legacy. Never spends money: paid engines are off.
"""
import argparse, hashlib, json, os, re, sys, time, datetime
import numpy as np, soundfile as sf

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import engines, audio  # noqa: E402

CACHE = os.environ.get("NARRATION_CACHE", os.path.expanduser("~/.cache/narration"))
USAGE = os.path.join(HERE, "state", "usage.json")
# Daily request budgets we allow ourselves (kept under Google's free-tier limits; RPD resets 00:00 Pacific).
DAILY_BUDGET = {"gemini": int(os.environ.get("GEMINI_DAILY_BUDGET", "30")), "chirp": 50}
BATCH_ENGINES = {"gemini"}
# Hard monthly spend cap for paid engines (user: $6/month). Prices are conservative estimates in USD per 1M tokens
# (Gemini 3.8 TTS prices weren't published when this was written; 3.1 Flash TTS preview is $1 in / $20 out).
MONTHLY_USD_CAP = float(os.environ.get("NARRATION_MONTHLY_USD", "6"))
# Verified 29 Nov 2026 (Google pricing): 3.8 Flash TTS $0.50 in / $9 out until 31 Dec 2026, doubling from 1 Jan 2027.
# The 2027 price is used here on purpose (conservative). The GitHub backend keeps its own shared ledger.
PRICE = {"default": (1.0, 20.0), "gemini-3.8-flash-tts": (1.0, 18.0), "gemini-3.8-flash-lite-tts": (1.0, 12.0),
         "gemini-3.1-flash-tts-preview": (1.0, 20.0), "gemini-2.5-flash-preview-tts": (0.5, 10.0)}  # one request per script, split by alignment, to save quota


def load_json(p, default):
    try:
        return json.load(open(p, encoding="utf-8"))
    except (FileNotFoundError, json.JSONDecodeError):
        return default


def pacific_day():
    return (datetime.datetime.now(datetime.timezone.utc) - datetime.timedelta(hours=8)).strftime("%Y-%m-%d")


def month_spend():
    u = load_json(USAGE, {})
    m = pacific_day()[:7]
    return round(sum(v.get("usd", 0) for d, v in u.items() if d.startswith(m)), 4)


def spend_add(model, usage):
    pin, pout = PRICE.get(model, PRICE["default"])
    usd = (usage.get("promptTokenCount", 0) * pin + usage.get("candidatesTokenCount", usage.get("totalTokenCount", 0)) * pout) / 1e6
    u = load_json(USAGE, {})
    day = pacific_day()
    u.setdefault(day, {})["usd"] = round(u.get(day, {}).get("usd", 0) + usd, 5)
    json.dump(u, open(USAGE, "w"), indent=1, sort_keys=True)
    return usd


def usage_get(engine):
    u = load_json(USAGE, {})
    return u.get(pacific_day(), {}).get(engine, 0)


def usage_add(engine, n=1):
    u = load_json(USAGE, {})
    day = pacific_day()
    u.setdefault(day, {})[engine] = u.get(day, {}).get(engine, 0) + n
    keep = sorted(u)[-40:]
    os.makedirs(os.path.dirname(USAGE), exist_ok=True)
    json.dump({k: u[k] for k in keep}, open(USAGE, "w"), indent=1, sort_keys=True)


def apply_pron(text, lang, engine):
    d = load_json(os.path.join(HERE, "pron", f"{'ar' if lang.startswith('ar') else 'en'}.json"), {})
    rules = {k: v for k, v in d.items() if not k.startswith(("_", "engine:"))}
    rules.update(d.get(f"engine:{engine}", {}))
    for k, v in rules.items():
        if lang.startswith("ar"):
            text = re.sub(rf"(?<![؀-ۿ]){re.escape(k)}(?![؀-ۿ])", v, text)
        else:
            text = re.sub(rf"\b{re.escape(k)}\b", v, text)
    return text


def chash(*parts):
    return hashlib.sha256(json.dumps(parts, ensure_ascii=False, sort_keys=True).encode()).hexdigest()[:20]


def cached(key, fn):
    p = os.path.join(CACHE, key + ".wav")
    if os.path.exists(p):
        a, sr = sf.read(p, dtype="float32")
        return a, sr, True
    a, sr = fn()
    os.makedirs(CACHE, exist_ok=True)
    sf.write(p, a, sr)
    return a, sr, False


def call(engine, text, cfg, style):
    if engine == "gemini" and cfg.get("backend") == "github":
        # Budget, retries and caching are enforced centrally by the backend (shared by all channels).
        return engines.ENGINES[engine](text, cfg, style)
    if engine == "gemini" and month_spend() >= MONTHLY_USD_CAP:
        raise engines.QuotaExceeded(f"monthly narration budget ${MONTHLY_USD_CAP} reached (spent ${month_spend()})")
    if engine in DAILY_BUDGET and usage_get(engine) >= DAILY_BUDGET[engine]:
        raise engines.QuotaExceeded(f"{engine}: own daily budget {DAILY_BUDGET[engine]} reached")
    for attempt in range(3):
        try:
            out = engines.ENGINES[engine](text, cfg, style)
            if engine in DAILY_BUDGET:
                usage_add(engine)
            if engine == "gemini" and cfg.get("_usage") is not None:
                spend_add(cfg.get("_model_used", ""), cfg["_usage"])
            return out
        except engines.QuotaExceeded:
            if engine in DAILY_BUDGET:
                usage_add(engine)
            raise
        except engines.EngineUnavailable:
            raise
        except Exception as e:  # transient network errors
            if attempt == 2:
                raise engines.EngineUnavailable(f"{engine}: {e}")
            time.sleep(4 * (attempt + 1))


def _norm_words(s):
    s = re.sub(r"[\u064B-\u0652\u0670\u0640]", "", s.lower())
    s = re.sub("[\u0622\u0623\u0625]", "\u0627", s).replace("\u0629", "\u0647").replace("\u0649", "\u064a")
    return re.sub(r"[^\w\s]", " ", s).split()


def split_by_alignment(a, sr, lines, lang):
    """Split one long take into per-scene clips using Whisper word timestamps.
    Scene starts that Whisper didn't match are interpolated between matched neighbours."""
    from faster_whisper import WhisperModel
    import difflib
    m = WhisperModel("small" if lang.startswith("ar") else "base", device="cpu", compute_type="int8")
    segs, _ = m.transcribe(audio.resample(a, sr, 16000), language=lang[:2], word_timestamps=True, beam_size=5)
    words = [(w.start, w.end, (_norm_words(w.word) or [""])[0]) for s_ in segs for w in s_.words]
    if not words:
        raise RuntimeError("alignment failed: no words heard")
    script, scene_start = [], []
    for _, t, _ in lines:
        scene_start.append(len(script))
        script += _norm_words(t)
    sm = difflib.SequenceMatcher(None, script, [w[2] for w in words], autojunk=False)
    anchor = {}  # script word index -> (start, prev_end)
    for blk in sm.get_matching_blocks():
        for k in range(blk.size):
            hi = blk.b + k
            anchor[blk.a + k] = (words[hi][0], words[hi - 1][1] if hi > 0 else words[hi][0])
    if len(anchor) < max(3, len(script) // 4):
        raise RuntimeError(f"alignment failed: only {len(anchor)}/{len(script)} words matched")
    keys = sorted(anchor)
    def t_at(idx):
        if idx in anchor:
            st, pe = anchor[idx]
            return (st + pe) / 2
        lo = max([k for k in keys if k < idx], default=None)
        hi = min([k for k in keys if k > idx], default=None)
        if lo is None:
            return 0.0
        if hi is None:
            return anchor[lo][0]
        f = (idx - lo) / (hi - lo)
        return anchor[lo][0] + f * (anchor[hi][0] - anchor[lo][0])
    bounds = [0.0] + [t_at(i) for i in scene_start[1:]] + [len(a) / sr]
    if any(b2 <= b1 for b1, b2 in zip(bounds, bounds[1:])):
        raise RuntimeError("alignment failed: scene boundaries out of order")
    return [a[int(bounds[i] * sr): int(bounds[i + 1] * sr)] for i in range(len(lines))]


def synth_lines(lines, cfg, lang, style, channel="selftest"):
    eng = cfg["engine"]
    texts = [apply_pron(t, lang, eng) for _, t, _ in lines]
    hits = 0
    c = {**cfg, "lang": cfg.get("lang", lang), "_channel": channel}
    style = cfg.get("style", style)
    if eng in BATCH_ENGINES:
        joined = "\n".join(texts)
        key = chash(eng, c.get("voice"), c.get("model"), c.get("speed"), style, joined)
        a, sr, hit = cached(key, lambda: call(eng, joined, c, style))
        hits += hit
        clips = split_by_alignment(a, sr, [(i, t, p) for (i, _, p), t in zip(lines, texts)], lang)
        clips = [(audio.trim(audio.resample(x, sr))) for x in clips]
    else:
        clips = []
        for t in texts:
            key = chash(eng, c.get("voice"), c.get("speed"), c.get("rate"), t)
            a, sr, hit = cached(key, lambda t=t: call(eng, t, c, style))
            hits += hit
            clips.append(audio.trim(audio.resample(np.asarray(a, np.float32), sr)))
    cfg["_backend_meta"] = c.get("_backend_meta")
    return clips, hits, c.get("_model_used")


def build(channel, lines, out, key, use="primary", master=True):
    chans = load_json(os.path.join(HERE, "channels.json"), {})
    ch = chans[channel]
    lang, style = ch["lang"], ch.get("style", "")
    if os.environ.get("NARRATION_ROLLBACK") == "1":
        use = "legacy"
    if use.startswith("candidate:"):
        order = [ch["candidates"][int(use.split(":")[1])]]
    else:
        order = [ch[use]] + ([] if use == "legacy" else ch.get("fallback", []) + [ch["legacy"]])
    log, clips, used, hits, model = [], None, None, 0, None
    for cfg in order:
        try:
            clips, hits, model = synth_lines(lines, cfg, lang, style, channel)
            used = cfg
            break
        except (engines.QuotaExceeded, engines.EngineUnavailable, RuntimeError) as e:
            log.append(f"{cfg['engine']}/{cfg.get('voice')}: {e}"[:300])
    if clips is None:
        raise SystemExit("all narration engines failed:\n" + "\n".join(log))
    SR = audio.SR
    t = lead = 0.15
    buf, scenes = [np.zeros(int(lead * SR), np.float32)], []
    for (sid, text, pause), a in zip(lines, clips):
        start = t; buf.append(a); t += len(a) / SR; end = t
        buf.append(np.zeros(int(pause * SR), np.float32)); t += pause
        scenes.append({"id": sid, "text": text, "start": round(start, 3), "end": round(end, 3), "next": round(t, 3)})
    full = np.concatenate(buf)
    full = full / max(1e-6, np.abs(full).max()) * 0.9
    os.makedirs(out, exist_ok=True)
    vo = os.path.join(out, f"{key}_vo.wav")
    sf.write(vo, full, SR)
    json.dump({"duration": round(t, 3), "scenes": scenes}, open(os.path.join(out, f"{key}_scenes.json"), "w"), ensure_ascii=False, indent=1)
    q = audio.qc(full, SR, scenes, sum(len(x[1]) for x in lines))
    levels = audio.master_voice(vo, os.path.join(out, f"{key}_vo_master.wav")) if master else {}
    meta = {
        "channel": channel, "engine": used["engine"], "model": model, "voice": used.get("voice"),
        "speed_or_rate": used.get("speed", used.get("rate")), "delivery_instructions": style if used["engine"] in ("gemini",) else None,
        "duration_s": round(t, 2), "voice_stem_levels": levels, "auto_qc": q,
        "fallback_used": used is not order[0], "fallback_log": log, "cache_hits": hits,
        "quota_today": {e: usage_get(e) for e in DAILY_BUDGET}, "month_spend_usd": month_spend(), "monthly_cap_usd": MONTHLY_USD_CAP, "licensing": engines.LICENSING.get(used["engine"]),
        "backend": (used.get("_backend_meta") or {}).get("backend", "local"),
        "backend_job_id": (used.get("_backend_meta") or {}).get("job_id"),
        "narration_cost_usd": (used.get("_backend_meta") or {}).get("usd", 0.0),
        "backend_cache_hit": (used.get("_backend_meta") or {}).get("cached"),
        "shared_month_spend_usd": (used.get("_backend_meta") or {}).get("month_spent_usd"),
        "words_per_minute": round(sum(len(x[1].split()) for x in lines) / max(1e-6, sum(s["end"] - s["start"] for s in scenes)) * 60, 1),
        "pronunciation_issues": "listen-check required (auto QC cannot hear mispronunciations)",
    }
    json.dump(meta, open(os.path.join(out, f"{key}_narration.json"), "w"), ensure_ascii=False, indent=1)
    print(json.dumps({k: meta[k] for k in ("engine", "voice", "duration_s", "fallback_used")}, ensure_ascii=False), "QC:", "pass" if q["pass"] else q["issues"])
    return meta


if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--channel", required=True)
    ap.add_argument("--lines", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--key", default="narration")
    ap.add_argument("--use", default="primary")
    ap.add_argument("--no-master", action="store_true")
    a = ap.parse_args()
    build(a.channel, [tuple(x) for x in load_json(a.lines, [])], a.out, a.key, a.use, not a.no_master)

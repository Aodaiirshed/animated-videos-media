#!/usr/bin/env python3
"""Self-test inside a real scheduled environment: checks Gemini auth (proxy-injected key), lists TTS models,
renders the legacy narrator + every candidate on the channel's benchmark script, and writes MP3s + a report.

  python3 tools/narration/selftest.py <channel> <out_dir>      (out_dir e.g. narration-samples/2026-11-29/<channel>)
Never prints secrets. Gemini spend counts toward the $6/month cap in state/usage.json."""
import json, os, subprocess, sys, time, traceback

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import engines, narrate  # noqa: E402

ch, out = sys.argv[1], sys.argv[2]
os.makedirs(out, exist_ok=True)
lines = [tuple(x) for x in json.load(open(os.path.join(HERE, "samples", f"{ch}.json"), encoding="utf-8"))]
cfg = json.load(open(os.path.join(HERE, "channels.json"), encoding="utf-8"))[ch]
rep = {"channel": ch, "env": {"has_readable_gemini_key": bool(os.environ.get("GEMINI_API_KEY")), "cpus": os.cpu_count()},
       "gemini_models": engines.list_gemini_tts(), "takes": []}
uses = ["legacy"] + [f"candidate:{i}" for i, c in enumerate(cfg["candidates"]) if c["engine"] not in ("chatterbox", "chirp")]
tmp = "/tmp/narr_selftest"
for use in uses:
    c = cfg["legacy"] if use == "legacy" else cfg["candidates"][int(use.split(":")[1])]
    name = f"{c['engine']}_{c['voice'].split(',')[0].split(':')[0].replace('Neural', '')}"
    t0 = time.time()
    try:
        m = narrate.build(ch, lines, tmp, name, use)
        mp3 = os.path.join(out, f"{'00_current_' if use == 'legacy' else ''}{name}.mp3")
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{tmp}/{name}_vo_master.wav", "-ac", "1", "-b:a", "80k", mp3], check=True)
        rep["takes"].append({"use": use, "file": os.path.basename(mp3), "engine": m["engine"], "model": m["model"], "voice": m["voice"],
                             "duration_s": m["duration_s"], "auto_qc": m["auto_qc"], "levels": m["voice_stem_levels"],
                             "seconds_to_make": round(time.time() - t0, 1), "fallback_used": m["fallback_used"]})
    except SystemExit as e:
        rep["takes"].append({"use": use, "voice": c.get("voice"), "error": str(e)[:400]})
    except Exception as e:
        rep["takes"].append({"use": use, "voice": c.get("voice"), "error": f"{type(e).__name__}: {e}"[:400]})
rep["month_spend_usd"] = narrate.month_spend()
json.dump(rep, open(os.path.join(out, "report.json"), "w"), ensure_ascii=False, indent=1)
ok = [t for t in rep["takes"] if "file" in t]
print(f"{ch}: {len(ok)}/{len(rep['takes'])} takes OK; gemini models: {rep['gemini_models']}; spend this month ${rep['month_spend_usd']}")
for t in rep["takes"]:
    print(" -", t.get("file") or t.get("voice"), "|", t.get("model") or "", "|", "QC pass" if t.get("auto_qc", {}).get("pass") else t.get("auto_qc", {}).get("issues", t.get("error")))

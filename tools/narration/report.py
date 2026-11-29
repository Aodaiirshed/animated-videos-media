#!/usr/bin/env python3
"""Review-pack narration fields for a voiceover made by ANY pipeline (kit tts.py or narrate.py).
  python3 tools/narration/report.py <channel> <vo.wav> [<scenes.json>] [--engine E --voice V]
Prints a markdown block to paste under '## Narration' in brief.md. Reads nothing secret."""
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import soundfile as sf, audio, narrate  # noqa: E402

args = sys.argv[1:]
opt = {args[i][2:]: args[i + 1] for i in range(len(args)) if args[i].startswith("--")}
pos = [a for i, a in enumerate(args) if not a.startswith("--") and (i == 0 or not args[i - 1].startswith("--"))]
ch, vo = pos[0], pos[1]
scenes = json.load(open(pos[2]))["scenes"] if len(pos) > 2 else []
meta_p = vo.replace("_vo.wav", "_narration.json")
meta = json.load(open(meta_p)) if os.path.exists(meta_p) else {}
cfg = json.load(open(os.path.join(HERE, "channels.json"), encoding="utf-8"))[ch]["primary"]
a, sr = sf.read(vo, dtype="float32")
a = a.mean(axis=1) if a.ndim > 1 else a
q = audio.qc(a, sr, scenes, sum(len(s["text"]) for s in scenes))
lv = audio.measure(vo)
print("## Narration")
print(f"- Engine / model: {opt.get('engine', meta.get('engine', cfg['engine']))} / {meta.get('model') or '-'}")
print(f"- Voice: {opt.get('voice', meta.get('voice', cfg['voice']))} ({meta.get('speed_or_rate', cfg.get('speed', cfg.get('rate')))})")
print(f"- Delivery instructions: {meta.get('delivery_instructions') or '-'}")
print(f"- Duration: {q['duration_s']} s · voice stem {lv['lufs']} LUFS, peak {lv['true_peak_db']} dBTP")
print(f"- Auto-QC: {'pass' if q['pass'] else '; '.join(q['issues'])}")
print(f"- Fallback used: {meta.get('fallback_used', False)} {('— ' + ' / '.join(meta.get('fallback_log', []))) if meta.get('fallback_log') else ''}")
print(f"- Gemini spend this month: ${narrate.month_spend()} of ${narrate.MONTHLY_USD_CAP}")
print("- Pronunciation issues: <fill in from listening to the first 10 s and every name/number>")
print("- Subtitle sync / music balance: <from align.py and mix_check / sound.py>")
print("- Retention: <filled by the weekly review once data exists>")

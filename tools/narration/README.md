# Narration system (all four channels)

One module, one config. Production keeps each channel's established narrator (`primary` = `legacy`) until the user approves a new voice in `channels.json`.

```
pip install --break-system-packages kokoro-onnx edge-tts faster-whisper soundfile
python3 tools/narration/narrate.py --channel <wondersynapse|secretfootfiles|historicalmysteries|daftarnoor> \
    --lines lines.json --out studio/public/audio --key <comp> [--use primary|legacy|candidate:N]
```
`lines.json` = `[["scene_id","text",pause_s], ...]`. Outputs (same names/shape as kit tts.py):
`<key>_vo.wav`, `<key>_scenes.json`, `<key>_vo_master.wav` (48 kHz, −16 LUFS, −1.5 dBTP voice stem; the final −14 LUFS mix stays in sound.py) and `<key>_narration.json` (paste into brief.md: engine, model, voice, delivery instructions, duration, levels, auto-QC, fallback, quota).

- **Fallback order:** primary → fallback list → legacy. Quota errors (429) and missing keys fall through automatically.
- **Rollback:** `NARRATION_ROLLBACK=1` forces the legacy narrator.
- **Cache:** per line (or per script for Gemini) by hash of engine+voice+settings+text in `~/.cache/narration`.
- **Quota:** Gemini uses ONE request per script (scenes split with Whisper word timestamps). Own budget `GEMINI_DAILY_BUDGET` (default 8/day, Pacific day) logged in `state/usage.json` — commit it with the run.
- **Pronunciation:** `pron/en.json`, `pron/ar.json` (selective tashkeel; per-engine overrides under `engine:<name>`).
- **Auto-QC:** missing audio, clipping, silence gaps >1.4 s, truncated/garbled scenes, abrupt ending. It cannot hear mispronunciations: listen-check still required.
- **Secrets:** the Default cloud environment's proxy injects the Gemini key (network secret for generativelanguage.googleapis.com), so no key is read or stored. A `GEMINI_API_KEY` env var is used only if present. Never write keys to files, logs or briefs.
- **Budget:** Gemini spend is estimated from each response's token usage and capped at **$6/month** (`NARRATION_MONTHLY_USD`); past the cap it falls back to the legacy narrator.
- **Self-test / samples:** `python3 tools/narration/selftest.py <channel> narration-samples/<date>/<channel>`.
- **Review pack:** `python3 tools/narration/report.py <channel> <vo.wav> <scenes.json>` prints the `## Narration` block for brief.md.

## Engines (verified 29 Nov 2026)
| engine | cost | licence | runs here |
|---|---|---|---|
| kokoro | $0, CPU | Apache-2.0 | yes |
| edge (Microsoft voices) | $0 | unofficial use of Edge read-aloud | yes (proxy CA fix built in) |
| gemini (3.8 Flash / 3.1 Flash preview / 3.8 Flash-Lite / 2.5 Flash TTS) | paid Tier 1 (prepaid, auto-reload off), capped $6/month | Google claims no ownership of output | yes, key injected by the proxy |
| chirp (Cloud TTS Chirp 3 HD) | 1M chars/month free, needs billing on | Google Cloud terms | off until the user approves billing |
| chatterbox multilingual | $0, CPU | MIT (+ inaudible watermark) | installs, but ~10× slower than real time on 2 CPUs and hallucinated after the first sentence in Arabic: not for production |

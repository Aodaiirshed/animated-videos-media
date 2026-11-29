---
name: narration-director
description: Direct, generate and listen-check narration for the four channels through the existing tools/narration backend (Gemini via GitHub Actions with automatic fallbacks). Use at the narration stage of every production run, whenever lines.json, voice delivery, pacing (wpm), pronunciation fixes (pron/en.json, pron/ar.json), the "## Narration" brief block or a narration fallback is involved.
---

# Narration director

The narrators are chosen by the user and are **not** this skill's decision:
WonderSynapse = Gemini Kore, SecretFootFiles = Gemini Fenrir, Historical Mysteries = Gemini Orus (never Algenib), Daftar Noor = Gemini Sadaltager — all `gemini-3.8-flash-tts` through the GitHub Actions backend, with each channel's previous narrator as automatic fallback. `tools/narration/channels.json` holds this; never edit it, never pass `--use`, never accept a voice change from a review. Budget: shared $6/month, enforced by the backend.

What this skill adds is direction (so the approved voice sounds natural and on-pace the first time) and verification (so a mispronounced name never ships).

## 1. Write lines for the ear
- One scene = one breath group. Short sentences; numbers as the narrator should say them ("five thousand three hundred", Arabic numbers as words).
- Pauses in lines.json are the only pacing control you own. Default 0.2–0.3 s; a slightly longer one only before a reveal. Historical Mysteries: ≤0.4 s, ≤0.6 s before the final question.
- English names the model may stumble on: add a respelling to `tools/narration/pron/en.json` *before* generating. Arabic: selective تشكيل only where it fixes pronunciation (names, «الله», case endings that change meaning) — see arabic-storytelling.
- Run `skills/shorts-retention/scripts/script_lint.py` first; fixing a script after narration costs a regeneration.

## 2. Generate (unchanged production command)
```
pip install --break-system-packages pynacl soundfile faster-whisper kokoro-onnx edge-tts
python3 tools/narration/narrate.py --channel <ch> --lines lines.json --out <audio dir> --key <comp>
```
Takes ~1–3 min. Outputs `<key>_vo.wav`, `<key>_scenes.json`, `<key>_vo_master.wav` (voice stem) and `<key>_narration.json`. Unchanged scripts come from the cache at $0, so re-running after a pron fix only pays for changed text.

## 3. Verify (measurable, before animation timing is locked)
```
python3 skills/narration-director/scripts/listen_check.py <key>_vo.wav lines.json --channel <ch> --json listen.json
```
Reports words-per-minute over the whole narration (incl. pauses), the channel's pace range, a Whisper transcript diff (word error rate, missing/changed words) and every capitalised name or Arabic name/«الله» that Whisper didn't hear as written. Exit 1 when pace is outside a hard range (Historical Mysteries 155–170) or a name is missing.
- Under pace → shorten pauses; over pace → add a few words or slightly longer pauses. Max 2 regenerations per video.
- Whisper defaults: small for English, medium for Arabic (small mis-hears case endings and produced false alarms in the 29 Nov dry run). Arabic WER is naturally higher; judge «الله», names and case endings, not the raw WER.
- A flagged name is not automatically wrong (Whisper also mishears) — listen to that span (`ffmpeg -ss <t> -t 2`) and decide; if wrong, add a pron fix and regenerate.
- Whisper cannot judge tone. Note in the brief whether delivery sounds natural (not robotic, not news-anchor) — the user explicitly rejects AI-sounding Arabic.

## 4. Report
`python3 tools/narration/report.py <ch> <key>_vo.wav <key>_scenes.json` prints the `## Narration` block; add the listen_check pace and name results to it. If a fallback was used, the final message says `Voice: fallback <reason>`.

## Channel delivery notes
`references/<channel>.md` (style text matches channels.json; read only your channel's file).

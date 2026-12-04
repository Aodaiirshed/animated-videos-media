---
name: video-quality-control
description: Inspect the actual rendered video frames and audio before anything is published — measurable gates (format, frame 0, black/frozen frames, visual beat cadence, loudness, true peak, sync, silences, mirrored text, narration pace) plus the Standard v3 creative score, and a regression comparison against the channel's reference video. Use after every render and before every publish or delivery, and whenever someone asks whether a video is good enough, why it failed, or how it compares with earlier videos.
---

# Video quality control

Never judge a video from the code or the plan. Judge the MP4 that will actually be uploaded: its frames and its audio. This skill has two halves — a machine gate that measures, and a creative score that you give after looking.

## 1. Machine gate (always, ~1 min)
```
python3 skills/video-quality-control/scripts/qc_gate.py final.mp4 --channel <ch> \
   --narration <key>_narration.json --listen listen.json --sheet sheet.png --json qc.json \
   --compare tools/qc/baselines/<reference>.json
```
- **HARD gates** (exit 1 → do not publish; fix and re-render): 1080×1920@30, duration in the channel's hard range, frame 0 not dark/empty, no fade-in on frame 0, no black frames ≥0.25 s, no tiled glitch frames (a frame captured as a grid of small copies — re-render with `--concurrency=1`), no frozen video ≥2 s, audio present and in sync (±0.25 s), −14 ±1 LUFS, true peak ≤ −1 dBTP, no mirrored text (English channels, needs tesseract+wordfreq), Historical Mysteries pace 155–170 wpm.
- **SOFT gates** (lower the auto score; fix if cheap): nominal duration, a new visual beat at least every 3 s, motion within the first 0.5 s, frame 0 bright enough (luma ≥25), no silences >1.4 s.
- **Regression** (`--compare`): flags an auto-score drop >5, beat density <75 % of the reference (slideshow risk) or a hard gate the reference passes. References: `tools/qc/README.md` lists them per channel.
- Loudness fix that works: apply volume + `alimiter`, re-measure until −14 ±1 LUFS (single-pass loudnorm lands ~−16.6).

## 2. Look and listen (you, not the script)
1. Open `sheet.png` (10 stills) and frame 0 at full resolution. Then step through the first 2 s frame by frame (`ffmpeg -ss 0 -t 2 -vf fps=10 f%02d.png`) — the hook lives there.
2. At each flagged time in `qc.json` (beat gaps, silences), extract 3 frames and decide whether it is a real problem (a long static shot) or a false alarm (a slow, deliberate reveal).
3. Check text: captions follow the narration exactly, readable on a phone, never over the focal subject, no broken/mirrored/reversed text, Arabic joined and RTL, labels ≥34 px.
4. Listen to the first 3 s and every name (narration-director's listen_check output). Voice always above music.
5. Accuracy on visuals: run the relevant fact-checker's visual pass on the stills.

## 3. Creative score (Standard v3, /100) — use the channel's 10 categories from the prompt
Score /10 each (e.g. WonderSynapse: hook, script, pacing, animation, motion, camera and scenes, audio, curiosity, readability, accuracy). **Hard fail whatever the total:** hook <8, accuracy <9, any glitch, unreadable caption, clipped audio, dark/empty first frame, or any machine HARD gate. Target ≥85. On a fail, fix the weakest scene and re-render once.
Anchor the score: a category that the machine gate flagged can't score above 7 unless you looked and documented why it's fine.

## Growth V4: separate technical quality from audience appeal
Watch the final MP4 at normal speed where possible, then the first 5 seconds muted and with sound. If playback is unavailable, disclose that and inspect sampled frames and audio separately; do not claim a full playback review. Record one concrete weakness, whether every scene advances the promise, and the opening's visual clarity. Technical PASS and creative self-scores do not establish retention. Weekly compare QC/creative subscores with matched-age performance once sufficient data exists; investigate weak predictive value without relaxing hard gates. Never publish a known render glitch. Use existing render and voice settings.

## 4. Before saying "done"
Follow `skills/vendor/verification-before-completion/SKILL.md`: state the evidence (verdict line from qc_gate, the score table, what you looked at). Never write "QC passed" without the command output in this session.

## 5. Output for brief.md
```
QC machine: PASS auto 94 | LUFS -14.1 TP -1.3 | beats 7.7/10s max gap 3.5 s @21.0 | vs ref <name>: OK
QC creative: hook 9 script 8 pacing 9 animation 9 motion 8 camera 9 audio 9 curiosity 9 readability 9 accuracy 10 = 89/100
Weak spots: …
```

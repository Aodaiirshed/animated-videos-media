---
name: shorts-retention
description: Hooks, script structure and pacing for 30–60 s vertical Shorts/Reels/TikToks on the four channels. Use whenever writing or revising a script, lines.json, hooks, the first 2 seconds, the ending/loop, or diagnosing a skip or mid-video drop — even if the request only says "write today's script".
---

# Shorts retention

Viewers decide in about one second whether to stay, and a Short is judged on % viewed and skip rate. Every line has to earn the next one. This skill turns a picked topic into a script that holds, and checks it with numbers before any narration money is spent.

## 1. Hooks (best of 3, show only the winner)
Write 3 hooks from the topic's hook seed, each a different type: **contradiction** ("They thought he froze. An X-ray found an arrowhead."), **extraordinary fact**, **unresolved question**, or **immediate danger/stakes**. Score each 0–10 on: instantly understood with sound off, specific (a name, number, object), creates a gap only the video closes, and fits the channel voice. Keep the winner; log all 3 in brief.md.
- The spoken first line lands in ≤2 s (≈5–6 words at our pace). The *visual* hook is on frame 0 — the strongest image already in motion, never a fade-in or a title card.
- Banned openers: "Did you know", "Today", "Welcome", "In this video", "Hey guys", greetings, and Arabic «السلام عليكم», «مرحبًا», «في هذا الفيديو», «اليوم سنتحدث», «هل تعلم».

## 2. Structure
hook → information gap → partial answer → escalation → new question → payoff (+ optional loop line).
- Answer the core question by ~60 % of runtime (WonderSynapse rule); the rest is escalation and payoff, not padding.
- One idea per sentence, mostly ≤14 words; spoken English, not essay English.
- Every 1–3 s the script must give animation something new to show — write lines as visual beats (a noun the viewer can see).
- Ending: the payoff or a loop line that makes the first frame feel like the answer, never "follow for more" spoken over the payoff (CTA belongs in the caption). Historical Mysteries ends on the unresolved question.

## 3. Channel specifics
Read `references/<channel>.md` for the channel's pace, length, ending style and examples of what worked.

## 4. Check before narration (measurable)
Write lines.json as `[["scene_id","text",pause_s], ...]` and run:
```
python3 skills/shorts-retention/scripts/script_lint.py lines.json --channel <channel>
```
It reports word count, estimated duration at the channel's pace, first-line length, banned openers, pause limits, long sentences and the position of a `payoff`/`reveal` scene, and exits 1 on a hard failure. Fix and re-run before calling the narration backend — every regeneration costs money and the daily job cap.

## 5. After analytics exist
When the weekly review shows where viewers dropped, map it back: skip spike in 0–2 s → hook line or frame 0; drop at 30–60 % → pacing/visual sameness; good retention but no follows → channel identity or payoff. Change one variable per video and log it (HOOKTEST, LEN arms).

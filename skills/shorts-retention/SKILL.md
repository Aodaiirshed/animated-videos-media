---
name: shorts-retention
description: Hooks, script structure and pacing for 30–60 s vertical Shorts/Reels/TikToks on the four channels. Use whenever writing or revising a script, lines.json, hooks, the first 2 seconds, the ending/loop, or diagnosing a skip or mid-video drop — even if the request only says "write today's script".
---

# Shorts retention

The first second is a crucial creative window, not a universal viewer threshold. Optimize both the decision to stay and the delivery of the promised payoff; don't treat any one metric as the ranking algorithm. Every line has to earn the next one. This skill turns a picked topic into a script that holds, and checks it with numbers before any narration money is spent.

## 0. v5: stop the swipe (Dec 2026; evidence in docs/growth-v5.md)
Views track how many viewers stay past the opening (YouTube engaged ÷ views vs views: rank corr 0.67, n=90; Instagram low skip: 0.66, n=103). The opening outranks every other rule here.
- **Frame-0 gate**, checked on the 0.0/1.0/2.0 s stills before narration: one subject ≥50 % of frame height, already mid-action; a face, eye, hand or body part showing a sensation or feeling, or an object in an impossible state (Daftar Noor: no people, so a lit object or place in motion); lit and high-contrast with one saturated accent; ≤4 on-screen words (≥110 px, top-middle), no labels yet; a sound on frame 0 and the voice by 0.2 s; readable muted; not a repeat of the channel's last 7 frame 0s; new visual changes by ~1.0 s and ~2.0 s.
- **First line** 5–8 words: concrete subject + contradiction or stakes; the famous name or the act comes first.
- **No context beat.** Line 2 is never a date/age/club/anatomy setup ("Twenty-ten. He's a twenty-one-year-old…"); context rides inside action ("At 21, he booked a flight…"). Curves lose most at 10–30 % of runtime: that line.
- **But/so, never "and then":** every beat turns or follows from the last.
- **A hanger every 5–7 s:** open a specific new question before the last one closes (withheld culprit, clock, contradiction, hidden cost, bet, reversal) and pay each off in the same video. Never "wait for it".
- **End when curiosity ends:** payoff line → loop line, nothing after. Cut ~30 % of the first draft.
- **Optional choice beat** (1.5 s before the reveal): two big options on screen + tick SFX, "pause and pick" in the caption only. Log CHOICE yes|no.
- Length arms come from the prompt and channels.json; v5 never shortens a video past its channel's gate on its own.

## 1. Hooks (best of 3, show only the winner)
Write 3 genuinely different opening concepts, not 3 paraphrases. Each has a spoken line, frame-0 subject/action, short on-screen text (if needed), next beat and exact promised payoff. Pick from contradiction, extraordinary fact, specific unresolved question, personal stakes, visual demonstration, or prediction/guessing challenge. Keep all claims sourced and the promise deliverable. Score each on five 0–2 dimensions (total 10): instant clarity, specific curiosity gap, relevant stakes, visual/audio alignment, and honest satisfying payoff. A misleading claim, manufactured mystery, or visually unclear first frame is a veto regardless of score. Scores are editorial estimates, not measured performance. Keep the winner; log all 3 and the reasoning in brief.md.
- The spoken first line lands in ≤2 s (≈5–6 words at our pace). The *visual* hook is on frame 0 — the strongest image already in motion, never a fade-in or a title card.
- Banned openers: "Did you know", "Today", "Welcome", "In this video", "Hey guys", greetings, and Arabic «السلام عليكم», «مرحبًا», «في هذا الفيديو», «اليوم سنتحدث», «هل تعلم».

### Hook design, seconds 0–5
- Frame 0: recognizable subject + meaningful action or contrast; remove logo, fade, decorative establishing shot. The opening should make sense muted, without relying on an unrelated sound effect or text wall.
- 0–2 s: establish the central anomaly, challenge or consequence. Use natural speech and readable captions; do not speed up approved narrators to squeeze in words.
- 2–5 s: supply one concrete clue, demonstration or bit of evidence that advances the promise. Don't repeat the hook or interrupt with context unrelated to it. Surprise is useful only when the audience understands what is surprising.
- Deliver the answer or first useful result promptly; never make viewers wait solely to inflate retention. No generic 'wait until the end', fake countdown, fabricated stakes, or exaggerated claims.
- Example opening seeds (illustrative, not measured winners; verify details before use): WonderSynapse: 'Why does ice cream hurt?' + cold stimulus and head pain; SecretFootFiles: 'They tried to score an own goal.' + clear pitch/score context; Historical Mysteries: 'The script still defies translation.' + actual manuscript detail, label uncertainty; Daftar Noor: «لماذا تغيّر قرار القائد؟» + a sourced turning point (no invented dialogue); Money Trap (if used manually): «مجاني؟ إلى أن تنسى الإلغاء.» + renewal date and price, no invented amounts.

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
When the weekly review shows where viewers dropped, map it back: early skip/drop → inspect hook line, first frame, audience/topic fit and audio start; 2–5 s drop → inspect transition and whether evidence advances the promise; mid-video drop → inspect pacing, clarity and visual sameness; good retention but no follows → inspect identity or payoff. These are diagnostic hypotheses, not causal conclusions. Change one variable per video and log it (HOOKTEST, LEN arms).

### Learning loop (reuse existing analytics-learning and GPT feedback loop)
- Record in brief.md: hook family and test arm, exact chosen line, first-frame description, 2–5 s beat, intended payoff, alternative concepts and rationale. Preserve existing brief/reply/ledger rules; never edit old reviews.
- At 48 h and D7 when data are available, compare within the same channel/platform, age and similar duration/topic: stayed-to-watch or skip rate, early retention where available, average percentage viewed/watch time, shares/saves and follows when available. Keep denominators, units and sample size. Mark missing metrics n/a. Raw views are secondary; YouTube APV is among viewers who stayed. Do not compare different platform metric definitions directly.
- Use existing analytics-learning decision rules and per-channel learnings JSON. Test one hook variable at a time over comparable new videos, not duplicate uploads. Repeated directional evidence can become a rule; weak/confounded evidence stays a hypothesis. Treat editorial scores as unvalidated until checked against actual metrics.
- Weekly, when public browsing is available within the existing free-only budget, sample a few breakout and ordinary videos from comparable creators, watch the actual first five seconds (or mark hook unverified), record URL/date, observable opening pattern and public performance relative to their usual posts if available. Never infer private retention or causality from public views. Extract the pattern, not the wording/footage. Store compact actionable findings in existing channel learnings; no paid credits or new scheduled jobs without approval.

### Research basis
Sources (YouTube Shorts lead and metric definitions, TikTok creative guidance, Loewenstein 1994, Parker & Stone's but/therefore, Dec 2026 competitor search) are listed in docs/growth-v4.md and docs/growth-v5.md. Preserve all channel accuracy, language, narration, QC, publishing and manual Money Trap rules.

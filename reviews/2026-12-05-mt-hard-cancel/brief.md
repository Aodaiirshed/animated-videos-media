Channel: الفخ المالي (money-trap-ar)
# EP06 — لماذا يصعب إلغاء بعض الاشتراكات؟ (hard-to-cancel subscriptions) · 44.1 s · for manual upload (5 Dec 2026)
Topic: backlog #6. No moneytrap/gpt-topics.md; no pending GPT review (latest reply: EP02). Skills revision: e8d4053. Why: almost every viewer has fought a cancel flow; regulators (FTC, OECD, ISED) document it and one country (Germany) legislated a fix.
Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (contradiction, 9/10) «اشتركَ سامي بنقرةٍ واحدة… لكنّ الإلغاءَ كان متاهة!» Frame 0: gold «اشترك» button being tapped. 2–5 s beat: the phone flies away and a maze tilts in, red «إلغاء» exit. Payoff: the hurdles, the name, the one-line test.
2) (question, 6/10) «لماذا تختفي أزرارُ الإلغاء؟»: clear but no character/stakes on frame 0. 3) (personal stakes, 7/10) «سامي يدفعُ لنادٍ لم يزُرْه منذ شهرين.»: strong, but it is the evidence beat, better saved for the middle.
Carried over from the EP02 reply: no rhetorical bridge; one object family carries it (phone screens → doors → phone); legit-vs-deceptive in one line; slogan spoken over the story frame (maze callback).

## Script by scene (final times, s)
- 0.1 hook «اشتركَ سامي بنقرةٍ واحدة… لكنّ الإلغاءَ كان متاهة!»
- 4.3 hunt «بحثَ عن زرِّ الإلغاء، فوجدَه مخبّأً في آخرِ القائمة.»
- 8.2 steps «ثمّ سؤال: لماذا تُغادرُنا؟ ثمّ تحذير: ستخسرُ كلَّ شيء! ثمّ: اتّصلْ بنا.»
- 13.9 quit «فتعبَ سامي… وبقيَ يدفعُ كلَّ شهر.»
- 17.0 reveal (39 %) «وهنا اللعبة: دخولٌ سهل… وخروجٌ صعب. والجهاتُ الرقابيّةُ تسمّيها: الأنماطَ المظلمة.»
- 24.0 science «وفي دراسةٍ على أنديةٍ رياضيّة، ظلَّ الأعضاءُ يدفعون أكثرَ من شهرين بعد آخرِ زيارة.»
- 30.1 legit «الاشتراكُ نفسُه مشروع؛ لكنّ ألمانيا ألزمَت المواقعَ بزرِّ إلغاءٍ واضح.»
- 35.1 payoff «فقبلَ أن تشترك، ابحثْ أوّلاً عن زرِّ الإلغاء… فإن لم تجدْه، فلا تشترك.»
- 40.3 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals: storyboard.json. Signature moment (~19–20 s): a huge open gold doorway («دخول سهل») next to a tiny red door that gets three padlocks («خروج صعب»).

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false; 2 takes (1 regeneration).
- Take 1: clean in both passes except «على النوادي الرياضيّة» heard «على نواد الرياضية» in both → line changed to «على أنديةٍ رياضيّة». Take 2: science line clean, but new repeat errors elsewhere («تدفع»→«تطفع» in the outro in both passes, «تجده»→«تجد»).
  Final = take 1 with take 2's science line spliced at the pauses (RMS-matched, 10 ms fades).
- Tempo T = 1.20 (rubberband, formants preserved; cap reached). Hybrid raw 51.9 s → 43.2 s VO; speech-only ≈132 wpm; 123.5 wpm incl. pauses (listen_check). Below the 138–150 target even at the cap.
- listen_check (Whisper medium): FAIL on false alarms only: «والجهاتُ» heard «والجهة» and «إلغاءٍ» as «الإلغاء» in the full pass; both heard as written in the per-scene pass. Per-scene one-offs («الأضاء», «نفسهم») don't repeat. align_ar matched 89/89.
- narration_cost_usd 0.02237 (0.01141 + 0.01096) · shared_month_spend_usd 0.460 of $6 · backend_job_id 20261205T115026-moneytrap-9f9dc47c (science line: 20261205T115536-moneytrap-c65f5386).

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- Easy in / hard out: OECD blog (Sept 2024) «significantly harder to exit a service than it was to enter»; ISED Canada «Obstruction… difficult to… cancel the subscription».
- Regulators call these dark patterns, incl. "making it difficult… to cancel subscriptions": FTC staff report press release (15 Sep 2022); OECD «Cancellation hurdles / Subscription traps».
- Sami's hurdles (hidden link, emotive warning, call-us) are a composite of documented patterns (OECD hidden links; ISED confirmshaming; Stripe: §312k bans extra steps such as phone confirmation). No company named.
- Gym study: DellaVigna & Malmendier, AER 96(3) 2006, Table 1 «Interval between last attendance and termination 2.31 full months»; NBER w10819; Tim Harford (2023) «more than two months». Narration says «أكثر من شهرين», no decimals.
- Germany cancellation button: Stiftung Warentest «Seit Juli 2022…Kündigungsschaltfläche»; Stripe «came into effect on July 1, 2022». Not used: FTC Click-to-Cancel rule (vacated by a US court in 2025) and any company case.

## QC
QC machine: PASS auto 95 | 44.1 s | LUFS -13.9 TP -1.7 | beats 13.3/10 s, max gap 1.75 s | 1080×1920 30 fps H.264+AAC (render --concurrency=2, no tiled-frame flags). Soft warn: narration pace 123.5 wpm (<125).
First pass warned motion in 0–0.5 s (1.79 < 2.0) → phone now settles in from a tilt over the first half second; re-rendered.
Fixed on stills before the full render: finger covering «اشترك», badge on the phone edge, heart over the warning text, door leaf over the reveal title, gavel replaced by a «بالقانون» stamp, finger over the source line, «خرجت ✓» over the logo.
Standard v3 self-score 86: hook 8.5, script 8.5, pacing 8, animation 8.5, motion 8.5, camera/scenes 8.5, audio 8.5, emotion 8, readability 9, accuracy 9.5.
Sound: voice + SFX only (74 cues on word times, sound.json; synthesized whoosh + ka-ching); no music. Production cost: narration $0.022; everything else $0.

## Weak spots
- Pace: even at T = 1.20 this take is 123.5 wpm; the 4 Dec shorts-retention rule says don't speed up narrators, the run prompt requires the stretch. Owner to decide.
- The maze is decorative-random: the white path crosses some walls (reads as "lost", but a sharp viewer may notice).
- Reveal at 39 % again (EP03–05: 34–39 %); the reveal-timing test from the EP02 reply is still open.
- Germany again a non-MENA law example (EP05 used the UK); MENA regulators were not checked for a two-source equivalent.

## Questions for GPT
1. Does the open-door vs padlocked-door contrast (19 s) read instantly without the caption, or should it be the frame-0 image?
2. Is «الأنماط المظلمة» understood by MENA viewers, or would «حيل التصميم» land better?
3. Title/description/hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-05-ep06-hard-cancel.mp4

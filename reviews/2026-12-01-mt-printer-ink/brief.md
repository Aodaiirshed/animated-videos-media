Channel: الفخ المالي (money-trap-ar)
# EP02 — لماذا الطابعة رخيصة والحبر غالٍ؟ · 47.9 s · for manual upload (1 Dec 2026)
Topic: backlog #2 (moneytrap/gpt-topics.md does not exist yet; no pending GPT review for this channel). Business model explained through Sami, with the legal/deceptive line drawn by a regulator decision.
Hooks: 1) USED «الحبرُ… أغلى من الطابعةِ نفسِها!» (extraordinary fact, readable with sound off via headline + seesaw on frame 0) 2) «الطابعةُ رخيصة… لأنّها الطُّعم.» (gives the answer away) 3) «لماذا يبيعونك الطابعةَ بثمنٍ زهيد؟» (plain question, weaker).

## Script by scene (final times, s)
- 0.1 hook «الحبرُ… أغلى من الطابعةِ نفسِها!»
- 2.5 shop «سامي اشترى طابعةً رخيصة، وظنَّها صفقةً رابحة.»
- 5.9 empty «بعد أشهرٍ نفدَ الحبر… فوجدَ الخراطيشَ الجديدةَ بثمنِ الطابعةِ كلِّها.»
- 11.2 plan «هل أَخْطَأَ سامي في الحساب؟ لا. هذه هي الخُطّة.»
- 14.8 reveal (31 %) «اسمُها: الطُّعمُ والصِّنّارة. يبيعونَ الطابعةَ رخيصة، أحياناً بخسارة… لأنّ المَكْسَبَ الحقيقيَّ في الحبر.»
- 22.0 flow «الطابعةُ تدفعُ ثمنَها مرّةً واحدة. أمّا الحبرُ فتدفعُه مرّةً بعد مرّة… لسنوات.»
- 28.9 legit «هذا نموذجٌ تجاريٌّ قانوني. لكنّ إيطاليا غرّمت شركةَ طابعاتٍ كبرى، لأنّها منعت الحبرَ غيرَ الأصلي دون أن تُخبرَ المشتري.»
- 38.4 payoff «فقبل أن تشتري، لا تسأل: كم ثمنُ الطابعة؟ بل: كم يكلّفني حبرُها؟»
- 44.2 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals per scene: storyboard.json (signature moment: printer as bait on a fishing hook, coins climbing the line to the seller).

## Narration
- Model gemini-3.8-flash-tts · voice Sadaltager (speed 1.05) via GitHub Actions backend; fallback_used: false.
- Tempo T = 1.15 (rubberband, formants preserved). Raw 54.0 s → 47.0 s VO; speech-only ≈144 wpm (target 138–150); 119 wpm incl. pauses.
- Take 1 (job 20261201T115244-moneytrap-c286388e): Whisper consistently misheard «وفرِحَ»→«وفريحة», «هل أخطأ»→«الأخطاء», «تُباعُ»→«تبع», «الربحَ»→«ربحة». Take 2 rewrote those phrases («وظنَّها صفقةً رابحة», «هل أَخْطَأَ سامي», «يبيعونَ», «المَكْسَبَ»): all heard correctly.
- listen_check take 2 (Whisper medium): PASS, 93/93 words aligned. Per-scene isolated passes occasionally hear «الطابعة» as «الطبيعة» (short-clip artefact, correct in full pass).
- narration_cost_usd 0.0116 + 0.0119 = 0.0234 · shared_month_spend_usd 0.033 of $6 · backend_job_id 20261201T115659-moneytrap-500ea0e9.

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- Cartridges can cost more than the printer (some models): Which? best cheap printers (2026); Consumer NZ printer ink (Jan 2025); Which? 27 May 2024 ("in just three months").
- Bait-and-hook / razors-and-blades, printer "very low (possibly below cost)": Leong & Ma 2011, INFORMS Transactions on Education 11(3); Consumer NZ ("sold at a loss"). Narration hedges with «أحياناً».
- Italy: AGCM PS11144, 9 Dec 2020 — HP Inc / HP Italy fined €10m for misleading and aggressive practices (firmware "dynamic security" refused non-original cartridges; buyers not adequately informed at purchase). Also Which? 23 Sep 2022, Italian press. The company is unnamed in narration; only the regulator's finding is stated.
- Advice (focus on running cost, not printer price): Which?; CHOICE (Sep 2025).
- Not stated: champagne/perfume per-ml comparisons (single-source, one example), any prices or percentages, any company motive.
- Legitimate vs deceptive: the model itself is presented as legal; the deception is the undisclosed blocking, per the regulator.

## QC
QC machine: PASS auto 95 | 47.88 s | LUFS -14.2 TP -1.4 | beats 13.8/10 s, max gap 2.0 s | 1080×1920 30 fps H.264+AAC. Soft warn: narration_pace_wpm 118.8 incl. pauses (gate 125); speech-only ≈144.
Fixed before final: frame-0 printer cropped at the edge, Sami off-screen in the shop's first second, labels overlapping Sami (reveal), empty first second of "flow", slow blueprint draw, low motion in 0–0.5 s, 3.25 s static outro (slogan now lights word by word + coin drop).
Standard v3 self-score 85: hook 8.5, script 8.5, pacing 8, animation 8.5, motion 8.5, camera/scenes 8, audio 8.5, emotion 8, readability 9, accuracy 9.5. No broken Arabic seen in 30+ stills; digits only in LTR source line.
Sound: voice + SFX only (pop/thud/tick/brush + synthesized whoosh/ka-ching, 46 cues on word times, sound.json); no music.
Production cost: narration $0.023; everything else $0.

## Weak spots
- Reveal lands at 31 % (early); the second half carries the Italy escalation and payoff. Watch retention around 15–28 s.
- Flow scene's stacks are qualitative (no real amounts) by design; could read as a chart without numbers.
- Overall pace incl. pauses is slower than the gate; T was kept at 1.15 for naturalness.

## Questions for GPT
1. Does revealing the model at 31 % hurt retention versus holding it to ~60 %?
2. Is naming "Italy" without naming the company the right balance for a MENA audience?
3. Title/description/hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-01-ep02-printer-ink.mp4

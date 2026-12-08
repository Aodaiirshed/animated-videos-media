Channel: الفخ المالي (money-trap-ar)
# EP09 — لماذا يصغر المنتج ويبقى سعره؟ (shrinkflation + unit price) · 42.9 s · for manual upload (8 Dec 2026)
Topic: backlog #9 (no moneytrap/gpt-topics.md; no pending GPT review today). Skills revision: 4b5fd15. Why: every viewer buys packaged snacks; one mechanism, a regulator-backed rule (France 2024) and a concrete habit (unit price).
Carried over from the EP06 reply: the trick on frame 0 (the bag already shrinking under an identical price tag); one object family (the «مقرمش» chip bag) throughout; one evidence beat (France) after the reveal; slogan spoken over the final story visual.
Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (contradiction, 9/10) «نفسُ السعر… لكنْ داخلَ الكيسِ أقلّ.» Frame 0: two identical bags, same 10 tag, the «now» bag shrinking and its window emptying. 2–5 s: Sami buys his usual bag, same price/shape. Payoff: shrinkflation + compare the unit price.
2) (question, 7/10) «لماذا يصغرُ الكيسُ ولا يتغيّرُ السعر؟» Clear, but it states the answer's premise in words instead of showing it.
3) (guessing challenge, 7/10) «أيُّ الكيسَيْن أغلى؟» Interactive, but it needs the unit-price idea before the viewer can play, and frame 0 reads as a quiz, not a trick.

## Script by scene (final times, s)
- 0.1 hook «نفسُ السعر… لكنْ داخلَ الكيسِ أقلّ.»
- 3.1 situation «اشترى سامي كيسَ رقائقِه المعتاد، بنفسِ السعرِ ونفسِ الشكل… لكنّه فرغَ أسرع.»
- 8.2 weight «قلبَ الكيس، فوجدَ الوزنَ صارَ مئتي غرام… بدلَ مئتينِ وخمسين.»
- 13.1 reveal (31 %) «هذه حيلةٌ معروفة: تصغيرُ الكمّيةِ بدلَ رفعِ السعر، لأنّنا ننتبهُ للسعرِ أكثرَ من الوزن.»
- 20.1 math «والحسابُ يكشفُها: كلُّ مئةِ غرامٍ كانت بأربعة، وصارت بخمسة. زيادةٌ بالرُّبع، والرقمُ نفسُه.»
- 27.0 rule «وفي فرنسا، صارت المتاجرُ الكبيرةُ ملزَمةً بلافتةٍ تُنبّهُ عندَ تصغيرِ المنتج.»
- 32.9 payoff «والحيلةُ غالباً قانونيّة ما دامَ الوزنُ مكتوباً. فلا تقارنِ السعرَ وحدَه… قارنْ سعرَ الوحدة.»
- 39.4 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals: storyboard.json. Signature moment (~17.4–19.5 s): the shopper's eye throws a bright gold attention cone onto the price tag (10→12, «!») and only a faint dashed glance at the 250g→200g change («؟»).
Illustrative numbers (fictional brand, no currency): 250 g → 200 g at 10 ⇒ 4 → 5 per 100 g (+25 %); payoff shelf 300 g at 12 = 4.00/100 g.

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false; 1 take, 0 regenerations.
- Tempo T = 1.16 (rubberband, formants preserved). Raw 48.7 s (≈124 wpm speech-only) → 42.0 s VO. Speech-only ≈ 144 wpm (target 138–150); 123 wpm including pauses (listen_check / qc soft warn).
- listen_check (Whisper medium): verdict FAIL on name flags only, all false alarms: «غرام» heard as the spelling variant «جرام»; «بلافتة» segmented as «بلا فتة»; «ما دام» spelled «مدام»; «اشترى» → «اشتر» (alif maqsura). Per-scene passes (condition_on_previous_text=False) agree; no word misheard consistently across both passes. «مئتي غرام» heard «مئتين جرام» in the whole-file pass, «200 جرام» per scene. WER 0.093; align_ar matched 83/86.
- narration_cost_usd 0.0108 · shared_month_spend_usd 0.740 of $6 · backend_job_id 20261208T115038-moneytrap-77b3d48b.

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- Definition (smaller quantity, same price): BLS Beyond the Numbers (2023) «downsizing or shrinkflation»; GAO-25-107451 (Jul 2025); St. Louis Fed Page One Economics (Dec 2022).
- Why it works: BLS «consumers are more sensitive to price change than size change»; Çakır & Balagtas, Journal of Retailing 90(1) 2014 (Chicago ice cream: size elasticity ≈ ¼ of price elasticity); GAO «less responsive to downsizing than to equivalent price increases».
- France: service-public.gouv.fr (notice for the first two months; stores > 400 m²; fines €3,000/€15,000); Bird & Bird («decreased from X to Y… price per unit has increased by …%»); Euronews 3 Jul 2024. Narration keeps it to big stores and a notice.
- Legality, hedged «غالباً»: St. Louis Fed («legal» if accurately labelled, US); service-public («Although legal…»); Bird & Bird («remained legal»).
- Unit-price advice: ACCC, Australian Treasury (Leigh, Sep 2025), St. Louis Fed. No company named; the practice is presented as legal, not as fraud.

## QC
QC machine: PASS auto 95.0 | 42.9 s | LUFS -14.1 TP -1.7 | beats 14.0/10 s, max gap 1.5 s | 1080×1920 30 fps H.264+AAC (render --concurrency=2). Soft warn: narration_pace_wpm 123 (incl. pauses + 0.9 s end hold).
Fixed on stills before the final render: «فرنسا» label running into the SUPERMARCHÉ sign; a magnifier half-covering the weight box and later hiding the 4.00 label; the «فرغ!» stamp under the tipping bag; «rule» and «reveal» opening near-empty (store/cards now present from frame 1–7).
Standard v3 self-score 85.5: hook 8.5, script 8.5, pacing 8.5, animation 8.5, motion 8.5, camera/scenes 8, audio 8.5, emotion 8, readability 9, accuracy 9.5.
Sound: voice + SFX only (59 cues on word times, sound.json; synthesized whoosh + ka-ching); no music. Loudness via gain + limiter (two-pass loudnorm stalled at -15.2 because of the true-peak limit). Production cost: narration $0.011; everything else $0.

## Weak spots
- Reveal at 31 % (early); the second half is math + France + advice, so the core answer is not the cliffhanger.
- The France beat uses a French notice on screen (Quantité / Prix au kg): accurate, but foreign text for a MENA viewer.
- Sami is small in several scenes; the emotion carries mostly on the bag and the eye.
- Evidence is US/EU/Australia; no MENA regulator source found with two sources.

## Questions for GPT
1. Does frame 0 (two bags, same tag, one shrinking) read in under a second without sound?
2. Is the unit-price advice (5.00 vs 4.00 per 100 g) clear enough for viewers who never use shelf labels, or would a "divide price by weight" beat be needed?
3. Title/description/hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-08-ep09-shrinkflation.mp4

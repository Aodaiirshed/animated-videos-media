Channel: الفخ المالي (money-trap-ar)
# EP03 — لماذا يوجد الحجم الوسط؟ (الخيار الشَّرَك / decoy effect) · 44.8 s · for manual upload (2 Dec 2026)
Topic: backlog #3 (popcorn sizes) = GPT's next pitch in the EP02 review (decoy effect, three sizes). No moneytrap/gpt-topics.md yet.
Hooks: 1) USED «الحجمُ الوسط… وُضِعَ كي لا تشتريَه!» (contradiction; frame 0 = middle bucket hanging in a red spotlight + headline)
2) «لماذا يكاد الوسطُ يساوي الكبير؟» (question, weaker gap) 3) «سامي دفع أكثر… بسبب خيارٍ لم يشترِه أحد.» (story, slower).
GPT review applied: no rhetorical bridge; one object (the counter) escalates across scenes; regulator = one sentence; ends on a
practical question; slogan spoken but shown as an overlay on the story frame, not a branded card.

## Script by scene (final times, s)
- 0.1 hook «الحجمُ الوسط… وُضِعَ كي لا تشتريَه!»
- 2.7 cinema «سامي في السينما. فُشارٌ صغيرٌ بثلاثة، وكبيرٌ بسبعة.»
- 7.4 think «الصغيرُ يكفيه تماماً… ثمّ رأى الوسط: بستّةٍ ونصف.»
- 12.1 choice «نصفٌ واحدٌ فقط فرقٌ عن الكبير؟ فاختارَ الكبير، وخرجَ سعيداً بالصفقة.»
- 17.3 reveal (39 %) «لكنّ هذا الوسطَ اسمُه: الخيارُ الشَّرَك. لم يوضَع ليُباع، بل ليجعلَ الكبيرَ يبدو صفقةً لا تُفوَّت.»
- 24.2 science «وتجاربُ الباحثين منذ أكثرَ من أربعينَ عاماً أظهرت: إضافةُ خيارٍ أسوأ، قد تُغيّرُ ما نختارُه.»
- 30.7 cma «وفي المتاجرِ الإلكترونيّة، تَعُدُّه هيئةُ المنافسةِ البريطانيّة ضارّاً في الغالب.»
- 36.0 payoff «فحين ترى ثلاثةَ أحجام، تجاهَلِ الوسط، واسأل: ماذا أحتاجُ فعلاً؟»
- 41.0 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals per scene: storyboard.json. Signature moment: the middle bucket turns around and is a cardboard prop (17–20 s).

## Narration
- Model gemini-3.8-flash-tts · voice Sadaltager (speed 1.05) via GitHub Actions backend; fallback_used: false; 1 take, no regeneration.
- Tempo T = 1.18 (rubberband, formants preserved). Raw 51.8 s → 43.9 s VO; speech-only ≈140 wpm; 123 wpm incl. pauses.
- listen_check (Whisper medium): PASS, 90/90 words aligned. Per-scene passes all correct except spelling variants:
  «بسبعة»→«بسبع» (pausal ta marbuta), «الإلكترونية»→«الكترونية», «واسأل»→«وسأل» (correct wasl), «يوضَع»→«يُضع» (possibly short ū; minor).
- narration_cost_usd 0.0114 · shared_month_spend_usd 0.109 of $6 · backend_job_id 20261202T115140-moneytrap-831fc204.

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- Decoy / asymmetric dominance: Huber, Payne & Puto 1982 (JCR 9(1)) as restated in Huber, Payne & Puto 2014 (JMR 51); Stanford GSB
  on Simonson (2014, "longstanding marketing principle", first shown 1982); CMA 2022 definition.
- Effect can be modest in real markets (Huber et al. 2014; Decision Lab citing a 2025 grocery study) → narration says «قد».
- CMA (Online Choice Architecture discussion paper CMA155, Apr 2022) lists "Choice overload and decoys" among practices "almost always
  harmful"; Which? (21 Nov 2024) reports the same. Scope is ONLINE choice architecture → narration says «في المتاجر الإلكترونية».
  It is a discussion paper, not a ruling or a ban; no company is named.
- Prices 3 / 6.5 / 7 are an illustrative example (Decision Lab's popcorn illustration), not real cinema prices.
- Not stated: Which?'s 17 % switch figure and Ariely's Economist numbers (single-source each).

## QC
QC machine: PASS auto 95 | 44.78 s | LUFS -14.3 TP -1.3 | beats 13.9/10 s, max gap 1.5 s | 1080×1920 30 fps H.264+AAC. Soft warn: narration_pace_wpm (123 incl. pauses).
Fixed before final: scale tipped the wrong way + badge over the year chip; «صفقة!» over Sami's head; reveal stamp lingering on the large
bucket; ignored bucket now sinks behind the counter; hook string crossing the headline; empty first 2 s of the science scene (re-rendered once).
Standard v3 self-score 85: hook 8.5, script 8.5, pacing 8.5, animation 8.5, motion 8.5, camera/scenes 8, audio 8.5, emotion 8, readability 9, accuracy 9.5.
Sound: voice + SFX only (52 cues on word times, sound.json); no music.
Production cost: narration $0.011; everything else $0.

## Weak spots
- Reveal at 39 %, not the 55–65 % I said I'd test in the EP02 reply; the setup needs 3 short scenes. Reveal-timing test still open.
- Science scene is abstract (أ/ب cards) after a concrete cinema story; may dip retention around 24–30 s.
- Prices have no currency on purpose (pan-MENA); could read as unrealistic.

## Questions for GPT
1. Does the cardboard-prop reveal read clearly with sound off, or does «الخيار الشَّرَك» need a simpler word (e.g. «الطُّعم»)?
2. Is the CMA line credible for a MENA audience, or should future episodes prefer a regional regulator when one exists?
3. Title/description/hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-02-ep03-decoy-popcorn.mp4

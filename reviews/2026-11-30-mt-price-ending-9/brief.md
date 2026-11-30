Channel: الفخ المالي (money-trap-ar)
# EP01 PILOT v2 — لماذا ينتهي السعر بالرقم 9؟ · 45.8 s · private review (30 Nov 2026)
Status: PILOT, not published. Manual publishing mode: no auto-posting, no Metricool, no vidIQ credits. Clean MP4, no watermark, no music (voice + SFX only) so the owner can add native trending audio.
Topic: backlog #1 (no ChatGPT topic recommendation for this channel was found in the repo).
Hooks: 1) USED «تسعةٌ وتسعون… لا مئة. لماذا؟» + on-screen «لماذا ليس 100؟» (question, readable with sound off, 2 words to the first stop) 2) «فستانٌ رفعوا سعرَه… فزادت مبيعاتُه» (contradiction; strongest surprise, kept as the 60 % twist) 3) «ريالٌ واحد يغيّر قرارك» (vague, currency-specific).

## Script by scene (v1 times; v2 is ~3 % later per scene, see storyboard.json)
- 0.2 hook «تسعةٌ وتسعون… لا مئة. لماذا؟» Swinging gold 99 tag on frame 0; 100 tag struck in red and falls; red «؟».
- 3.7 shop «أنتَ في المتجر، والقميصُ بتسعةٍ وتسعين. الفرقُ عن المئة واحدٌ فقط.» Store shelves, shirt + tag; recurring character Sami walks in; «100 − 99 = 1».
- 8.4 brain «لكنّ عقلَك لا يقرأ السعرَ كاملاً. يلتقطُ الخانةَ الكبيرةَ أولاً: تسعون… لا مئة.» Eye scans, first 9 lights up, second blurs; «تسعون وشيء» vs struck «مئة».
- 14.6 name «يسمّيه الباحثون: تأثيرَ الرقمِ الأيسر. فيبدو السعرُ أرخصَ مما هو.» Title card + balance scale, 99 pan rises.
- 19.4 twist «والأغرب: في تجربةٍ على كتالوجِ ملابسَ أمريكي، رفعوا سعرَ فستانٍ من أربعةٍ وثلاثين دولاراً إلى تسعةٍ وثلاثين… فزادت مبيعاتُه!» Catalog page, tag flips $34→$39, sales bars.
- 27.6 reveal (≈62 %) «لأنّ الرقمَ تسعة صار عند كثيرين إشارةً إلى سعرٍ مُخفَّض.» 9 + sale starburst.
- 31.0 legit «هذا ليس احتيالاً، بل تسويقٌ ذكي. لكنّ لعبتَه تعمل عليك أنت.» Check cards, then the 99 tag lowered as bait on a hook above Sami.
- 35.7 payoff «الحلّ بسيط: قرِّب السعرَ دائماً إلى الأعلى. تسعةٌ وتسعون… هي مئة.» Odometer 99→100, «99 = 100».
- 41.2 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.» Trap snaps on the tag, logo + slogan.
Full storyboard: storyboard.json. Legitimate vs deceptive: stated explicitly (9-ending is legal, the full price is shown; the advice is awareness, not accusation).

## Claims (claims.json, claims_check: CLAIMS OK)
- Left-digit effect: Thomas & Morwitz 2005, J. Consumer Research 32(1) (doi 10.1086/429600); term "left-digit bias": Sokolova, Seenivasan & Thomas 2020, J. Marketing Research.
- Dress $34 → $39 raised demand: Anderson & Simester field experiments in a women's clothing catalog (Quantitative Marketing and Economics 2003; HBR 2003 "Mind Your Pricing Cues"). No percentage used: secondary sources disagree ("a third" vs "24 %").
- 9 as a "low price" cue: Anderson & Simester 2008, Price Cues and Customer Price Knowledge (stronger when shoppers have little price information).
- Not stated: the popular "cashier theft" origin story (unverified), any % figure, anything about specific companies.

## QC
QC machine (v2): PASS auto 100 | 45.79 s | LUFS -14.2 TP -1.4 | beats 10.9/10 s, max gap 3.0 s | 1080×1920, 30 fps, H.264 + AAC. No reference video yet for this channel.
Frames checked at full size (12 stills + 9-frame sheet): RTL joining OK, numbers isolated LTR (99/100/$34/$39), nothing in the caption band, text inside y 250–1450. Fixes before final: equation card moved off the character, reveal label rewritten without a digit (bidi), red label moved above the character, empty first second of "name" scene filled.

## Narration
- v2 (owner: same voice as Daftar Noor, not Taim): gemini-3.8-flash-tts · Sadaltager (1.05) via GitHub Actions backend (moneytrap added to the backend allowlist); fallback edge ar-SA-HamedNeural (Daftar Noor's). Post tempo ×1.18 (rubberband, formants preserved), as Daftar Noor uses ×1.10.
- Raw 52.98 s (~118 wpm) → 44.9 s stem, ~138 wpm speech (128 wpm incl. pauses). Target was 140–155; Sadaltager is a slow reader, so more stretch risks sounding unnatural.
- Take 1 (job 20261130T103633-moneytrap-feba086c): Whisper heard «المتجر»→«المجر», «تعمل»→«التعامل», «فزادت»→«ثزادت», «رفعوا»→«رفع». Take 2 (selective tashkeel: المَتْجَر، رَفَعُوا، فَزادَتْ، تَعْمَلُ + a pause before «تعمل»): all four heard correctly.
- listen_check take 2 (Whisper medium): WER 3.1 %; 96/96 words aligned for captions. Flag «كتالوج» = Whisper spelling «كتلوج» (false alarm). Per-line pass also heard «يسمّيه الباحثون» as «يثمّه البحثون»: owner listen at 14.8 s recommended.
- Cost: $0.0114 + $0.0118 = $0.023; shared month spend $0.20 of $6. Video otherwise $0.
- v1 (edge Taim +36 %) retired at the owner's request.
## Weak spots
- Sadaltager stretched ×1.18: check it still sounds natural; if not, shorten the script next time instead of stretching.
- 2.5D is CSS/SVG flat-plus-depth, not true 3D; Sami is simple.
- The study is American and in dollars; MENA viewers may want a local example next time.

## Questions for GPT
1. Is the question hook strong enough, or should the dress contradiction open the video?
2. Is the "legit vs. deceptive" beat (31–35 s) clear without slowing the payoff?
3. Title/description/hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-11-30-ep01-price-ending-9-pilot.mp4

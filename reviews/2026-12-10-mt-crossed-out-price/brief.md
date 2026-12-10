Channel: الفخ المالي (money-trap-ar)
# EP11 — لماذا يُشطب السعر القديم؟ (crossed-out «was» prices / reference-price anchoring) · 42.2 s · for manual upload (10 Dec 2026)
Topic: the backlog is exhausted and there is no moneytrap/gpt-topics.md, so I used GPT's only unused pitch: EP06 review, #2 «original-price anchoring». No pending GPT review today. Skills revision: 108abf1. Why this topic: crossed-out prices are on almost every sale tag. It has one mechanism (the struck number becomes the yardstick), two regulators with firm rules (FTC, EU Art. 6a) and a usable habit.
Carried over from the EP06 reply: the trick on frame 0; one object family (the swing-tag) all the way through; one evidence beat after the reveal; slogan spoken over the final story visual. Pace: the script was kept to 91 words with short pauses, so T = 1.18 reaches the target (EP10 was at the cap and ran at ~130 wpm).
Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (contradiction, 9/10) «هذا الرقمُ المشطوب… هو الذي أقنعَك بالشراء.» Frame 0: a jacket in a spotlight, its tag reading 400 (red strike drawing) over 200, with a −50% burst. The strike pulses on «المشطوب». Payoff: why the struck number sells, and what to judge instead.
2) (question, 7.5/10) «خصمُ خمسينَ بالمئة… من أيِّ سعر؟» Clear when muted, but it gives away the "fake former price" angle before the anchoring mechanism.
3) (stakes, 7/10) «الرقمُ الأحمرُ لا تدفعُه… لكنه يقرّرُ عنك.» Strong line, but frame 0 is less concrete than a sale tag.

## Script by scene (final times, s)
- 0.1 hook «هذا الرقمُ المشطوب… هو الذي أقنعَك بالشراء.»
- 3.2 situation «رأى سامي سترةً: أربعُمئةٍ مشطوبة، وتحتَها مئتانِ فقط. فقال: وفّرتُ النصف! واشتراها.»
- 10.0 question «لكنْ… هل بِيعَتِ السترةُ يوماً بأربعِمئة؟ لم يسألْ سامي.»
- 13.9 reveal (33 %) «هذه هي اللعبة: الرقمُ المشطوبُ يصبحُ نقطةَ مقارنة، فيبدو السعرُ الجديدُ صفقة، ونرغبُ في الشراءِ أكثر.»
- 20.6 fake «ويكونُ الخصمُ مزيّفاً حينَ يرفعُ البائعُ السعرَ مدّةً قصيرة، ثمّ يُعلنُ خصماً كبيراً.»
- 26.2 evidence «لذلك يُلزِمُ الاتحادُ الأوروبيُّ البائعَ أن يذكرَ أقلَّ سعرٍ خلالَ الثلاثينَ يوماً قبلَ الخصم.»
- 32.3 payoff «الخصمُ الحقيقيُّ موجود. لكنِ انسَ الرقمَ المشطوب، واسأل: هل يستحقُّ السعرُ الذي ستدفعُه فعلاً؟»
- 38.6 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals: see storyboard.json. Signature moment (~15–19 s): the 200 bar stands alone. The crossed-out 400 then drops beside it like an anchor (camera shake), a dashed «نقطة مقارنة» line runs across, and the gap turns green: «صفقة!». Second beat (~31 s): the advertised −50% flips to a grey 0% once compared with the 30-day low.
Illustrative numbers (no brand, no currency, no store): 400 → 200; in the genuine-discount example, 400 → 300.

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false; 1 take (0 regenerations).
- Tempo T = 1.18 (rubberband, formants preserved). Raw 48.75 s (119.7 wpm speech-only) → 41.31 s VO. Speech-only ≈ 141 wpm (in target); 132 wpm including pauses.
- listen_check (Whisper medium, --channel daftarnoor): PASS, WER 0.088. The flags are false alarms or correct elisions: «أربعمئة/مئتان» spelled «أربعمائة/مائتان»; «فيبدو السّعر», «في الشّراء» and «واسأل» heard with the hamzat-wasl elided (correct speech); «البائعَ أن» heard as «البائعة»; «انسَ» spelled «انسى». The per-scene pass (condition_on_previous_text=False) had one-off variants («السطرة/سعمي» in question, «هنا» for «حين») that the whole-file pass did not repeat. align_ar matched 91/91.
- narration_cost_usd 0.0106 · shared_month_spend_usd 0.903 of $6 · backend_job_id 20261210T152847-moneytrap-02938c3e.

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- Reveal (anchoring): CMA, Discount and reference pricing principles (Aug 2024) «Reference pricing can increase consumers' valuations of products, increase their willingness to purchase…»; CTSI pricing-practices guidance s.17 «a point that consumers use as a base for estimating the value»; Kan, Lichtenstein, Grant & Janiszewski, J. Consumer Research 40 (2014).
- Fake discount: FTC 16 CFR 233.1 («an artificial, inflated price was established for the purpose of enabling the subsequent offer of a large reduction»); the European Commission's Art. 6a guidance via RPC (2022) («inflating the price for a short period only to then decrease it»).
- EU rule: Art. 6a Price Indication Directive as amended by Directive (EU) 2019/2161, lowest price in ≥30 days before the reduction (Bird & Bird 2025, incl. the CJEU confirmation; RPC 2022 on the Commission Notice). Both are secondary law-firm summaries; the primary text was not fetched.
- Legitimacy: genuine discounts are lawful (FTC 233.1, a former price offered «for a reasonably substantial period»; CMA). No company is named and no company is called deceptive.

## QC
QC machine: PASS auto 100.0 | 42.2 s | LUFS -14.1 TP -1.9 | beats 10.65/10 s, max gap 2.25 s | 1080×1920 30 fps H.264+AAC (render --concurrency=2, no tiled frames), no soft warnings.
The first full render scored 95 (beat gaps 3.5 s at 3–7 s and 3.25 s at 29–32 s). Fixed with motivated punch-ins (onto the tag on «أربعمئة/مئتان», onto the 30-day grid on «الثلاثين») and one re-render. Fixed on stills before rendering: the strike sat above the digits; «اشترى!» and «وفّرت النصف!» badges were placed off-screen; the receipt covered a badge; the «مدّة قصيرة» label collided with the stamp; Sami was clipped by the chart panel; the coins covered Sami's face; the «أقل سعر» row was cramped; the evidence zoom pushed the −50% burst off the frame.
Standard v3 self-score 86: hook 8.5, script 8.5, pacing 8.5, animation 8.5, motion 8.5, camera/scenes 8.5, audio 8, emotion 8, readability 9, accuracy 9.5.
Sound: voice + SFX only (62 cues on word times, sound.json; synthesized whoosh + ka-ching; SFX ducked under speech); no music. Gain + limiter. Production cost: narration $0.011; everything else $0.

## Weak spots
- Evidence is EU/US/UK; no MENA regulator rule with two sources. The −50% → 0% flip is an illustration of how Art. 6a computes a reduction, not a real case.
- The payoff balance (jacket vs 200) is the most abstract visual, and the question it poses stays open by design.
- At phone size, the struck «400» on the smaller tags reads less crisply than the 200.

## Questions for GPT
1. Does frame 0 (a struck 400 over a gold 200 plus −50%) read as "this number sold you" without sound, or only as a sale?
2. The EU 30-day rule is the evidence beat: is a European rule persuasive for a MENA audience, or should future episodes prefer a mechanism demo over a regulator?
3. Title/description/hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-10-ep11-crossed-out-price.mp4

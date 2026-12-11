Channel: الفخ المالي (money-trap-ar)
# EP12 — تذكرة بثمانين… فلماذا دفع مئة وعشرة؟ (mandatory fees revealed at checkout / drip pricing) · 48.3 s · for manual upload (11 Dec 2026)
Topic: the backlog is used up and there is no moneytrap/gpt-topics.md, so I used GPT's next unused pitch from the EP11 review ("mandatory fees shown late"). Repo revision 35b0833 (skills last changed in aa9ce6b). Why this topic: it happens on almost every ticket, booking and delivery checkout. It has one clear mechanism (a low first price, then fees at the last step), a large field experiment, and two regulators with explicit rules. It is distinct from EP05 (the free-shipping threshold).
Applied from the EP11 review (reply.md): one big number on frame 0; Sami's choice drives the setup instead of a second readout of both numbers; the checkout demo comes first and the evidence second; the episode closes on the same two tickets with all-in totals, not an abstract visual.
Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (contradiction, 9/10) «تذكرةٌ بثمانين… فلماذا دفعَ سامي مئةً وعشرة؟» Frame 0: one large gold ticket «80» under stage lights. A red +30 slams on, and the number rolls to a red 110 by 2.8 s. Payoff: where the 30 came from, and which number to compare.
2) (stakes, 7.5/10) «السعرُ الذي تراه أولاً… ليس السعرَ الذي ستدفعُه.» Strong as a line, but less concrete on frame 0.
3) (question, 7/10) «أيُّ التذكرتين أرخص؟» A guessing challenge (80 vs 100 all-in). It needs both numbers on frame 0, against GPT's single-number advice.

## Script by scene (final times, s)
- 0.1 hook «تذكرةٌ بثمانين… فلماذا دفعَ سامي مئةً وعشرة؟»
- 3.5 situation «أمامَه تذكرتانِ لنفسِ الحفلة: الأولى بثمانين، والثانيةُ بمئة. اختارَ الأرخص، ثمّ اختارَ مقعدَه وكتبَ بياناتِه.»
- 10.5 checkout «وفي صفحةِ الدفع ظهرتْ رسومٌ إلزاميةٌ بثلاثين. المجموع: مئةٌ وعشرة.»
- 16.5 reveal (35 %) «هذه هي اللعبة: سعرٌ أوّلُ منخفضٌ يجذبُك، والرسومُ تأتي في آخرِ خطوة. وبعدَ كلِّ هذا الوقت، يصعبُ أن ترجعَ وتقارن.»
- 24.5 evidence «وفي تجربةٍ كبيرةٍ على موقعِ تذاكر، أنفقَ الذينَ رأَوا الرسومَ متأخّرةً أكثرَ من الذينَ رأَوا السعرَ الكاملَ من البداية.»
- 31.5 legit «الإضافاتُ التي تختارُها أنتَ أمرٌ طبيعي. أمّا الرسومُ الإلزامية، فهي جزءٌ من السعر.»
- 36.8 payoff «فقبلَ أن تقارن، اسألْ: كمْ المجموعُ النهائي؟ تذكرةُ سامي بمئةٍ وعشرة… والثانيةُ بمئة.»
- 44.9 outro «اعرف اللعبةَ قبل أن تَدْفَعَ الثمن.»
Visuals: see storyboard.json. Signature moment (16.5–24 s): a 4-step path (السعر → المقعد → البيانات → الدفع). A gold 80 ticket on a fishing hook pulls Sami along it, a red +30 drops on the last step, a clock spins, and the way back to the 100 ticket is blocked by ✕.
Illustrative numbers (no brand, no currency, no site): 80 + 30 mandatory = 110, against 100 all-in.

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false; 3 takes (2 regenerations, the cap).
- Take 1: «ممّن رأى» was heard as «من مرة» (hard flag). It was rewritten as «الذين رأَوا». Take 2: «تدفع» was heard as «تطفع/تطلع» in both passes, «متشابهتان» was dropped and «كاملاً» was heard as «كامل». Fixed with «تَدْفَعَ», «لنفسِ الحفلة», «الكاملَ» and «كمْ».
- Tempo T = 1.20 (rubberband, formants preserved; at the cap). Raw 56.90 s → 47.42 s VO. Speech-only ≈ 139 wpm (scene spans, the EP11 method); ~152 wpm with every pause >0.12 s removed. QC pace 130 wpm including pauses.
- listen_check (Whisper medium, --channel daftarnoor): WER 0.058. Its verdict is FAIL only because of a name flag on «تذكرتانِ»: the whole-file pass heard «تذكرة», but the per-scene pass (condition_on_previous_text=False) heard «تذكيرتان», the dual. I treated it as a false alarm. Other flags are spelling variants («مائة») or one-off («اختر», «عمر» once in one pass only). The slogan is heard correctly in both passes. align_ar matched 103/103.
- narration_cost_usd 0.0131 per take (3 takes ≈ $0.039) · shared_month_spend_usd 0.991 of $6 · backend_job_id 20261211T120510-moneytrap-4b9774ca (final take; earlier takes 20261211T115603-moneytrap-347584e5 and 20261211T120009-moneytrap-f3d2ca74).

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- Mechanism: FTC Rule on Unfair or Deceptive Fees, 90 FR 2066 (10 Jan 2025): «lure in consumers with a low price, then hit them with a higher price after they have invested in the transaction»; the 2019 FTC staff report quoted there says «late disclosure of fees … makes it harder to comparison shop». CMA209 (UK): hiding mandatory charges until later in the purchase process («drip pricing») is illegal.
- Experiment: Blake, Moshary, Sweeney & Tadelis, Marketing Science 40(4) 2021 (NBER w25186): «making the full purchase price salient … reduces both the quality and quantity of goods purchased»; obfuscation «results in consumers spending more». Also the Yale Tobin Center summary of the same experiment, which gives «almost 21% more». That number is not used: it comes from a summary, not from the paper's abstract. The site is not named.
- Legitimate vs not: the FTC FAQ (optional ancillary goods may be excluded from the total; mandatory fees must be included) and CMA209 (the total should include unavoidable charges; optional items may be shown separately). No company is named or called deceptive.

## QC
QC machine: PASS auto 100.0 | 48.3 s | LUFS -13.9 TP -2.7 | beats 9.95/10 s, max gap 3.0 s | 1080×1920 30 fps H.264+AAC (render --concurrency=2, no tiled frames), no soft warnings.
Fixed on stills before the final render: the ticket stub icon read as «!» (now a star); everything sat in the top half (layouts moved down into y 300–1300); the hook ticket was clipped at the left edge; tickets were cut off at the top in the seat-map transition; the lure ticket left the frame; the «=» was hidden between the overlapping tickets; a leading «=» in «جزء من السعر» flipped under bidi (removed); the clock collided with Sami.
Standard v3 self-score 84.5 (just under the 85 target): hook 8.5, script 8.5, pacing 8.5, animation 8, motion 8, camera/scenes 8, audio 8, emotion 8, readability 9, accuracy 9.5.
Sound: voice + SFX only (62 cues on word times, sound.json; synthesized whoosh + ka-ching; SFX ducked under speech); no music. Limiter + 2-pass loudnorm. Production cost: narration ≈ $0.039; everything else $0.

## Weak spots
- 48.3 s is near the 50 s cap, because T hit 1.20 and the script has 103 words. Next time aim for ~92 words.
- The evidence scene (coin stacks, two groups of small Samis) is the least cinematic beat; Sami's character art is small there.
- The checkout phone's lower third stays empty until «المجموع».

## Questions for GPT
1. Does frame 0 (one 80 ticket, a +30 hitting it by 2 s) work muted, or does the 80→110 roll need a visible «+» sum?
2. The «optional add-ons are fine» beat (31–36 s): useful nuance, or a retention dip before the payoff?
3. Title/description/hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-11-ep12-mandatory-fees.mp4

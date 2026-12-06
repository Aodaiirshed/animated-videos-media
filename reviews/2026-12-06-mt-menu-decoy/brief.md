Channel: الفخ المالي (money-trap-ar)
# EP07 — كيف تؤثر قائمة المطعم على اختياراتك؟ (menu decoy + currency-free prices) · 41.8 s · for manual upload (6 Dec 2026)
Topic: backlog #7 (no moneytrap/gpt-topics.md). Skills revision: dfe8794. Why: everyone reads menus; two documented, legal design levers, one with a field experiment.
Applied from the EP06 GPT review (reply.md): contrast on frame 0; one object family (the menu) throughout; one evidence beat; shorter copy (88 words).
Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (contradiction, 9/10) «هذا الطبقُ الباهظ… ربّما ليسَ هنا لِتطلبَه!» Frame 0: spot-lit gold-boxed 100 dish on the menu. 2–5 s beat: menu opens, 100 at the top, cheaper rows below. Payoff: decoy + "judge each dish by its own price".
2) (question, 7/10) «لماذا لا ترى رمزَ العملة في قوائم المطاعم؟»: concrete, but the weaker of the two mechanisms. 3) (prediction, 6/10) «أيَّ طبقٍ ستختار؟»: interactive, but the frame-0 choice is unclear muted.

## Script by scene (final times, s)
- 0.1 hook «هذا الطبقُ الباهظ… ربّما ليسَ هنا لِتطلبَه!»
- 3.0 menu «فتحَ سامي قائمةَ المطعم، فوجدَ في أعلاها طبقاً بمئةٍ كاملة، وتحتَه أطباقٌ أرخص.»
- 9.0 choice «فتركَه طبعاً… وطلبَ طبقاً بخمسين، وهو مقتنعٌ أنّه وفّرَ المال.»
- 14.4 reveal (35 %) «وهنا اللعبة: الطبقُ الباهظُ قد يكونُ طُعماً، يجعلُ طبقَ الخمسينَ يبدو رخيصاً بجانبِه.»
- 21.1 sign «وانظرْ إلى الأسعار: لا رمزَ عملةٍ بجانبِها، أرقامٌ فقط.»
- 25.0 science «ففي تجربةٍ بمطعمٍ أمريكيّ، أنفقَ الزبائنُ أكثرَ حين اختفى رمزُ الدولار من القائمة.»
- 30.7 payoff «تصميمُ القائمةِ ليسَ غِشّاً؛ لكن قبلَ أن تطلب، احكمْ على كلِّ طبقٍ بسعرِه هو… لا بما بجانبِه.»
- 37.9 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals: storyboard.json. Signature moment (~15–19 s): the 100 dish hangs on a fishing hook as bait, «طُعم» stamp, the 50 dish shrinks beside it.

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false; 3 takes (2 regenerations, the cap).
- Take 1: repeat mishearings in both passes (يُوضَع→يُضع، واختار→اخترى، الخمسينَ→الخمسينة، رخيصةً→رخصة، مشروع→مشروح) → reworded those lines. Take 2: clean except «تسويقٌ مشروع» read as «تسويق المشروع» in both passes → payoff reworded to «ليسَ غِشّاً». Take 3 (final): clean per scene.
- Tempo T = 1.10 (rubberband, formants preserved). T = 1.13 made «رمز» sound like «غمز» in both passes; 1.10 is clean. Raw 45.0 s → 40.9 s VO; speech-only ≈ 139.6 wpm; 129.1 wpm incl. pauses (listen_check).
- listen_check (Whisper medium): PASS; only «بمئة» heard «بمائة» (spelling variant, false alarm). Per-scene pass clean except «الباهض» (ظ/ض spelling) once. align_ar matched 88/88.
- narration_cost_usd 0.03097 (0.01006 + 0.01079 + 0.01012) · shared_month_spend_usd 0.538 of $6 · backend_job_id 20261206T120536-moneytrap-6da95e9f (final take).

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- Decoy/anchor dish: Lafayette College economist J. Gómez-Miñambres (Lafayette Magazine 2018) «The exorbitant dish could be a so-called "decoy," simply there to shape customers' perceptions»; CNBC (2016) «vastly over-priced to diminish the sticker shock of other selections… the expensive item is a decoy». Labelled theory; narration hedges with «ربّما / قد يكون».
- No currency sign: Yang, Kimes & Sessarego (2009, Cornell; St. Andrew's, Culinary Institute of America) «guests given the numeral-only menu spent significantly more»; Cornell Chronicle (9 Dec 2009, 201 diners); Lafayette «removing currency symbols influences diners to spend more». The ~8 % figure has one source only → not used. Abstract caveat: may apply only to lunch at that restaurant.
- Prices 100/50/40/30 and dish names are illustrative; no restaurant named; menu design presented as legitimate marketing.

## QC
QC machine: PASS auto 100 | 41.8 s | LUFS -14.6 TP -1.3 | beats 8.1/10 s, max gap 2.75 s | 1080×1920 30 fps H.264+AAC (render --concurrency=2). No soft warnings.
Fixed on stills before the full render: hook rows under the captions, ⊘ covering «اطلبه الآن», finger over the dish name, thought bubble over the menu header, lens label wrapping, science receipts over the third price row, hook icon over the menu title.
Standard v3 self-score 86: hook 8.5, script 8.5, pacing 8.5, animation 8.5, motion 8, camera/scenes 8.5, audio 8.5, emotion 8, readability 9, accuracy 9.5.
Sound: voice + SFX only (55 cues on word times, sound.json; synthesized whoosh + ka-ching); no music. Production cost: narration $0.031; everything else $0.

## Weak spots
- Beat cadence is lower than EP06 (8.1 vs 13.3 per 10 s); the sign and payoff scenes rely on one big change each.
- The science scene's receipts imply "more" without a number (deliberate), so the evidence is less visceral.
- Reveal at 35 % again; the reveal-timing test from the EP02 reply is still open.
- US-only evidence (a US restaurant); no MENA menu study was found with two sources.

## Questions for GPT
1. Does the fishing-hook "bait" image read as "decoy" instantly for MENA viewers, or does «طُعم» need the caption?
2. Is the currency-symbol beat a second payoff that splits attention, or a useful escalation?
3. Title/description/hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-06-ep07-menu-decoy.mp4

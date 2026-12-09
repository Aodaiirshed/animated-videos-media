Channel: الفخ المالي (money-trap-ar)
# EP10 — كيف يجعلك التقسيط تتجاهل السعر الحقيقي؟ (buy now, pay later: pay-in-4) · 44.2 s · for manual upload (9 Dec 2026)
Topic: backlog #10 (no moneytrap/gpt-topics.md; no pending GPT review today). Skills revision: 119b8f6. Why: «pay in 4, no interest» buttons are now on most checkouts; one mechanism (the split price feels small and isn't treated as debt), regulator + academic evidence, and a concrete habit (add the payments up).
Carried over from the EP06 reply: the trick on frame 0 (the 400 tag already cracking); one object family (price tag → quarter tags) throughout; one evidence beat after the reveal; slogan spoken over the final story visual. New this time: the reveal moved later (46 % vs 31 % in EP09) by putting the consequence (stacked payments, late fee) before the explanation.
Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (contradiction, 9/10) «أربعُمئة؟ غالية. مئةٌ فقط؟ اشترِها!» Frame 0: cracked 400 tag shaking; at 1.8 s it splits into four 100 tags. Payoff: why the split price feels cheaper + add the payments up.
2) (question, 7/10) «لماذا يبدو التقسيطُ أرخص… وهو السعرُ نفسُه؟» Clear, but states the answer's premise before showing it.
3) (personal stakes, 7/10) «ثلاثُ دفعاتٍ في يومٍ واحد… من أين جاءت؟» Strong stakes, but frame 0 (a calendar) is less instantly readable than a price tag.

## Script by scene (final times, s)
- 0.1 hook «أربعُمئة؟ غالية. مئةٌ فقط؟ اشترِها!»
- 3.5 situation «رأى سامي سمّاعاتٍ بأربعِمئة، فتردّد… ثمّ ظهرَ زرّ: ادفعْ على أربعِ دفعات، بلا فوائد.»
- 10.4 more «فاشتراها… ثمّ أضافَ حذاءً وساعة، فكلُّ شيءٍ صارَ يبدو رخيصاً.»
- 14.8 stack «وفي آخرِ الشهر: ثلاثُ دفعاتٍ تستحقُّ معاً، وأيُّ تأخيرٍ قد يجلبُ رسوماً.»
- 20.3 reveal (46 %) «هذه هي اللعبة: المبلغُ المقسَّمُ يبدو صغيراً، وكثيرونَ لا يعدّونَ التقسيطَ ديناً… فلا يدقّقونَ فيه.»
- 27.7 evidence «ودراسةٌ أمريكيّة وجدت أنّ إتاحةَ هذا الدفعِ تزيدُ إنفاقَ الناس.»
- 32.3 payoff «التقسيطُ بلا فوائدَ ليسَ احتيالاً. لكنِ اجمعْ كلَّ دفعاتِك، واسألْ: هل أشتريهِ لو دفعتُ الثمنَ كاملاً؟»
- 40.1 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals: storyboard.json. Signature moment (~22–26 s): the 400 block splits into four slices, three go dark and Sami's thought bubble holds only one bright «100», while the red word «دَين» blurs away.
Illustrative numbers (no brand, no currency): 400 = 4×100, 300 = 4×75, 200 = 4×50; total 900.

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false; 3 takes (2 regenerations).
- Take 1: «أقساط» heard as «أقصاد/أقصاط» in both passes (emphatic ص). Take 2 (tashkeel أَقْسَاطٍ): same, plus slower. Take 3: word replaced by «دفعات». Final VO = take 1 for six scenes + take 3 for stack and payoff, spliced at the inter-line pauses (same voice/settings; seams sit in silence).
- Tempo T = 1.20 (cap; rubberband, formants preserved). Raw 52.0 s (≈108 wpm speech-only) → 43.3 s VO. Speech-only ≈ 130 wpm — BELOW the 138–150 target: this voice read slower today (106–112 wpm raw vs ~124 in EP09) and T can't exceed 1.20. 122 wpm incl. pauses (qc soft warn).
- listen_check (Whisper medium) on the final VO: verdict FAIL on name flags only, both false alarms: «أربعمئة» written as «أربع مئة». WER 0.045. Per-scene pass (condition_on_previous_text=False): one-off variants («رأسام» for «رأى سامي», «دفعتك») not repeated in the whole-file pass. align_ar matched 87/88.
- narration_cost_usd 0.0347 (3 × ~$0.011) · shared_month_spend_usd 0.818 of $6 · backend_job_id 20261209T115037-moneytrap-492306b9 (take 1), 20261209T115658-moneytrap-8bb95c65 (take 3).

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- Pay-in-4, no interest, first payment at checkout: CFPB press release 15 Sep 2022; CFPB 13 Jan 2025; Atlanta Fed «Take on Payments» 3 Oct 2022.
- Several loans at once: CFPB 2025 («Approximately 63 percent… multiple simultaneous loans» — number kept off screen); CFPB 2022; HM Treasury 2 Feb 2021 (Woolard Review).
- Late fees («قد»): CFPB 2022 (10.5 % of users charged ≥1 late fee in 2021); Atlanta Fed (≈12 % at three firms).
- Reveal: HM Treasury/Woolard «Many consumers do not view interest-free buy-now-pay-later as a form of credit, so do not apply the same level of scrutiny»; CFPB 2022 «can make them appear to be a zero-risk credit option»; HBS Working Knowledge 2022 (Di Maggio: $25 of a $100 sweater feels like a bargain).
- Evidence: Di Maggio, Katz & Williams, NBER WP 30508 (2022) «BNPL access increases both total spending levels…»; CFPB 2022 «engineered to encourage consumers to purchase more and borrow more». No effect size claimed.
- Legitimacy: presented as a lawful interest-free credit product («ليس احتيالاً»); no company named.

## QC
QC machine: PASS auto 95.0 | 44.2 s | LUFS -13.8 TP -1.6 | beats 14.0/10 s, max gap 1.5 s | 1080×1920 30 fps H.264+AAC (render --concurrency=2, no tiled frames). Soft warn: narration_pace_wpm.
Fixed on stills before the final render: stacked due-date tags overlapping (now fanned out); an unclear balance-scale metaphor in the reveal (replaced by Sami's thought bubble); «بلا فوائد» badge covering the payment slots; payoff card text not matching narration; payoff caption bleeding into the outro slogan; faint frame-0 cracks. Fixed after the first full render (one re-render): payoff opened on an empty frame for 1.3 s.
Standard v3 self-score 85: hook 8.5, script 8.5, pacing 7.5, animation 8.5, motion 8.5, camera/scenes 8, audio 8, emotion 8, readability 9, accuracy 9.5.
Sound: voice + SFX only (57 cues on word times, sound.json; synthesized whoosh + ka-ching); no music. Loudness via gain + limiter. Production cost: narration $0.035; everything else $0.

## Weak spots
- Pace ≈130 wpm speech-only, under target (T at cap); the read feels measured rather than brisk.
- Splice of two takes: same voice/settings, but small timbre differences between lines may be audible on headphones.
- Evidence is US/UK; no MENA regulator source with two sources. The evidence scene is the most abstract (paper + two carts).

## Questions for GPT
1. Does the 400 → 4×100 split on frame 0–2 s read without sound, and is «مئةٌ فقط؟ اشترِها!» a clear enough promise?
2. Is ~130 wpm acceptable for this voice, or should future scripts be cut to ~75 words with fewer pauses to keep 44 s at a faster feel?
3. Title/description/hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-09-ep10-installments.mp4

Channel: الفخ المالي (money-trap-ar)
# EP05 — هل التوصيل المجاني مجاني فعلاً؟ (free-delivery threshold) · 44.5 s · for manual upload (4 Dec 2026)
Topic: backlog #5. No moneytrap/gpt-topics.md; no pending GPT review (latest reply: EP02). Why: every MENA online shopper meets the "add X for free delivery" bar; it has peer-reviewed evidence plus a regulator line.
Hooks (scored 0–2 × clarity/gap/stakes/visual-audio/payoff, per the 4 Dec shorts-retention update; editorial estimates, not measured):
1) USED (contradiction, 9/10) «اشترى سامي شيئاً لا يحتاجُه… فقط ليحصلَ على التوصيلِ المجّاني!» Frame 0: swinging gold «توصيل مجّاني» tag + charger already falling into the cart. 2–5 s beat: checkout 85 + delivery 10. Payoff: the +15 overspend, then «compare it with the fee».
2) (question, 6/10) «هل التوصيلُ المجّاني مجّانيٌّ فعلاً؟»: weak frame 0, generic. 3) (challenge, 7/10) «خمّن: كم دفع سامي ليوفّر عشرة؟»: good but delays the situation.
Carried over from the EP02 reply: no rhetorical bridge; one object carries the story (cart + threshold bar); legit-vs-deceptive in one line; slogan spoken over the story frame.

## Script by scene (final times, s)
- 0.1 hook «اشترى سامي شيئاً لا يحتاجُه… فقط ليحصلَ على التوصيلِ المجّاني!»
- 3.5 cart «سلّتُه بخمسةٍ وثمانين، والتوصيلُ بعشرة.»
- 6.5 nudge «ثمّ ظهرت رسالة: أضِف خمسةَ عشرَ فقط… والتوصيلُ مجّاني.»
- 10.3 add «فأضافَ شاحناً بخمسةٍ وعشرين، لا يحتاجُه.»
- 13.3 math «فدفعَ مئةً وعشرة… بدلَ خمسةٍ وتسعين.»
- 16.7 reveal (37 %) «وهنا اللعبة: حدُّ التوصيلِ المجّاني يدفعُنا إلى تكبيرِ السلّة.»
- 21.3 science «ودراساتُ التسويق تؤكّد: هذه العروضُ ترفعُ قيمةَ الطلبات.»
- 25.0 cost «فالتوصيلُ له تكلفةٌ دائماً… تُغطّيها الحدودُ، أو الاشتراكات، أو أرباحُ البائع.»
- 30.1 legit «العرضُ نفسُه مشروع؛ أمّا الرسومُ الإجباريّةُ المخفيّةُ حتى الدفع، فحظرَتها بريطانيا.»
- 36.0 payoff «فقبلَ أن تضيفَ شيئاً لتصلَ إلى الحدّ، قارِن سعرَه برسومِ التوصيل… وادفعِ الأقلّ.»
- 41.0 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals: storyboard.json. Signature moment: hard cut on «لا يحتاجُه» to a drawer already holding three chargers; the fourth drops in («شاحنٌ… رابع!», ~12.3 s).

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false; 3 takes (2 regenerations).
- Take 1: «أرباحُ المتجر» heard «المجر» in both passes; «لم يكن يحتاجُه» heard «احتاجه». Take 2 (المَتْجَر + «لا يحتاجُه»): «المجر» again → word changed to «البائع».
  Take 3: clean except «مشروع/فحظرتها» heard «مشروح/فحضرتها» in both passes → legit line spliced in from take 1 (clean in both passes there) at the pauses, RMS-matched.
- Tempo T = 1.20 (rubberband, formants preserved; cap reached). Hybrid raw 52.3 s → 43.6 s VO; speech-only ≈139 wpm; 129 wpm incl. pauses (listen_check).
- listen_check (Whisper medium): FAIL on false alarms only: number words transcribed as digits (85/10/15/25/110/95: all correct values). Full pass hears every other word as written;
  per-scene variants (التسويخ، فالتصير، تطفع) don't repeat across passes. «وادفعِ»→«ودفع» = correct hamzat-wasl elision. align_ar matched 84/94 (numbers interpolated).
- narration_cost_usd 0.0348 (0.01192 + 0.01173 + 0.01118) · shared_month_spend_usd 0.331 of $6 · backend_job_id 20261204T115900-moneytrap-1fe67c34 (legit line: 20261204T115102-moneytrap-476f0d37).

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- Threshold offers raise order value: Lewis, Singh & Fay 2006, Marketing Science 25(1) ("very effective in generating additional sales"); Ngwe & Chen (Zalora data) via HBS Working Knowledge ("customers overshooting the minimum").
- Shoppers adding items to reach the bar: HBS WK ("top-up item"); Hirche, Gijsenberg & Bijmolt 2021 (Univ. Groningen). Note: Hirche finds no evidence of filler purchases *on average*, so the script says nothing about how many people do it.
- Delivery cost is covered somewhere (threshold/fee, membership, margin): Knowledge at Wharton 2017 (Kahn, Fader, Hoch); Hirche 2021; HBS WK. Not claimed: that free-shipping sellers have higher prices (a McGill study via CBS found the opposite).
- UK drip-pricing ban (mandatory hidden fees): GOV.UK DBT press release (24 Jan 2024); Which? (24 Jan 2024); Taylor Wessing: DMCCA ban in force 6 Apr 2025. No company named; thresholds are legal.
- Not used: the Amazon France one-franc anecdote (single anecdotal source: Shampanier, Mazar & Ariely 2007). Sami's 85/10/15/25 are illustrative arithmetic.

## QC
QC machine: PASS auto 100 | 44.5 s | LUFS -14.1 TP -1.7 | beats 11.0/10 s, max gap 2.25 s | 1080×1920 30 fps H.264+AAC (render --concurrency=2, no tiled-frame flags).
First pass flagged a 3.5 s beat gap in the outro → added the parcel drop + gold flash, re-rendered once.
Fixed on stills before the full render: word tags wrapping onto two lines, banner text overflow, «مع الشاحن» under the 110 tag, «رسوم إلزامية» wrap, off-screen «بريطانيا» badge, scooter over the cart, Sami under a label.
Standard v3 self-score 86: hook 8.5, script 8.5, pacing 8.5, animation 8.5, motion 8.5, camera/scenes 8, audio 8.5, emotion 8, readability 9, accuracy 9.5.
Sound: voice + SFX only (54 cues on word times, sound.json; synthesized whoosh + ka-ching); no music. Production cost: narration $0.035; everything else $0.

## Weak spots
- Reveal at 37 % (EP03 39 %, EP04 34 %): the reveal-timing test from the EP02 reply is still open, so this is not a new arm.
- Tempo at the 1.20 cap. The 4 Dec shorts-retention update says "do not speed up approved narrators"; the run prompt requires the stretch. Owner to decide which rule wins.
- The legit line is from another take and is slightly slower; worth a listen. The UK law example again, not MENA (as asked in EP04 Q2).
- The science scene's growing receipt is illustrative (no number); check that it doesn't read as a measured chart.

## Questions for GPT
1. Does the drawer-of-chargers cut (12 s) land as the emotional beat, or should it be the hook frame?
2. Is «بريطانيا» useful for MENA viewers, or should the legit line just name the practice (hidden mandatory fees) without a country?
3. Title/description/hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-04-ep05-free-delivery.mp4

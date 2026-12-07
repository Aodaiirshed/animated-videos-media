Channel: الفخ المالي (money-trap-ar)
# EP08 — كيف تربح التطبيقات المجانية؟ (ads + attention/data, in-game virtual currency) · 45.4 s · for manual upload (7 Dec 2026)
Topic: backlog #8 (no moneytrap/gpt-topics.md; no pending GPT review today). Skills revision: 6bd8992. Why: almost every viewer has a free app/game; two mechanisms, one regulator-backed (EU CPC principles on virtual currencies).
Carried over from the EP06 reply: contrast on frame 0 (the free tag + coins already leaving the phone); one object family (the phone/game) throughout; one evidence beat per mechanism; slogan spoken over the final story visual.
Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (contradiction/question, 9/10) «تطبيقٌ مجّاني… مَن يدفعُ ثمنَه إذن؟» Frame 0: app-store page with a swinging «مجاني» tag, coins already flowing out of the phone toward a red ؟. 2–5 s: Sami downloads and plays daily, wallet stays 0. Payoff: ads/data + the gem shop, convert gems to money.
2) (extraordinary fact, 7/10) «لم يدفعْ سامي فلساً… لكنَّه دفع.» Strong line, but frame 0 can't show "paid without paying" muted.
3) (prediction, 6/10) «مئةٌ وخمسونَ جوهرة… كم تساوي بالمال؟» Interactive, but it skips the ads half and needs the rate first.

## Script by scene (final times, s)
- 0.1 hook «تطبيقٌ مجّاني… مَن يدفعُ ثمنَه إذن؟»
- 2.7 download «نَزَّلَ سامي لعبةً مجّانيّة، يلعبُها كلَّ يوم، ولم يدفعْ فلساً واحداً.»
- 7.4 ads «لكنْ بينَ كلِّ مرحلةٍ وأخرى… إعلان. والمُعلِنُ يدفعُ للتطبيقِ مقابلَ انتباهِك.»
- 13.7 data «وقد تُجمَعُ معلوماتٌ عنك، لتظهرَ لك إعلاناتٌ تناسبُ اهتماماتِك.»
- 17.9 reveal (39 %) «أمّا الطريقُ الثاني فأذكى: سوقٌ داخلَ اللعبة، لا يبيعُ بالمال… بل بالجواهر.»
- 23.8 gems «تشتري الجواهرَ مرّةً، ثمّ تُنْفِقُها شيئاً فشيئاً، فيصعبُ أن ترى السعرَ الحقيقي.»
- 29.8 rule «ولهذا طلبتْ هيئاتُ حمايةِ المستهلكِ في أوروبا عرضَ السعرِ بالمالِ الحقيقيِّ أيضاً.»
- 35.5 payoff «المجّانيُّ ليسَ خدعة، بل نموذجُ عمل. لكن قبلَ زرِّ الشراء، حوِّلِ الجواهرَ إلى مال.»
- 41.8 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals: storyboard.json. Signature moment (~22–23 s): every cash price tag in «سوق اللعبة» flips (3D) into a gem price, with a gem burst. Illustrative rate on screen: 500 gems = 20 (so 150 = 6, 75 = 3, 50 = 2); no currency symbol, no real app.

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false; 3 takes (2 regenerations, the cap).
- Take 1: «مَتْجَر»→«مجر» and «تنفقها»→«تنفيقها» in both passes → tashkeel added. Take 2: «مَتْجَر» still «مجر», «فمَن»→«ثمن» in both → reworded to «سوق» and «مَن… إذن». Take 3: clean except «فلساً»→«في لسان» and «نموذجُ عمل»→«نموذج وعمل» in both passes.
- Final VO = take 3 with the identical-text scenes «download» and «payoff» from take 1 and «rule» from take 2 (both clean in both passes; take 3's «أوروبا» was heard «أوروبطة» after stretching). Same voice/settings, loudness matched (−16.3 vs −16.4 LUFS); no extra API call.
- Tempo T = 1.20 (cap; rubberband, formants preserved). Raw 53.4 s → 44.5 s VO. Speech-only ≈ 133.5 wpm, below the 138–150 target: this run's takes read at ~111–112 wpm raw (EP07: ~127), and T can't exceed 1.20. 125.4 wpm incl. pauses (listen_check).
- listen_check (Whisper medium): verdict FAIL on one name flag only: «لعبةً» heard «لعبات» (tanween -tan) in the whole-file pass; per-scene passes hear «لعبة» → false alarm. «إذن/إذاً» spelling variant. Per-scene pass otherwise clean. align_ar matched 93/93.
- narration_cost_usd 0.03447 (0.01136 + 0.01156 + 0.01155) · shared_month_spend_usd 0.634 of $6 · backend_job_id 20261207T120122-moneytrap-00d12ce0 (take 3; take 1 20261207T115120-moneytrap-7a4f0bf8, take 2 20261207T115705-moneytrap-d425c7bc).

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- Free apps earn from ads / in-app purchases: Apple Developer "Choosing a business model" («Free with display advertising… you earn revenue when presenting them»; freemium «optional in-app purchases»); FTC "Understanding Mobile Apps" («Some sell advertising space… so they distribute the app for free»); AARP «Advertisers often pick up the tab».
- Data → targeted ads (hedged «قد»): FTC consumer guide («provide location data to ad networks… to target ads based on your interests»); FTC staff report, Sep 2024 («mass collection of user data to monetize, especially through targeted advertising»); Mintz summary.
- Virtual currency hides real cost: Norwegian Consumer Council "Getting played" 2024 («difficult to keep track of how much money one is spending») and 2022 loot-box report («layers of virtual currencies to mask or distort real-world monetary costs»).
- EU ask: European Commission (3 Jun 2025) on the CPC Network Key Principles adopted March 2025 («clear and transparent pricing»; «avoiding practices hiding the costs»); Bird & Bird («must show both in-game currency and real-world currency»). Narration says «طلبت» (asked), not «ألزمت»: the principles are guidance.
- No company named; free apps presented as a legitimate business model.

## QC
QC machine: PASS auto 100 | 45.4 s | LUFS -13.9 TP -1.7 | beats 10.2/10 s, max gap 2.5 s | 1080×1920 30 fps H.264+AAC (render --concurrency=2). No soft warnings (first render had a 3.75 s gap in «gems» → added counter punch/item flash per spend).
Fixed on stills before the full render: data chips stacking on one spot, gem-cost labels under the badge, outro tag over the logo/coin pipe, noisy gem burst, payoff badge wording; chest price made consistent with the on-screen rate (75 gems = 3).
Standard v3 self-score 85.5: hook 8.5, script 8.5, pacing 8, animation 8.5, motion 8.5, camera/scenes 8.5, audio 8.5, emotion 8, readability 9, accuracy 9.5.
Sound: voice + SFX only (60 cues on word times, sound.json; synthesized whoosh + ka-ching); no music. Production cost: narration $0.034; everything else $0.

## Weak spots
- Pace 133.5 wpm speech-only (below 138–150) because Gemini read slower today and T is capped at 1.20.
- Composite VO from 3 takes: joins are at scene pauses, but intonation may differ slightly between takes (download/payoff/rule).
- Reveal at 39 % again (the reveal-timing test is still open). Two mechanisms in one short; the data beat is brief (4 s).
- Evidence is US/EU; no MENA regulator source found with two sources.

## Questions for GPT
1. Does «مَن يدفعُ ثمنَه إذن؟» over a coin pipe read as a promise of "you pay", or as vague?
2. Two mechanisms (ads/data + gems): would one mechanism per episode retain better? Worth an arm?
3. Title/description/hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-07-ep08-free-apps.mp4

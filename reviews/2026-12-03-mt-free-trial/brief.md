Channel: الفخ المالي (money-trap-ar)
# EP04 — التجربة المجانية التي تتحوّل إلى اشتراك (free trial → auto-renewal) · 43.7 s · for manual upload (3 Dec 2026)
Topic: backlog #4 «كيف تجعلك التجربة المجانية تدفع المال؟». No moneytrap/gpt-topics.md exists; no pending GPT review (latest reply: EP02).
Why: everyday, universal (streaming/apps across MENA), and it has a field experiment with a twist (auto-renew cost the publisher subscribers long-term).
Hooks: 1) USED «بطاقةُ سامي تُخصَمُ كلَّ شهر… وهو لم يشترِ شيئاً!» (contradiction; frame 0 = shaking gold card + «-9.99 تمّ الخصم» notifications)
2) «لماذا تطلب منك التجربةُ المجانيّةُ رقمَ بطاقتك؟» (question, weaker visual) 3) «الشهرُ المجّاني له ثمن… لكنّه يأتي متأخراً.» (abstract, no person).
Carried over from the EP02 reply: no rhetorical bridge; one object (the card) carries the story; legit-vs-deceptive in one line (law scene); slogan spoken over the story frame.

## Script by scene (final times, s)
- 0.1 hook «بطاقةُ سامي تُخصَمُ كلَّ شهر… وهو لم يشترِ شيئاً!»
- 3.9 signup «قبلَ شهرين، رأى عرضاً: شهرٌ مجّانيٌّ كامل… فقط أدخِل بطاقتَك.»
- 8.6 forget «شاهدَ حلقتين، ثمّ نسيَ الأمرَ تماماً.»
- 11.3 charge «انتهى الشَّهرُ، فتحوّلتِ التَّجربةُ وحدَها إلى اشتراكٍ مدفوع.»
- 15.0 reveal (34 %) «وهنا اللعبة: التجديدُ التلقائيُّ لا يحتاجُ موافقتَك ليستمرّ… يكفي أن تنسى.»
- 20.5 science «في تجربةٍ على أكثرَ من مليونِ قارئٍ لصحيفةٍ أوروبيّة، ظلَّ كثيرون يدفعون لاشتراكٍ لم يريدوه.»
- 26.2 twist «والمفاجأة: خسرتِ الصحيفةُ مشتركين على المدى البعيد.»
- 29.5 law «وفي أمريكا، يُلزِمُ القانونُ الشركاتِ بشروطٍ واضحة… وإلغاءٍ سهل.»
- 34.5 payoff «فحين تبدأ تجربةً مجّانيّة، ضع تذكيراً قبل نهايتها، وراجِع كشفَ بطاقتك.»
- 39.8 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals per scene: storyboard.json. Signature moment: the gold «مجّاني» tag flips by itself into a red «مدفوع» tag (12.4–13 s).

## Narration
- Model gemini-3.8-flash-tts · voice Sadaltager (speed 1.05) via GitHub Actions backend; fallback_used: false; 3 takes (2 regenerations).
- Take 1: «نسيَ التطبيقَ» heard as «نسيت تطبيق» → line changed to «نسيَ الأمرَ». Take 2: «انتهى الشهر/التجربة» heard without the article → shadda added
  (الشَّهرُ، التَّجربةُ). Take 3 fixed that but «وإلغاءٍ سهل» was heard as «إنسال» twice, so the law line was spliced in from take 2 (clean in both passes) at the pauses.
- Tempo T = 1.18 (rubberband, formants preserved). Hybrid raw 50.5 s → 42.8 s VO; speech-only ≈139 wpm; 129 wpm incl. pauses (listen_check).
- listen_check (Whisper medium) verdict FAIL on false alarms only: «لايحتاج» (spacing) and the whole twist line dropped by the full-take ASR pass; the per-scene pass
  (perscene.json) hears every scene correctly and align_ar matched 90/92 words. Remaining variants: «يشترِ»→«يشتري», «لاشتراكٍ لم»→«الاشتراك اللم» (correct idghām).
- narration_cost_usd 0.0336 (3 takes: 0.0112 + 0.0117 + 0.0106) · shared_month_spend_usd 0.237 of $6 · backend_job_id 20261203T155855-moneytrap-39c4f3b9 (law line: 20261203T155415-moneytrap-55d2feb9).

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- Trials roll into paid plans unless cancelled: FTC consumer advice (2024) "If you don't cancel on time, you'll probably be charged"; UK DBT response on the DMCC subscription regime (Apr 2026); White & Case (Apr 2026).
- Inertia / paying for unwanted subscriptions: Miller, Sahni & Strulov-Shlain field experiment with a large European newspaper (>1 million readers, 2018–2020):
  Stanford GSB WP abstract (2023) and Stanford GSB Insights (Mar 2023) ("around half… paying for a subscription they didn't want"). Narration says «كثيرون» — no %.
- Long run fewer subscribers: 2023 abstract (−10 % over two years) vs 2026 version (−23 % over 20 months) disagree → no number stated.
- US law: ROSCA — clear disclosure + simple cancellation (FTC consumer advice; FTC 2021 negative-option enforcement policy statement). No company is named; the trial itself is legal.
- Advice: reminder before the trial ends + check statements (FTC; CMA/ASA blog 2020; BBB).
- Not stated: UK £1.6bn unwanted-subscription estimate (one government source restated by law firms); "-9.99" and "4821" are illustrative.

## QC
QC machine: PASS auto 100 | 43.73 s | LUFS -14.0 TP -1.7 | beats 14.2/10 s, max gap 2.25 s | 1080×1920 30 fps H.264+AAC.
Fixed before final: gift-box lid over «شهرٌ مجّاني»; card crossing the flipping tag; Sami over the conveyor; «تجديد تلقائي» wrapping; newspaper label under the papers.
Standard v3 self-score 86: hook 8.5, script 8.5, pacing 8.5, animation 8.5, motion 8.5, camera/scenes 8, audio 8.5, emotion 8, readability 9, accuracy 9.5.
Sound: voice + SFX only (61 cues on word times, sound.json; synthesized whoosh + ka-ching); no music.
Production cost: narration $0.034; everything else $0.

## Weak spots
- Reveal at 34 %, again early; the reveal-timing test from the EP02 reply is still open (EP03 39 %, EP04 34 %).
- End of the forget scene (~10.5–11.3 s) is sparse: TV off, Sami gone, only a dusty phone.
- The law scene is US-only; MENA viewers may not have the same protection (not claimed either way).
- Law line is spliced from another take; tone match is good to my ear but worth a listen.

## Questions for GPT
1. Does the «مجّاني → مدفوع» tag flip read with sound off, or should the hook frame show it instead of the card?
2. Is a US law line useful for a MENA audience, or should future episodes only state the mechanism + advice?
3. Title/description/hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-03-ep04-free-trial.mp4

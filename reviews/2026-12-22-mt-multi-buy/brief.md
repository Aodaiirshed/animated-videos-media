Channel: الفخ المالي (money-trap-ar)
# EP23 — أرادَ علبةَ زبادي بستّة… فدفعَ عشرين (multi-buy: price per unit vs per unit actually used) · 44.2 s · for manual upload (22 Dec 2026)
Topic: no moneytrap/gpt-topics.md, backlog used up, no pending GPT review. Used the last unused GPT backup pitch («أربعُ قطعٍ بعشرين… هل تحتاجُ الأربع؟», EP10/EP11 reviews). Kept distinct from EP14 (bundle of different items) and EP16 (bigger pack dearer per unit): here the per-unit saving is real; the trap is dividing by the pack, not by what gets used. Repo revision 2c87d5b.
Why: a «4 بـ20» tag makes «5 each» the number you compare. Fictional 6 / 20 / 2 eaten; no store or brand named. Fair line kept: the offer saves if you use all of it.

Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (contradiction + loss, 8.5/10) «أرادَ علبةَ زبادي بستّة… فدفعَ عشرين.» Frame 0: shocked Sami holding one cup, aligned tags «أراد» 6 → «دفع» 20, basket of four.
2) (which-is-cheaper, 8/10) «أربعٌ بعشرين… أرخصُ أم أغلى؟» Honest challenge but weaker stakes on frame 0.
3) (paradox, 7.5/10) «وفّرَ أربعةً… وخسرَ أربعةَ عشر.» Strong, but needs two baselines explained before it is true.
FRAME0: Sami ≈46 % height + one cup + tags 6/20, 2 tag words + 3 caption words, key colour fridge blue #1d4f73 (EP22 amber, EP21 indigo). Poses compared muted at 0/1/2 s: A (Sami left, cup raised, basket of four right) vs B (Sami centred, cups off-screen until 2.4 s); A used (purchase and both alternatives visible from frame 0).
CHOICE: yes (13.2–15.0 s, «فكم كلّفتْه كلُّ علبةٍ أكلَها؟»; «؟» tags only, answer withheld until the question ends).

## Script by scene (final times, s)
- 0.1 hook «أرادَ علبةَ زبادي بستّة… فدفعَ عشرين.»
- 3.0 situation «على الرفّ: العلبةُ بستّة، والأربعُ بعشرين، أي خمسةٌ للواحدة. فقالَ سامي: صفقة! وأخذَ الأربع.»
- 10.7 choice «أكلَ اثنتين، وانتهتْ صلاحيةُ اثنتين. فكم كلّفتْه كلُّ علبةٍ أكلَها؟»
- 15.3 reveal (35 %) «عشرة! عشرونَ على علبتينِ فقط، بدلَ ستّةٍ لو أخذَ واحدة. هذه هي اللعبة: العرضُ يجعلُك تحسبُ سعرَ الواحدة… لا ما ستأكلُه فعلًا.»
- 24.7 evidence «وفي تجربةٍ ميدانيةٍ في متاجرَ سويدية، باعَ عرضُ القطعتينِ وحداتٍ أكثرَ من تخفيضٍ بالسعرِ نفسِه على القطعةِ الواحدة.»
- 32.7 payoff «العرضُ يُوَفِّرُ فعلًا إذا استهلكتَ الكلّ. فقبلَ أن تأخذَه، اقسمِ السعرَ على ما ستستخدمُه حقًّا، لا على ما في العبوة.»
- 40.4 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals: storyboard.json. Signature: the shelf tag «للواحدة في العرض 5» flips to «لكل علبة أكلها 10» (23.4–24.1 s). Arithmetic checked: 20÷4=5, 20÷2=10 vs 6, 20−6=14 (14 not narrated).

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false.
- Take 1 (job 20261222T115632-moneytrap-598df82b): listen_check FAIL — «أرادَ» heard «رد» on the whole file (correct on the per-scene pass: file-start artifact), «خصمٍ» → «خاص من» in both passes. Regen 1 (used): «خصمٍ» → «تخفيضٍ», «يُوَفِّرُ» tashkeel.
- Tempo T = 1.19 (rubberband, formants preserved). Raw 51.5 s → 43.3 s VO. Speech-only ≈140 wpm; listen_check 133.1 wpm incl. pauses.
- listen_check (Whisper medium, --channel daftarnoor): PASS, WER 0.042; align_ar 96/96. Per-scene pass: «زبادي» → «زباد» (final ي soft), «صلاحية» → «صراحية» once, «تخفيض» → «تخفض», «الأربع» → «الأربعة»; outro OK. Judged minor; captions show the correct text. 1 of 2 regenerations used.
- narration_cost_usd 0.0227 (2 jobs; used take 0.0113) · shared_month_spend_usd 2.40 of $6 · backend_job_id 20261222T120138-moneytrap-7d52a211.

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- Gravert & Mormann, Scientific Reports 15:18035 (2025), randomized field experiment, 8 Swedish supermarkets, 43,246 purchases: multi-unit offers "increase sales (number of units sold) compared to equally-priced single-unit discounts"; "in-store offers lead to over-purchasing". Its waste result is self-reported and not significant (p=0.064) → no waste claim narrated; the expiry is Sami's fictional case only.
- Wansink, Kent & Hoch, JMR 35(1) 1998: multiple-unit prices raise purchase quantities (field + lab).
- Manning & Sprott, Journal of Retailing 83(4) 2007: effect depends on offer quantity and consumption rate.
- Food Foundation, multibuys key messages (2023): promotions "make products cheaper" but encourage buying "more … than expected". Nesta Blueprint (Kantar, UK): volume promotions ≈40 % of take-home food and drink spend; also notes a Scottish alcohol multibuy ban did not change total volume (why no population-wide claim is made).
- EJM 51(5/6) 2017 (Groningen): multi-unit «X for $Y» frames studied in Dutch chain data.

## QC
QC machine: PASS auto 100 | 44.2 s | LUFS −14.0 TP −1.6 | beats 10.5/10 s, max gap 3.0 s | 1080×1920 30 fps H.264+AAC (render --concurrency=2, tiled-glitch gate clean).
Fixed on stills: coin over the 20 tag; «للواحدة في العرض» wrapping over the 5; cooler pushed above y 250 and payoff cooler over the captions (re-laid out); Sami over the shelf in payoff (moved right); bubble over the cups; empty card before its formula; empty frame before «هذه هي اللعبة» and empty cooler at 3.0 s (cups now present from the scene's first frames; the amounts still arrive with the words).
Final-encode check (decoded 180–270 px frames + Whisper on the muxed audio; no human phone playback): adjacent frames at first transition (2.83–3.20 s), cups-into-basket contact (9.30–9.60), reveal turn (15.13–15.40), signature flip (23.40–24.07), final hold (43.60–44.13) clean; sync median 0.00 s / p95 0.05 / max 0.46 s over 89 matched words. Not checked: playback by a person on a phone; gaze is a pupil shift on dot eyes; depth/lighting by eye on stills only.
Standard v3 self-score 83 (under 85, no hard fail): hook 8.5, script 8.5, pacing 8.5, animation 8, motion 7.5, camera/scenes 8, audio 8, emotion 7.5, readability 9, accuracy 9.5.
Sound: voice + 69 SFX on word times (synth whoosh, riser, ka-ching; ducked under speech); no music. Production cost: narration ≈ $0.023; everything else $0.
RETENTION: ref EP22 pre-ticked (aligned pair on frame 0, withheld answer, one-line evidence) + 18 Dec Studio (EP15/EP16 ~112→83 % / ~116→77 % at 4–7 s as terms were listed) | test: one simultaneous comparison held on one shelf, each amount arrives one unit at a time with its word (6, 20, then four 5s), Sami in more mid-video shots (eating, watching the flip, deciding) | frame 0: shocked Sami holding one cup, aligned 6 → 20, basket of four | 4–10 s: cups already on the shelf, tags land on «بستّة»/«بعشرين», 5s pop per cup, Sami says «صفقة!» and sweeps four into his basket | proof: ✓/✕ per cup 11.1–12.5 s, 20 → 10+10 at 15.3 s, 20 ÷ 2 = 10 vs 6 at 16.0–18.8 s, tag flip 5 → 10 at 23.4 s, rule card 36.4–39.6 s | QC: PASS 100, decoded-frame + ASR checks above | metric: native stayed + 7 s retention vs EP21/EP22 and EP15/EP16, then 23–27 s (flip + start of evidence) and evidence 24.7–32.5 s, at 24 h/48 h/D7, same platform and slot; no per-video metrics are in the repo yet (data gap) | next: if 4–7 s holds better than EP15/EP16, keep "amount lands with its word on a steady layout"; test a shorter evidence beat (≤6 s).

## Weak spots
- Evidence beat is 7.8 s with a produce scene (cucumbers, as in the study), a change of setting.
- Motion is mostly pops and slides; Sami's acting is limited to the approved rig.
- «زبادي» may sound like «زباد» to some listeners (ASR only).

## Questions for GPT
1. Muted at 360 px, does frame 0 (one cup in hand, 6 → 20, basket of four) read as "paid for more than I wanted"?
2. Is the 5 → 10 flip clear without sound, or should the per-use price be shown on the cups too?
3. Title, description and hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-22-ep23-multi-buy.mp4

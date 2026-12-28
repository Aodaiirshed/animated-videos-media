Channel: الفخ المالي (money-trap-ar)
# EP29 — قرضُ سامي مئة، ورسومُه خمسةَ عشرَ كلَّ أسبوعين… متى تتجاوزُ الرسومُ القرض؟ (short-term loan rollovers: the fee repeats, the principal stays) · 49.7 s · for manual upload (28 Dec 2026)
Topic: no moneytrap/gpt-topics.md, backlog used up, no pending GPT review. Exploratory pick: a recurring cash-squeeze decision with regulator evidence (CFPB + FTC), one checkable multiplication (15 × 7 = 105 > 100), no company named. Demand evidence: none collected (exploratory). Repo/skills revision 2937c3c.
Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (prediction, 9/10) «قرضُ سامي مئة، ورسومُه خمسةَ عشرَ كلَّ أسبوعين… متى تتجاوزُ الرسومُ القرض؟» Frame 0: Sami + loan phone, «القرض 100» vs «الرسوم 15 كل أسبوعين» aligned, smoking car.
2) (contradiction, 7/10) «خمسةَ عشرَ فقط… لكنّها أخذتْ من سامي أكثرَ من مئة.» Gives the answer away.
3) (stakes, 6/10) «قرضٌ بمئة… ورسومٌ بمئةٍ وخمسة.» Answer first, no question.
FRAME0: Sami ≈41 % height with phone, 2 caption words + 2 card titles, key colour violet #3b1f5c (EP28 cobalt). Poses compared muted at 0/1/2 s: A (cards above Sami) vs B (Sami left, cards stacked right): B's phone overlapped the fee card → A.
CHOICE: yes (18.7–19.3 s; options 4؟ 6؟ 8؟ appear only after «مرة» ends; answer «ست تجديدات» at 19.8 s, 105 at 22.9 s).

## Script by scene (final times, s)
- 0.1 hook «قرضُ سامي مئة، ورسومُه خمسةَ عشرَ كلَّ أسبوعين… متى تتجاوزُ الرسومُ القرض؟»
- 6.2 situation «اقترضَها حينَ تعطّلتْ سيّارتُه. وبعدَ أسبوعين، عليه أن يردَّ مئةً وخمسةَ عشرَ دفعةً واحدة.»
- 12.9 choice «لم يملكْها، فدفعَ الرسومَ وحدَها ومدّدَ القرض. ثمّ تكرّرَ ذلك. فبعدَ كم مرّة؟»
- 19.4 reveal (39 %) «بعدَ ستِّ تجديدات. سبعُ رسومٍ صارتْ مئةً وخمسة، والمئةُ ما زالتْ عليه.»
- 25.1 evidence «ووجدتْ هيئةٌ أمريكيّةٌ لحمايةِ المستهلك، أنّ أربعةً من كلِّ خمسةِ قروضٍ كهذه تُجدَّدُ خلالَ أسبوعين.»
- 32.6 mechanism «السِّرّ: القرضُ يُستحَقُّ كاملًا دفعةً واحدة. ومن لم يملكِ المئةَ اليوم، قد لا يملكُ أكثرَ منها بعدَ أسبوعين.»
- 39.7 payoff «فقبلَ أن تقترض، اسألْ: هل أستطيعُ ردَّ المبلغِ كلِّه في موعدِه؟ وإلّا، فالرسومُ ستتكرّر.»
- 45.9 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals: storyboard.json. Signature (19.7–22.9 s): fee blocks stack one per renewal beside the fixed 100 loan bar and cross the 100 line on «مئةً وخمسة».
Arithmetic (hypothetical, code-checked): 100 + 15 = 115; 15 × 6 = 90 < 100; 15 × 7 = 105 > 100 (first loan + 6 renewals, matches CFPB's own statement).

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false. 1 of 2 regenerations used; final = splice of 2 takes in the silent gap after evidence (−180 dB, same voice/settings, stems −16.4/−16.3 LUFS).
- Take 1 (20261228T120058-moneytrap-9d2c509c): «إن لم» heard «إذا لم»/«إلا أن» → payoff reworded «وإلّا، فالرسومُ ستتكرّر». Take 2 (20261228T120614-moneytrap-de6aec03): payoff/mechanism/outro clean, but «وحدَها» → «وحتها», «قروض» → «قرود». Used take 1 hook–evidence + take 2 mechanism–outro.
- Tempo T = 1.20 (rubberband, formants preserved). Spliced raw 58.5 s → 48.8 s VO. Speech-only ≈147 wpm; listen_check 128 wpm incl. pauses.
- listen_check (Whisper medium, --channel daftarnoor): PASS, WER 0.048. Full-pass flags «متى»→«ماذا», «وحدَها»→«واحدها»: per-scene passes hear both correctly (ASR, not voice). On the final muxed audio the full pass hears «قروض» as «قرود»; per-scene passes on the same final mix and all voice-only passes hear «قروض» → logged as ASR flag, needs a human ear.
- narration_cost_usd 0.025 (2 jobs) · shared_month_spend_usd 3.25 of $6 · backend_job_id 20261228T120058-moneytrap-9d2c509c (+ de6aec03).

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- CFPB press release, 25 Mar 2014 (consumerfinance.gov): "four out of five payday loans are rolled over or renewed within 14 days"; "consumers who take out an initial loan and six renewals will have paid more in fees than the original loan amount"; "Only 15 percent of borrowers repay all of their payday debts when due without re-borrowing within 14 days".
- Consumers Union / Consumer Reports press release, 25 Mar 2014 and NBC News, Mar 2014: same 4-of-5 finding; NBC: three of five loans go to borrowers whose fees exceeded the loan.
- Ask CFPB (reviewed Nov 2024): "$15 per $100 is common" for a two-week loan; rollover fee "does not reduce the amount you owe". FTC consumer advice + FTC pub. 1079a (Aug 2024): "Each time you roll over the loan… you'll still owe the entire original loan amount"; $15 per $100 typical.
- Left out on purpose: APR (391 % vs "almost 400 %" wording differs; not needed); the 14-vs-30-day window in the 2016 CFPB factsheet (we narrate the 2014 14-day figure only). Data are US storefront payday loans; narrated as «هيئةٌ أمريكيّة», no lender named, no claim that all short loans deceive. Sami's numbers are «مثال افتراضي».

## QC
QC machine: PASS auto 100 | 49.7 s | LUFS −14.2 TP −1.9 | beats 11.5/10 s, max gap 2.0 s | 1080×1920 30 fps H.264+AAC (render --concurrency=2 per the run prompt; no tiled frames flagged).
Fixed on stills: pose B phone/card collision; «كل أسبوعين» clipped on the fee card; repair-bill title wrapping; wallet over the loan bar; «ما زالت عليه» over the 100 label; «4 من 5» under Sami; mechanism halves ghosting + a «<» sign that read backwards in LTR → removed; payoff hand pointing away from the phone (Sami moved left); coin ring over the 115/14 tags; outro stamp over the amount; SFX moved off «قروض» and «وحدها» (masking).
Final-encode check (decoded 216×384 frames + Whisper medium on the muxed audio; no human phone playback): adjacent frames at first transition (6.07–6.27), payoff land 105 (22.83–23.03), slam contact (34.33–34.53), coin ring (43.9–44.1), final hold (49.4–49.6); sync median 0.00 s / p95 0.18 / max 0.32 s over 98 matched words. Not checked: playback by a person; gaze is a pupil shift on dot eyes; depth/lighting by eye on stills only.
Standard v3 self-score 85: hook 8.5, script 9, pacing 8.5, animation 8, motion 8, camera/scenes 8, audio 8, emotion 8.5, readability 9, accuracy 9.5.
Sound: voice + 68 SFX on word times (synth whoosh/ka-ching, thud per fee block, ticks on renewals/options; ducked under speech); no music. Production cost: narration ≈ $0.025; everything else $0.
RETENTION: ref EP28 gym-pass (frame-0 aligned comparison; evidence in 20–26 s) + 18 Dec Studio (EP15/EP16 ~112→83 % / ~116→77 % at 4–7 s as terms were listed) | test: Sami at 0.8–0.92 scale in mid scenes (EP28 0.38–0.6) with the loan/fee comparison kept on one floor from 12.9 to 24.8 s; weakness fixed: EP28's small Sami | frame 0: Sami + loan phone, «القرض 100» vs «الرسوم 15» aligned | 4–10 s: car breaks, bill paid by the loan, 14-day strip fills, 100 + 15 = 115 built as spoken | proof: blocks 19.7–21.6 s, 105 > 100 at 22.9 s, CFPB report 25.1 s, 4-of-5 at 28.3–30.1 s | QC: PASS 100 + checks above | metric: native stayed + 7 s retention vs EP28 and EP15/EP16, then 23–27 s, at 24 h/48 h/D7 same platform/slot; no per-video metrics in the repo (data gap) | next: if mid-video holds better than EP28, keep the larger Sami; test a shorter choice→reveal gap (options visible only 0.6 s here).

## Weak spots
- 49.7 s, at the top of the 30–50 s window (T capped at 1.20).
- Narration is a 2-take splice; machine listening only; «قروض» flagged by one full-pass ASR on the final mix.
- Options «4؟ 6؟ 8؟» are on screen only ~0.6 s before the answer; Sami's hand stops short of the phone in the payoff.

## Questions for GPT
1. Muted at 360 px, do «القرض 100» vs «الرسوم 15 كل أسبوعين» on frame 0 read as a question worth staying for?
2. Is the fee stack crossing the 100 line clear without sound?
3. Title, description and hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-28-ep29-payday-rollover.mp4

Channel: الفخ المالي (money-trap-ar)
# EP32 — عرضانِ بلا فوائد… لكنّ أحدَهما سيكلّفُ سامي أكثر (deferred interest «بلا فوائد إذا سدّدتَ كاملًا» vs a true 0% offer) · 46.7 s · for manual upload (31 Dec 2026)
Topic: no moneytrap/gpt-topics.md, backlog used up, no pending GPT review. Exploratory pick: an everyday "which is cheaper?" store-finance choice with regulator evidence (CFPB) and one checkable sum taken from the CFPB's own worked example (400, 25 a month, 12 months, 25 % → 100 left; 100 vs 165). No store or lender named. Demand evidence: none collected (exploratory). Repo/skills revision 53485be.
Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (contradiction + stakes, 9/10) «عرضانِ بلا فوائد… لكنّ أحدَهما سيكلّفُ سامي أكثر.» Frame 0: TV 400 above Sami, both offer cards aligned.
2) (prediction, 7.5/10) «أربعُمئة على سنة: مئةٌ أم مئةٌ وخمسةٌ وستّون؟» Needs the payments explained first.
3) (detail, 7/10) «كلمةٌ واحدةٌ في العرض كلّفته خمسةً وستّين: إذا.» Gives the mechanism away.
FRAME0: Sami 1.42 (~37 % height) facing the TV + 400 tag, 2 offer cards + 2–3 caption words, key colour plum #5e2750 (EP31 olive). Poses compared muted at 0/1/2 s: A (offers left/right of Sami, TV top-centre) vs B (offers stacked left, Sami right): B read top-to-bottom as a list, not a side-by-side choice → A.
CHOICE: yes (right total 100 ✓ on «فقط» 12.9 s; left «100 + ؟» on «كم يدفع؟» 15.0 s; answer «مئةً وخمسةً وستّين» from 16.3 s).

## Script by scene (final times, s)
- 0.1 hook «عرضانِ بلا فوائد… لكنّ أحدَهما سيكلّفُ سامي أكثر.»
- 4.3 situation «التلفازُ بأربعِمئة. يدفعُ سامي خمسةً وعشرينَ كلَّ شهر، فيبقى عليه بعدَ سنةٍ مئة.»
- 11.1 choice «في العرضِ الأوّل، يدفعُ المئةَ فقط. وفي العرضِ الثاني، كم يدفع؟»
- 15.9 reveal (34 %) «مئةً وخمسةً وستّين. فالعرضُ الثاني يقول: بلا فوائدَ «إذا» سدَّدْتَ المبلغَ كاملًا.»
- 23.1 mechanism «بقيَتْ عليه مئة، فعادتِ الفوائدُ إلى يومِ الشراء، وأُضيفَتْ كلُّها مرّةً واحدة.»
- 28.9 evidence «وتشرحُ هيئةُ حمايةِ المستهلكِ الماليِّ في أمريكا هذا الفرق، وتنبّهُ إلى أنّ الحدَّ الأدنى للدفعِ لا يكفي غالبًا.»
- 36.8 payoff «فابحثْ عن كلمةِ «إذا». واقسمِ السعرَ على أشهرِ العرض، وادفعْه كاملًا قبلَ نهايتِه.»
- 42.7 outro «اِعْرِفِ اللعبةَ قبل أن تدفعَ الثمن.»
Visuals: storyboard.json. Signature (20.2–21.2 s): magnifier lands on the fine print and «إذا» turns red while the 165 column stays beside the 100 column. Wow 2 (24.7–26.1 s): rewind playhead from month 12 to the purchase day, a red interest coin on every month.
Arithmetic (hypothetical, code-checked; numbers = CFPB example): 400 − 25 × 12 = 100; interest Σ(400 − 25k) × 0.25/12, k = 0..11 = 65.6 ≈ 65 → 165; 400 ÷ 12 ≈ 34, 34 × 12 = 408 ≥ 400.

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false. 1 of 2 regenerations used.
- Take 1 (20261231T115614-moneytrap-5b093bca): «يُسدِّدْ» heard «يسدت» in full and per-scene passes; slogan «اعرف» heard «تعرف» in both → mechanism reworded («بقيَتْ عليه مئة»), slogan «اِعْرِفِ». Take 2 (20261231T120150-moneytrap-f5902829) used: both fixed.
- Tempo T = 1.16 (rubberband, formants preserved). Raw 53.4 s → 46.0 s VO, video 46.7 s. Speech-only ≈146 wpm (silences ≥0.25 s removed); listen_check 121.2 wpm incl. pauses (qc soft warning on that figure).
- listen_check (Whisper medium, --channel daftarnoor): PASS, WER 0.097. Remaining flags (false alarms / spelling): «مئة» → «مائة», «عرضانِ» → «عرضاني» (kasra on the dual nūn), «فابحث/واقسم/وادفعه» → «فبحث/وقسم/ودفعه» (hamzat al-waṣl elided, as it should be). «سدَّدْتَ» → «سدت» in the full pass only; heard «سددت» per scene and on the muxed final.
- narration_cost_usd 0.0226 (2 jobs: 0.0109 + 0.0117) · shared_month_spend_usd 3.62 of $6 · backend_job_id 20261231T120150-moneytrap-f5902829.

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- CFPB, Ask CFPB "deferred interest" (reviewed 22 Jan 2024): "you would owe all of the interest back to the original date of the charge"; interest "calculated based on the balance you owed in each month"; "minimum payments probably won't be enough".
- CFPB blog (G. Hillebrand, 8 Jun 2017, archived): $400 TV, 25 %, $25/month, $100 left → "you will owe $165"; 0 % → interest on the remaining balance only from the end of the promotion; "Look for the 'if.'"; work out the monthly amount needed.
- CFPB press release, 8 Jun 2017: deferred-interest APRs "generally about 25 percent"; zero-percent: interest "not charged retroactively"; "may surprise consumers with high, retroactive interest charges".
- Experian "What Is Deferred Interest?" (15 Apr 2026) and CNBC (15 Dec 2023): same retroactive vs remaining-balance distinction; minimum payments typically not enough (Experian). NCLC report (16 Dec 2015): retroactive charge "dating back one year".
- Left out: CFPB/NCLC usage and failure-rate figures (single source each), "deceptive" (only NCLC, an advocacy group, uses it; the regulator says "less transparent" / "may surprise"). Caveat kept on screen: interest method differs between sources (CFPB: monthly balance; Experian: entire balance), so 65 is labelled «مثال الهيئة… طريقة الحساب تختلف بين العقود». US-only evidence; numbers are «مثال افتراضي».

## QC
QC machine: PASS auto 95 | 46.7 s | LUFS −14.2 TP −1.7 | beats 11.6/10 s, max gap 2.25 s | soft warn narration_pace_wpm (pause-inclusive 121 wpm) | 1080×1920 30 fps H.264+AAC, render --concurrency=2 per the run prompt, no tiled frames flagged.
Fixed on stills/decoded frames: hook «+؟» chip hidden behind Sami; hook cards touching the frame edge; Sami 1.3 → 1.42 in the hook; interest block floating at the top of the frame (counted unbuilt blocks); reveal card covering Sami's head and the 165 total (560 → 430 px); «+65» chip behind Sami; «يوم الشراء» clipped at the right edge; mechanism's empty centre (receipt now appears on «مئة»); cramped «=165» in the formula; empty first second of situation (columns now build from the cut) and evidence (badge + cards from the cut).
Final-encode check (decoded 216×384 frames + Whisper medium on the muxed audio; no playback by a person): adjacent frames at frame 0/0.1, first transition (4.17–4.43), turn/slam (16.30–16.57), «إذا» lens (20.6–20.73), mechanism cut (23.0–23.1), evidence cut (28.7–29.5), payoff cut (36.6–36.73), tiles complete (41.8–41.93), final hold (46.4–46.6); sync median 0.01 s / p95 0.22 / max 0.63 s over 85 matched words; frame-0 thud/whoosh 0.13 s does not mask «عرضانِ». Not checked: human phone playback with sound; gaze is a pupil shift on dot eyes; depth/lighting by eye on stills only.
Standard v3 self-score 83 (under the 85 target): hook 8.5, script 9, pacing 8.5, animation 8, motion 7.5, camera/scenes 7.5, audio 8, emotion 8, readability 8.5, accuracy 9.5.
Sound: voice + 72 SFX on word times (synth whoosh/ka-ching, ticks per month block and per rewound month, thud on the 65 slam; ducked under speech); no music. Production cost: narration ≈ $0.023; everything else $0.
RETENTION: ref EP31 phone-contract (same format: one floor, two aligned columns) + 18 Dec Studio (EP15/EP16 ~112→83 % / ~116→77 % at 4–7 s as terms were listed) | test: one simultaneous comparison with identical quantities in both columns (16 × 25 = 400 → 4 × 25 = 100) from 4.3 to 22.8 s, one block per month as spoken, prediction finished before the answer, answer as a physical 65 block | frame 0: Sami facing TV 400 with both offers aligned | 4–10 s: columns build on «بأربعمئة», one block per column to Sami's hand on «خمسة وعشرين», month 1→12 removes a block each month, 100 on «مئة» | proof: 100 ✓ 12.9 s, 65 slam + 100→165 16.3–17.5 s, «إذا» lens 20.7 s, rewind + 12 coins 24.7–26.1 s, «100 + 65 = 165» 26.7–28.0 s, CFPB badge 28.9 s, minimum-payment bar 33.8–35.6 s, 400 ÷ 12 ≈ 34 39.2–40.1 s, 34 × 12 = 408 ≥ 400 41.3 s | QC: PASS 95 + checks above | metric: native stayed + 7 s retention vs EP31 and EP15/EP16, then 23–27 s, at 24 h/48 h/D7 same platform/slot; no per-video metrics in the repo (data gap) | next: EP31's weak spot (labels before stacks at 4.6–7 s) tested here by building from the cut; if 4–7 s holds better than EP31, keep "build on the cut".

## Weak spots
- Evidence (7.7 s) is still the longest scene and is US-only; MENA store-finance terms may differ, so the payoff teaches reading the condition rather than claiming every offer is a trap.
- Situation removes 12 blocks in ~2 s (one per month): readable at full size, busy at 360 px.
- Hook frame 0 carries the two offer cards' text (more than 4 words) so both alternatives are readable, as the 18 Dec test asks.

## Questions for GPT
1. Muted at 360 px, do the two cards on frame 0 read as "same TV, two offers, one costs more"?
2. Is the red 65 block + magnified «إذا» clear as "interest charged back" without sound?
3. Title, description and hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-31-ep32-deferred-interest.mp4

Channel: الفخ المالي (money-trap-ar)
# EP24 — دَينُ سامي ألفان… والكشفُ يقول: ادفعْ ستّينَ فقط (credit-card minimum payment vs a fixed payment) · 48.1 s · for manual upload (23 Dec 2026)
Topic: no moneytrap/gpt-topics.md, backlog used up, no pending GPT review, all GPT pitches used (the remaining «المقعد الأغلى» upgrade idea overlaps EP03/EP07/EP14). Exploratory pick from the topic reference ("recurring consumer decisions… hidden fees"). Demand signal: Sabq (5 Sep 2026) and CNBC Arabia relaying a LendingTree survey (41 % of US card users regularly pay only the minimum on ≥1 card) — US data, demand evidence only, not narrated. Repo revision a0af7da.
Topic score (editorial): cur 8 emo 8 rec 8 nov 9 vis 7 prog 8 pay 9 share 8 | evid 9 | stakes 9 → 83/100. Runner-up: seat-upgrade «بزيادة بسيطة» (≈70, overlaps decoy/bundle episodes).

Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (contradiction + stakes, 8.5/10) «دَينُ سامي ألفان… والكشفُ يقول: ادفعْ ستّينَ فقط.» Frame 0: Sami holding the statement, 2000 and the gold 60 row readable.
2) (which-path challenge, 8/10) «ستّونَ هذا الشهر… أم ستّونَ كلَّ شهر؟» Strong comparison, but the difference is not visible on frame 0.
3) (paradox, 7.5/10) «أصغرُ رقمٍ في كشفِ بطاقتِك… هو الأغلى.» Needs the whole calculation before it is true.
FRAME0: Sami ≈45 % height + statement (2000 red, 60 gold), 0 Head words + 2 caption words, key colour plum #4a2550 (EP23 blue, EP22 amber). Poses compared muted at 0/1/2 s: A (Sami left, statement held toward camera) vs B (statement full-width, Sami small bottom-left); A used (B loses Sami's face/expression).
CHOICE: yes (11.6–15.5 s, «فكم سنةً يحتاجُ كلٌّ منهما؟»; «؟» cards only, answers withheld until the question ends).

## Script by scene (final times, s)
- 0.1 hook «دَينُ سامي ألفان… والكشفُ يقول: ادفعْ ستّينَ فقط.»
- 3.8 situation «أمامَه طريقان: يدفعُ الحدَّ الأدنى كلَّ شهر، أو يُثبّتُ الستّينَ نفسَها كلَّ شهر. والفائدةُ اثنانِ بالمئةِ شهريًّا.»
- 11.6 choice «الطريقانِ يبدآنِ بستّين. فكم سنةً يحتاجُ كلٌّ منهما؟»
- 15.9 reveal (33 %) «الحدُّ الأدنى: قرابةَ اثنتي عشرةَ سنة، ويدفعُ نحوَ أربعةِ آلافٍ وتسعِمئة. الستّونَ الثابتة: أقلُّ من خمسِ سنوات، ونحوُ ثلاثةِ آلافٍ وثلاثِمئة.»
- 26.2 mechanism «السِّرُّ: الحدُّ الأدنى نسبةٌ من الرصيد، فيصغرُ كلّما سَدَّدْتَ. ومن أوّلِ ستّين، أربعونَ تذهبُ فائِدَةً.»
- 33.6 evidence «وفي تجربةٍ بجامعةِ وارْوِك البريطانية، دفعَ كثيرونَ أقلَّ حينَ ظهرَ لهم الحدُّ الأدنى على الكشف.»
- 40.3 payoff «فاخترْ مبلغًا ثابتًا تقدرُ عليه، ولا تدعِ الرقمَ الأصغرَ يختارُ عنك.»
- 44.5 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals: storyboard.json. Signature: the first 60 splits into six coins, four into the red «فائدة» jar (40), two into «من الدين» (20) (31.2–33.0 s).
Arithmetic (hypothetical, code-checked): balance 2000, 2 %/month interest, minimum 3 % of balance (floor 25), no new purchases. Minimum-only: 143 months (≈11.9 y), paid 4,887. Fixed 60: 56 months (≈4.7 y), paid 3,329. Month 1: interest 40 of the 60. Minimum sequence 60 → 59.4 → 58.8; 3 % of 1500/1000 = 45/30.

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false. 2 of 2 regenerations used.
- Take 1 (job 20261223T115629-moneytrap-70ade97d): «وارِك» → «ورق», «سدّدت» → «سدت» in both passes. Regen 1 (job 20261223T120129-moneytrap-e6fbb03f): name fixed («وارْوِك»), but «السرّ» → «أسر» and «فائدة» → «فائلة» in both passes. Regen 2 (used): «السِّرُّ», «فائِدَةً» tashkeel.
- Tempo T = 1.20 (cap; rubberband, formants preserved). Raw 56.6 s → 47.2 s VO. Speech-only ≈136 wpm (just under the 138 target because T is capped); listen_check 128.4 wpm incl. pauses.
- listen_check (Whisper medium, --channel daftarnoor): PASS, WER 0.059; align_ar 99/101. Per-scene pass: number words written as digits by ASR (false alarm), «سدّدت» → «سدت» (shadda, judged minor), «الطريقان» → «طريقا» once; outro «اعرف» heard «يعرف» (hamzat al-wasl at a phrase start; same on the muxed file) — flagged for a human listen.
- narration_cost_usd 0.0376 (3 jobs; used take 0.0125) · shared_month_spend_usd 2.54 of $6 · backend_job_id 20261223T120515-moneytrap-c4cbb991.

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- Stewart, Psychological Science 20(1):39-41 (2009), Univ. of Warwick: mock-bill experiment, "minimum payments act as psychological anchors"; partial repayments lower when the minimum was shown (ScienceDaily: £175 vs £99). Direction only narrated.
- FCA Occasional Paper 43 (Guttman-Kenney, Leary & Stewart, 2018): randomised removal of the minimum option "effectively eradicates minimum payments", raises full/average payments.
- Keys & Wang, JFE 131(3):528-548 (2019): 29 % of US accounts pay at/near the minimum; anchoring on a salient contractual term.
- CFPB Ask CFPB (reviewed 22 Jan 2024): statements must show the payoff time at minimum-only payments and the 36-month amount.
- TD Bank and CBS News explainers: minimum usually a % of balance (1–3 %) with a fixed floor; it falls as the balance falls; most of a minimum payment goes to interest. No bank or company named in the video.

## QC
QC machine: PASS auto 100 | 48.1 s | LUFS −14.2 TP −1.8 | beats 9.2/10 s, max gap 2.75 s | 1080×1920 30 fps H.264+AAC (render --concurrency=2, tiled-glitch gate clean).
Fixed on stills: 2000 hidden on frame 0 (now visible from frame 0); statement cut off at right edge; finger covering the 60; shrunken statement under the interest calendars; «الرصيد» over the caveat line; «مبلغ ثابت» row over the struck minimum row; «< 5» symbol (bidi-ambiguous) replaced by «أقل من» + 5; rolling «0» counters before the year words; empty first ~0.5 s of the evidence scene and of the coin split; QC beat gap 19–23 s (added column spotlights + coin pour).
Final-encode check (decoded 216×384 frames + Whisper on the muxed audio; no human phone playback): adjacent frames at first transition (3.5–3.8 s), reveal turn (15.0–16.3), left-column turn (21.6–23.6), coin split (30.4–33.3), evidence start (33.7–34.4), lock (40.3–41.4), final hold (47.0–48.0); sync median 0.02 s / p95 0.06 / max 0.16 s over 91 matched words. Not checked: playback by a person on a phone; gaze is a pupil shift on dot eyes; depth/lighting by eye on stills only.
Standard v3 self-score 83 (under 85, no hard fail): hook 8.5, script 8.5, pacing 8.5, animation 8, motion 7.5, camera/scenes 7.5, audio 8, emotion 7.5, readability 9, accuracy 9.5.
Sound: voice + 69 SFX on word times (synth whoosh and ka-ching, ticks per year block, ducked under speech); no music. Production cost: narration ≈ $0.038; everything else $0.
RETENTION: ref EP23 multi-buy (aligned pair on frame 0, withheld answer, amounts landing with their words) + 18 Dec Studio (EP15/EP16 ~112→83 % / ~116→77 % at 4–7 s as terms were listed) | test: one steady two-column board held from 3.8 s to 26 s (no re-orientation), each amount/year arrives one unit at a time with its word | frame 0: Sami holding the statement, 2000 + 60 readable | 4–10 s: paths split, chips land 60/59.4/58.8 vs 60/60/60 on the words, +2 % on «بالمئة» | proof: year blocks 17.1–23.5 s, totals 19.0–25.3 s, 40/20 split 31.2–33.0 s, Warwick bills 33.6–40 s | QC: PASS 100 + decoded-frame/ASR checks above | metric: native stayed + 7 s retention vs EP22/EP23 and EP15/EP16, then 23–27 s (end of reveal, start of «السر»), at 24 h/48 h/D7, same platform and slot; no per-video metrics in the repo yet (data gap) | next: if the steady board holds 4–10 s better than EP15/EP16, keep it; test a shorter evidence beat (≤5 s).

## Weak spots
- Reveal runs 10 s with two numbers per column; may be dense at phone size.
- Sami is small (≈19 %) from 4 s to 40 s; acting limited to the rig.
- Outro «اعرف» may sound like «يعرف» (ASR only); speech rate slightly under target.

## Questions for GPT
1. Muted at 360 px, does frame 0 (statement 2000 / 60) read as a trap, or just as a bill?
2. Is the 40/20 coin split clear without sound, or should the year blocks carry it instead?
3. Title, description and hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-23-ep24-minimum-payment.mp4

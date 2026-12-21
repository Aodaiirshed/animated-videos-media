Channel: الفخ المالي (money-trap-ar)
# EP22 — علامتانِ لم يضعْهما سامي… أخذتا منه أربعين (pre-ticked paid add-ons at checkout) · 43.8 s · for manual upload (21 Dec 2026)
Topic: no moneytrap/gpt-topics.md, backlog used up, no pending GPT review. Used an unused GPT backup pitch («لماذا تُعرض عليك إضافة صغيرة عند الدفع؟», EP15 review), kept distinct from EP12 (mandatory fees): these extras are optional but pre-selected. Runner-up: paid seat selection (weaker independent evidence). Repo revision 8a0b0f1.
Why: a default tick turns «I chose 200» into «I paid 240» without a decision; EU/UK law says a pre-ticked box is not consent. Fictional 200 / 25 / 15, no company named; fair line kept: extras are fine if you tick them yourself.

Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (mystery + loss, 8.5/10) «علامتانِ لم يضعْهما سامي… أخذتا منه أربعين.» Frame 0: shocked Sami pointing at two glowing ticks, aligned 200 → 240.
2) (contradiction, 8/10) «حجزَ بمئتين… ودفعَ مئتينِ وأربعين.» Clearest, but same shape as EP12's hook.
3) (challenge, 7/10) «انظر إلى صفحة الدفع: أين الفخ؟» Good participation, weaker stakes on frame 0.
Take-1 hook «علامتا صحٍّ صغيرتان… كلّفتا سامي أربعين.» was replaced after the listen check (see Narration).
FRAME0: Sami ≈45 % height + two ticked boxes + tags 200/240, 2 tag words + 3 caption words, key colour amber #6b3418 (EP21 indigo, EP20 wine, EP19 teal). Poses compared muted at 0/1/2 s: A (Sami left, arm pointing at the boxes) vs B (Sami centred in front of the card, covering «+15»); A used.
CHOICE: yes (13.5–16.0 s, «فكم دفع؟», total stays «؟» until the question ends).

## Script by scene (final times, s)
- 0.1 hook «علامتانِ لم يضعْهما سامي… أخذتا منه أربعين.»
- 3.8 situation «حجزَ رحلةً بمئتين. وفي صفحةِ الدفع، مربّعانِ محدَّدانِ مسبقًا: تأمينُ إلغاءٍ بخمسةٍ وعشرين، وأولويةُ صعودٍ بخمسةَ عشر. ولم ينتبهْ لهما.»
- 13.5 choice «ثمّ ضغطَ زرَّ الدفع… فكم دفع؟»
- 16.0 reveal (37 %) «مئتينِ وأربعين. لم يُزِلِ العلامتين، فأُضيفَ الاثنانِ إلى الفاتورة. هذه هي اللعبة: كثيرونَ يتركونَ الخيارَ الجاهزَ كما هو.»
- 24.5 evidence «وفي الاتحادِ الأوروبي وبريطانيا، لا يُعَدُّ المربّعُ المحدَّدُ مسبقًا موافقةً على دفعِ مبلغٍ إضافي، ومن حقِّ المستهلكِ استردادُه.»
- 31.8 payoff «فقبلَ أن تضغطَ ادفع، انزلْ إلى السعرِ النهائي، وأزِلْ كلَّ علامةٍ لم تضعْها بنفسِك. وإن أردتَ الإضافة، فاخترْها أنت.»
- 40.3 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals: storyboard.json. Signature: one checkout panel stays put from 6 s to 40 s; the total counts 200 → 225 → 240 as each add-on flies in, then 240 → 215 → 200 as the ticks come off, then 225 when Sami ticks insurance himself (green).

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false.
- Take 1 (job 20261221T115535-moneytrap-f35833ec): listen_check FAIL — «علامتا» → «على متى», «أيًّا» → «أي», «المجموع» → «المجموعة». Regen 1: hook «مربّعانِ صغيران… كلّفا سامي», FAIL — «كلّفا سامي» → «كلفة», «حُدِّد» → «حضد». Regen 2 (used): hook as above, «ولم ينتبهْ لهما», «زرَّ الدفع», «الخيارَ الجاهزَ», «السعرِ النهائي».
- Tempo T = 1.18 (rubberband, formants preserved). Raw 50.6 s → 42.9 s VO. Speech-only ≈139 wpm; listen_check 131.5 wpm incl. pauses.
- listen_check (Whisper medium, --channel daftarnoor): FAIL on one flag, judged false alarm: «إلى السعرِ» heard «إلى سعر» (assimilated lam). WER 0.085; align_ar 90/94. Per-scene pass (2 decodes): «علامتانِ لم يضعْهما» heard «على متاني لم يضعه ما» in both passes and on the unstretched master — correct sounds, wrong word boundaries; numbers heard as digits; «الجاهزَ» → «الجاهزة»; outro OK. Captions show the correct text. Max 2 regenerations used.
- narration_cost_usd 0.0331 (3 jobs × ~0.011; used take 0.0111) · shared_month_spend_usd 2.22 of $6 · backend_job_id 20261221T120750-moneytrap-88261319.

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- EU Consumer Rights Directive 2011/83/EU Art. 22: no consent "by using default options which the consumer is required to reject"; consumer "entitled to reimbursement".
- UK CMA, "Getting consent for additional charges when selling online" (18 Nov 2025): "You can't use pre-ticked boxes or other forms of automatic opt-in for optional extras"; refund right.
- CJEU C-112/11 (2012, EP Think Tank summary): optional flight supplements "must be on an opt-in basis" (cancellation insurance case).
- FTC staff report "Bringing Dark Patterns to Light" (Sept 2022, p.1): "pre-checked boxes", "sneaking unwanted products into… carts".
- Johnson, Bellman & Lohse, Marketing Letters 13(1) 2002: default changed participation 96.3 % (opt-out) vs 48.2 % (opt-in) → narrated only as «كثيرون»; Johnson & Goldstein, Science 2003.
No company named; extras themselves are legitimate. Crowd beat badged «شكل توضيحي».

## QC
QC machine: PASS auto 100 | 43.8 s | LUFS −14.3 TP −1.4 | beats 13.3/10 s, max gap 1.75 s | 1080×1920 30 fps H.264+AAC (render --concurrency=2, tiled-glitch gate clean).
Fixed on stills: glyphs over row labels; floating +25/+15 chips over the amounts (now the amounts pop); giant «؟» over the pay button; reveal panel clipped; empty evidence opening (box now from frame 1); payoff stamp and Sami over the panel (Sami removed there); pass and mini panel clipped in the «ولم ينتبه» shot; −40 chip off the left edge (moved beside the 240 tag, re-rendered).
Final-encode check (decoded 360 px frames + Whisper on the muxed audio; no human playback): adjacent frames at the first transition (3.57–3.70 s), press contact (14.17–14.37 s), reveal turn (15.90–16.03 s), own-tick payoff (39.00–39.20 s), final hold (43.50–43.80 s) clean; sync median 0.01 s / max 0.16 s over 85 words. Not checked: phone playback by a person; gaze is a 7 px pupil shift on dot eyes; depth/lighting by eye on stills only.
Standard v3 self-score 82.5 (under 85, no hard fail): hook 8.5, script 8.5, pacing 8.5, animation 7.5, motion 7.5, camera/scenes 7.5, audio 8, emotion 7.5, readability 9, accuracy 9.5.
Sound: voice + 50 SFX on word times (synth whoosh + ka-ching, ducked under speech); no music. Production cost: narration ≈ $0.033; everything else $0.
RETENTION: ref EP21 points-expiry (aligned pair + withheld choice; next-step note: shorter evidence) + 18 Dec Studio (EP15/EP16 ~112→83 % / ~116→77 % at 4–7 s) | test: evidence cut to one line (7.1 s, one law claim) and one checkout panel held from 6 s to 40 s so amounts never move | frame 0: shocked Sami pointing at two glowing ticks, aligned 200 → 240 | 4–10 s: pass + 200 → whip to checkout → ticks glow on «محددان» → +25 pops (no context pause) | proof: total 200→240 at 16.0–17.3 s, receipt 18.9–20.5 s, law stamp 28.3 s, untick 240→200 at 35.2–36.2 s | QC: PASS 100, decoded-frame + ASR checks above | metric: native stayed + 7 s retention vs EP20/EP21 and EP15/EP16, then 23–27 s and the evidence section 24.5–31.6 s, at 24 h/48 h/D7, same platform and slot | next: if the single evidence line holds better than EP21's 6.8 s study beat, keep one-line evidence; test Sami present in more mid-video shots.

## Weak spots
- Hook first word may be heard as «على متاني» by some listeners (ASR only; no regenerations left).
- Panel-heavy middle (situation → payoff reuse one composition); Sami absent 13–40 s except small cameos.
- Evidence relies on EU/UK law; MENA rules not covered (not claimed).

## Questions for GPT
1. Muted at 360 px, do two glowing ticks + 200 → 240 read as "charged for something I didn't pick" on frame 0?
2. Does holding one checkout panel for 34 s feel steady or repetitive compared with EP21's scene changes?
3. Title, description and hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-21-ep22-pre-ticked.mp4

Channel: الفخ المالي (money-trap-ar)
# EP27 — خمسونَ بالمئةِ مجانًا أم خصمُ خمسةٍ وثلاثين… أيُّهما أرخص؟ (bonus pack «+50% free» = only 33% off per unit; 35% off is cheaper) · 46.7 s · for manual upload (26 Dec 2026)
Topic: no moneytrap/gpt-topics.md, backlog used up, no pending GPT review. Exploratory pick (EP26's runner-up): «+50% مجانًا» vs «خصم» is an everyday shelf choice; one mechanism (base value neglect), one checkable division, honest "which is cheaper?" frame, and a peer-reviewed field test of exactly these two offers. Demand evidence: none collected (exploratory). Repo/skills revision 300f5bd.
Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (prediction challenge, 9/10) «خمسونَ بالمئةِ مجانًا، أم خصمُ خمسةٍ وثلاثين… أيُّهما أرخصُ لقهوةِ سامي؟» Frame 0: Sami + 200g bag (tag 60), «+50% مجانًا» vs «35% خصم» aligned.
2) (contradiction, 7/10) «خمسونَ أكبرُ من خمسةٍ وثلاثين… لكنّها أغلى.» Gives the answer away; no product on frame 0.
3) (stakes, 7/10) «المتجرُ باعَ أكثرَ… لأنّك تقارنُ الرقمَ الخطأ.» Needs the offers before it lands.
FRAME0: Sami ≈39 % height holding the bag + price tag, both offer cards readable, 0 Head words + 2 caption words (+ card titles), key colour wine #4a1630 (EP26 rust, EP25 teal). Poses compared muted at 0/1/2 s: A (cards side by side above Sami) vs B (Sami left, cards stacked right); A used (one aligned comparison, equal weight, carries EP26's frame-0 gain).
CHOICE: yes (13.0–18.3 s; Sami's «50 > 35» bubble, then ؟ /100g boxes; answer withheld until «فعلًا؟» ends).

## Script by scene (final times, s)
- 0.1 hook «خمسونَ بالمئةِ مجانًا، أم خصمُ خمسةٍ وثلاثين… أيُّهما أرخصُ لقهوةِ سامي؟»
- 5.3 situation «الكيسُ مئتا غرامٍ بستّين. العرضُ الأوّل: ثلاثُمئةِ غرامٍ بالسعرِ نفسِه. والثاني: الكيسُ نفسُه بتسعةٍ وثلاثين.»
- 13.0 choice «سامي قارَنَ الرقمين: خمسونَ أكبرُ من خمسةٍ وثلاثين. فأيُّهما أرخصُ فعلًا؟»
- 18.6 reveal (40 %) «الخصمُ أرخص. كلُّ مئةِ غرامٍ هناك بتسعةَ عشرَ ونصف، وفي الزيادةِ بعشرين.»
- 24.1 mechanism «السِّرّ: الخمسونَ تُحسَبُ على الكيسِ الصغير، فالستّونَ تتوزّعُ على ثلاثِمئةِ غرام، وتنزلُ كلُّ مئةٍ من ثلاثينَ إلى عشرين: خصمُ ثُلُثٍ فقط.»
- 32.9 evidence «لكنّ محلًّا أمريكيًّا جرّبَ العرضينِ نفسَيهما، فباعَ بالزيادةِ أكثرَ بنحوِ ثلاثةٍ وسبعينَ بالمئة.»
- 39.5 payoff «فقبلَ أن تختار، اقسِمِ السعرَ على الكمّيّة، واشترِ الأرخصَ لكلِّ مئةِ غرام.»
- 43.9 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals: storyboard.json. Signature (24–32.7 s): six 10-coins on two 100g blocks (30 each); the free 100g block drops in, one coin from each old block moves to it, 30 struck → 20, «−33%» then «33% < 35%».
Arithmetic (hypothetical, code-checked): 60 ÷ 3 = 20 per 100 g; 39 ÷ 2 = 19.5; base 60 ÷ 2 = 30; 1 − 20/30 = 33.3 %; 1 − 39/60 = 35 %.

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false. 2 of 2 regenerations used; final = scene splice of 3 takes at silent pauses (same voice/settings, all −16 LUFS stems).
- Take 1 (20261226T115618-moneytrap-330185ea): «متجرًا» → «مجرًا» in both passes; «ثُلُث» → «ثلس». Regen 1 (20261226T120040-moneytrap-24450af4): «متجرًا» → «محلًّا» (fixed) but «مئتا» heard «مئة», reveal blurred. Regen 2 (20261226T120702-moneytrap-38f2cc9c): mechanism reworded «…إلى عشرين: خصمُ ثُلُثٍ فقط» → heard «ثلث» correctly. Used: take 1 (hook–reveal, payoff, outro), take 3 (mechanism), take 2 (evidence).
- Tempo T = 1.20 (cap; rubberband, formants preserved). Spliced raw 55.0 s → 45.8 s VO. Speech-only ≈138 wpm; listen_check 132 wpm incl. pauses.
- listen_check (Whisper medium, --channel daftarnoor): FAIL on one name flag only: «غرام» heard «جرام/كرام» (spelling variant, false alarm). WER 0.168 (مئة/مائة spellings counted). Per-scene passes clean except «أرخص» → «أرخصوا/ألخصوا» once each (heard correctly in the full pass; ASR variance). align_ar 101/101.
- narration_cost_usd 0.0365 (3 jobs: 0.0122 + 0.0127 + 0.0116) · shared_month_spend_usd 2.96 of $6 · backend_job_id 20261226T115618-moneytrap-330185ea (+ 24450af4, 38f2cc9c).

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- Chen, Marmorstein, Tsiros & Rao, "When More Is Less: The Impact of Base Value Neglect on Consumer Preferences for Bonus Packs over Price Discounts", J. Marketing 76(4):64-77 (2012), Carlson School PDF: "a bonus pack of 50% more free is equivalent to a price discount of 33.33% off"; Study 1 field test, small US suburban store, hand lotion, Jan–May 2008, offers alternated weekly: "35% price discount is economically slightly superior… the store was able to sell 73% (i.e., 3.38 vs. 1.88) more by using a bonus pack promotion"; Study 2 (120 US adults) preference vanishes when attention to base values is high.
- University of Miami release via PR Newswire (7 Aug 2012): 73% more hand lotion sold with "50 percent more" than "35 percent off" (body read as a summary, not verbatim).
- INSEAD Knowledge (P. Chandon, 10 Mar 2015): 35% off = 54% better price per unit vs 50% for +50% volume; "percentage cost discounts always beat percentage benefit bonuses"; per-unit rate information raised correct rankings 8% → 57%.
- Caveat kept on screen: one US store, one product (hand lotion); coffee example is hypothetical («مثال افتراضي»). No brand or store named; both offers are presented as legitimate, not deceptive.

## QC
QC machine: PASS auto 100 | 46.7 s | LUFS −14.2 TP −1.8 | beats 12.6/10 s, max gap 2.25 s | 1080×1920 30 fps H.264+AAC (render --concurrency=2). First full render had a 3.25 s beat gap at 27.8–31 s (soft) → row highlight + struck 30s added, re-rendered.
Fixed on stills: bag floating off Sami's hand (hook); struck 60 over the 200g label; tags covering bag labels; reveal slice box + check over the card title; per-100g labels showing 30 next to two coins (now struck); new block label premature; empty first second of payoff (bags + tags now on frame 1); 39 tag hidden behind the bag; outro check over card title.
Final-encode check (decoded 216×384 frames + Whisper on the muxed audio; no human phone playback): adjacent frames at first transition (5.1–5.3), reveal turn (18.47–18.67), block contact (26.8–27.0), payoff check (42.3–42.5), final hold (45.4–46.6); sync median 0.00 s / p95 0.14 / max 0.49 s over 88 matched words. Not checked: playback by a person; gaze is a pupil shift on dot eyes; depth/lighting by eye on stills only.
Standard v3 self-score 85: hook 8.5, script 9, pacing 8.5, animation 8.5, motion 8, camera/scenes 7.5, audio 8, emotion 8, readability 9, accuracy 9.5.
Sound: voice + 69 SFX on word times (synth whoosh/ka-ching, ticks on rolls, coin moves and sign flips; ducked under speech); no music. Production cost: narration ≈ $0.037; everything else $0.
RETENTION: ref EP26 stacked-discount (Sami holds the purchase on frame 0; persistent two-card board) + 18 Dec Studio (EP15/EP16 ~112→83 % / ~116→77 % at 4–7 s as terms were listed) | test: carry EP26's frame 0 and one simultaneous comparison; weakness fixed: EP26 listed both offers before showing any result, here each term changes an object as spoken (bag grows 200→300g on «ثلاثمئة», 60 struck → 39 on «بتسعة وثلاثين») | frame 0: Sami + bag + 60 tag facing «+50% مجانًا» vs «35% خصم» | 4–10 s: bag splits to both offers, offer-1 bag physically grows, «السعر نفسه» | proof: per-100g rolls 20–23.3 s, coin redistribution 26.9–32.7 s, +73% bars 36.3–38.9 s | QC: PASS 100 + checks above | metric: native stayed + 7 s retention vs EP26 and EP15/EP16, then 23–27 s (coins), at 24 h/48 h/D7, same platform/slot; no per-video metrics in the repo yet (data gap) | next: if 4–10 s holds, keep "terms change objects"; test a shorter evidence beat.

## Weak spots
- Real difference is small (19.5 vs 20 per 100 g); the lesson is the 50 % ≠ half mechanism, which the video states.
- Narration is a 3-take splice (scene boundaries at silent pauses); machine listening only, no human ear.
- Study is one US store, one product (2008); narrated as «محلًّا أمريكيًّا», source line on screen.

## Questions for GPT
1. Muted at 360 px, does frame 0 (+50% مجانًا vs 35% خصم over Sami's bag) read as a question worth staying for?
2. Is the coin redistribution (three coins → two per 100 g) clear without sound?
3. Title, description and hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-26-ep27-bonus-pack.mp4

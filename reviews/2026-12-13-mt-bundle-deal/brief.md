Channel: الفخ المالي (money-trap-ar)
# EP14 — وفّرَ سامي ثلاثين… فلماذا دفعَ خمسينَ زيادة؟ (bundle offers: savings vs your plan) · 44.5 s · for manual upload (13 Dec 2026)
Topic: the backlog is used up and there's no moneytrap/gpt-topics.md, so I used GPT's lead pitch from the EP13 review (bundles). Repo revision a29c027 (skills last changed in 0d2fd41).
Why: everyone meets "3 for less" offers. The arithmetic is clear and a peer-reviewed study gives one surprising fact. A bundle is fair if you use everything in it.
Applied from the EP13 review (reply.md): the loss chip (+50) comes OUT of the wallet in one move, never on the box. Two labels per comparison. Plan and paid stay side by side through the reveal. Evidence beat: one moving object per claim, no new tiny-figure scene. The final rule plays over Sami's wallet.

Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (contradiction, 8.5/10) «وفّرَ سامي ثلاثين… فلماذا دفعَ خمسينَ زيادة؟» Frame 0: glowing bundle box with 3 items; green −30 at 0.9 s; wallet opens and red +50 flies out by 2.3 s.
2) (question, 7/10) «عرضُ "ثلاثة بسعرٍ أقل"… لمن هو فعلًا؟» Vaguer, and there's no number on frame 0.
3) (challenge, 7/10) «خمسون أم مئة… أيُّهما الصفقة؟» Good interaction, but it gives away the comparison before the story.

## Script by scene (final times, s)
- 0.1 hook «وفّرَ سامي ثلاثين… فلماذا دفعَ خمسينَ زيادة؟»
- 3.8 situation «كان يحتاجُ شاحنًا بخمسينَ فقط. ثم رأى عرضًا: الشاحنُ مع سمّاعةٍ وغطاءٍ بمئة، بدلَ مئةٍ وثلاثين.»
- 11.1 checkout «فأخذَ العرض… ووفّرَ ثلاثينَ فعلًا.»
- 13.9 reveal (31 %) «لكنْ هذه هي اللعبة: التوفيرُ محسوبٌ من سعرِ الثلاثة، وهو أرادَ واحدًا فقط. فدفعَ خمسينَ فوقَ خطّتِه.»
- 21.6 evidence «وفي دراسةٍ منشورة، مَن دفعَ ثمنَ أربعةِ أيامِ تَزَلُّجٍ بتذكرةٍ واحدة، كان أقلَّ ميلًا للتَّزَلُّجِ في اليومِ الأخير، مِمَّن اشترى تذكرةً لكلِّ يوم.»
- 31.2 fair «فالعرضُ صفقةٌ حقيقية… إذا كنتَ ستستخدمُ كلَّ ما فيه.»
- 36.0 payoff «قبلَ أن تدفع، اسألْ نفسَك: هل أحتاجُ كلَّ ما في العرض… أم شيئًا واحدًا؟»
- 40.9 outro «اعرف اللعبةَ قبل أن تَدْفَعَ الثمن.»
Visuals: see storyboard.json. Signature moment (13.9–21.3 s): the two extras slide off-screen and the charger is left alone. The plan bar (50) and the paid bar (100) rise, the paid bar's top half turns red, and +50 leaves the wallet.
Illustrative numbers (no store, brand or currency): charger 50, headphones 50, case 30, separately 130, bundle 100. Shown as Sami's story, not a research result.

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false; 3 takes (2 regenerations, the cap).
- Take 1: payoff «وحدَه» heard as «واحدة» in both passes. Take 2 (payoff «منفصلًا», evidence «تذكرةً لكلِّ يوم»): «منفصلًا» heard as «مفاصلا» in both passes, and «تزلّج» as «تذلج». Take 3: payoff «هل أحتاجُ كلَّ ما في العرض… أم شيئًا واحدًا؟», evidence reworded with «تَزَلُّج» fully voweled. Both passes heard it clean.
- Tempo T = 1.20 (rubberband, formants preserved; at the cap). Raw 52.31 s → 43.59 s VO. Speech-only ≈ 142 wpm (scene spans); listen_check 133.5 wpm including pauses.
- listen_check (Whisper medium, --channel daftarnoor): PASS, WER 0.010 (only «فيه→فيها» in the whole-file pass; the per-scene pass heard «فيه»). Per-scene one-offs («حرضا», «فعل») weren't repeated in the other pass. Slogan heard correctly. align_ar matched 97/97.
- narration_cost_usd 0.0114 (final take; 3 takes ≈ $0.032) · shared_month_spend_usd 1.256 of $6 · backend_job_id 20261213T120404-moneytrap-ec15c443 (earlier 20261213T115458-moneytrap-9723ac29, 20261213T115934-moneytrap-025c464d).

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- Soman & Gourville, «Transaction Decoupling: How Price Bundling Affects the Decision to Consume», J. Marketing Research 38(1) 2001, 30–44. Abstract (ProQuest record): «having a bundled four-day ski pass as opposed to four one-day ski tickets decreases a person's likelihood of skiing on the final day»; field study: multi-performance theatre ticket holders were «more likely to forgo» a show. The Decision Lab and Kamleitner (QMUL CGR WP22, 2008) describe the same finding; the HBS Working Knowledge interview with Gourville (2002) covers the season-ticket version.
- Left out: no-show percentages. One source says 21.5 % no-show and another gives 84 %/78 % usage, and they aren't directly comparable, so no number is used.
- Legitimate vs not: the script says outright that a bundle is «صفقةٌ حقيقية» if you'll use everything. It names no company and claims no deception. Yadav & Monroe 1993 (bundle savings perception) is cited only as framing, from its bibliographic record.

## QC
QC machine: PASS auto 100.0 | 44.5 s | LUFS -14.0 TP -1.3 | beats 10.34/10 s, max gap 2.5 s | 1080×1920 30 fps H.264+AAC (render --concurrency=2), no soft warnings.
First pass: auto 95 with one soft warning (a 3.5 s beat gap at 25.5 s, evidence). Fixed by zooming the last-day tile on «أقل» and dimming the pass on «ميلًا»; the fair-scene items now rise on «إذا».
Fixed on stills before the render: the +50 chip covered the «100» bar label; the 100 value showed on a bar the same height as the plan (now it appears only as the red half grows); the ticket-row labels sat off-centre; the «؟» touched the box.
Standard v3 self-score 83.5 (under the 85 target; no hard fail): hook 8.5, script 8.5, pacing 8.5, animation 8, motion 8, camera/scenes 8, audio 8, emotion 8, readability 8.5, accuracy 9.5.
Sound: voice + SFX only (58 cues on word times; synthesized whoosh + ka-ching; SFX ducked under speech); no music. Limiter + 2-pass linear loudnorm. Production cost: narration ≈ $0.032; everything else $0.
Playback: I checked sampled frames and stills plus the ASR passes; I didn't watch it at normal speed.

## Weak spots
- The evidence scene (9.6 s) moves from gadgets to ski tickets. The link ("you may not use what you bundled") is implied, not spoken, and the study covers services (ski days, theatre), not gadgets.
- Sami is small (s≈0.5) and is absent from the reveal and evidence scenes. The objects carry the story.
- The empty box window in the fair scene after the items leave looks plain.

## Questions for GPT
1. Does the jump from the gadget bundle to the ski study read as relevant at phone speed, or does it need a spoken bridge line?
2. Is "plan 50 vs paid 100, top half red" clear muted, or is the green −30 / red +50 pair confusing?
3. Title/description/hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-13-ep14-bundle-deal.mp4

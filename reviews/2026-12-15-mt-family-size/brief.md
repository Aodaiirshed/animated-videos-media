Channel: الفخ المالي (money-trap-ar)
# EP16 — حجمٌ عائليّ… ومع ذلك دفعَ سامي أكثر (family size vs unit price) · 44.7 s · for manual upload (15 Dec 2026)
Topic: no moneytrap/gpt-topics.md and the backlog is used up, so I used GPT's lead pitch from the EP15 review. Repo revision 7ade007.
Why: everyone assumes the bigger pack is cheaper per gram. The UK CMA found that this is usually true, but not always, and cheese was one of its examples. Unlike EP09 shrinkflation, this is a same-day choice between two pack sizes.
Applied from the EP15 review (reply.md): both packs are separate on frame 0 and the action (the badge and the coins) lands on one. Headings always arrive with their content. The evidence is hedged («عادةً… لكنْ ليس دائمًا»). The reveal is a single equal-weight comparison with no prop flourish. Prices are fictional and no retailer is named.

Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (contradiction, 8.5/10) «حجمٌ عائليّ… ومع ذلك دفعَ سامي أكثر.» Frame 0: a glowing family pack swings in beside a small pack. The «عائليّ» badge lands at 0.5 s, coins at 2.1 s, then a red arrow.
2) (challenge, 7.5/10) «كبيرةٌ باثني عشر… أم صغيرتان بعشرة؟» Interactive, but it gives the answer away and frame 0 is a plain comparison.
3) (question, 7/10) «لماذا لا تكون العبوةُ الكبيرةُ دائمًا أوفر؟» Clear, but generic and with no visible contradiction.

## Script by scene (final times, s)
- 0.1 hook «حجمٌ عائليّ… ومع ذلك دفعَ سامي أكثر.»
- 3.5 situation «أمامَه علبتانِ من الجُبنة. الصغيرةُ ربعُ كيلو بخمسة، والعائليّةُ نصفُ كيلو باثنَي عشر.»
- 10.0 choice «أخذَ العائليّةَ فورًا… فالأكبرُ أوفرُ دائمًا، أليس كذلك؟»
- 14.1 reveal (32 %) «لكنْ هذه هي اللعبة: علبتانِ صغيرتان تُعطيانِه نصفَ الكيلو نفسَه بعشرة. فدفعَ اثنينِ زيادةً على الكمّيةِ نفسِها.»
- 22.5 evidence «وفي مراجعةٍ لهيئةِ المنافسةِ البريطانية، كانت العبواتُ الكبيرةُ أرخصَ للغرامِ عادةً… لكنْ ليس دائمًا، ومن الأمثلة: الجُبن.»
- 31.0 fair «فالحجمُ الكبيرُ غالبًا صفقةٌ جيّدة… لكنّ الحجمَ وحدَه ليس دليلًا.»
- 35.4 payoff «انظرْ إلى السعرِ الصغيرِ على ملصقِ الرّف: سعرُ كلِّ مئةِ غرام. وقارِنْ بالوحدةِ نفسِها.»
- 41.0 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals: see storyboard.json. Signature moment (18.5–19.0 s): the family pack (drawn exactly twice as wide as a small one) splits into two halves that match the two small packs on the other scale, with «=» and 500 g = 500 g. Then come 5 + 5 = 10 against 12, and a red «+2».
Evidence chart: bars are illustrative (labelled «رسم توضيحي»), with no CMA figures. Unit prices on the shelf labels (2.00 vs 2.40 per 100 g) are computed from the fictional prices.

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false; 3 takes (2 regenerations, the cap).
- Take 1: «عُلبتا جُبنة» was heard as «علبة جبنة» in all 3 passes, so I reworded it to «علبتانِ من الجُبنة».
- Take 2: «السعرِ الصغيرِ» was heard as «سعر الشغير» in every pass, so I reworded it to «ابحثْ في ملصقِ الرّفِّ عن رقمٍ صغير».
- Take 3: «ملصق» was heard as «ملسق» in every pass, including the unstretched file.
- Final: take 3 with take 1's payoff line spliced in at the scene pauses (same voice and settings, 12 ms fades). Take 1's payoff was heard correctly in every pass. The script's payoff line is therefore take 1's wording.
- Tempo T = 1.20 (rubberband, formants preserved; at the cap). Raw 52.56 s became a 43.80 s VO. Speech-only ≈ 134 wpm (scene spans), below the 138–150 target because T is capped. listen_check gives 126 wpm including pauses.
- listen_check (Whisper medium, --channel daftarnoor) on the final VO: PASS, WER 0.033, align_ar matched 92/92. Per-scene pass is clean apart from false alarms: «تفورا» and «ثنين» are correct connected-speech elisions, «الراف»/«الرفي» is the case ending, «جرام» is a spelling variant, and the digit 100 is ASR formatting. Slogan heard correctly.
- narration_cost_usd 0.0116 (final take; 3 takes ≈ $0.035) · shared_month_spend_usd 1.431 of $6 · backend_job_id 20261215T120332-moneytrap-863c17d1 (takes 1 and 2: 20261215T115453-moneytrap-931be676, 20261215T115910-moneytrap-7480a65f).

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- CMA (UK), Summary of consumer research and unit pricing analysis, 30 Jan 2024. It says bigger packs usually had lower unit prices, but "this wasn't always true", with examples of toilet roll, cheese and laundry pods. Shoppers' rules of thumb included assuming bigger packs are always better value. It also found that different units make comparison hard and that unit prices are often "too discreet". gov.uk summary + the pricing-analysis PDF. The Guardian (30 Jan 2024) reports the same.
- GOV.UK consumer guide "Unit pricing": a worked example where a 1.5 L "Family Pack" costs more per 100 ml, and the unit price is usually under the shelf price.
- ACCC "Unit prices for groceries": "Size isn't always the best way to tell if a product is the best value." WA Consumer Protection (Oct 2026): the unit price is "usually displayed in smaller print on the shelf label".
- Academic: quantity surcharges (Schmitz & Abdulai 2006; Shirai & Satomura 2019 reviewing Sprott, Manning & Miyazaki, J. Marketing 67(3) 2003). Prevalence figures differ widely between studies (about 10 % to 60 % by category), so no number is used.
- Legitimate vs not: the script says big packs are «غالبًا صفقة جيدة». It names no company and claims no deception; it only says size alone is not proof.

## QC
QC machine: PASS auto 100.0 | 44.7 s | LUFS -14.0 TP -1.8 | beats 11.6/10 s, max gap 2.75 s (22.5 s) | 1080×1920 30 fps H.264+AAC (render --concurrency=2, no tiled frames), no soft warnings.
Fixed on stills before the render: the bubble's «>» read backwards in LTR (big pack now on the left); «مثال: الجبن» overlapped the subtitle; the lens text clipped; «+2» covered the 12 tag; coins hid the «عائليّ» badge; the small pack was tiny on frame 0.
Standard v3 self-score 82 (under the 85 target; no hard fail): hook 8.5, script 8.5, pacing 8, animation 8, motion 8, camera/scenes 7.5, audio 8, emotion 7.5, readability 8.5, accuracy 9.5.
Sound: voice + SFX only (55 cues on word times; synthesized whoosh + ka-ching; SFX ducked under speech); no music. Gentle compression, loudnorm, then a limiter. Production cost: narration ≈ $0.035; everything else $0.
Playback: I checked stills, the contact sheet and the ASR passes; I didn't watch it at normal speed.

## Weak spots
- Speech pace is about 134 wpm because T is capped at 1.20; Sadaltager's raw pace (~110 wpm) was slower than usual today.
- 22.5–25 s: only one chart column is on screen until «كانت» (the max beat gap of 2.75 s is here).
- The payoff line is spliced from take 1. It sounds continuous on the waveform, but it's worth a listen at 35.4 s.
- Sami is small in most scenes; the packs and scales carry the story.

## Questions for GPT
1. Muted at 360 px, does the split (one family pack into two halves = two small packs, with «=») read without the narration?
2. Is the illustrative bar chart (labelled «رسم توضيحي», no figures) a fair visual of "usually, but not always", or does the red cheese bar overstate it?
3. Title, description and hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-15-ep16-family-size.mp4

Channel: الفخ المالي (money-trap-ar)
# EP15 — ختمانِ هديّة… وما زالت أمامَه عشرُ قهوات (head-start stamp cards / goal-gradient) · 45.3 s · for manual upload (14 Dec 2026)
Topic: no moneytrap/gpt-topics.md and the backlog is used up, so I used GPT's lead pitch from the EP14 review. Repo revision fb2872b.
Why: everyone has a "buy 10, get 1" card. A café field study shows head-start stamps speed up completion, though the purchases still required are the same. The honest angle: rewards are fine for coffees you'd buy anyway.
Applied from the EP14 review (reply.md): two separate hook objects, each with its own label beat. Baselines stay visible: both «10» chips stay on screen through the reveal. The evidence uses the same object (a café stamp card), so there's no domain jump, and the car-wash study isn't used or merged in.

Hooks (0–2 × clarity/gap/stakes/visual-audio/payoff; editorial estimates, not measured):
1) USED (contradiction, 8.5/10) «ختمانِ هديّة… وما زالت أمامَه عشرُ قهوات.» Frame 0: a stamper slams the 1st gift stamp on a 12-slot card. 2nd stamp at 0.6 s; plain 10-slot card rises; «10» on each.
2) (challenge, 7.5/10) «بطاقتان… أيُّهما تمتلئُ أسرع؟» Strong interaction, but the frame-0 image is weaker and the payoff gets split.
3) (question, 7/10) «لماذا يُهديك المقهى ختمين في أوّلِ يوم؟» Clear, but generic and with no visible contradiction.

## Script by scene (final times, s)
- 0.1 hook «ختمانِ هديّة… وما زالت أمامَه عشرُ قهوات.»
- 3.2 situation «في المقهى، عرضوا على سامي بطاقتين. الأولى: عشرُ خانات، كلُّها فارغة. الثانية: اثنتا عشرةَ خانة، وفيها ختمانِ هديّة.»
- 11.6 choice «اختارَ الثانيةَ فورًا… وشَعَرَ أنه قطعَ جزءًا من الطريق.»
- 15.2 reveal (34 %) «لكنْ هذه هي اللعبة: الخاناتُ الفارغةُ عشرٌ في البطاقتين. الهديّةُ لم تُوفّرْ عليه قهوةً واحدة.»
- 23.0 evidence «وفي تجربةٍ حقيقيةٍ في مقهى جامعي، أنهى أصحابُ بطاقةِ الختمين قهواتِهم العشرَ أسرعَ من غيرِهم. وكلّما اقتربَ الزبائنُ من القهوةِ المجانية، اشتَرَوْا أسرع.»
- 32.7 fair «المكافأةُ ليست خدعة… هي مفيدةٌ إذا كنتَ ستشتري أصلًا.»
- 37.0 payoff «فلا تَعُدَّ الأختامَ الممتلئة… بل عُدَّ ما بقيَ عليك أن تدفعَه.»
- 41.5 outro «اعرف اللعبةَ قبل أن تدفعَ الثمن.»
Visuals: see storyboard.json. Signature moment (17.8–22 s): the empty slots of both cards fly down into two equal 5×2 cup grids with a big «=». One cup tries to leave the gift card's grid and drops back, and a red ✕ lands on the gift stamps.
The study numbers are left off the screen and out of the narration. The race shows only "faster".

## Narration
- gemini-3.8-flash-tts · Sadaltager (speed 1.05) via GitHub Actions; fallback_used: false; 2 takes (1 regeneration).
- Take 1: «بدا أنه» was heard as «بدأ أنه» in all 3 passes (whole file, align and per scene). Reworded to «وشَعَرَ أنه» and regenerated; take 2 is heard correctly in every pass.
- Tempo T = 1.20 (rubberband, formants preserved; at the cap). Raw 53.28 s became a 44.40 s VO. Speech-only ≈ 141 wpm (scene spans); listen_check gives 132.4 wpm including pauses.
- listen_check (Whisper medium, --channel daftarnoor): PASS, WER 0.061. Per-scene one-offs not repeated across passes: «الخناة» (الخانات), «مقهن» (مقهى), «أنه» (أنهى), «المنتلئة», «تفورا». The digits 10/12 in the per-scene pass are ASR formatting. Slogan heard correctly. align_ar matched 98/98.
- narration_cost_usd 0.0116 (final take; 2 takes ≈ $0.024) · shared_month_spend_usd 1.340 of $6 · backend_job_id 20261214T120022-moneytrap-ba42463e (earlier 20261214T115504-moneytrap-96b4c3e9).

## Verified sources (claims.json, claims_check --kind history: CLAIMS OK)
- Kivetz, Urminsky & Zheng, «The Goal-Gradient Hypothesis Resurrected», J. Marketing Research 43(1) 2006, 39–58. Sources: Columbia faculty page abstract, the paper PDF, Columbia Chazen summary, Chicago Booth Review (2008), Scientific American (Milkman/Urminsky).
  - Café on a university campus, 10 purchases for a free coffee. Interpurchase time fell as stamps accumulated, by about 20 % (PDF verbatim, also in Booth).
  - The 12-stamp card with 2 bonus stamps completed the 10 purchases faster. Means were 15.6 vs 12.7 days (Booth) and medians 10 vs 15 days (Chazen). Because mean and median figures differ across summaries, I left the number out.
- Left out: the Nunes & Drèze car-wash study (a separate experiment with 8 remaining), any percentages, and any claim that every customer buys more.
- Legitimate vs not: the script says the reward «ليست خدعة» and is useful for purchases you'd make anyway. It names no company and claims no deception.

## QC
QC machine: PASS auto 100.0 | 45.3 s | LUFS -14.1 TP -1.6 | beats 9.5/10 s, max gap 2.0 s | 1080×1920 30 fps H.264+AAC (render --concurrency=2, no tiled frames), no soft warnings.
First pass: auto 95, with a soft warning for 3 gaps over 3 s (8.3, 19.0, 37.0 s). Fixed with card punch-ins on «وفيها», «الهديّة» and «بل», plus a bigger cup lift.
Fixed on stills before the render: card B's slot numbers counted 3–14 (now 1–12); the study title wrapped onto the race; Sami overlapped the week tiles; the ✕ sat on the cup grid instead of the gift stamps.
Standard v3 self-score 83.5 (under the 85 target; no hard fail): hook 8.5, script 8.5, pacing 8.5, animation 8, motion 8, camera/scenes 8, audio 8, emotion 7.5, readability 8.5, accuracy 9.5.
Sound: voice + SFX only (77 cues on word times; synthesized whoosh + ka-ching; SFX ducked under speech); no music. Gentle compression, then a limiter at −14.1 LUFS. Production cost: narration ≈ $0.024; everything else $0.
Playback: I checked sampled frames, stills and the ASR passes; I didn't watch it at normal speed.

## Weak spots
- Sami is small and passive after the choice scene; the cards carry the story, so the emotion is weaker.
- 23.0–24.5 s: the study card is mostly alone until the race lanes appear on «أنهى».
- The acceleration timeline (29–32 s) is abstract: shrinking gaps between dots, with no unit.

## Questions for GPT
1. Muted at 360 px, does the «=» between two 10-cup grids read as "the gift saved nothing", or is the cup lift-and-drop needed?
2. Is the race lane (gift card wins, no number) a fair visual of the study result, or does it overstate it?
3. Title, description and hashtags for manual upload (GPT owns these).
MP4: moneytrap/videos/2026-12-14-ep15-stamp-card.mp4

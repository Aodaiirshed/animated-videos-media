Channel: WonderSynapse
# nasal-cycle — Why Is One Nostril Always Blocked? (2026-12-14)
Topic: The nasal cycle (turbinate venous sinusoids fill/empty alternately) | pillar: "why does your body do this?" | evidence: GPT fever-chills idea list ("nose switches which side feels blocked") + learnings hint "daily body moments win" (n=3); no outlier → exploratory
Scores: cur 9 emo 6 rec 8 nov 9 vis 8 prog 8 pay 8 share 9 | evid 6 | total 71/90 | Runner-up: pressure phosphenes ("seeing stars" when rubbing eyes, 63; mechanism less settled, invites eye-pressing). Dropped: cold air → watery eyes (overlaps 11 Dec tears/nose), ears ring in silence (mechanism debated).
Hooks: 1) "Right now, one nostril is working harder." (extraordinary fact, testable on the spot, 9) 2) "Your nose takes turns breathing." (8) 3) "Why is only one side of your nose blocked?" (question, 7) → used 1 (7 words, viewer can check it instantly, loops with ending) | HOOKTEST cutaway (even date): frame 0 = coronal nasal-cavity cutaway, left turbinates swollen coral (RESTING), right side open with streaming air (WORKING)
Growth V4: repo rev 7fb17c0 (skills 0d2fd41) | experiment HOOKTEST cutaway; LEN arm closed per weekly review → natural 42.4 s | topic evidence exploratory | 0–2 s cutaway + "one nostril is working harder" | 2–5 s the sides swap on "switch" | payoff: veins in turbinate tissue fill/empty under autonomic control (answered at 26 %, ≤60 %) | editorial hook score 8.5
Applied from 2026-12-13-fever-chills: one persistent state marker (the two passages themselves; no duplicate scale), max one new HUD label per beat in the middle, escalation (side-lying, cold) reuses the same swelling visual, no second mechanism; GPT idea used as topic. Standing 27 Nov rules: one mechanism + one hedged qualifier ("scientists think…rest and recover"), no gauges/numbers, doctor line on screen in payoff, labels ≥34 px.
## Script by scene
|0.15|hook|Right now, one nostril is working harder.|
|2.81|gap|And in a few hours, your nose will switch sides.|
|5.84|inside|Inside each side sit the turbinates: curled ridges of spongy tissue.|
|10.84|reveal|That tissue is packed with veins that fill with blood, like a sponge soaking up water.|
|15.65|swap|One side swells and narrows. The other empties and opens.|
|19.78|control|Your autonomic nerves run the switch.|
|22.29|total|Total airflow stays about the same, so you rarely notice.|
|26.00|why|Why take turns? Scientists think it lets each side rest and recover its moisture.|
|31.65|side|Lie on your side, and the lower nostril tends to fill up.|
|35.32|cold|A cold makes the swings bigger. That's when you feel it.|
|38.86|loop|That blocked nostril isn't broken. It's taking its turn.|
## Visual plan (face cutaway → turbinate → tissue → back out; scene code Nose.tsx)
hook: transparent face, coronal cutaway (septum, 3 turbinates per lateral wall, orbits, maxillary sinuses); left side swollen, air particles stream up the open right side | RESTING / WORKING
gap: sides swap on "switch" | EVERY FEW HOURS → ⇄ SWITCH
inside: Focus push into one cavity; superior/middle/inferior turbinates glow in turn, bone curl brightens on "curled", sinusoids on "spongy" | TURBINATES, CURLED BONE → SPONGY TISSUE
reveal (signature): tissue cross-section, curled bone core, artery feeding in, venous lakes fill red and the turbinate bulges on "sponge" | VEINS, FILL WITH BLOOD → LIKE A SPONGE
swap: pull out; one side swells, the other empties; air density follows | SWELLS·NARROWS, EMPTIES·OPENS
control: gold autonomic fibres on both lateral walls, pulses stronger on the emptying side | AUTONOMIC NERVES
total: sides swap there and back while a Y-schematic merges both into one steady stream (no numbers) | TOTAL ≈ SAME, YOU RARELY NOTICE
why: tissue view of the resting side, air slows, mucus film + droplets build | WHY TAKE TURNS? → SCIENTISTS THINK: REST + RECOVER
side: head turns onto a pillow, lower passage fills | LOWER SIDE FILLS
cold: upright, cold viruses drift in, swings overshoot to fully blocked | BIGGER SWINGS → NOW YOU FEEL IT
loop: hook framing, sides swap back to the frame-0 state | NOT BROKEN → TAKING ITS TURN; on screen "Always blocked on one side? Talk to a doctor."
## Claims (full ledger: claims.json, claims_check OK; c8 "debated", rest "established")
- Airflow normally asymmetric; ~70–80 % of adults cycle → PMC7675291 (Eccles review 2020) + PMC7207008 (study n=30) + pubmed 609283 (Mayo study n=50: 72 %)
- Switch every few hours → Cleveland Clinic (4–6 h) + PMC3199822 (Beule review: phases 1.6–7 h) + White 2015 model paper (1–7 h)
- Turbinates = curled bony ridges with swell tissue → StatPearls NBK544232 + Cleveland Clinic + PMC3199822
- Venous sinusoids fill/empty → PMC7675291 + PMC3199822 + StatPearls NBK544232
- Reciprocal congestion/decongestion → PMC7207008 + PMC3199822 + Cleveland Clinic
- Autonomic (sympathetic) control → PMC7207008 + PMC7675291 + StatPearls NBK544232
- Total airflow ~constant, rarely noticed → pubmed 609283 + PMC7207008 + PMC3199822
- Rest/recover moisture (debated, hedged "scientists think") → PMC3199822 ("discussed") + White 2015 (biomedcentral; "not fully understood")
- Lower side congests when lying on side → PMC7675291 + Cleveland Clinic
- Cold increases amplitude → Eccles 2020 (Cardiff ORCA copy) + PMC7207008
Accuracy 9/10: anatomy stylised (turbinates as scrolls with blobs of soft tissue; real ones are longer front-to-back); airflow drawn rising near the septum (real flow mostly through middle/inferior meatus, then back to the nasopharynx); autonomic fibres drawn along the lateral walls (really arrive posteriorly via the vidian/pterygopalatine route); "total ≈ same" HUD is a schematic, no numbers.
## QC
QC machine: PASS auto 100 | LUFS -14.4 TP -1.3 | beats 9.9/10s max gap 2.75 s | 42.4 s | vs ref wonder-funny-bone: OK
QC creative: hook 8.5 script 8.5 pacing 8.5 animation 8 motion 8 camera 8.5 audio 8.5 curiosity 9 readability 8.5 accuracy 9 = 85.5/100. Renders: 1 → 2 RESTING label shown from frame 0 (contrast readable muted in 0–2 s).
Weak spots: one coronal set-up carries 8 of 11 scenes (less scale travel than Fever/BrainFreeze; no person-level shot except the face outline); turbinate glyphs read as round blobs, not long scrolls; caption line crosses the chin outline; side-lying scene shows the head small.
## Narration
- gemini-3.8-flash-tts, Kore (1.05) · public/audio/WonderNose_vo.wav · 42.37 s · 175.9 wpm incl. pauses, listen_check PASS
- Pronunciation: Whisper small WER 0.0 %; "turbinates" and "autonomic" heard as written; no pron/en.json change; 0 regenerations.
- Voice/music: music 18.2 dB under voice in speech, ducked; final −14.4 LUFS, TP −1.3 dB · subtitle sync: align.py matched 116/116 words
- narration_cost_usd 0.00915 · shared_month_spend_usd 1.34878 · fallback_used false · backend_job_id 20261214T131932-wondersynaps-8d41c583
- Retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. Frame 0 is a schematic cutaway (no person). Does "RESTING vs WORKING" read in 0–1 s muted, or does the even-date cutaway arm need a face/nose cue first?
2. The face cutaway is reused for 8 scenes with only state changes; is that a consistent "instrument" or visual sameness in 15–35 s?
3. Is the "why take turns" qualifier (debated) worth 5 s, or should the side-lying/cold beats come earlier?
Distribution: vidIQ post dbfc337e-60f2-474d-89a3-3a1eaad71b4f, 18:00 Asia/Jerusalem (16:00 UTC): TikTok + Instagram scheduled in vidIQ; YouTube JnSNDtwVhcc uploaded via vidIQ (2nd of today), private until publishAt 18:00. Metadata: "Send this to…" caption, AI voice + illustrative animation disclosed, TikTok isAiGenerated, YouTube category 27, sources in description.
Playback audit: 10-still sheet, full-res frame 0, 0–2 s strip at 5 fps, measured audio; no full real-time playback. Next test: a face/nose-outline cue in the first 0.5 s of a cutaway-arm hook.
MP4: videos/2026-12-14/wonder-nasal-cycle.mp4

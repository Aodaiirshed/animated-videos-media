Channel: WonderSynapse
# fever-chills — Why Do You Get Chills With a Fever? (2026-12-13)
Topic: Why you shiver with a fever (PGE2 raises the hypothalamic set point) | pillar: "why does your body do this?" | evidence: GPT spicy-burn review candidate + last runner-up (71); learnings hint "daily body moments win" (n=3); no direct outlier → exploratory
Scores: cur 9 emo 7 rec 9 nov 8 vis 8 prog 9 pay 9 share 8 | evid 5 | total 72/90 | Runner-up: mint + cold water feels colder (TRPM8; needs sourcing). Dropped: ear pop (used 30 Nov), contagious yawn / side stitch (mechanism debated).
Hooks: 1) "You're burning up. So why are you shivering?" (contradiction, 9) 2) "Your fever makes you feel cold on purpose." (extraordinary fact, 8) 3) "Why do you shiver when your temperature is already rising?" (question, 7) → used 1 (shortest, clearest anomaly, loops) | HOOKTEST symptom (odd date): frame 0 = person under a blanket, shaking, teeth chattering, frost marks, coral core heat already visible + HUD BODY: FEVER
Growth V4: skill commit 0d2fd41 | experiment HOOKTEST symptom (closing arm per learnings) + LEN long 48.4 s (closing arm) | topic evidence exploratory | 0–2 s shivering person + "You're burning up" | 2–5 s ICY COLD skin vs RISING core | payoff PGE2 turns the set point up (answered at 36 %, ≤60 %) | editorial hook score 9
Applied from 2026-12-12-spicy-burn: one molecular scene only (reveal, PGE2 docking); earlier beats at organ/tissue scale; strong pull back to head then person after the reveal; GPT candidate hook (fever chills) used; no second mechanism. Standing 27 Nov rules: one mechanism, no gauges with invented numbers (set-point scale only labels the sourced ≈37 °C), doctor line on screen in payoff, labels ≥34 px.
## Script by scene
|0.15|hook|You're burning up. So why are you shivering?|
|2.96|gap|Your skin feels icy cold. But inside, your temperature is climbing.|
|7.53|thermo|Deep in your brain, the hypothalamus works like a thermostat, holding you near thirty-seven degrees.|
|13.31|immune|But when you're fighting an infection, immune signals reach it through your blood.|
|17.59|reveal|There, a molecule called prostaglandin E2 turns the setting up.|
|22.46|cold|Now your normal temperature counts as too cold. So your brain orders heat.|
|27.28|vessels|Vessels in your skin squeeze tight, so you turn pale and cold.|
|31.13|shiver|Then your muscles start shaking, making heat with every twitch.|
|35.01|climb|That's the chill. It lasts until you reach the new setting.|
|39.02|break|When the fever breaks, the setting drops. Now you're too warm for it, so you sweat.|
|44.53|loop|You're not shivering from cold. Your brain turned the heat up.|
## Visual plan (person → brain → capillary → molecule → back out)
hook: front-view transparent person in blanket, jitter shiver, chattering teeth, frost ticks; coral core level | FEVER / FREEZING HUDs
gap: push to torso; core fill rises on "inside" | ICY COLD vs RISING
thermo: match into side head cutaway (BrainFreeze geometry), Focus push to hypothalamus, pulse rings; set-point scale fades in | HYPOTHALAMUS, THERMOSTAT, NORMAL ≈ 37 °C
immune: vessel to the hypothalamus lights, mint cytokine blobs travel up; dissolve to brain capillary cross-section | CYTOKINES, VIA THE BLOOD
reveal (signature, only molecular scene): cytokine binds a wall cell, PGE2 (ring + two chains) leaves the wall and docks on a neuron receptor; neuron pulses; set-point marker slides up | PROSTAGLANDIN E2, SETTING ↑
cold: pull back to head; body-temp bar low vs set point high; signal runs down the spinal cord | TOO COLD, ORDER: HEAT
vessels: skin cross-section; vessel squeezes, heat wisps stop, skin pales | SQUEEZE → PALE + COLD
shiver: six muscle fibres twitching, heat sparks | SHIVERING, HEAT MADE
climb: back to person; core rises to gold dashed set line, shivering stops | THE CHILL → NEW SETTING
break: set line drops, warm aura, sweat beads; dissolve to skin with vessel opening + sweat | SETTING ↓, VESSELS OPEN, SWEAT
loop: hook framing, brain glows coral | NOT FROM COLD, HEAT TURNED UP; on screen "High or lasting fever? Talk to a doctor."
## Claims (full ledger: claims.json, claims_check OK; all "established")
- Feel cold + shiver with fever → https://my.clevelandclinic.org/health/symptoms/21476-chills + https://medlineplus.gov/ency/article/003091.htm + LibreTexts A&P 17.1F (textbook)
- Core temperature rising during chills → MedlinePlus + https://pmc.ncbi.nlm.nih.gov/articles/PMC7122269 (book chapter 2019)
- Hypothalamus = thermostat, normal ≈37 °C → https://www.merckmanuals.com/professional/infectious-diseases/biology-of-infectious-disease/fever (rev. 2024) + LibreTexts + PMC7122269
- Cytokines (IL-1β, IL-6) via blood act at brain endothelium in preoptic hypothalamus → https://pmc.ncbi.nlm.nih.gov/articles/PMC6047205 (review 2018) + Merck + PMC7122269
- PGE2 raises the set point (EP3, preoptic area) → PMC6047205 + PMC7122269 + LibreTexts
- Normal now "too cold" → heat conservation/production → Merck + LibreTexts + PMC6047205
- Skin vasoconstriction, pale/cold skin → Merck + PMC7122269 + MedlinePlus ("paleness")
- Shivering = muscle contraction making heat → Cleveland Clinic + Merck + PMC6047205
- Continues until temperature reaches the new set point → Merck + PMC7122269
- Set point falls → sweating + vasodilation → Merck + LibreTexts
Accuracy 9/10: hypothalamus/pituitary placed at the base of the brain anterior to the brainstem (stylised); the core "fill" and set line are a concept schematic (no numbers except sourced 37 °C); PGE2 drawn leaving a vessel-wall cell (consistent with endothelial signalling in PMC6047205, simplified); cytokines drawn as neutral blobs (render 3 replaced a Y shape that read as antibodies); "talk to a doctor" is a disclaimer, not a ledger claim. Order note: narration was generated before claims_check ran (check passed unchanged afterwards).
## QC
QC machine: PASS auto 100 | LUFS -14.2 TP -1.3 | beats 10.1/10s max gap 3.0 s | 48.4 s | vs ref wonder-funny-bone: OK
QC creative: hook 8.5 script 9 pacing 8.5 animation 8 motion 8.5 camera 8.5 audio 8.5 curiosity 9 readability 8.5 accuracy 9 = 86.5/100 Renders: 1 → 2 set-point labels moved off the frame edge, capillary/neuron lifted above captions, stamps moved off the spinal path; 2 → 3 cytokine glyph Y → blobs (antibody look).
Weak spots: person is flat line-art (simple face); captions sit over the torso/neuron body; shiver scene opens on static fibres for ~1 s; 36 px "NORMAL ≈ 37 °C" is at the size floor.
## Narration
- gemini-3.8-flash-tts, Kore (1.05) · public/audio/WonderFever_vo.wav · 48.39 s · 161 wpm incl. pauses (172 speech), listen_check PASS
- Pronunciation: Whisper small WER 0.8 % (only "thirty-seven" → "37"); "hypothalamus" and "prostaglandin E2" heard as written. pron/en.json: added E2 → "E-two" before generating; 0 regenerations.
- Voice/music: music 18.4 dB under voice in speech, ducked; final −14.2 LUFS, TP −1.3 dB · subtitle sync: align.py matched 130/130 words
- narration_cost_usd 0.01055 · shared_month_spend_usd 1.2667 · fallback_used false · backend_job_id 20261213T131839-wondersynaps-a929eee1
- Retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. The front-view person is simpler than the head cutaway. Does it still read as "shivering patient" in 0–1 s, or should the symptom frame open closer on the face?
2. Set point as a gold dashed line in the body plus a side scale: is one clear, or do the two together confuse?
3. Is the "fever breaks → sweat" beat (39–44 s) worth it as escalation, or does it dilute the one-mechanism payoff?
Distribution: vidIQ post 8ea47099-1791-4314-bbf4-8e352287a12e, 18:00 Asia/Jerusalem (16:00 UTC): TikTok + Instagram scheduled; YouTube 2NjjQXEKMk4 uploaded via vidIQ (3rd of today), public at 18:00. Metadata: "Send this to…" caption, AI voice + illustrative animation disclosed, TikTok isAiGenerated, YouTube category 27, sources in description.
Playback audit: 10-still sheet, full-res frame 0, 0–2 s strip at 5 fps, measured audio; no full real-time playback. Next test: symptom frame closer on the face.
MP4: videos/2026-12-13/wonder-fever-chills.mp4

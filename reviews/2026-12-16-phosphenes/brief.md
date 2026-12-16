Channel: WonderSynapse
# phosphenes — Why Do You See Colors When You Rub Your Eyes? (2026-12-16)
Topic: Pressure phosphenes = retina fires from pressure, brain reads it as light | pillar: "why does your body do this?" | evidence: learnings hint "daily body moments win" (n=3) + recurring search phrasing "why do I see colors when I rub my eyes" (OSU, Duke and Cleveland Clinic each run a page answering it); no outlier → exploratory
Scores: cur 9 emo 7 rec 9 nov 8 vis 10 prog 7 pay 8 share 8 | evid 5 | total 71/90 | Runner-up: why mint feels cold (GPT seed, TRPM8; 66, same "chemical opens a sensor gate" story as 12 Dec spicy). Dropped: warm/cool breath (physics, not body), sleeve-pressure tingle (repeats 8 Dec foot asleep), "light appears on the opposite side" escalation (only Wikipedia supports it → failed the 2-source gate).
Hooks: 1) "No light got in. Your eye saw it anyway." (contradiction, 9) 2) "Rub your eyes and you see colors. From where?" (question, 8) 3) "Those colors aren't on your eyelids." (7) → used 1 | HOOKTEST cutaway (even date): frame 0 = side cutaway of the eye, lid shut, fingertip pressing, retina sparking in colour, light rays blocked at the lid ("NO LIGHT IN")
Growth V4: repo rev b57d51f (skills 0d2fd41) | experiment HOOKTEST cutaway; LEN closed → natural 42.4 s | topic evidence exploratory | 0–2 s cutaway + "No light got in" | 2–5 s behind-the-lids view, colour blooms + "where from?" | payoff: pressure deforms retina → cells fire → brain reads it as light (answered at 40 %, ≤60 %) | editorial hook score 8.5
Applied from 2026-12-15-teeth-cold: theory/name beat keeps a state change behind it (blooms → eye slides in with retina firing on "think"); macro tissue shots carry a persistent "YOU ARE HERE" locator; second question ("why do eye doctors care about a flash?") placed right after the answer; doctor line and voice unchanged. Standing 27 Nov rules: one mechanism + one hedge line ("Most vision scientists think…"), no gauges/numbers, doctor line on screen in payoff, labels ≥34 px.
## Script by scene
|0.15|hook|No light got in. Your eye saw it anyway.|
|3.00|gap|Rub your closed eyes, and colors bloom in the dark. So where are they from?|
|7.51|retina|At the back of your eye sits the retina, a thin layer of light-sensing cells.|
|12.19|normal|Light hits those cells, they fire, and the optic nerve carries that to your brain.|
|16.67|reveal|But pressing on the eye deforms the retina, and that makes its cells fire too.|
|21.66|brain|Your brain can't tell what set them off. Retina signals read as light.|
|26.01|name|These are pressure phosphenes. Most vision scientists think they start here.|
|30.80|why|So why do eye doctors care about a flash?|
|33.95|tug|Because a retina being tugged can fire the same way, with no rubbing at all.|
|39.08|loop|No light got in. Your retina just said there was.|
## Visual plan (eye cutaway → behind the lids → retina tissue → nerve → brain → back; scene code Phos.tsx, Eye helper reused from Floaters.tsx)
hook: cutaway, lid shut, finger rubbing, coloured sparks on the retina, signals down the optic nerve, light rays stopped at the lid | NO LIGHT IN, RETINA: FIRING on "saw"
gap: behind-the-lids POV, colour blooms + rings + shimmering grid grow on "colors" | WHERE FROM? stamp; small "EYE DOCTORS: DON'T RUB HARD"
retina: camera travels to the back wall, then into the cell layer (photoreceptors facing the back wall, ganglion cells and fibre layer on the inner side) | RETINA, LIGHT-SENSING CELLS + locator
normal: lid open, rays through the lens to the back, cells fire, pulses run down the optic nerve, pan to nerve | LIGHT IN → CELLS FIRE → OPTIC NERVE → TO BRAIN
reveal (signature): same cell layer, no light; pressure from the eye wall bends the layer, the cells flash in colour and pulses run along the fibre layer | NO LIGHT, PRESSURE, FIRE ANYWAY
brain: small cutaway + optic pathway to the visual area at the back of the brain; PRESSURE? / LIGHT? → "= LIGHT", visual area glows
name: blooms; on "think" the eye slides in with the retina firing | PRESSURE PHOSPHENES, LEADING IDEA: THE RETINA
why: open eye, one white flash at the upper retina | A FLASH?, EYES OPEN · NO RUBBING
tug: gel pulls away from the upper retina, retina dented, flash + sparks, pulses | RETINA TUGGED, NO RUBBING; doctor card on screen
loop: back to the hook frame | NO LIGHT IN, doctor card, WONDERSYNAPSE
## Claims (full ledger: claims.json, claims_check OK; c5 "debated" + hedged, rest "established")
- Rubbing/pressing closed eyes produces light/colour (pressure phosphenes) → Cleveland Clinic phosphenes + OSU Wexner + Duke Eye Center
- Retina = light-sensing layer at the back; cells fire, optic nerve → brain → OpenStax Univ. Physics 3 §2.5 + Duke Eye Center
- Pressure deforms the retina and makes its cells fire → Cleveland Clinic ("Pressure on the eyeball can stimulate the retinal photoreceptor cells") + OSU + Duke
- Brain reads retina signals as light whatever the trigger → Duke (Lad: "normal activity of the visual system after stimulation … other than light") + Cleveland Clinic
- "Most vision scientists think they start here" (hedged) → Duke ("Most vision researchers believe…") + OSU ("generated by the retina")
- Tugged retina (tear/detachment) gives flashes with no rubbing; see an eye doctor right away → OSU Wexner + NEI (NIH) retinal detachment
- On screen "don't rub hard" → Duke (ophthalmologists advise against vigorous rubbing); colours/sparks/shapes fade in seconds → Cleveland + OSU
Accuracy 9/10: brain pathway drawn as one curve (no chiasm/thalamus); pressure shown pushing from the eye wall in the tissue shot while the finger presses the front (stylised); cell type kept generic because sources disagree (photoreceptors vs ganglion cells); tissue scale illustrative.
## QC
QC machine: PASS auto 100 | LUFS -14.5 TP -1.4 | beats 12.54/10s max gap 3.0 s | 42.4 s | vs ref wonder-funny-bone: OK
QC creative: hook 8.5 script 8.5 pacing 9 animation 8.5 motion 8.5 camera 8.5 audio 8.5 curiosity 9 readability 8.5 accuracy 9 = 87/100. Renders: 1 → 2 (first render had a 3.5 s beat gap in the "name" theory beat, exactly the GPT-flagged risk; fixed by the eye sliding in on "think").
Weak spots: hook sparks are small at phone size (the finger reads first); brain scene outline is simple; behind-the-lids POV used twice (gap, name); doctor line 40 px.
## Narration
- gemini-3.8-flash-tts, Kore (1.05) · public/audio/WonderPhos_vo.wav · 42.12 s · 180.9 wpm incl. pauses (range 150–185), listen_check PASS
- Pronunciation: Whisper small WER 3.1 %; "phosphenes" heard as "phosphines" (homophone, /ˈfɒsfiːnz/ — no fix needed); "light-sensing" as "light sensing"; "its" as "it"; no pron/en.json change.
- Regenerations: 1 (pauses +0.17 s per line for pace 187.7 → 180.9; audio from cache, $0)
- Voice/music: music 18.9 dB under voice in speech, ducked; final −14.5 LUFS, TP −1.4 dB · subtitle sync: align.py matched 126/127 words
- narration_cost_usd 0.00871 · shared_month_spend_usd 1.53099 · fallback_used false · backend_job_id 20261216T132331-wondersynaps-c31b222f
- Retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. Cutaway frame 0: does the finger + lid read as "rubbing a closed eye" muted, or do the small retina sparks get lost so it reads as a generic eye diagram?
2. The behind-the-lids POV appears at 3 s and again at 26 s. Is the repeat a useful callback or visual sameness?
3. Does the flash/retinal-tear turn (31–39 s) land as a payoff, or does it feel like a safety PSA tacked on?
Distribution: vidIQ post 448bfb00-839b-43f2-a7bd-3d810b8fa42c, requested 18:00 Asia/Jerusalem (16:00 UTC) | TikTok + Instagram: scheduled in vidIQ for 16:00 UTC (not yet on platform) | YouTube jr878bTeniI: upload completed via vidIQ (3rd of today), publishAt 16:00 UTC requested; public status not verified at write time. Metadata: "Send this to…" caption, AI voice + illustrative animation disclosed, TikTok isAiGenerated, YouTube category 27, sources in description; music = Pixabay library track (license per tools/sfx).
Playback audit: 10-still sheet, full-res frame 0, 0–2 s strip at 5 fps, measured audio; no full real-time playback. Next test: larger, brighter hook sparks on a cutaway-arm opener.
MP4: videos/2026-12-16/wonder-phosphenes.mp4

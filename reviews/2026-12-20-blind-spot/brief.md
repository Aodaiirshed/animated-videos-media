Channel: WonderSynapse
# blind-spot — Find Your Blind Spot: Why Every Eye Is Blind in One Spot (2026-12-20)
Topic: each eye's blind spot = optic disc (ganglion-cell axons exit, no photoreceptors); other eye covers it + brain fills it in; viewer test | pillar: v5 "test the viewer can try now" + body mechanism | evidence: v5 pillar note (references/wondersynapse.md) + classic search phrasing "blind spot test"; no fresh outlier (weekly scan: none ≥3x in niche) → exploratory
Scores: cur 9 emo 6 rec 7 nov 8 vis 9 prog 8 pay 9 share 9 | evid 6 | stakes 4 | total 75/100 | Runner-up: bruise colours (72: rec 10 but weaker proof beat). Dropped: hypnic jerk, side stitch (mechanism debated).
Hooks: 1) "Each eye is blind in one spot." (contradiction, 8.5) 2) "Cover your left eye. This dot is about to vanish." (test-first, 8; frame 0 would be a card, not the mechanism the cutaway arm needs) 3) "Your eye's wiring punches a gap in your vision." (mechanism, 7: "punches" overstates) → used 1 | HOOKTEST cutaway (even date): frame 0 = top-down cutaway of the right eye, rays landing on the retina, the coral ray aimed at the optic disc lights nothing
FRAME0: subject ~55 % of height (globe + optic nerve), 4 words "BLIND IN ONE SPOT" (150 px Bebas, one line), key colour clinical lilac-white + coral/cyan (new vs 18 Dec pale teal, 19 Dec warm cream)
Growth V4: repo rev 78724ae (skills 3076f9d) | experiment HOOKTEST cutaway; LEN natural 40.2 s | topic evidence exploratory | 0–2 s rays fill the eye, disc ray lands 0.9 s (hit + coral flash), push toward the disc from 1.5 s | 2–5 s test card: cover left eye, stare at + | payoff: answer (no sensors at the exit) at 23–24 s = 58 %; dot became background at 34 s | editorial hook score 8.5
Applied from 2026-12-19-onion-tears (last approved): light base, one recurring object changing state (retina: lit → wired → bundled → dark exit; card: dot → hole → filled), 50 px care card in the payoff slot. Owner 19 Dec test continued: cause shown moving before the term ("light-sensing cells" fire and wires grow before "optic nerve" at 20.1 s). Owner 19 Dec safe-test rule: action given at 2.6 s, targets never move (cross 150/980, dot 930/980, ~4.8 cm apart on a 6.5 cm-wide phone → vanishes near 15–20 cm), 2.2 s of silence to try it.
RETENTION: ref = Onion Tears (19 Dec, last approved) and Held Sneeze (18 Dec, last cutaway arm) | test = mechanism on frame 0 + viewer test by 2.6 s instead of a context line | frame-zero action = light rays filling the eye, disc ray landing on the dark exit | 4–10 s = instruction card held still for the viewer's attempt (deliberate: allow time to try) | timed proof = "never seen" disc ray lands dark 23.6–24.4 s; card dot replaced by background 33–34.9 s | QC evidence = qc_gate PASS 100 + 20 decoded frames of the final encode incl. 0/0.5/1/1.5/2 s and each transition | metric = 12 s retention point + avg view duration vs Held Sneeze (cutaway) and Onion (symptom) at 24 h/48 h/D7, native stayed separately | next = if 5–12 s drops, test a 1.2 s pause + a visible countdown-free "closer" icon move instead of the 2.2 s held card
## Script by scene (t = narration start, s)
|0.15|hook|Each eye is blind in one spot.|
|2.70|test|Cover your left eye. Stare at the cross.|
|5.25|closer|Slowly bring your phone closer. (2.2 s silence)|
|9.29|vanish|At one distance, the dot disappears.|
|12.09|wires|Why? Light-sensing cells line the back of your eye, each wired to your brain.|
|17.21|exit|And all those wires leave through one exit: the optic nerve.|
|21.13|reveal|That exit has no light sensors. Light that lands there is never seen.|
|25.94|question|So why don't you see a hole?|
|27.77|fill|Your other eye covers it, and your brain fills the gap with what's around it.|
|31.78|payoff|That's why the dot didn't go black. It became background.|
|35.28|loop|Shut one eye, and part of your view is your brain's best guess.|
## Visual plan (BlindSpot.tsx; Focus camera pattern, v5 Face/HookTitle/fx; all story scenes new)
hook: lilac lab, top-down right-eye section (cornea up, nasal side = screen left), ray fan crosses at the pupil and lights receptors; coral ray lands on the disc gap (hit 0.9 s), camera pushes toward the disc
test/closer/vanish: clean card, black + at left, coral dot at right, never moving; Face rig with a hand over its left eye; COVER LEFT EYE → STARE AT + → MOVE CLOSER → WHERE'S THE DOT?
wires: whip back into the eye, zoom to the back wall; receptors fire, cyan wires grow along the inner (vitreous-side) surface toward one point, signal pulses | LIGHT-SENSING CELLS → EACH SENDS A SIGNAL
exit: wires bundle and dive out through the wall into the yellow optic-nerve cable | ONE EXIT → OPTIC NERVE
reveal: extreme close-up of the gap (wires only, no receptors), pull back as the coral ray lands dark | NO LIGHT SENSORS → BLIND SPOT stamp
question: card again, dot area turns into a black hole (what you'd see if nothing hid it) | A HOLE?
fill: mint field of the other eye covers it; then the patch is painted with the background grid | BRAIN FILLS IT IN
payoff: black-hole ghost crossed out, dashed ring where the dot was | BACKGROUND stamp, SIMULATED VIEW tag, doctor card
loop: back out to the frame-0 eye (match to the opening), disc glowing | BRAIN'S GUESS, doctor card, WONDERSYNAPSE
## Claims (claims.json, claims_check OK)
- Blind spot = retinal region with no photoreceptors, insensitive to light → NCBI Purves Neuroscience 2e NBK11145 (textbook) + Cleveland Clinic Scotoma
- Test (one eye shut, stare at +, move page; dot vanishes) → Scientific American "Mind the Gap" (Ramachandran) + Univ. Montana handout
- Receptor signals leave via ganglion-cell axons on the innermost layer → UMN Sensation & Perception + NCBI Purves
- Axons bundle and exit at the optic disc (nasal retina) as the optic nerve → NCBI Purves + UMN
- No photoreceptors at the exit → U. Oregon neurobiology + UMN
- Other eye compensates; brain fills in with background → Scientific American + Cleveland Clinic Scotoma
- Card "Changes in your vision? Talk to a doctor." → Cleveland Clinic Visual Field Defects + MSD Manual (sudden vision loss)
Accuracy 9/10: disc nasal and ray from the temporal side correct; wires drawn on the inner surface diving through the wall (inverted retina) correct; disc offset and ray angles exaggerated for legibility (diagram, no numbers); bipolar-cell relay simplified to "each wired"; fill-in shown as a labelled simulation.
## QC
QC machine: PASS auto 100 | LUFS -14.2 TP -1.3 | beats 13.7/10s max gap 2.0 s | 40.2 s | vs ref wonder-funny-bone: OK
QC creative: hook 8.5 script 9 pacing 8.5 animation 8.5 motion 8.5 camera 8.5 audio 8.5 curiosity 9 readability 8.5 accuracy 9 = 87/100. Renders: 1 full (stills pass moved the end stamp off the captions).
Weak spots: 5.3–9.3 s is a held card (deliberate, but the quietest stretch of the video); white captions sit on a light base and rely on their navy outline; frame 0 rays are only half drawn; "SIMULATED VIEW" tag is small (40 px); the BLIND SPOT stamp crosses the cornea outline.
Playback audit: sampled only — 18 preview stills, qc_gate 10-still sheet, 20 decoded frames of the final encode (0, 0.5, 1, 1.5, 2, 2.6, 2.8, 5.3, 9, 12, 12.4, 17.3, 20.4, 24.7, 26, 27.8, 32, 34.9, 35.4, 39.9 s; 3 at full res) and measured audio (ebur128, voice-music balance); no real-time playback with sound, no phone-device playback, test not tried on a real phone.
## Narration
- gemini-3.8-flash-tts, Kore (1.05) · public/audio/WonderBlindSpot_vo.wav · 39.33 s · 166.3 wpm incl. pauses (range 150–185) · listen_check PASS, Whisper small WER 1.8 % (only "light-sensing" hyphenation), "optic nerve" heard correctly, no names
- Regenerations: 0 · auto-QC note "silence gap 2.3 s" = the deliberate try-it pause · voice/music: music 19.4 dB under voice in speech, ducked; final −14.2 LUFS, TP −1.3 dB (volume +2.4 dB + alimiter) · subtitle sync: align.py matched 108/109 words
- narration_cost_usd $0.00809 · shared_month_spend_usd $1.98 · fallback_used false · backend_job_id 20261220T131806-wondersynaps-2ff6c030
- Retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. Muted at phone size, does the frame-0 cutaway (rays + dark disc + 4 words) read as a problem in under a second, or does it need a face?
2. Does the 2.2 s held test card (5–9 s) earn its silence, or should the instruction move faster?
3. Is "Shut one eye… your brain's best guess" a stronger ending than repeating the test?
MP4: videos/2026-12-20/wonder-blind-spot.mp4
Distribution: requested 18:00 Asia/Jerusalem (16:00 UTC) | vidIQ post 1aa81d30-f39e-461d-acc4-ac09aa854318 | YouTube C8A5OPnzqYg upload completed via vidIQ (slot 3 of 3), public at the 18:00 publish time (not verified public at write time) | TikTok + Instagram scheduled 16:00 UTC | Metadata: "Send this to…" caption, AI voice + illustrative animation disclosed, TikTok isAiGenerated, sources in YouTube description; music = Pixabay library track.

Channel: WonderSynapse
# dizzy-spin — Why Do You Get Dizzy After Spinning? (2026-12-17)
Topic: dizziness after spinning = semicircular-canal fluid keeps moving after you stop | pillar: "why does your body do this?" | evidence: learnings hint "daily body moments win" (n=3) + recurring search phrasing "why do you get dizzy after spinning" (Live Science, Univ. Newcastle, Illinois "Ask the Van", Children's Museum all answer it); no outlier scan used → exploratory
Scores: cur 9 emo 7 rec 10 nov 7 vis 10 prog 8 pay 8 share 8 | evid 5 | total 72/90 | Runner-up: why onions make you cry (68; eye topic right after phosphenes, and a 3-step chemistry chain breaks "one mechanism"). Dropped: hypnic jerk (mechanism debated, thin sources), cold-air runny nose (3rd nose video in a week).
Hooks: 1) "You stopped spinning. The room didn't." (contradiction, 9) 2) "Your inner ear is still spinning." (fact, 7.5) 3) "Why does the room keep turning after you stop?" (question, 7) → used 1 | HOOKTEST symptom (odd date): frame 0 = person just stopped, arms out, room whirling past with motion ghosts, "YOU: STOPPED"
Growth V4: repo rev 7a235e1 (skills c7f26c1) | experiment HOOKTEST symptom; LEN closed → natural 44.1 s | topic evidence exploratory | 0–2 s room sweeping past a still person + "You stopped spinning" | 2–5 s camera tilts feet→head, "WHO SAYS 'TURNING'?", inner ears light | payoff: fluid keeps swirling after you stop → flap bends the other way → ear reports opposite spin (answered at 49 %, ≤60 %) | editorial hook score 8.5
Applied from 2026-12-16-phosphenes: doctor card text 40 → 50 px (same slot, no runtime added); revisits come back with a new state (ring scenes: still → turning → frozen with fluid running on → settling; loop returns to the hook frame with ears lit + "EAR FLUID: STILL MOVING"). Cutaway-pulse test deferred to the next even date. Standing 27 Nov rules: one mechanism, no gauges/numbers, doctor line on screen in payoff (eyes→loop), labels ≥44 px.
## Script by scene
|0.15|hook|You stopped spinning. The room didn't.|
|3.03|gap|Your feet are planted. So what's still telling your brain you're turning?|
|7.09|canals|Deep in each inner ear sit three tiny loops, filled with fluid.|
|11.95|sensor|In each loop, a gel flap rests on hair cells. Bend it, and they fire: you're turning.|
|17.50|spin|Spin, and the fluid lags behind, bending that flap.|
|21.05|reveal|Then you stop. But the fluid keeps swirling, and bends the flap the other way.|
|25.63|brain|So your ear reports a spin in the opposite direction, while your body stands still.|
|30.77|eyes|Even your eyes flick sideways, chasing a spin that isn't happening.|
|35.48|settle|As the fluid slows, the flap settles, and the room finally stops.|
|39.81|loop|You stopped spinning. Your inner ear didn't.|
## Visual plan (person in a room on a cylinder → side head → labyrinth → one canal ring → back; scene code Spin.tsx, HUD helpers from Phos/BrainFreeze, all story scenes new)
hook: room walls/windows/doors sweep past with motion ghosts, tilting frame, person wobbling, dizzy orbit | YOU: STOPPED, ROOM: STILL TURNING; inner ears light on "didn't"
gap: camera at the planted feet, tilts up to the head; brain glows on "brain", both inner ears pulse on "turning" | FEET: PLANTED, WHO SAYS "TURNING"?, SIGNAL FROM HERE
canals: side-head cutaway (BrainFreeze outline), travel in to the inner ear; 3 loops light one by one on "three", fluid runs in them | INNER EAR, 3 LOOPS · AT RIGHT ANGLES, FILLED WITH FLUID
sensor: dive into one loop's ampulla: crista of hair cells, cupula, nerve; flap bends on "Bend", cells fire, pulses run | GEL FLAP (CUPULA), HAIR CELLS, FIRE!, SIGNAL: "TURNING"
spin: canal ring turns clockwise (wall ticks move), fluid particles trail behind, flap leans | HEAD TURNS ↻, FLUID LAGS, FLAP BENDS
reveal (signature): ring slams to a stop with a jolt, fluid streams on, flap flips; camera dives to the ampulla | STOP, FLUID KEEPS GOING ↻, FLAP BENDS THE OTHER WAY
brain: room drifts the other way around a still person; inset canal with flipped flap + firing | EAR: SPINNING ↺, BODY: STILL
eyes: two eyes, slow drift right then fast flick left (post-rotatory nystagmus, fast phase opposite the spin) | NYSTAGMUS, CHASING A FAKE SPIN, doctor card
settle: fluid slows, flap straightens; cut to the room easing to a stop | FLUID SLOWS, FLAP SETTLES, ROOM STOPS, doctor card
loop: back to the hook frame, ears lit and swirling | EAR FLUID: STILL MOVING, doctor card, WONDERSYNAPSE
## Claims (full ledger: claims.json, claims_check OK; all "established")
- 3 fluid-filled loops (semicircular canals, endolymph) per inner ear → MSU Open Books Intro to Neuroscience ch.33 + StatPearls NBK558926 + UTHealth Neuroscience Online ch.10
- Ampulla holds a gel cupula on hair cells; bending it changes firing = rotation signal → StatPearls ("gelatinous bulb rests upon hair cells and shifts with rotation") + UTHealth ("stereocilia … embedded in the gelatinous cupula") + MSU
- Turning starts → fluid lags (inertia) and bends the cupula → UTHealth + MSU + Live Science
- Stop → fluid keeps moving, bends cupula the other way → MSU ("continues to move for a brief period … dizziness") + Live Science + AAO EyeWiki
- Ear reports opposite rotation while still → Univ. Newcastle (A/Prof R. Lim) + AAO EyeWiki ("sensation of rotating in the opposite direction")
- Eyes flick = post-rotatory nystagmus → AAO EyeWiki ("reflexive, transient, conjugate, jerk nystagmus … due to the movement of the cupulas") + Univ. Newcastle
- Brief, settles as fluid slows (no time figure given; none sourced) → MSU + EyeWiki + Live Science
- On screen "Dizzy without spinning, or it keeps coming back? Talk to a doctor." → NHS Dizziness ("See a GP if: it will not go away or it keeps coming back")
Accuracy 9/10: labyrinth stylised (loops at right angles, cochlea for context, scale illustrative); canal ring rotation exaggerated for visibility; the "catch-up during steady spinning" step left out on purpose (only 1 source found); hair bundles drawn into the cupula base (UTHealth) while narration says "rests on" (StatPearls).
## QC
QC machine: PASS auto 100 | LUFS -14.0 TP -1.3 | beats 16.14/10s max gap 1.75 s | 44.1 s | vs ref wonder-funny-bone: OK
QC creative: hook 8.5 script 9 pacing 9 animation 8.5 motion 8.5 camera 8.5 audio 8.5 curiosity 8.5 readability 8.5 accuracy 9 = 87/100. Renders: 1 (stills pass fixed: ring rotation capped at 70° so the ampulla stays in view, label pills behind callouts, feet in frame).
Weak spots: person is a simple wireframe mannequin; canal ring used in 4 scenes (each with a new state, but sameness risk 17–39 s); labyrinth reads small before the dive; "lags" heard as "legs" by Whisper (captions say "lags").
## Narration
- gemini-3.8-flash-tts, Kore (1.05) · public/audio/WonderSpin_vo.wav · 43.19 s · 161.2 wpm incl. pauses (range 150–185) · listen_check PASS
- Pronunciation: Whisper small WER 0.9 %; only "lags" → "legs" (vowel, single word; no medical terms at risk; no pron/en.json change). Regenerations: 0
- Voice/music: music 19.3 dB under voice in speech, ducked; final −14.0 LUFS, TP −1.3 dB (volume +2.6 dB + alimiter) · subtitle sync: align.py matched 116/116 words
- narration_cost_usd 0.00925 · shared_month_spend_usd 1.63513 · fallback_used false · backend_job_id 20261217T131832-wondersynaps-0dd5140b
- Retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. Symptom frame 0: does a still wireframe person with the room sweeping past read as "dizzy after spinning" muted in the first second, or does it read as "the camera is moving"?
2. The canal ring carries sensor → spin → stop → settle (17–39 s). Is the state change per beat enough, or should the eyes beat move earlier to break it up?
3. Does the nystagmus beat (30–35 s) land as an escalation/payoff, or as a detour after the answer at 21 s?
Playback audit: 10-still sheet, full-res frame 0, 0–2 s strip at 5 fps, measured audio; no full real-time playback.
MP4: videos/2026-12-17/wonder-dizzy-spin.mp4
Distribution: vidIQ post cdda0fc8-446f-4cf0-a34c-0ca13a4bb919, requested 18:00 Asia/Jerusalem (16:00 UTC) | TikTok + Instagram: scheduled in vidIQ for 16:00 UTC (not yet on platform) | YouTube W7-Y9Fp6_RY: upload completed via vidIQ (3rd of today), publishAt 18:00 requested (private until then; public status not verified at write time). Metadata: "Send this to…" caption, AI voice + illustrative animation disclosed, TikTok isAiGenerated, YouTube category 27, sources in description; music = Pixabay library track (license per tools/sfx).

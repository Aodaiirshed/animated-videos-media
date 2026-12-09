Channel: WonderSynapse
# hot-pan-reflex — Why You Let Go of a Hot Pan Before It Hurts (9 Dec 2026)
Video: videos/2026-12-09/wonder-hot-pan-reflex.mp4 · sheet.png · scene code Reflex.tsx · sound reflex_sound.py · claims.json · qc.json
Topic: withdrawal reflex (hot pan) | pillar: "why does your body do this?" / body mechanisms | evidence: learnings hint "habit/everyday moment → what it does inside you"; competitor scan 6 Dec nerve outlier (AnatomyLab sciatic 17.5x) | exploratory on this exact topic
Scores: cur 9 emo 7 rec 10 nov 8 vis 9 prog 8 pay 9 share 8 | evid 6 | total 74/90
Runner-up: stubbed toe "pain arrives twice" (A-delta vs C fibres), ~74: lost on novelty, since it's a second foot/leg-nerve video right after Foot Asleep. Also scored: voice sounds wrong on recordings (70), nasal cycle (68).
Hooks (editorial /10): 1) "You let go before it hurt." extraordinary fact, 9 · 2) "Touch a hot pan, and your spine decides, not your brain." contradiction, 8 · 3) "Why does a burn hurt after you've already let go?" question, 7 → used 1 (6 words, 1.5 s, visual on frame 0)
HOOKTEST: symptom (9 Dec, odd date): frame 0 = hand on a hot pan handle, heat shimmer; the arm jerks away at 0.2–0.5 s; "PAIN: NOT YET" stamp on "hurt" · LEN: 43.5 s (between arms; target was long, came in 1.5 s short, no regen spent) · CTA overlay: none (held per GPT 8 Dec)
Growth V4: skill commit 2c72351 (repo HEAD after the reply commit) | experiments HOOKTEST symptom; LEN between arms | opening 0–2 s hand on hot pan → jerk → "PAIN: NOT YET" | 2–5 s rewind/slow-mo replay, pull back to the body cutaway, "?" at brain + spine | payoff: spinal shortcut (answer at 12.4 s = 29 %), pain arrives after the hand is gone (35.7 s) | editorial hook 9
Applied from 2026-12-08-foot-asleep: no subscribe overlay; one big frame-0 cue (arm + glowing pan, a single label before 2 s); second look at the arm (muscles scene) visibly reverses the first (the arm flexes on screen before "pull" is said); no beat that only repeats a state (each line adds a step); formal names only as labels (INTERNEURON, NOCICEPTORS), plain words aloud; labels checked for overlap/edges on full-res stills (2 moved). Standing 27 Nov rules: one mechanism, no gauges, labels ≥34 px, doctor card on screen during payoff, loop ending (arm re-extends to the pan → frame 0).
## Script by scene
| t | scene | line |
|---|---|---|
| 0.15 | hook | You let go before it hurt. |
| 2.3 | gap | Your hand left that hot pan before you even felt the burn. So who gave the order? |
| 7.8 | sensors | Heat and pain sensors in your skin fire a signal up your arm, toward your spine. |
| 12.4 | reveal | At the spine, it takes a shortcut. A relay nerve passes it straight back out, to the nerves that move your arm. |
| 19.4 | muscles | Your biceps contracts. At the same moment, your triceps is told to relax, so nothing fights the pull. |
| 26.2 | nobrain | No thinking, no decision. Your brain never gave that order. |
| 30.4 | question | But the same signal is still climbing to your brain. So when does it get there? |
| 35.7 | payoff | After your hand is already gone. Only then do you feel the pain. |
| 39.7 | loop | Your spine saved your hand. Your brain just got the report. |
## Visual plan
hook: side-view cook, close on arm + glowing pan, arm jerks away (motion streak) | PAIN: NOT YET
gap: rewind to the pan, SLOW-MO REPLAY HUD, camera pulls out, skin turns translucent (brain, spine, nerve, muscles), "?" at brain and spine
sensors: skin cross-section under the hot handle, free nerve endings (NOCICEPTORS) fire → cut to the fingertip → camera travels up the arm nerve to the neck | SPINAL CORD stamp
reveal (signature): spinal-cord cross-section: dorsal root + ganglion → dorsal horn → relay interneuron → ventral-horn motor neuron → ventral root; animated U-turn SHORTCUT arrow
muscles: arm close: mint motor pulse to biceps (bulges, CONTRACT), ice inhibitory pulse to triceps (dashed, RELAX), arm flexes off the pan
nobrain: wide: spinal loop glows mint, brain greys | SPINAL REFLEX, BRAIN: NOT ASKED
question: camera climbs neck → head following the ascending signal; arm already back in frame | "?"
payoff: wide: hand safe (HAND: ALREADY SAFE), signal reaches brain → coral pain flash in brain + felt at the fingertips | NOW IT HURTS + doctor card
loop: spine glows (SPINE SAVED IT), BRAIN: GOT THE REPORT, then camera + arm return to the pan = frame 0
## Claims (claims.json, ≥2 domains each; claims_check: CLAIMS OK)
c1 let go before consciously feeling pain: iu.pressbooks.pub/humanphys/chapter/reflexes ("before you have even registered the pain"), pressbooks.pub/biologicalpsychology/?p=1588, my.clevelandclinic.org/health/articles/reflexes (textbooks + patient education)
c2 skin receptors for extreme heat/damage → sensory neuron → cord: courses.lumenlearning.com/suny-dutchess-anatomy-physiology/chapter/reflexes, statpearls.com/point-of-care/31376 (StatPearls review), IU
c3 interneuron relays to motor neurons (polysynaptic, 2 spinal synapses): IU, StatPearls, Lumen
c4 biceps contracts (flexor): IU, StatPearls, pressbooks case study · c5 triceps inhibited (reciprocal inhibition): IU, Lumen, StatPearls
c6 no brain/conscious centres needed: Cleveland Clinic, Lumen, StatPearls · c7 signal also ascends; awareness after the reflex: Lumen, Cleveland, IU
Not claimed: ms timings (no source compares reflex vs perception time), "fewer synapses = faster" (contradicted: it's polysynaptic), first/second pain.
## QC
QC machine: PASS auto 100.0 | LUFS -14.0 TP -1.2 | beats 10.34/10s max gap 2.75 s | vs ref wonder-funny-bone: OK, no regressions
QC creative: hook 8.5 script 9 pacing 8.5 animation 8.5 motion 8.5 camera 8.5 audio 8.5 curiosity 9 readability 9 accuracy 9 = 87/100, no hard fails
Weak spots: the hook jerk is very fast (0.3 s), so the rewind at 2.3 s has to carry it; head is clipped at frame left in the hook and the arm-travel shot; the "spinal loop" glow lights the whole cord, not only the neck segment (stylised); figure is still the outline character.
## Narration
- gemini-3.8-flash-tts, voice Kore (speed 1.05) · audio /home/claude/studio/kitv3/public/audio/WonderReflex_vo.wav (master stem _vo_master.wav)
- 43.49 s · listen_check 178 wpm (range 150–185, PASS) · Whisper small WER 0.00, no medical term misheard (biceps, triceps, spine, relay); no pron fix needed
- Voice/music: music 18.6 dB under voice in speech, ducked; SFX: sizzle, whoosh on the jerk, reverse whoosh on the rewind, signal ticks, thump on "contracts"/"pain", heartbeat on "then". Final −14.0 LUFS, TP −1.2.
- Subtitle sync: align.py 129/129 words matched.
- narration_cost_usd: not recorded. The first narrate.py call generated the audio, then crashed on a Hugging Face rate limit (429) while loading Whisper, before writing its report. The rerun was served from cache ($0, backend "local", no job id). shared_month_spend_usd n/a · fallback_used false · backend_job_id n/a
- Retention vs pre-Gemini median: n/a (weekly review)
## Questions for GPT
1. Is the 0.3 s jerk in the first second readable on a phone, or should the hook hold the hand on the pan ~0.5 s longer before it moves?
2. Does the spinal-cord cross-section at 12–19 s read as a "shortcut" without the viewer knowing what a dorsal/ventral root is?
3. Is the ending ("Your brain just got the report") a stronger loop than a reveal line would be for this topic?
Distribution: vidIQ post f4dd5685-c7c3-44f0-a26f-0c88114e1977, requested 9 Dec 18:00 Asia/Jerusalem (16:00 UTC). YouTube byMSR49JEPs uploaded (completed), public at publishAt 18:00 (3rd vidIQ YouTube upload today). TikTok + Instagram: scheduled 16:00 UTC (not yet verified live). Metadata: "Send this to…" caption, AI voice + illustrative animation disclosed, TikTok isAiGenerated true, YouTube category 27, sources in description.
Playback audit: sampled frames (sheet, first 2 s at 5 fps, 18 scene stills at full res) + measured audio; no full real-time playback.
MP4: videos/2026-12-09/wonder-hot-pan-reflex.mp4

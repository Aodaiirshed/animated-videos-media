Channel: WonderSynapse
# foot-asleep — Why Does Your Foot Fall Asleep? (8 Dec 2026)
Video: videos/2026-12-08/wonder-foot-asleep.mp4 (TikTok/IG) · videos/2026-12-08/wonder-foot-asleep-yt.mp4 (YouTube, CTA test #2) · sheet.png · scene code FootAsleep.tsx · sound foot_sound.py · claims.json · qc.json
Topic: Why your foot falls asleep | pillar: "why does your body do this?" / unexpected symptoms | evidence: competitor scan 6 Dec: AnatomyLab "Irritating the Sciatic Nerve" 17.5x; learnings hint "habit you do daily -> what it does inside you" (knuckle crack, our top IG)
Scores: cur 9 emo 6 rec 10 nov 7 vis 9 prog 8 pay 8 share 8 | evid 7 | total 72/90
Runner-up: why holding your breath has a limit (CO2, not O2), ~68: weaker recognition, harder to film.
Hooks (editorial /10): 1) "Your foot isn't asleep. Its nerve just went silent." contradiction, 9 · 2) "Pins and needles is your nerve rebooting." fact, 8 · 3) "Why does a numb foot suddenly sting?" question, 7 → used 1 (clear contradiction + one-image promise)
HOOKTEST: cutaway (8 Dec, even date) · LEN: short arm #5 (36.5 s; long 5 vs short 4 before today) · CTA=yes (YouTube render only, #2)
Growth V4: skill commit 07ffd24 (repo HEAD at start) | experiments HOOKTEST cutaway, LEN short, CTA overlay #2 (YT only) | opening 0–2 s side-view seated cutaway, crossed legs, glowing nerve brain→foot with signals, coral pinch ring at the outer knee, camera punches in on "nerve" | 2–5 s signals fizzle at the pinch, brain dims, "NERVE: SILENT" stamp | payoff: release → blood back → nerve restarts → burst = pins and needles (answer to "why numb" by 18 s = 49 %, "why tingle" 22–30 s)
Applied from 2026-12-06-tickle-yourself (no new review pending today): first mechanism visual by ~5 s (pinch + blocked signals from frame 0); one causal colour per beat (cyan signal, coral pressure, red blood, mint restart); no new set after the payoff (tissue zoom is the same pinch set seen at 9 s; reveal/loop return to the same body); bigger frame-0 subject (camera 1.2x→1.55x vs 1.0 earlier); CTA test continued. Standing 27 Nov rules: one mechanism, no gauges, labels ≥34 px, doctor line on screen during payoff, loop ending (legs re-cross on the last frames → frame 0).
CTA test: "Subscribe for more body mysteries" fade 30.85–32.35 s (loop scene start), top safe area under the doctor card; YouTube file only, same audio/length. Metric: subs per 1,000 engaged views at D7 + final-segment retention vs last 3 no-CTA Shorts.
## Script by scene
| t | scene | line |
|---|---|---|
| 0.1 | hook | Your foot isn't asleep. Its nerve just went silent. |
| 4.2 | pin | Cross your legs, and the top leg's nerve gets pinned against your other knee. |
| 8.6 | squeeze | The squeeze flattens the nerve, and the tiny blood vessels feeding it. |
| 13.0 | numb | Signals from your foot can't get through. Your brain hears nothing from that foot. That's the numbness. |
| 19.3 | question | But why does it sting when you stand up? |
| 22.0 | payoff | Pressure off, blood back, and the nerve restarts, firing a burst of signals all at once. |
| 27.5 | reveal | Your brain reads that burst as pins and needles. |
| 30.7 | loop | So that tingling isn't damage, and it fades within minutes. It's your nerve coming back online. |
## Visual plan
hook: seated side-view cutaway, right leg over left | nerve brain→spine→back of thigh→fibular neck→shin→top of foot, white signals foot→brain | pinch glow, block, foot greys | push-in on "nerve" | "silent"
pin: same set | camera travels to the knee | tags FIBULAR NERVE / OTHER KNEE, PINNED stamp | "nerve", "pinned", "knee"
squeeze: tissue zoom: nerve sheath + 5 axons + 2 feeding vessels between fibula and the other knee | knee presses, nerve narrows, red cells stall | "squeeze", "vessels"
numb: back out to whole body | signals fizzle at pinch, nerve above greys, brain dims | NO SIGNAL FROM FOOT, NUMB | "nothing", "numbness"
question: legs uncross, foot planted | "?" | "sting", "stand"
payoff: same tissue set | pressure lifts, blood rushes, axons light mint (NERVE RESTARTS), random burst of signals | "pressure", "blood", "restarts", "burst"
reveal: whole body | burst races up spinal cord, brain lights, sparks on foot, PINS & NEEDLES + doctor card | "brain", "pins"
loop: nerve mint, NOT DAMAGE → FADES IN MINUTES → NERVE BACK ONLINE; legs re-cross for the loop | "damage", "fades", "online"
## Claims (all in claims.json, ≥2 independent domains each; claims_check: CLAIMS OK)
c1 pressure on a nerve → can't send messages (numb): kidshealth.org/NemoursEMR/en/parents/foot-asleep.html, health.clevelandclinic.org/worry-pins-needles (patient education)
c2 leg crossing compresses the common fibular nerve, superficial at the fibular neck just below the knee: medlineplus.gov/ency/article/000791.htm, pmc.ncbi.nlm.nih.gov/articles/PMC3662609 (case report n=1 + anatomy), depts.washington.edu/.../Fibular_Peroneal_Neuropathy.pdf (review), neuromuscular.wustl.edu/nanatomy/cp.htm
c3 pressure also cuts the nerve's blood supply: nhs.uk/symptoms/pins-and-needles, my.clevelandclinic.org/health/symptoms/24932-paresthesia, betterhealth.vic.gov.au (note: KidsHealth says nerves are "more to blame" than blood; script names both, no oxygen claim)
c5 release → nerve restarts, signals fire all at once → tingling: Cleveland Clinic ("nerve signals start firing off all at once"), Cleveland paresthesia, Mogyoros et al. Muscle Nerve 2000 (review: ectopic impulses in cutaneous afferents)
c6 harmless, fades within minutes: Cleveland, Better Health, NHS · c7 doctor card (frequent/persistent/no pressure): NHS, Better Health, Cleveland
Not claimed (sources don't support): fibre-size order, oxygen starvation, damage thresholds.
## QC
QC machine: PASS auto 100.0 | LUFS -13.5 TP -1.0 | beats 9.32/10s max gap 2.5 s | vs ref wonder-funny-bone: OK (YT render: identical PASS 100)
First pass (before fixes): PASS 91.4 with soft warns duration_nominal (32.8 s) + beat cadence (gaps 0–3.25 s, 22–25.5 s) → added 2 sourced phrases (36.5 s), hook punch-in, nerve-restart light-up; fixed an SVG glow filter that blanked the straight axons; "BRAIN: NO SIGNAL" relabelled "NO SIGNAL FROM FOOT" (accuracy).
QC creative: hook 8.5 script 9 pacing 8.5 animation 8.5 motion 8.5 camera 8.5 audio 8.5 curiosity 9 readability 9 accuracy 9 = 87/100, no hard fails
Weak spots: figure is a simple outline character (less rich than Brain Freeze's head); tissue set used twice (squeeze + payoff) by design; "stand up" line is shown as legs uncrossing, not standing; CTA pill briefly covers the head.
## Narration
- gemini-3.8-flash-tts, voice Kore (speed 1.05) · audio /home/claude/studio/kitv3/public/audio/WonderFootAsleep_vo.wav (master stem _vo_master.wav)
- 36.44 s · listen_check 168 wpm (backend estimate 181.7) · Whisper small WER 0.02; "asleep" heard as "a sleep" (homophone); isolated hook checked with small + medium: "isn't asleep" correct (p 0.96). No pron fix needed.
- Voice/music: music 19.6 dB under voice in speech, ducked; SFX: signal ticks, power-down, thumps, heartbeat on "blood back", crackle on "burst"/"pins". Final −13.5 LUFS, TP −1.0.
- Subtitle sync: align.py 101/102 words; one fix ("So" mis-timed into the previous scene, set to scene start).
- narration_cost_usd 0.00793 (+0.00706 first take; 1 regeneration to reach 35 s) · shared_month_spend_usd 0.75466 · fallback_used false · backend_job_id 20261208T133054-wondersynaps-bb0d616c
- Retention vs pre-Gemini median: n/a (weekly review)
## Questions for GPT
1. Is the seated side-view figure clear enough at phone size in the first second, or does the hook need a tighter knee crop from frame 0?
2. The tissue "pinch" set appears twice (squeeze + release). Does the repeat read as payoff symmetry or as sameness at ~22 s?
3. Does "the top leg's nerve" land without naming the fibular nerve aloud (it's only a label)?
Distribution: vidIQ post bdecc022-3d4c-44d3-b69c-21a6e0d919fd, requested 8 Dec 18:00 Asia/Jerusalem (16:00 UTC). TikTok + Instagram: scheduled 16:00 UTC. YouTube v1AxJrQqL9E uploaded (completed), private until 18:00 publishAt (3rd vidIQ YouTube upload today; CTA render). Metadata: "Send this to…" caption, AI voice + illustrative animation disclosed, TikTok isAiGenerated true, YouTube category 27, sources in description.
Playback audit: sampled frames (sheet, first 2 s at 5 fps, frame 0 full-res, beat-gap spans, CTA frame) + measured audio; no full real-time playback.
MP4: videos/2026-12-08/wonder-foot-asleep.mp4

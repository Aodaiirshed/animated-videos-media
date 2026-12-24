Channel: WonderSynapse
# ear-ringing — Why Your Ears Ring After a Loud Concert (2026-12-24)
Topic: very loud sound over-drives and damages inner-ear hair cells (bundles that sway with sound and fire electrical signals) → less signal reaches the brain → scientists think the brain turns up its own gain and hears its own background activity as ringing; hearing often recovers in hours/days, but human hair cells don't regrow | pillar: "why does your body do this?" daily body moment, party/NYE week | evidence: exploratory (no fresh outlier scan; recognition 9, high stakes) | not in topics-covered
Scores: cur 8 emo 8 rec 9 nov 7 vis 9 prog 8 pay 8 share 8 | evid 4 | stakes 8 | total 77/100 | Runner-up: why lips chap in winter (rec 10, stakes 4: lost on stakes + payoff). Risk noted: ear topics lost on stay (Ear Pop 36 %) → no side-head diagram: front face + x-ray lens, front x-ray head.
Hooks: 1) "That ringing in your ears isn't sound." (contradiction, 8.5) 2) "After a concert, your ears are damaged." (stakes, 7.5: overclaims for a temporary shift) 3) "Why do ears ring in total silence?" (question, 7: no picture on frame 0) → used 1 | HOOKTEST cutaway (even date): frame 0 = x-ray lens on a wincing concert-goer's ear, hair bundles already swaying hard and shoved flat by the sound rings at 0.87 s
FRAME0: subject (face + lens) ~85 % of height, 3 words "NOT A SOUND" (128 px Bebas, SOUND coral), key colour hot magenta + gold stage beams, crowd silhouettes fg, cyan lens (new vs 18 pale teal … 22 apricot, 23 periwinkle) | luma 112
Growth V4: repo rev 77252e5 (main at run start; MP4 commit 082c3c9) | experiment HOOKTEST cutaway; LEN natural 40.6 s | 0–1 s bundles swing, BOOM + flash shoves them flat; 1.7 s coral ring arcs appear | answer 20.5–27.5 s = 50–68 % (reveal starts at 50 %)
Applied from 2026-12-23-cold-fingers (last episode) + 2026-12-22-heartburn (last approved cutaway arm): readable face on frame 0 with the mechanism window, one recurring object changing state (the hair-cell row: swaying → firing → flattened → dim → recovering → gaps), care card in the payoff slot, loop ending. Weakness picked from Heartburn: face only ~18 % of height → here the face fills ~45 % beside the lens.
RETENTION: ref = Heartburn (22 Dec, cutaway) + Cold Fingers (23 Dec, symptom) | test = owner 18 Dec: cause in motion before any term (no technical term spoken; "stereocilia/tinnitus/central gain" only in the description); cutaway day leads with the mechanism + a readable pained face | frame-zero action = bundles swinging in the lens, sound rings hitting, wince, thump SFX | 4–10 s = dive through the lens into the cochlea spiral → row of hair cells swaying (4–7 s), each sway fires a spark down the nerve "→ BRAIN" (7.4–10 s) | timed proof = bundles shoved flat 0.9 s; blast wave flattens the row 10.9 s, DAMAGED 12.6 s; only one spark left 14.5 s; VOLUME UP 22 s; noise → THE RING 27 s; bundles stand up 28–30.5 s; cells vanish at "grow back" 32 s, two more blasts leave gaps, PERMANENT 35.3 s; earplugs in at "warning" 38.4 s | QC evidence = qc_gate PASS 100 + 18 decoded frames of the final encode + 16 preview stills + 6 pose stills | metric = 12 s retention + avg view duration vs Heartburn and Cold Fingers at 24 h/48 h/D7, native stayed separately | next = if 4–8 s (sway, max beat gap 3.0 s at 5 s) dips, start the sparks on the first sway
## Script by scene (t = narration start, s)
|0.15|hook|That ringing in your ears isn't sound.|
|2.69|sway|Deep in your ear, rows of tiny hair cells sway with sound.|
|7.36|signal|Each sway sends your brain an electric signal.|
|10.42|blast|But a blast this loud shoves them too hard. They get damaged.|
|14.28|less|Damaged cells send your brain less signal.|
|17.17|question|So why do you hear ringing in total silence?|
|20.55|reveal|Scientists think your brain turns up its own volume to make up for it.|
|24.58|static|It boosts its own background noise. That's the ring.|
|27.92|recover|Often, hearing recovers within hours or days.|
|30.89|stakes|But human hair cells don't grow back. Too loud, too often, and the loss is permanent.|
|36.34|loop|That ringing isn't sound. It's a warning.|
## Visual plan (EarRinging.tsx; Focus camera pattern, v5 Face/HookTitle/fx; all story scenes new)
hook: magenta/gold stage, crowd fg, wincing Face (ears added), cyan x-ray lens on the ear with the hair-cell row; sound rings from the speaker side; BOOM flattens bundles; coral ring arcs | sway: lens dives into the cochlea spiral, through to a row of 6 hair cells with staircase bundles swaying on a soft wave; INNER EAR → HAIR CELLS | signal: sparks run down each nerve fibre, → BRAIN | blast: coral pressure wave sweeps across, shake + flash, bundles shoved flat and frayed coral, DAMAGED | less: splayed row, one weak spark, LESS SIGNAL | question: whip to a quiet lavender room, worried face, ring arcs, music drops out (useful silence + faint tone), SILENCE | reveal: front x-ray head: ear → brainstem → hearing areas on both sides, few input pulses, hearing areas glow up, VOLUME UP | static: push into one hearing area: noise sparks swell into ring waves, THE RING | recover: mint lab, bundles stand back up, sparks return, HOURS OR DAYS | stakes: cells fade out on "grow back", two blasts leave dashed gaps, NO REGROWTH → PERMANENT, care card | loop: frame-0 framing, foam earplugs slide in, rings stop, relief, IT'S A WARNING
## Claims (claims.json, claims_check OK; 12 claims, ≥2 domains each)
- Ringing after loud noise/concerts → NIDCD tinnitus (nidcd.nih.gov/health/tinnitus) + UCSF EARS NIHL FAQ + Cleveland Clinic 21776 (institution pages)
- Hair cells' bundles sway with sound → NIDCD "How does loud noise cause hearing loss" + UCSF EARS NIHL
- They turn sound into electrical signals to the brain → NIDCD + Cleveland Clinic 21776
- Loud sound damages hair cells/bundles → NIDCD + Cleveland Clinic + Ryan et al. 2016 Otol Neurotol (narrative review, PMC4988324)
- Less input reaches the brain; scientists think the brain raises its own gain → UCSF EARS tinnitus science ("a common idea"; hedged) + NIDCD tinnitus ("one leading theory … generated by your brain") + NIDCD Noisy Planet — labelled debated, spoken as "Scientists think"
- Recovery within hours or days → Cleveland Clinic + UCSF EARS + NIDCD ("a day or two") + Ryan 2016 (minutes–hours to days–weeks)
- Human hair cells don't regrow; repeated exposure → permanent → Cleveland Clinic ("can't heal or regenerate") + UCSF EARS ("do not regenerate") + Ryan 2016
- Card "Ringing that won't fade, or sudden hearing loss? Talk to a doctor." → Cleveland Clinic + NIDCD tinnitus + UCSF (sudden loss = same-day care)
- Earplugs / move away (visual + description) → Cleveland Clinic + NIDCD Noisy Planet
Accuracy 9/10: one primary mechanism (hair-cell damage → reduced input) + one hedged qualifier (central gain); no numbers on screen; hair cells drawn as one stylised row of 6 (real cochlea: 1 inner + 3 outer rows, ~15,000 cells); cell loss drawn as cells vanishing (matches "loss of hair cells"); front head x-ray with hearing areas on both sides is stylised (no lobe labels); cochlea spiral is 2-D; 16–48 h figure not used (not found in pages read).
## QC
QC machine: PASS auto 100 | LUFS -14.2 TP -1.3 | beats 10.1/10s max gap 3.0 s @5.0 | 40.63 s | vs ref wonder-funny-bone: OK
QC creative: hook 8.5 script 9 pacing 8.5 animation 8.5 motion 8.5 camera 8.5 audio 8.5 curiosity 8.5 readability 8.5 accuracy 9 = 86.5/100. Renders: 1 full (stills first: frame-0 face cropped by the right edge → moved left; lens enlarged; impact flash softened).
Weak spots: 5–8 s is the row swaying with no new element (3.0 s beat gap); 2.5–2.7 s crossfade shows the spiral over the face (reads as a match-dissolve, brief double image); 1.0 s flash lifts the whole frame; earplugs are simple yellow blocks; hearing areas in the x-ray are iconic circles.
Playback audit: sampled only — 16 preview stills, 6 opening-pose stills (A face + lens vs B tight lens, title off, muted: B cut the face to an eye → A), qc_gate 10-still sheet, 18 decoded frames of the final encode (0, 0.5, 1, 1.5, 2, 2.5, 2.6, 2.7, 10.6, 10.8, 11, 14.4, 20.6, 25.9, 36, 37.6, 38.4, 40.5 s) and measured audio (ebur128, voice-music in speech, Whisper on the stem); no real-time playback with sound, no phone-device playback.
## Narration
- gemini-3.8-flash-tts, Kore (1.05) · public/audio/WonderEarRinging_vo.wav · 39.73 s · 163.1 wpm incl. pauses (range 150–185) · listen_check PASS, Whisper small WER 0 %; no names/terms flagged · Regenerations: 0
- voice/music: music 19.3 dB under voice in speech, ducked, and gated out for the 17–20 s silence beat (px_ambient-electronic-background-explainer); faint 3.8 kHz ring tone at low level; final −14.2 LUFS, TP −1.3 dB (volume +2.6 dB + alimiter) · subtitle sync: align.py matched 108/108 words
- narration_cost_usd $0.00849 · shared_month_spend_usd $2.71 · fallback_used false · backend_job_id 20261224T131940-wondersynaps-92b13f9c
- Retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. Muted at phone size, does frame 0 (wincing face + x-ray lens of swaying hair bundles) read as "loud sound is doing something to my ear" in under a second, or is the lens unreadable?
2. Does the silence beat (17–20 s: music drops, faint tone) make the "ringing in total silence" question land, or does it feel like a gap?
3. Ear topics have lost on stay before (Ear Pop 36 %): does today's front-facing framing avoid that, or should ear topics be parked?
MP4: videos/2026-12-24/wonder-ear-ringing.mp4
Distribution: requested 18:00 Asia/Jerusalem (16:00 UTC) | vidIQ post afd9c736-733b-4299-8adf-3a6d37b57365 | YouTube eA9Eag507tA uploaded via vidIQ (slot 3 of 3), publishAt 18:00 (private until then; not verified public at write time) | TikTok + Instagram scheduled 16:00 UTC | Metadata: "Send this to…" caption, AI voice + illustrative animation disclosed, TikTok isAiGenerated, sources in YouTube description; music = Pixabay library track.

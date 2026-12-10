Channel: WonderSynapse
# recorded-voice — Why Does Your Recorded Voice Sound So Wrong? (10 Dec 2026)
Video: videos/2026-12-10/wonder-recorded-voice.mp4 · sheet.png · scene code Voice.tsx · sound voice_sound.py · claims.json · qc.json
Topic: your recorded voice sounds wrong (bone vs air conduction) | pillar: "why does your body do this?" / everyday habit | evidence: GPT exploratory list 8 Dec (recording voice); learnings hint "habit you do daily → what it does inside you"; scored 70 on 9 Dec as runner-up | no outlier on this exact topic (exploratory)
Scores: cur 9 emo 8 rec 10 nov 7 vis 8 prog 8 pay 9 share 9 | evid 6 | total 74/90
Runner-up: eyes water when cutting onions (69: strong visuals, but a two-step chemistry + reflex chain breaks "one mechanism"). Also scored: nasal cycle (66), photic sneeze (60, mechanism debated).
Hooks (editorial /10): 1) "Everyone else hears your real voice." contradiction, 9 · 2) "Why does your voice sound wrong on video?" question, 7 · 3) "Your skull is lying to you about your voice." extraordinary claim, 7 (overstates: veto-risk) → used 1 (6 words, 2.0 s)
HOOKTEST: cutaway (10 Dec, even date): frame 0 = transparent head cutaway mid-speech, sound rings leaving the lips toward two listener silhouettes; "REAL VOICE ✓" stamp on "real" (single label before 2 s) · LEN: 38.4 s (short arm #6, at the top edge) · CTA overlay: none
Growth V4: skill commit f4feed9 | experiments HOOKTEST cutaway; LEN short | opening 0–2 s cutaway head speaking → rings reach listeners → REAL VOICE ✓ | 2–5 s bone route lights up inside the head ("different"), phone slides in with REC + "✕ SOUNDS WRONG" | payoff: bone route boosts low notes (answer at 19.4 s = 50 %), mic hears only air = what others hear (29.7 s) | editorial hook 8.5
Applied from GPT review: 2026-12-08-foot-asleep (still standing): no subscribe overlay; one big frame-0 cue; each line adds a new step (no repeated states); plain words aloud, terms as labels (VOCAL FOLDS, EAR CANAL, INNER EAR); labels checked for overlap/edges on full-res stills. No new GPT review pending today.
## Script by scene
| t | scene | line |
|---|---|---|
| 0.15 | hook | Everyone else hears your real voice. |
| 2.3 | gap | You hear a different one. That's why a recording of you sounds so wrong. |
| 6.7 | folds | When you speak, your vocal folds vibrate, and the sound takes two roads. |
| 11.1 | air | One goes out through the air, into your ear canal. |
| 13.8 | bone | The other never leaves your head. It travels through bone and tissue, straight to your inner ear. |
| 19.4 | reveal | And your head favours the low notes. So the voice you hear sounds deeper and fuller. |
| 25.0 | mic | A microphone catches only the air route. No bone. No bass boost. |
| 29.7 | payoff | So that thinner voice on the recording? That's much closer to what everyone else hears. |
| 35.1 | loop | The deep one in your head? Only you get that version. |
## Visual plan
hook: side-view head cutaway (BrainFreeze outline + Focus camera), larynx glowing, rings out of the lips to 2 listeners whose ears light | REAL VOICE ✓
gap: amber bone route draws from larynx to cochlea, skull/jaw bones buzz; phone slides in (REC + thin waveform) | ✕ SOUNDS WRONG
folds: camera dives to the larynx, top-view inset of the folds opening/closing; pull-back as the sound splits | ONE SOUND · TWO ROADS (signature)
air: cyan route leaves the lips, arcs in front of the face, arrow into the ear canal; camera follows it to the ear | EAR CANAL
bone: camera travels up the neck inside the head following the amber route to the cochlea spiral | INNER EAR
reveal: pull back from cochlea to the whole head, both roads lit; amber low-frequency wave | LOW NOTES · DEEPER · FULLER
mic: phone at the lips; bone route greys out | AIR ONLY, ✕ NO BONE, ✕ NO BASS BOOST
payoff: wide: speaker + listeners, recording waveform above | ≈ WHAT OTHERS HEAR + doctor line on screen
loop: back to the frame-0 framing, bone route glowing | ONLY YOU; rings restart → frame 0
## Claims (claims.json, ≥2 domains each; claims_check: CLAIMS OK)
c1 others/recordings hear a different voice than you: scientificamerican.com/article/why-does-my-voice-sound-different (expert Q&A), popsci.com/science/why-your-voice-sounds-weird-on-recordings (laryngologist, The Conversation)
c2 vocal folds vibrate to make voice: nidcd.nih.gov (NIH patient education), voice.weill.cornell.edu/node/8 (university voice centre)
c3 two paths: air → ear canal; bone/tissue → cochlea: SciAm, PopSci, pmc.ncbi.nlm.nih.gov/articles/PMC9929504 (Orepic 2023, experimental, n=16/16/43)
c4 bone path favours low frequencies → you hear yourself deeper/fuller: SciAm, PopSci, Orepic 2023
c5 mic records only air-conducted sound; thinner, closer to what others hear: SciAm, PopSci
Not claimed: why people dislike their voice (psychology; one source only), any dB/Hz numbers, % of people.
## QC
QC machine: PASS auto 100.0 | LUFS -14.3 TP -1.2 | beats 10.39/10s max gap 2.75 s | vs ref wonder-funny-bone: OK, no regressions
QC creative: hook 8.5 script 9 pacing 8.5 animation 8.5 motion 8 camera 8.5 audio 8.5 curiosity 9 readability 9 accuracy 9 = 86.5/100, no hard fails
Weak spots: the air route is drawn as an arc in front of the face (stylised: real sound spreads in all directions); the bone route is one line larynx → cochlea (real conduction spreads through the whole skull, shown by the skull/jaw buzz); back of the head is cropped in the hook; the reveal→mic crossfade briefly double-exposes the head; the phone's REC text is small.
## Narration
- gemini-3.8-flash-tts, voice Kore (speed 1.05) · audio /home/claude/studio/kitv3/public/audio/WonderVoice_vo.wav (master stem _vo_master.wav)
- 38.43 s · listen_check 178 wpm (range 150–185, PASS) · Whisper small WER 0.018: only "favours"→"favors" (spelling) and "route"→"root" (homophone); no pron fix needed
- Voice/music: px_ambient-electronic-background-explainer 18.5 dB under voice in speech, ducked; SFX low hums on vibrate/bone/low notes, beeps on REC/ear canal, thumps on wrong/inner/no bone. Final −14.3 LUFS, TP −1.2.
- Subtitle sync: align.py 114/114 words matched.
- narration_cost_usd 0.00829 · shared_month_spend_usd 0.9111 · fallback_used false · backend_job_id 20261210T152916-wondersynaps-bd8e3b2f
- Retention vs pre-Gemini median: n/a (weekly review)
## Questions for GPT
1. Does the air route (an arc in front of the face into the ear) read as "through the air", or would radiating rings that reach the ear read better?
2. Is "Everyone else hears your real voice." honest enough, given that "real" is the viewer's word, not a physics term?
3. Is the loop line ("Only you get that version") a stronger ending than closing on the recording reveal?
Distribution: vidIQ post 5373d28a-4ee2-4089-be8f-db8f825566fd, requested 10 Dec 18:00 Asia/Jerusalem (16:00 UTC). YouTube BotwGfMgnLg uploaded (completed), public at 18:00 (3rd vidIQ YouTube upload today). TikTok + Instagram: scheduled 16:00 UTC (not yet verified live). Metadata: "Send this to…" caption, AI voice + illustrative animation disclosed, TikTok isAiGenerated true, YouTube category 27, sources in description.
Playback audit: sampled frames (sheet, first 2 s at 4 fps, key stills at full res) + measured audio; no full real-time playback.
MP4: videos/2026-12-10/wonder-recorded-voice.mp4

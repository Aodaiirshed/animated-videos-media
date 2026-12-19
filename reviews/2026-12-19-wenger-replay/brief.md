Channel: SecretFootFiles
# wenger-replay — "Arsène Wenger won the cup tie. Then gave it back." (19 Dec 2026)
Topic: Arsenal 2–1 Sheffield United, FA Cup 5th round, Highbury (13 Feb 1999): at 1–1 Kelly kicks the ball out for the injured Lee Morris → Parlour throws it back → Kanu, ~10 min into his Arsenal debut, doesn't know the custom, runs on → Overmars 76' → Bruce tries to call his team off → Wenger offers a replay → FA agrees, result void → replay 23 Feb 1999, Arsenal 2–1 again | pillar: controversial moment / strange match | evidence: exploratory (no fresh outlier; owner's 19 Dec "object → decision" test fits a decision story; conflict stories lean, n=4) | not in used-players
Scores: cur 9 emo 7 rec 9 nov 7 vis 9 prog 8 pay 9 share 8 | evid 5 | stakes 8 | total 79/100
Runner-up: Di Canio catches the ball instead of shooting, Everton v West Ham, 16 Dec 2000 (~72: weaker progression, no same-video twist like "same score")
Hooks: 1) "Arsène Wenger won the cup tie. Then gave it back." + ball held out to a rival, 2–1 board (9/10) 2) "Arsenal scored. Sheffield United nearly walked off." (7: cost unclear) 3) "This throw-in cost Arsenal a win." (7: overclaims, they won the replay) → used 1
Growth V4/V5: skill commit 0258f73 (main at upload 53f1c7a) | experiment: name-in-hook arm A #5 + owner test "object → decision before chronology" #1 | no spoken CTA | COMMENT-PROMPT (Wenger) | CHOICE no
Applied from 2026-12-18-lehmann-note reply: (1) decisive object (the ball) is the biggest, brightest thing on frame 0, gold-ringed in every beat; (2) every board/date on screen is a claim in claims.json (c13); (3) no single-cause claim; (4) payoff = readable proof (two identical boards) + consequence.
RETENTION: ref Lehmann 18 Dec (same format, name-first) | test: object+decision first, date only at 7.5 s | frame 0: boss already holding the gold-ringed ball out to a shocked rival, WENGER WON + 2–1 (3 words), hit SFX, voice at 0.15 s; 0.8 s FULL TIME; 1.5 s board punch; 2.6 s score struck + GAVE IT BACK | 4–10 s: board WON gets struck → RISKED, then the keeper's kick-out in action (date rides on screen) | timed proof: 2–1 struck 2.6 s, 76' goal 22.3 s, WIPED OUT 32.9 s, replay board 1–0/2–0/2–1 37–40 s, split boards 41 s | QC: see below | metric: 10-s retention per platform at 48 h vs Lehmann + Gerrard + Lewandowski, avg view duration as guardrail | next: if 10-s hold holds, try the rival's reaction (face) as the frame-0 subject
## Script by scene (Fenrir, 44.8 s VO, 45.3 s video)
| t | scene | line |
|---|---|---|
| 0.15 | hook | Arsène Wenger won the cup tie. Then gave it back. |
| 3.9 | cost | An FA Cup fifth-round win. Risked on purpose. |
| 7.5 | kickout | It's one-all at Highbury. Sheffield United's keeper kicks the ball out, so an injured teammate can be treated. |
| 12.9 | throw | Ray Parlour throws it back to them, the way players always do. |
| 16.1 | kanu | But Kanu, ten minutes into his Arsenal debut, doesn't know the custom. |
| 20.3 | goal | He runs onto it. Overmars scores. Two-one. |
| 24.0 | fury | Sheffield United's manager tries to call his players off the pitch. |
| 27.2 | offer | Then Wenger makes an offer. Play the whole match again. |
| 30.9 | void | The FA agrees. The win is wiped out. |
| 33.8 | replay | Ten days later, in February nineteen ninety-nine, they play it again. |
| 37.2 | payoff | Arsenal win. By the same score. Two-one. |
| 41.2 | loop | Same score. Only this time, nobody had to give it back. |
## Visual plan (src/Wen.tsx; v5 Figure/Face/HookTitle/fx; Arsenal attack right → left throughout)
hook: floodlit dusk, boss (generic, no likeness) holds the gold ball out, rival's hands enter, board 2–1 struck | cost: ball on a light pedestal, board WON → struck, RISKED | kickout: GK (left goal) kicks into touch, player down, 13 FEB 1999 · HIGHBURY, ANIMATED RECONSTRUCTION | throw: two-handed throw leftward + dashed "custom" arrow | kanu: intercept with freeze + hit, then face close-up, HIS DEBUT / DOESN'T KNOW | goal: square ball, net ripple, 2–1 76' · OVERMARS | fury: players round the referee → manager waves to the tunnel | offer (signature): boss close-up → ball handed across, PLAY IT AGAIN | void: board struck, WIPED OUT | replay: calendar 13→23, kick-off | payoff: board 1–0/2–0/2–1, freeze-punch, SAME SCORE | loop: split boards 13 FEB WIPED / 23 FEB STANDS → hard cut to frame 0
## Claims (claims.json; claims_check --kind football: CLAIMS OK, 13 claims, all ≥2 sources)
- 1–1 at Highbury; Kelly kicks out for Morris → goal.com (2019) + 11v11 + inside.fifa.com/fr 2281396 + irishtimes 1.153101 — confirmed
- Parlour throws back; Kanu ~10 min into his debut, unaware → goal.com + irishtimes 1.153101 + 11v11 + FIFA — confirmed
- Overmars 76', 2–1; Bruce tries to call his team off → irishtimes 1.153101 + goal.com (+ FIFA "considered") — confirmed
- 5th round → 11v11 + irishtimes + arsenal.com/node/23844 — confirmed (FIFA FR calls it a "huitième", our line says fifth round like 4 sources)
- Wenger offers a replay; FA agrees; result void → arsenal.com + goal.com + irishtimes + 11v11 + dawn.com/news/94681 — confirmed
- Replay 23 Feb 1999, 2–1 again → 11v11 + irishtimes 1.156355 + FIFA — confirmed
Accuracy 9/10. Softened: no Wenger quote (only one source has "We don't want to cheat"); "quarter-finals" cut (not in a read source); Kanu "doesn't know the custom", never "cheated"; ball handover is a labelled visual metaphor.
## QC
QC machine: qc_gate PASS auto 100 | LUFS -14.2 TP -1.4 | 14.81 beats/10s, max gap 2.0 s | frame-0 luma 54.9 | no soft warnings | vs ref SecretFootFiles_Adriano_v2: OK (no regressions)
QC creative: hook 9 script 9 pacing 9 animation 8 character motion 8 camera 8 audio 8 emotion 8 readability 9 accuracy 9 = 85/100
Fixes before final: Kanu's touch was hidden under the caption band (raised, re-rendered); rival's arm covered the ball on frame 0 (layer order); GAVE IT BACK stamp covered the face (moved); labels overlapping keeper (moved).
Weak spots: throw-in pose reads one-armed; referee crowd is a static line; Kanu close-up face is neutral rather than puzzled; 0–2 s change is mostly board/text, the body moves little.
Playback audit: no real-time playback (headless). Decoded frames: qc sheet, 0–2.1 s at 5 fps, adjacent-frame triplets at the first cut, Kanu's touch, the goal, the offer, WIPED, the payoff and the final hold; audio by Whisper transcript (listen_check) and volumedetect of the first 3 s (mean -13.8 dB, hit + voice present). Phone size = 270–540 px stills.
## Narration
- Engine / model: gemini / gemini-3.8-flash-tts · Voice: Fenrir (1.1) · audio: public/audio/Wen_vo.wav (44.82 s), 1 take
- Pace: 167.3 wpm (range 155–195) · WER 0.112 (numerals: "10", "1999", "2-1" written as digits) · subtitle sync: align.py matched 119/125 words
- Pronunciation: all names heard (Wenger, Highbury, Parlour, Kanu, Overmars, Arsenal). Whisper writes "Arsène" as "Arson" and "Parlour" as "Parlor", both normal English pronunciations; no pron fix
- Voice/music balance: px_suspense-cinematic → px_inspiration-piano-music (offer) → px_the-epic-dramatic-movie-score-short (replay), ducked, 19.5 dB under the voice, 0.3 s dip before the payoff line; SFX: frame-0 hit, crowd, kicks, whistle ×3, stamp boom, calendar ticks, score ticks
- narration_cost_usd 0.01043 · shared_month_spend_usd 1.79758 · fallback_used false · backend_job_id 20261219T085441-secretfootfi-4cd64330 · retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. Frame 0 shows the ball being handed over before the words say so. Does a muted stranger read "gave back a win" by 2 s, or only once the strike-through lands at 2.6 s?
2. The date arrives only at 7.5 s (owner test). Does the 4–10 s stretch (RISKED → kick-out in action) feel like story or setup?
3. Is the split-board loop (13 FEB WIPED / 23 FEB STANDS) a stronger payoff than a celebration shot?
Distribution: vidIQ post 9c85777d-4f4d-4004-a2a3-37cdc87aae4e | IG secretfootyfiles + TikTok footballstories scheduled 13:15 IST (11:15 UTC), not live at brief time | YouTube https://www.youtube.com/watch?v=J0v9z-MP8Z0 completed, publishAt 13:15 IST requested, vidIQ shows no scheduledFor (same as 17–18 Dec), public time unverified | title "Arsène Wenger Gave Back an FA Cup Win: Arsenal v Sheffield United Replay (1999) #shorts", categoryId 17, sources + "Original animation. Narration: AI voice."; TikTok PUBLIC, comments on, isAiGenerated; IG AI label; music Pixabay library
MP4: videos/2026-12-19/sff-wenger-replay.mp4

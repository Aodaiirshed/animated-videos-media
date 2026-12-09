Channel: SecretFootFiles
# baggio-scarf — "They sold their star. And the city rioted." (9 Dec 2026)
Topic: Roberto Baggio, May 1990: Fiorentina sell him to Juventus (world-record fee, weeks before Italia 90) → riots at the club HQ, dozens injured → 6 Apr 1991 back in Florence in white → Fuser 1–0 → Juve penalty, Baggio refuses ("keeper knew him too well", paraphrase) → De Agostini saved by Mareggini → subbed → purple scarf lands at his feet, he picks it up → Juve lose 1–0 | pillar: controversial moment / club-vs-player conflict | evidence: learnings 2026-12-06 "conflict stories travel, one every 2–3 days" (Cantona–Leeds 2,223 IG, best v3; Offsideman "Why did Agüero sue Barcelona?" 23×); last conflict story Bosman 7 Dec; used-players checked (no Baggio)
Scores: cur 9 emo 9 rec 9 nov 8 vis 9 prog 8 pay 9 share 8 | evid 6 | total 75/90
Runner-up: Tevez/Mascherano third-party ownership → Sheffield United relegated and sued West Ham (conflict, rec 8) — 70/90, heavier legal detail, weaker single visual payoff
Hooks: 1) "They sold their star. And the city rioted." (contradiction; frame 0 = Florence skyline on fire, riot crowd hurling objects, SOLD stamp) 2) "He refused to take a penalty. Against the club that sold him." (spends the climax at 0 s) 3) "Fans attacked their own club. Over one man." (vaguer, 8/10) → used 1 (editorial 9/10)
Growth V4: skill commit 9e455e3 (main at upload 20d88c2) | experiment CTA arm A (spoken share line folded into the last line; 7 Dec A, 8 Dec B) | caption line 2 = opinion question ("Would you have taken the penalty?") | opening 0–2s: burning skyline + riot crowd in motion, SOLD at frame 0 | 2–5s: name card, purple-tinted ponytail silhouette dribbling | payoff: scarf arc in slow motion → he picks it up → match-cut back to the frame-0 crowd, now cheering with purple scarves, FT 1–0
Applied from GPT review: none new (no pending reviews; latest reply 2026-12-01-barbados-own-goal). Carried: exposition as state changes (timeline May 1990 → World Cup, contract signing, shirt tint purple → white, scoreboards 0–0 → 1–0), fixed geography (Juventus always attack right), payoff over action (scarf pick-up + cheering crowd, no static card).
## Script by scene (Fenrir, 46.2 s VO, 46.6 s video)
| t | scene | line |
|---|---|---|
| 0.2 | hook | They sold their star. And the city rioted. |
| 3.6 | name | Roberto Baggio. Five years at Fiorentina. |
| 6.6 | sale | May 1990, weeks before the World Cup, they sold him to their bitter rivals, Juventus. |
| 12.0 | fee | For a world-record fee. |
| 13.5 | riot | Fans laid siege to the club's headquarters. Dozens were injured. |
| 17.5 | return | April 1991. Baggio came back to Florence, in a Juventus shirt. |
| 22.3 | goal | Fiorentina scored first. |
| 23.8 | penalty | Then Juventus won a penalty. |
| 25.8 | refuse | Baggio refused to take it. He said the keeper knew him too well. |
| 29.7 | save | A team-mate stepped up instead. Saved. |
| 32.7 | sub | Minutes later, Baggio was taken off. |
| 34.9 | scarf | As he walked off, a purple Fiorentina scarf landed at his feet. |
| 38.8 | payoff | And Baggio picked it up. |
| 40.7 | reveal | Juventus lost one-nil. Send this to the mate who says loyalty in football is dead. |
## Visual plan (src/Baggio.tsx; Stadium/Athlete/Ball/Goal/Board/Stamp/Label/Paper reused, all scenes new; new City/Crowd/Throws/Viola/Scarf helpers; Athlete gained an optional ponytail)
hook: burning Florence skyline (generic dome), riot crowd throwing, police-blue flicker on "rioted" | name: floodlit dribble, purple tint, name box | sale: contract signing under a desk lamp, timeline MAY 1990 → WORLD CUP, shirt tint flips to white on "Juventus"
fee: newspaper "WORLD-RECORD FEE" over the crowd | riot: club HQ facade, fires, crowd, SIEGE + DOZENS INJURED | return: tunnel walk-out in white into purple stands, board 0–0
goal: purple free kick into the LEFT goal, board 1–0 | penalty: referee points, spot | refuse: he steps back from the ball, camera swings to the purple keeper, HE REFUSED / THE KEEPER KNEW HIM TOO WELL
save: unnamed white team-mate shoots, keeper leaps, SAVED | sub: sub board (arrow only, no numbers), he walks off | scarf (signature): slow-motion purple scarf arcs out of the stand to his feet
payoff: he crouches, lifts it overhead, stands brighten | reveal: match-cut to the frame-0 crowd, now cheering with purple scarves, FT FIORENTINA 1–0 JUVENTUS, LOYALTY
## Claims (claims.json; claims_check --kind football: CLAIMS OK)
- Sold May 1990, weeks before Italia 90, to bitter rivals → fourfourtwo.com (18 May 1990) + ilpost.it (17–19 May riots) + thesefootballtimes.co ("hated rivals") — confirmed
- World-record fee → fourfourtwo.com (£8m) + ilpost.it (25bn lire) + thesefootballtimes.co (£8m) — confirmed (reported; amount not said)
- Riots at the club HQ, dozens injured → espn (bricks/molotovs at HQ, up to 50 injured) + ilpost.it (piazza Savonarola, "decine di feriti") + thesefootballtimes.co (50 injured) — confirmed
- Five years at Fiorentina → fourfourtwo.com (joined 1985) + ilpost.it ("cinque anni") — confirmed
- 6 Apr 1991 return; Fuser free kick 1–0 → gentlemanultra.com + lanazione.it + espn / thesefootballtimes.co — confirmed
- Refused the penalty; "keeper knew him too well" narrated as paraphrase → espn + thesefootballtimes.co + gentlemanultra.com (Maifredi: Mareggini might guess) — confirmed
- De Agostini's kick saved by Mareggini → espn + gentlemanultra.com + lanazione.it — confirmed
- Subbed minutes later → gentlemanultra.com (13 min) + thesefootballtimes.co (10 min) + lanazione.it (65') — confirmed, "minutes later" used
- Purple scarf landed at/in front of him; he picked it up → lanazione.it + thesefootballtimes.co + gentlemanultra.com + espn — confirmed; Juve lost 1–0 → gentlemanultra.com + lanazione.it
Accuracy 9/10. Cut/softened: "best player" → "star"; exact fee (£8m vs 25bn lire vs $10.83m) not spoken; arrests (9 vs 26) left out; "Io non lo tiro" and "I've done everything to stay" (single source each) not used; whether he wore the scarf or raised it is disputed, so only "picked it up" is narrated (the raise is visual); no shirt numbers, crests or striped kit on screen.
## QC
QC machine: qc_gate PASS auto 95.7 | LUFS -14.8 TP -1.4 | 10.5 beats/10s, max gap 3.0 s | soft: narration pace 154.6 wpm (<155) | mirrored text: none | vs ref SecretFootFiles_Adriano_v2: OK (no regressions)
QC creative: hook 9 script 9 pacing 9 animation 8 character motion 7 camera 8 audio 8 emotion 9 readability 9 accuracy 9 = 85/100
Weak spots: silhouettes are still stick figures and the crouch-to-lift reads stiff; keeper leap is small; first render had a 3.75 s beat gap in the tunnel walk-out → added the 0–0 board on "Florence", re-rendered once (gap 3.0 s); captions needed a dark band over the busy crowd shots; pace soft warning.
Playback audit: qc sheet + first 2 s at 5 fps + ~25 key stills + loudness/peak + Whisper transcript; no real-time playback in this headless run.
## Narration
- Engine / model: gemini / gemini-3.8-flash-tts · Voice: Fenrir (1.1) · audio: public/audio/Baggio_vo.wav (46.2 s) · voice stem -16.1 LUFS, TP -1.4 (narration.json)
- Pace: 154.6 wpm listen_check (range 155–195, soft) · verdict PASS · WER 0.05 · names heard: Baggio, Fiorentina, Juventus, Florence, World Cup · subtitle sync: align.py matched 116/119 words
- Pronunciation: no fixes needed (1 take); Whisper's "Juventus' shirt" for "a Juventus shirt" is an ASR artefact
- Voice/music balance: px_suspense-cinematic → px_cvilni-violin-1 from the April 1991 return, ducked, 19.4 dB under the voice; SFX: riot crowd, booms, pen, paper slap, thumps, crowd roars, whistle, ball strikes, wind
- narration_cost_usd 0.01087 · shared_month_spend_usd 0.7833 · fallback_used false · backend_job_id 20261209T084814-secretfootfi-36802516 · retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. Frame 0 is a crowd and fire with SOLD on it: does it read as football in under 1 s muted, or as a generic riot?
2. The middle (goal → penalty → refuse → save, 22–32 s) is four stadium shots from the same camera side. Does it feel samey, or does the board and stamp rhythm carry it?
3. Arm A: does the spoken share line over the cheering crowd hurt the emotional payoff of the scarf moment?
Distribution: vidIQ post 4295bc68 | YouTube https://www.youtube.com/watch?v=3dPh36nmDwM completed (publishAt 13:15 IST requested; privacy not independently verified) | IG secretfootyfiles + TikTok footballstories scheduled 13:15 IST = 11:15 UTC (pending at pack time) | metadata: search-first YT title, sources + "Original animation. Narration: AI voice.", categoryId 17, TikTok isAiGenerated true; music Pixabay library
MP4: videos/2026-12-09/sff-baggio-scarf.mp4

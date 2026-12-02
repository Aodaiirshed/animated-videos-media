Channel: SecretFootFiles
# jimmy-glass — "Ten seconds left. And the goalkeeper ran forward." (2 Dec 2026)
Topic: Jimmy Glass, Carlisle 2–1 Plymouth, 8 May 1999 — on-loan keeper's last-seconds goal keeps Carlisle in the League | pillar: careers changed by one moment / strange matches | evidence: GPT hook concept "the goalkeeper who became the striker" (2026-12-01 review) + recurring anniversary coverage (ITV 2024, FFT 2019, Sporting Life 2020); no outlier numbers read (n/a)
Scores: cur 9 emo 8 rec 6 nov 7 vis 9 prog 9 pay 9 share 9 | evid 5 | total 71/90
Runner-up: Ronaldinho's 2003 near-move to Man United (near-transfer; lost on visual potential, and used-players.md still unreadable from scheduled runs → repeat risk) | Hook seed: with ten seconds left and relegation out of the League one kick away, the on-loan goalkeeper went up for a corner and scored.
Hooks: 1) "Ten seconds left. And the goalkeeper ran forward." (stakes/mystery) 2) "A goalkeeper on loan saved a whole club." (extraordinary fact) 3) "He played three games. He's still a legend." (contradiction) → used 1: 3 words to the first stop, image already moving on frame 0, gap only the video closes.
Applied from GPT review 2026-12-01-barbados-own-goal: exposition as game state, not text (trapdoor league row, scoreboards, countdown); fixed geography (Carlisle gold always attack right, Plymouth grey, Scarborough red); quote over a moving replay, not a press-room still. CTA test: arm A (spoken share line "Send this to a keeper who never goes up.") today.
## Script by scene (Fenrir, 45.8 s VO, 46.5 s video)
| t | scene | line |
|---|---|---|
| 0.0 | hook | Ten seconds left. And the goalkeeper ran forward. |
| 3.7 | stakes | May 1999. Last day of the season. Carlisle need a win, or they fall out of the Football League. |
| 9.9 | loan | Their keeper, Jimmy Glass, is only there on emergency loan. |
| 13.8 | level | One-one with Plymouth. Time almost gone. |
| 16.7 | scarb | At Scarborough, it's over. Their fans flood the pitch. They think they're safe. |
| 21.0 | corner | Then Carlisle win a corner. Glass sprints into the box. |
| 24.4 | rebound | A header is saved. The rebound drops to the goalkeeper. |
| 27.7 | reveal | He smashes it in! Two-one. Carlisle stay up. Scarborough go down instead. |
| 33.3 | after | He played just three games for Carlisle. Later, he drove a taxi. |
| 37.2 | quote | Twenty years on, he said: it's a goal for everyone who loves the sport. It's football's goal. |
| 43.1 | cta | Send this to a keeper who never goes up. |
## Visual plan (src/Glass.tsx, reuses the Barbados Athlete rig)
hook: floodlit pitch, keeper sprints right away from his empty goal, tracking camera, 0:10 countdown, "THE GOALKEEPER" on "goalkeeper"
stakes: newspaper "8 MAY 1999" slams on "May"; two-row relegation table, Carlisle row drops through a red trapdoor on "fall"; "WIN OR OUT" stamp
loan: tunnel push-in, backlit keeper walking to the light; "EMERGENCY LOAN" stamp on "emergency"
level: scoreboard 1–1 STOPPAGE TIME; "TIME ALMOST GONE"
scarb: red-tinted crowd pours onto the pitch on "flood", scoreboard SCARBOROUGH 1–1 PETERBOROUGH FULL TIME, "SAFE?" stamp
corner: corner flag, ball curls in, keeper streaks across ("GLASS (GK)")
rebound (signature): close slow-mo — header, Plymouth keeper dives and saves, ball drops to Glass
reveal: strike, net ripple, flash, 2–1 FULL TIME, then split screen: Carlisle celebrate (gold) | Scarborough frozen in grey
after: 1-2-3 game cards flip (3 = THE GOAL) → night street, rain, taxi with lit roof sign
quote: gold slow-motion replay of the goal under the quote card, "— JIMMY GLASS · 2019"
cta: loops back to the hook shot (countdown restarts), end line "CARLISLE 2–1 PLYMOUTH · 8 MAY 1999"
## Claims (claims.json; claims_check --kind football: CLAIMS OK)
- 8 May 1999, final day, Third Division → en.wikipedia.org/wiki/Jimmy_Glass + itv.com/news/border/2024-05-08/25-years-on-since-that-jimmy-glass-goal + fourfourtwo.com (2019) — confirmed
- Carlisle needed a win or relegation from the Football League → Wikipedia + sportinglife.com (2020) — confirmed
- Emergency loan from Swindon → FFT + ITV + sportsmole.co.uk — confirmed
- Scarborough's 1–1 with Peterborough already over, fans celebrating on the pitch → Wikipedia + yorkshirepost.co.uk + Sports Mole — confirmed
- Corner; header saved; rebound to Glass → Wikipedia (Dobie header parried) + Yorkshire Post ("rebound") + ITV (Glass: "the ball fell to me") — confirmed
- 2–1, Carlisle stayed up, Scarborough relegated → ITV + FFT + Wikipedia — confirmed
- Only three games for Carlisle → Wikipedia + FFT + Sports Mole; later drove a taxi → Wikipedia + FFT + Sports Mole (BBC 2013) — confirmed
- Quote "…it's a goal for everyone who loves the sport. It's football's goal." → Glass to PA Sport, May 2019, via FFT + Sporting Life — quote
Accuracy 9/10. Cut: ITV's "I was probably born to score that goal" (one source only); no minute named (sources say "ten seconds"/"five minutes into stoppage time"); no "volley" (sources split volley/rebound); no age, no shirt number. Stylised: keeper drawn in the same gold as Carlisle outfielders (no real kits); countdown is illustrative.
## QC
QC machine: qc_gate PASS auto 100 | LUFS -14.9 TP -1.3 | 12.9 beats/10s, max gap 2.25 s | vs ref SecretFootFiles_Adriano_v2: OK (no regressions)
QC creative: hook 9 script 9 pacing 9 animation 8 character motion 8 camera 8 audio 8 emotion 8 readability 9 accuracy 9 = 85/100
Weak spots: silhouettes still stick-figure flat; keeper not visually distinct from outfielders; taxi scene is a cutaway, not Glass himself; first render had 0.47 s of near-black at 33.4 s (reveal→after crossfade) → after scene re-lit and re-rendered once.
## Narration
- Engine / model: gemini / gemini-3.8-flash-tts · Voice: Fenrir (1.1) · audio: public/audio/sff_vo.wav (45.8 s) · voice stem -18.6 LUFS
- Pace: listen_check 165 wpm (range 155–195) · WER 0.048 · verdict PASS
- Pronunciation: Jimmy Glass, Carlisle, Plymouth, Scarborough all heard as written — no pron fix, 1 take
- Voice/music balance: px_epic-sport-trap (Pixabay, hype) at the same gain/ducking as Barbados (~19 dB under voice); SFX: whistle on Scarborough full time, crowd on the flood and the goal, ball thumps on header/save/strike
- Subtitle sync: align.py matched 124/126 words; captions word-synced
- narration_cost_usd 0.01074 · shared_month_spend_usd 0.09725 (Dec) · fallback_used false · backend_job_id 20261202T084838-secretfootfi-94c299b2
- Retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. Spoken CTA (arm A) after the quote: does it read as a natural closer or as a tacked-on ask that costs the loop?
2. The hook shows the keeper running before we know why; is "Ten seconds left" enough stakes in the first second without naming the club?
3. Split screen (Carlisle up | Scarborough down) at 31 s: clear on a phone, or too small to read at that speed?
MP4: videos/2026-12-02/sff-jimmy-glass.mp4

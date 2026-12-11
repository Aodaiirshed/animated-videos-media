Channel: SecretFootFiles
# figo-pigs-head — "They threw a pig's head at their hero." (11 Dec 2026)
Topic: Luís Figo, five years Barcelona's star → summer 2000 says he's staying → Florentino Pérez wins the Real Madrid election (16 Jul) on a "sign Figo" promise → 24 Jul buyout clause paid, world-record fee (reported £37m) → Oct 2000 return, coins thrown → Nov 2002 Clásico, pig's head lands as he takes a corner, match suspended, 0–0 → payoff: the year Barcelona called him a traitor (2000) he won the Ballon d'Or | pillar: club-vs-player conflict / unknown story behind a famous player | evidence: learnings 2026-12-06 "conflict stories travel, one every 2–3 days" (Cantona–Leeds 2,223 IG, best v3) + competitor-outliers.md "why did <player>…" titles (23×); last conflict story Baggio 9 Dec; no Figo in used-players or the Guess-the-Player log
Scores: cur 9 emo 8 rec 9 nov 7 vis 9 prog 9 pay 8 share 9 | evid 6 | total 74/90
Runner-up: Sol Campbell, Spurs → Arsenal on a free (2001, "Judas") — 69/90, UK lean but weaker single visual and a Bosman-adjacent repeat
Hooks: 1) "They threw a pig's head at their hero." (contradiction; frame 0 = corner flag + ball + Figo in white, pig's head arcing in, A PIG'S HEAD stamp) 2) "He was Barcelona's star. Then he crossed to Madrid." (clear, no gap, 6/10) 3) "Why did Barcelona throw a pig's head at Figo?" (question opener; kept for the YouTube title instead, 7/10) → used 1 (editorial 9/10)
Growth V4: skill commit aa9ce6b (main at upload bc5cbad) | experiment: CTA A/B reached 3 per arm (A 2,7,9 Dec; B 1,8,10 Dec) → no arm today (loop line, share line only in caption) pending the weekly verdict; caption = COMMENT-PROMPT (emoji/sticker for Figo) | opening 0–2 s: corner flag + ball (football object, per GPT 9 Dec) + pig's head in flight + hook stamp at frame 0 | 2–5 s: LUÍS FIGO name box, floodlit dribble in blue, home end waving | payoff: TRAITOR banners whip-pan to a golden ball "BALLON D'OR · 2000"; reveal match-cuts to the frame-0 corner where the football turns gold
Applied from GPT review (2026-12-09-baggio-scarf, reply 10 Dec): football object at frame 0 (corner flag + ball); no repeated establishing shot (13 different environments; the hook corner returns only as the deliberate match-cut ending); stadium shots each change a state (0–0 board → SUSPENDED → FULL TIME; coins; pig's head landing); payoff narrates only what sources confirm (stoppage length disputed 10 vs 16 min → "the match was stopped").
## Script by scene (Fenrir, 47.7 s VO, 48.1 s video)
| t | scene | line |
|---|---|---|
| 0.2 | hook | They threw a pig's head at their hero. |
| 2.5 | name | Luís Figo. Five years at Barcelona. Their star. |
| 6.5 | pledge | Summer 2000, he told them he was staying. |
| 9.1 | election | But in Madrid, Florentino Pérez was running for president. His campaign promise? Sign Figo. |
| 16.1 | won | Pérez won the vote. |
| 17.2 | fee | Eight days later, Real Madrid paid his buyout clause. A world-record fee, reported at thirty-seven million pounds. |
| 24.6 | return | His first game back at the Camp Nou, it rained coins. |
| 28.0 | worse | Two years later, it got worse. |
| 30.1 | corner | November 2002. Figo walks over to take a corner. |
| 33.2 | head | And a pig's head lands on the pitch. |
| 35.5 | stop | The match was stopped. It finished nil-nil. |
| 37.6 | payoff | The strangest part? The year Barcelona called him a traitor, he won the Ballon d'Or. |
| 43.0 | reveal | Hero. Traitor. Ballon d'Or winner. All in one year. |
## Visual plan (src/Figo.tsx; Stadium/Athlete/Ball/Board/Stamp/Label/Paper reused; new Corner, PigHead (stylised, not gory), Coins, Desk, GoldBall, scaled stand Crowd)
hook: low corner-flag shot, riot stand behind, pig's head arcs in, coins | name: floodlit dribble in blue, home end waves on "star" | pledge: press-room mics, flashbulbs, HE WAS STAYING (paraphrase, no quote marks)
election: Madrid campaign posters + ballot box, suited candidate points; on "sign" a blue shirt card flips to white | won: vote-count bars, PÉREZ WINS, confetti, 16 JULY 2000 | fee: July calendar ticks 16 → 24, +8 DAYS, figure's tint flips blue → white on "Real Madrid", BUYOUT CLAUSE stamped PAID, newspaper WORLD-RECORD FEE / £37M (REPORTED)
return: Oct 2000 touchline, garnet stand, coins rain on "coins" | worse: 2000 → 2002 timeline, lights flicker, IT GOT WORSE | corner: overhead tactical board, Figo marker walks to the right corner, board 0–0 2ND HALF
head (signature): ground-level slow motion, pig's head lands and bounces beside the ball, Figo steps back | stop: referee waves, players walk to the tunnel, board SUSPENDED → FULL TIME 0–0
payoff: TRAITOR banners in the stand → whip-pan to a trophy room, golden ball (generic, not a replica), BALLON D'OR · 2000 | reveal: match-cut to the frame-0 corner, HERO / TRAITOR / BALLON D'OR stack, the football turns into the golden ball, punch-in on "year"
## Claims (claims.json; claims_check --kind football: CLAIMS OK)
- Pig's head thrown at him as he took a corner, Nov 2002 → irishtimes.com (25 Nov 2002) + bleacherreport.com + fourfourtwo.com (+ skysports.com) — confirmed
- Five years at Barcelona → shropshirestar.com (PA) + sportsmole.co.uk + bleacherreport.com (from Sporting 1995) — confirmed
- Said he was staying → shropshirestar.com ("pledged his future") + fourfourtwo.com (denied publicly and to team-mates) — confirmed, narrated as paraphrase
- Pérez ran promising Figo; won (16 Jul 2000) → bleacherreport.com + fourfourtwo.com + skysports.com — confirmed
- 24 Jul 2000, buyout clause paid, world record, £37m → shropshirestar.com + sportsmole.co.uk (£37m, record) + bleacherreport.com + fourfourtwo.com (clause) — confirmed; fee said as "reported"
- Coins thrown on his Oct 2000 return → bleacherreport.com (citing Phil Ball, Morbo) + fourfourtwo.com — confirmed
- Match suspended, 0–0 → irishtimes.com + bleacherreport.com + fourfourtwo.com — confirmed
- Ballon d'Or 2000 → shropshirestar.com + sportsmole.co.uk + fourfourtwo.com — confirmed
Accuracy 9/10. Cut/softened: stoppage length (10 vs 12–16 min across sources) not said; pre-contract penalty (who owed it and how much conflicts) left out; "I'm not so mad as to do a thing like that" (single source) not used; captaincy (PA says captain, BR names Guardiola) not used; knife/bottle details and the stadium-closure sanction (sources conflict) left out; on screen "16 JULY 2000" and "NOV 2002 · 2ND HALF" match the ledger; no crests, numbers or real kits (blue/white tints only).
## QC
QC machine: qc_gate PASS auto 100 | LUFS -14.5 TP -1.3 | 10.2 beats/10s, max gap 3.0 s | soft: none | mirrored text: none | vs ref SecretFootFiles_Adriano_v2: OK (no regressions)
QC creative: hook 9 script 9 pacing 9 animation 8 character motion 7 camera 9 audio 8 emotion 8 readability 9 accuracy 9 = 85/100
Weak spots: silhouettes are still stick figures (the pledge figure reads from behind the desk); first render had stand crowds standing on the pitch and swamping Figo → moved them into the stands at 0.42 scale; reveal had a 3.25 s beat gap → added the ball-turns-gold beat + punch-in; first mix was −15.3 LUFS (peak-limited) → limiter before loudnorm; the pledge stamp first carried quote marks on a paraphrase → removed and re-rendered.
Playback audit: qc sheet + first 2 s at 4 fps + ~25 key stills + loudness/peak + Whisper transcript; no real-time playback in this headless run.
## Narration
- Engine / model: gemini / gemini-3.8-flash-tts · Voice: Fenrir (1.1) · audio: public/audio/Figo_vo.wav (47.7 s)
- Pace: 156.1 wpm listen_check (range 155–195) · WER low · names heard: Figo, Barcelona, Madrid, Florentino, Pérez, Real, Camp, Ballon · subtitle sync: align.py matched 120/124 words
- Pronunciation: 1 take, no fixes. listen_check flagged "Nou" because Whisper wrote "camp now", which is the correct Catalan sound (/nɔw/), so it's an ASR spelling artefact, not a mispronunciation; "d'Or" → "d 'Or" is tokenisation.
- Voice/music balance: px_suspense-cinematic → px_the-epic-dramatic-movie-score-short from the payoff, ducked, 19.5 dB under the voice; SFX: hostile crowd, whoosh/thump of the thrown head, camera shutters, PAID stamp, coin clinks, whistle, booms
- narration_cost_usd 0.01139 · shared_month_spend_usd 0.95187 · fallback_used false · backend_job_id 20261211T084922-secretfootfi-3217a9d7 · retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. Frame 0 now carries the football object (corner flag + ball) AND the pig's head in flight. Is the head readable as a pig's head at phone size in the first second, or just a brown blob?
2. The middle has five off-pitch scenes in a row (press room, election, vote count, calendar/contract). Do they hold as "state changes", or is 9–24 s the likely drop zone?
3. The ending match-cut (the football at the corner turns into the golden ball): clear payoff, or too subtle next to the three stacked words?
Distribution: vidIQ post c484548d-1748-4e28-8929-8056a8a05b18 | IG secretfootyfiles + TikTok footballstories scheduled 13:15 IST (11:15 UTC) | YouTube https://www.youtube.com/watch?v=nkjO6_Sj4-8 uploaded, publishAt 13:15 IST requested (privacy not independently verified) | metadata: YT "Why Did Barcelona Fans Throw a Pig's Head at Luís Figo? #shorts", sources + "Original animation. Narration: AI voice.", categoryId 17; TikTok PUBLIC, isAiGenerated true; music Pixabay library
MP4: videos/2026-12-11/sff-figo-pigs-head.mp4

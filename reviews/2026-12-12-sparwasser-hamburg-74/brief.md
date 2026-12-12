Channel: SecretFootFiles
# sparwasser-hamburg-74 — "Germany played Germany. And the loser won the World Cup." (12 Dec 2026)
Topic: East Germany 1–0 West Germany, Hamburg, 22 Jun 1974 (only World Cup meeting) → Sparwasser 77' → defeat sends the West into the easier 2nd-round group, the East get Brazil/Netherlands/Argentina → West win the final 2–1 v Netherlands, Munich, 7 Jul → payoff: Beckenbauer later said the goal woke them up; Sparwasser: his gravestone only needs "Hamburg 1974" | pillar: strange matches / hidden rivalry | evidence: competitor-outliers.md Offsideman "Were Argentina Forced to Lose the Final?" 10.7× (match-result paradox); no strange-match story since Barbados (1 Dec); no repeat in used-players
Scores: cur 9 emo 7 rec 7 nov 8 vis 9 prog 9 pay 9 share 8 | evid 5 | total 71/90
Runner-up: Zidane nearly joins Blackburn, 1995 ("Why do we need Zidane when we have Tim Sherwood?") — 72 on paper but REJECTED at the fact gate: the Jack Walker line has no first-hand source in any article read (JOE, LWOS, Goal say "reportedly"/"legend"; Sherwood's own podcast account omits it). Rebuildable if a first-hand source turns up.
Hooks: 1) "Germany played Germany. And the loser won the World Cup." (contradiction; frame 0 = GERMANY 1–0 GERMANY board + ball foreground + East celebrating / West slumping; 9/10) 2) "The only World Cup game where Germany faced Germany." (fact, no gap; 6/10) 3) "Why would losing help you win a World Cup?" (question; kept as YouTube-title idea, 7/10) → used 1
Growth V4: skill commit 92572f5 (main at upload 92572f5) | experiment: CTA A/B paused at 3 per arm pending the weekly verdict → no arm (loop line; share line only in caption) | COMMENT-PROMPT caption (Sparwasser) | opening 0–2 s: scoreboard + football object at frame 0 (frame-0 football-object test from the 9 Dec reply) | 2–5 s: SPLIT IN TWO — a chalk line cracks into a wall, EAST/WEST | payoff: dressing-room lights slam on at "woke", then the HAMBURG 1974 stone carves itself and match-cuts to the frame-0 board
Applied from GPT review: none new (no pending review; 9 Dec reply points kept: football object at frame 0, no repeated establishing shot, every stadium shot changes a state, payoff only what sources confirm)
## Script by scene (Fenrir, 46.4 s VO, 46.8 s video)
| t | scene | line |
|---|---|---|
| 0.2 | hook | Germany played Germany. And the loser won the World Cup. |
| 3.9 | split | Summer 1974. The country was split in two. East and West. |
| 8.5 | draw | And the World Cup draw put them in the same group. |
| 11.2 | hosts | The West were the hosts. Beckenbauer. Gerd Müller. |
| 14.2 | hamburg | Hamburg, the twenty-second of June. Both sides were already through. |
| 18.3 | goal | Seventy-seventh minute. A long ball finds the East's Jürgen Sparwasser. He beats Sepp Maier. |
| 23.9 | score | East Germany one. West Germany nil. |
| 26.7 | twist | But losing sent the West into the easier second-round group. |
| 30.0 | east | The East got Brazil, the Netherlands and Argentina. |
| 33.0 | final | Fifteen days later, West Germany beat the Netherlands in the final, in Munich. |
| 37.5 | payoff | Beckenbauer later said Sparwasser's goal woke them up. |
| 40.7 | reveal | And Sparwasser said his gravestone only needs two words. Hamburg, 1974. |
## Visual plan (src/Sparwasser.tsx; Stadium/Athlete/Ball/Goal/Board/Stamp/Label/Crowd reused; new Cup (generic, not the real trophy), GroupBox/Card, carved stone)
hook: floodlit pitch, EAST (blue tint) celebrates, WEST (white tint) slumps on "loser", gold cup rises over him on "World Cup" | split: chalk halfway line cracks into a wall, EAST/WEST stamps | draw: bowl, two slips fly into one card, SAME GROUP
hosts: home stand waves, two WEST silhouettes walk in, BECKENBAUER / GERD MÜLLER labels | hamburg: tunnel walk-out, board 0–0 HAMBURG · 22 JUNE 1974, ✓ THROUGH ×2
goal (signature): overhead board 77TH MINUTE, gold long-ball arc to the SPARWASSER marker → hard cut to ground level, shot, keeper dives, net ripple, KEEPER: SEPP MAIER | score: board flips 1–0, scorer somersault, WEST players slump, EAST WIN
twist: second-round boards, WEST marker arcs into GROUP B, THE EASIER GROUP | east: BRAZIL / NETHERLANDS / ARGENTINA cards slam into Group A with screen shake, THE GIANTS
final: calendar 22 JUNE → 7 JULY (+15 DAYS), board WEST 2–1 NETHERLANDS · FINAL · MUNICH, cup lift, confetti | payoff: dark dressing room, lights slam on at "woke", THAT GOAL / WOKE THEM UP (paraphrase, no quote marks) | reveal: floodlit stone carves HAMBURG then 1974 with a punch-in, then match-cut to the frame-0 GERMANY 1–0 GERMANY board
## Claims (claims.json; claims_check --kind football: CLAIMS OK)
- East 1–0 West; West won the tournament → inside.fifa.com + en.wikipedia (match) + dfb.de — confirmed
- Same group; West hosts; Beckenbauer, Müller → inside.fifa.com + irishtimes.com + en.wikipedia — confirmed
- Hamburg, 22 Jun 1974; both already through → inside.fifa.com + irishtimes.com + en.wikipedia + bleacherreport.com — confirmed
- 77', long ball, beat Maier → inside.fifa.com + en.wikipedia + bleacherreport.com + irishtimes.com — confirmed (delivery described as cross / diagonal / long pass across sources → narrated "a long ball")
- Easier second-round group for the West → dfb.de ("eine leichtere Zwischenrundengruppe") + en.wikipedia ("paradoxically" harder for the East) — confirmed
- East's group: Brazil, Netherlands, Argentina → inside.fifa.com + en.wikipedia — confirmed
- Final 7 Jul 1974, Munich, 2–1 v Netherlands (15 days later) → si.com (AP) + 11v11.com + en.wikipedia (final) — confirmed
- Beckenbauer: the goal woke us up → inside.fifa.com + irishtimes.com — narrated as paraphrase (wording differs by translation)
- Sparwasser: gravestone only needs "Hamburg 1974" → inside.fifa.com ("Hamburg 74") + irishtimes.com + dfb.de ("Hamburg 1974") — narrated as paraphrase; no venue/date given in any source
Accuracy 9/10. Cut/softened: "the only time they ever met" → "same group" only (1972 Olympic meeting with an amateur West side); Sparwasser's 1988 departure, Stasi-vetted fans and the GDR goal count (sources conflict) left out; on-screen GROUP A / GROUP B labels follow the 1974 second-round naming (not in the two ledger sources, low risk); no flags, crests, numbers or real kits (blue/white tints only); cup is generic.
## QC
QC machine: qc_gate PASS auto 100 | LUFS -14.3 TP -1.3 | 11.3 beats/10s, max gap 2.5 s | soft: none | mirrored text: none | vs ref SecretFootFiles_Adriano_v2: OK (no regressions)
QC creative: hook 9 script 9 pacing 9 animation 8 character motion 7 camera 9 audio 8 emotion 8 readability 9 accuracy 9 = 85/100
Weak spots: silhouettes are still stick figures (character motion 7); 26–33 s is two infographic boards in a row (twist/east) — screen shake and card slams carry it but it's the likeliest drop zone; Twist→East crossfade ghosted on the first stills (different camera scales) → matched the cameras; "WEST GERMANY" group card touched its box edges → card type 78→66 px; first npm install was interrupted and corrupted node_modules → clean reinstall.
Playback audit: qc sheet + first 2 s at 5 fps + ~32 preview stills + loudness/peak + Whisper small and medium transcripts; no real-time playback in this headless run.
## Narration
- Engine / model: gemini / gemini-3.8-flash-tts · Voice: Fenrir (1.1) · audio: public/audio/Sparwasser_vo.wav (46.4 s)
- Pace: 155.2 wpm listen_check (range 155–195, at the floor) · WER 0.10 · subtitle sync: align.py matched 119/120 words
- Pronunciation: 1 take, no fixes. listen_check (Whisper small) flagged "Maier" (heard "Meyer", the same sound) and "East's" (the s is light); "Sparwasser" heard as "Sparbasser". Re-checked those spans with Whisper medium: "Sparvasser", "Maier", "nil" — the German w = v sound is correct, so no pron/en.json change.
- Voice/music balance: px_suspense-cinematic → px_the-epic-dramatic-movie-score-short from the final, ducked, 19.6 dB under the voice; SFX: crowd, ball strikes, whistles, wall thump, draw slips, card slams, calendar flips, light-switch clank, chisel ticks, booms
- narration_cost_usd 0.01075 · shared_month_spend_usd 1.06017 · fallback_used false · backend_job_id 20261212T085013-secretfootfi-1ad57710 · retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. Frame 0 is a scoreboard reading GERMANY 1–0 GERMANY plus two silhouettes and a ball. Is the contradiction clear muted in the first second, or does "1–0" read as a normal result until the voice lands?
2. 26–33 s is two group boards in a row (easier group → the giants). Is that the drop zone, and would a pitch-level cutaway beat a board here?
3. The ending uses a carved gravestone line from a living player (his own joke). Does it land as a payoff, or feel morbid for a 14–35 audience?
Distribution: vidIQ post 29bac149-3c7a-4f55-8c09-57951daa37b9 | IG secretfootyfiles + TikTok footballstories scheduled 13:15 IST (11:15 UTC) | YouTube https://www.youtube.com/watch?v=Fx6eHUkfbc8 uploaded, publishAt 13:15 IST requested (stays private until then; privacy not independently verified) | metadata: YT "East Germany vs West Germany 1974: The Loser Won the World Cup #shorts", sources + "Original animation. Narration: AI voice.", categoryId 17; TikTok PUBLIC, comments on, isAiGenerated true; music Pixabay library
MP4: videos/2026-12-12/sff-sparwasser-hamburg-74.mp4

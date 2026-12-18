Channel: SecretFootFiles
# lehmann-note — "Lehmann kept a secret in his sock." (18 Dec 2026)
Topic: World Cup 2006 QF, Berlin (30 Jun 2006): Germany 1–1 Argentina → GK coach Andreas Köpke's pencil note, seven names (incl. Messi, who never came on) → Lehmann pulls it from his sock before each kick, saves Ayala → Cambiasso not on the note, Lehmann reads it anyway, saves → Germany win 4–2 → Dec 2006 EnBW pays €1m in a TV children's-charity appeal → now in the history museum in Bonn | pillar: unknown story behind a famous moment | evidence: v5 "device" rule (the note is a visual device + A-or-B-style list), 20th anniversary of the €1m sale this week (16 Dec 2006); not in used-players / pending rows | slot: non-conflict (Lewandowski 17 Dec also non-conflict; conflict next)
Scores: cur 9 emo 7 rec 8 nov 8 vis 10 prog 8 pay 9 share 8 | evid 6 | stakes 9 | total 82/100
Runner-up: Mbappé's World Cup-final hat-trick and loss, 18 Dec 2022 (~74: anniversary today but low novelty, sad payoff, Messi used 15 Dec). Ronaldinho 2003 near-move to Man United (~68) still parked.
Hooks: 1) "Lehmann kept a secret in his sock." + crouched keeper, note sliding out, LEHMANN'S SECRET on frame 0 (9/10) 2) "A pencil note knocked Argentina out of the World Cup." (overclaims causation; vetoed) 3) "This scrap of paper sold for a million euros." (no name early; 8/10) → used 1, with the €1m as line 2 (open question: why is a scrap worth that?)
Growth V4: skill commit 281a909 (main at upload 0642a9b) | experiment: name-in-hook arm A #4 (Messi, Gerrard, Lewandowski, Lehmann) | no spoken CTA | COMMENT-PROMPT caption (Lehmann) | 0–2 s: LEHMANN'S SECRET over a floodlit, lit goalmouth (frame-0 luma 60.2, was 25.3), keeper crouched, note already sliding out of the sock, hit SFX on frame 0 | 2–5 s: €0 → €1,000,000 counter + gavel | payoff: SAVED freeze-punch → 4–2 → €1m sale → list with the empty CAMBIASSO? slot → hard cut back to the frame-0 sock
Applied from 2026-12-17-lewandowski-volcano reply: (1) frame 0 = name + one big word (2 words), "IN HIS SOCK" only at ~1 s; (2) frame 0 lit (KeyLight, luma 60) with all meaning in the top two-thirds; (3) cause beat on concrete objects (the note, the board), no abstract map; (4) no single-cause claim: the note never "wins" the shoot-out in narration. Also v5: no year/age context line (2006 rides on screen), Figure/Face rig with expressions instead of stick figures.
## Script by scene (Fenrir, 43.3 s VO, 43.8 s video)
| t | scene | line |
|---|---|---|
| 0.0 | hook | Lehmann kept a secret in his sock. |
| 2.7 | million | Months later, it sold for a million euros. |
| 6.0 | berlin | Argentina drag World Cup hosts Germany to penalties. |
| 9.6 | note | His goalkeeping coach, Andreas Köpke, has pencilled where their takers like to shoot. |
| 14.1 | messi | Seven names. Even Lionel Messi's. He never got on the pitch. |
| 17.7 | sock | Before each kick, Lehmann pulls the note from his sock. The pencil is smudged with sweat. |
| 23.1 | ayala | Roberto Ayala steps up. Saved. |
| 25.9 | cambiasso | Then Esteban Cambiasso. His name isn't on the note. |
| 29.2 | reads | Lehmann studies it anyway. |
| 31.4 | payoff | Saved. Germany win four-two. |
| 34.2 | auction | That December, a power company paid a million euros for it, for children's charity. |
| 38.9 | loop | A million euros. For a note that never named the man he beat. |
## Visual plan (src/Lehm.tsx; v5 Figure/Face/HookTitle/fx + new GoalFront, Note (pencil list: names only, scribbles), Desk, auction set)
hook: floodlit goalmouth, keeper (Figure s2.05, no. 1) crouched, note slides up from the sock, push-in | million: auction spotlight, note as a lot, € counter, gavel on "million"
berlin: stadium, ARG and GER players walk to the spot, board 1–1 AFTER EXTRA TIME → PENALTIES | note: Köpke at a lamp-lit desk, pencil writes the names, IN PENCIL
messi: the list, 7 NAMES ticks, MESSI row lights gold → bench, a sub with a sad face, NEVER CAME ON | sock: keeper pulls the note out on the line → close on sweat drops and smudged pencil
ayala: side-on penalty, strike, dive, Hit + Flash, SAVED | cambiasso (signature): bald taker walks up, then the list is scanned line by line → dashed red CAMBIASSO? ✕, NOT ON THE NOTE
reads: Face close-up, eyes on the note then up | payoff: freeze-punched save, Flash → arms up, GERMANY 4–2 ARGENTINA | auction: TV-appeal stage, note under glass, € counter | loop: museum case (HISTORY MUSEUM · BONN), empty slot → hard cut to the frame-0 sock
## Claims (claims.json; claims_check --kind football: CLAIMS OK, 13 claims, all ≥2 sources)
- Note in his sock → dfb.de 187472 + inside.fifa.com/de 1209809 + namibian.com.na (AFP) + footballshirtculture (Reuters) — confirmed
- Sold for €1m; EnBW; Dec 2006 TV children's-charity appeal → footballshirtculture + namibian (AFP) + inside.fifa.com 2811265 — confirmed
- QF, Berlin, 1–1 aet, penalties → FIFA 2811265 + DFB + sportbible (30 Jun 2020) — confirmed
- Köpke wrote it, in pencil → DFB + FIFA DE (Lehmann's own biography) + footballshirtculture — confirmed (FIFA EN quotes Lehmann saying he wrote the names; majority + his book credit Köpke)
- Seven names incl. Messi → DFB + sportbible + FIFA EN ("seven players") — confirmed; Messi stayed on the bench → thestar.com.my (Reuters, 7 Jul 2026) + espn.com.sg (2015) — confirmed
- Pulled out before each kick; pencil smudged with sweat → DFB + sportbible + footballshirtculture — confirmed
- Saved Ayala and Cambiasso; 4–2 → DFB + FIFA EN + namibian — confirmed; Cambiasso not on the note → FIFA EN + DFB — confirmed; looked at it anyway → DFB + dailycannon — confirmed
- Now in the history museum in Bonn (visual) → FIFA EN + DFB + footballshirtculture — confirmed
Accuracy 9/10. Softened: no "the note won it" (sources disagree whether he followed it on Ayala); no direction details from the note on screen (names only, scribbles elsewhere); "power company" instead of naming the CEO; "right in front of him" dropped (one source).
## QC
QC machine: qc_gate PASS auto 100 | LUFS -14.2 TP -1.3 | 14.17 beats/10s, max gap 1.75 s @38.75 | frame-0 luma 60.2 | no soft warnings | vs ref SecretFootFiles_Adriano_v2: OK (no regressions). One fix re-render: loop stamp scaled in past the left edge and over its label.
QC creative: hook 9 script 9 pacing 9 animation 8 character motion 8 camera 8 audio 8 emotion 8 readability 9 accuracy 9 = 85/100
Weak spots: dive is a whole-body rotation (stiff); Köpke's desk pose reads awkward; faces are generic and similar; emotion is cleverness more than heart. Stills checked for overlaps (four fixed before render).
Playback audit: qc sheet + first 2 s at 5 fps + 24 preview stills + Whisper small/medium on hook, note and reads spans; no real-time playback in this headless run.
## Narration
- Engine / model: gemini / gemini-3.8-flash-tts · Voice: Fenrir (1.1) · audio: public/audio/Lehm_vo.wav (43.27 s), 2 takes (1 regeneration)
- Pace: 155.3 wpm by listen_check (range 155–195; take 1 was 153.5 → pauses cut 0.1 s), WER 0.045 · subtitle sync: align.py matched 111/112 words
- Pronunciation: take 1 "Köpke" → "Kupke" and "hid" heard as "hit" → pron/en.json "Köpke": "Kerp-keh" + hook "hid" → "kept". Take 2: Köpke heard "Kierpke/Kirpke" (English approximation of ö; accepted, listen_check still flags it as not written), Lehmann, Messi, Ayala, Esteban Cambiasso, Germany, Argentina all heard.
- Voice/music balance: px_dark-mystery → px_the-epic-dramatic-movie-score-short (from Ayala) → px_inspiration-piano-music (auction → end), ducked, 19.3 dB under the voice, 0.3 s music dip before "Saved."; SFX: crowd, frame-0 hit, paper, gavel ×2, whistle, pencil scratch, ticks, strikes/saves, booms
- narration_cost_usd 0.00987 last take (≈ $0.02 both) · shared_month_spend_usd 1.6743 · fallback_used false · backend_job_id 20261218T085307-secretfootfi-62b98fac · retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. Frame 0 is lit and shows two words (LEHMANN'S SECRET) with the note mid-slide at the sock. Does the paper read as "in his sock" on a muted phone, or does it need the IN HIS SOCK line on frame 0 too?
2. The €1m is given away at 3 s and paid off again at 36 s. Does the early answer kill suspense, or does "why is a scrap worth that?" hold?
3. First video on the v5 face rig. Do the faces add emotion, or do generic faces read as cheaper than backlit silhouettes?
Distribution: vidIQ post 2c2b720f-f4b7-4283-817e-43d72c085771 | IG secretfootyfiles + TikTok footballstories scheduled 13:15 IST (11:15 UTC), not yet verified live at brief time | YouTube https://www.youtube.com/watch?v=hWrnyA0FrEI uploaded (completed), publishAt 13:15 IST requested; vidIQ shows no scheduledFor (same as 17 Dec), public time unverified | title "Lehmann's Penalty Note: The €1 Million Secret in His Sock (Germany v Argentina 2006) #shorts", categoryId 17, sources + "Original animation. Narration: AI voice."; TikTok PUBLIC, comments on, isAiGenerated true; IG AI label; music Pixabay library
MP4: videos/2026-12-18/sff-lehmann-note.mp4

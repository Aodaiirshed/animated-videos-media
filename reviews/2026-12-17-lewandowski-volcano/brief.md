Channel: SecretFootFiles
# lewandowski-volcano — "Blackburn wanted Robert Lewandowski. Then a volcano erupted." (17 Dec 2026)
Topic: 2010 Blackburn (Allardyce) want 21-year-old Lech Poznań striker Lewandowski → he books a flight to visit → Eyjafjallajökull ash cloud grounds northern Europe's flights, trip never happens → Dortmund sign him (Jun 2010) → 7 May 2012 Blackburn 0–1 Wigan, relegated → 12 May 2012 Lewandowski hat-trick, Dortmund 5–2 Bayern, league+cup double | pillar: transfer that almost happened + unknown story behind a famous player | evidence: famous name + unknown chapter (Adriano pilot, Messi/Gerrard name-first arm); near-transfer stories hold (Cantona-Leeds 2,234 IG); not in used-players / pending rows; last conflict story 16 Dec, so a non-conflict pillar today
Scores: cur 9 emo 7 rec 10 nov 8 vis 9 prog 8 pay 9 share 9 | evid 7 | total 76/90
Runner-up: Di Canio catches the ball v Everton, 16 Dec 2000 (~64: one beat, anniversary yesterday, player has later controversies). Ronaldinho 2003 near-move to Man United (~68) still parked.
Hooks: 1) "Blackburn wanted Robert Lewandowski. Then a volcano erupted." (name + consequence word VOLCANO readable at frame 0, true without overclaiming; 9/10) 2) "A volcano decided where Lewandowski would play." (overclaims causation: he said Dortmund were already favourites; vetoed) 3) "His flight to Blackburn never took off." (no name early, vaguer; 7/10) → used 1
Growth V4: skill commit fac7ea6 (main at upload f186278) | experiment: name-in-hook arm A (#3 after Messi, Gerrard) | no spoken CTA (default) | COMMENT-PROMPT caption (Lewandowski) | 0–2 s: BLACKBURN WANTED / LEWANDOWSKI / THEN… A VOLCANO over an erupting volcano, plane and backlit striker, all in motion at frame 0 | 2–5 s: eruption surges + camera shake on "volcano", cut to 2010 | payoff: split screen DOWN (Blackburn) / UP (Lewandowski) → hard cut back to the frame-0 volcano, "A FLIGHT THAT NEVER TOOK OFF" on screen
Applied from 2026-12-16-gerrard-chelsea reply: (1) one name + one big word on frame 0, date context after; (2) one superlative only (no "record" in the script; "double" is the single payoff word); (3) the loop link is written on screen, not left to the VO; (4) causation hedged: narration says only that the trip never happened.
## Script by scene (Fenrir, 41.8 s VO, 42.4 s video)
| t | scene | line |
|---|---|---|
| 0.2 | hook | Blackburn wanted Robert Lewandowski. Then a volcano erupted. |
| 4.5 | poznan | Twenty-ten. He's a twenty-one-year-old striker at Lech Poznań, in Poland. |
| 8.1 | offer | Sam Allardyce's Blackburn make him an offer. He books a flight to go and see the club. |
| 12.7 | ash | Then a volcano in Iceland erupts. Its ash cloud grounds flights across northern Europe. |
| 17.6 | grounded | His flight never takes off. The trip never happens. |
| 21.3 | dortmund | That summer, Borussia Dortmund signed him instead. |
| 23.8 | relegated | Two years later, May 2012. Blackburn lose at home to Wigan. They're relegated. |
| 29.0 | final | Five days later, Lewandowski scores a hat-trick in the German Cup final. |
| 32.8 | double | Dortmund beat Bayern five-two, and complete the league and cup double. |
| 36.9 | loop | One club went down. One striker took off. And it started with a flight that never did. |
## Visual plan (src/Lewa.tsx; Stadium/Athlete/Goal/Board/Stamp/Label/Table/Cup reused; new Volcano (lava + rolling ash puffs + lava bombs), Plane, Sky, schematic ash map, departures board, split screen)
hook: night, erupting volcano + plane + backlit striker, shake on "volcano" | poznan: 2010 snaps in, STRIKER / AGE 21, strike into the net, LECH POZNAŃ · POLAND
offer: Blackburn OFFER paper slides across the desk, boarding pass POZNAŃ → ENGLAND, FLIGHT BOOKED | ash: schematic map (labelled points, no coastlines) Iceland bursts, ash cloud rolls SE over the dashed route, red X, FLIGHTS GROUNDED
grounded (signature): departures board flips ENGLAND then the rest to CANCELLED, ash haze outside the gate, striker slumped by his bag | dortmund: yellow-graded stadium, 4-YEAR CONTRACT signs itself, INSTEAD
relegated: year roll 2010→2012, rain, ball into Blackburn's net, board 0–0 → 0–1 FULL-TIME, heads down, RELEGATED | final: 5 DAYS LATER · 12 MAY 2012, three goal beats + ball icons, HAT-TRICK | double: board DORTMUND 5–2 BAYERN, LEAGUE + CUP, two generic cups, confetti | loop: split DOWN/UP → frame-0 volcano, A FLIGHT THAT NEVER TOOK OFF
## Claims (claims.json; claims_check --kind football: CLAIMS OK)
- Blackburn/Allardyce wanted him, he had an offer (2010) → irishexaminer.com arid-30592577 + fourfourtwo.com (Lewandowski) + skysports 8695722 — confirmed
- 21, Lech Poznań → fourfourtwo + bvb.de + uefa.com (14 Jun 2010) — confirmed
- Flight booked/planned to visit → fourfourtwo ("planning to fly to Blackburn") + sport1.de (Times interview, "Der Flug war gebucht") + bundesliga.com — confirmed, narrated without a quote
- Icelandic eruption, ash cloud grounded northern Europe's flights, trip didn't happen → bundesliga.com + sport1.de + fourfourtwo + irishexaminer (Allardyce: agent cited the ash cloud) — confirmed
- Dortmund signed him that summer → uefa.com 14 Jun 2010 + bvb.de + fourfourtwo — confirmed (fee not narrated: €4m vs €4.5m conflict)
- 7 May 2012 Blackburn 0–1 Wigan at home, relegated → aljazeera.com (AFP) + irishtimes.com — confirmed
- 12 May 2012 hat-trick, Dortmund 5–2 Bayern, league+cup double → uefa.com + skysports 7752618 + bundesliga.com — confirmed
Accuracy 9/10. Softened: no "a volcano stopped the transfer" (Lewandowski: Dortmund "were already in pole position"; Allardyce unsure if ash or finances); no quote used; no fee; "met Allardyce" left out (sources disagree). Departures-board times/other cities are illustrative.
## QC
QC machine: qc_gate PASS auto 100 | LUFS -14.2 TP -1.0 | 10.89 beats/10s, max gap 2.75 s | no soft warnings | vs ref SecretFootFiles_Adriano_v2: OK (no regressions). First render: 4.25 s gap @23.75 (relegation) → added ball-into-net + date beat, re-rendered.
QC creative: hook 9 script 9 pacing 9 animation 9 character motion 7 camera 8 audio 8 emotion 8 readability 9 accuracy 9 = 85/100
Weak spots: stick-figure silhouettes again (character motion 7); frame 0 is dark (luma 25.3, just over the 25 floor); the map is schematic (dots, no coastlines); emotion is irony more than heart. listen_check flagged "Lech Poznań" only because Whisper merged it into one word (medium hears "Lech Poznan").
Playback audit: qc sheet + first 2 s at 5 fps + ~35 preview stills + Whisper small/medium on the flagged spans; no real-time playback in this headless run.
## Narration
- Engine / model: gemini / gemini-3.8-flash-tts · Voice: Fenrir (1.1) · audio: public/audio/Lewa_vo.wav (41.84 s), 1 take
- Pace: 169.2 wpm by listen_check (range 155–195), WER 0.093 (digits vs words) · subtitle sync: align.py matched 113/118 words; VO said "signed" where the script had "sign" → captions set to "signed"
- Pronunciation: every name heard (Robert Lewandowski, Lech Poznań, Allardyce, Blackburn, Iceland, Borussia Dortmund, Wigan, Bayern). No pron fix needed.
- Voice/music balance: px_suspense-cinematic → px_cvilni-violin-1 (grounded) → px_the-epic-dramatic-movie-score-short (cup final → end), ducked, 19.7 dB under the voice; SFX: volcanic rumble, booms, ball strikes, crowd, board flaps, pen, rain, whistle
- narration_cost_usd 0.01001 · shared_month_spend_usd 1.59211 · fallback_used false · backend_job_id 20261217T084912-secretfootfi-425cf330 · retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. Frame 0 carries three text lines (BLACKBURN WANTED / LEWANDOWSKI / THEN… A VOLCANO). Is that too much for a muted 0–2 s, or does the volcano image carry it?
2. The ash map is schematic (labelled dots, no coastlines). Does it read on a phone, or would a departures-board-only version be clearer?
3. The payoff is a five-day contrast (relegated 7 May, hat-trick 12 May). Does the split-screen DOWN/UP land, or does the loop line over-explain?
Distribution: vidIQ post aefa95ef-8dbd-4b98-82c2-b53cc05a7528 | IG secretfootyfiles + TikTok footballstories scheduled 13:15 IST (11:15 UTC) | YouTube https://www.youtube.com/watch?v=T9VDuQUdxpw uploaded (completed), publishAt 13:15 IST, title "Blackburn Wanted Lewandowski in 2010… Then a Volcano Erupted #shorts", categoryId 17, sources + "Original animation. Narration: AI voice."; TikTok PUBLIC, comments on, isAiGenerated true; IG AI label; music Pixabay library
MP4: videos/2026-12-17/sff-lewandowski-volcano.mp4

Channel: Historical Mysteries
# hm-dyatlov · Dyatlov Pass: Why Did 9 Hikers Cut Their Tent From Inside? (8 Dec 2026) · FORMAT: mystery · TOPIC: core · test day 9 of ~14
Topic: Dyatlov Pass 1959 + the 2021 slab-avalanche theory | pillar: unexplained events / lost expeditions | evidence: format-test idea bank (core list); runner-up in 2 earlier briefs; widely covered (NatGeo, History 2024 updated Dec 2026); n/a numbers
Scores: cur 9 emo 8 rec 9 nov 6 vis 9 prog 9 pay 8 share 9 | evid 7 | total 74/90. Runners-up: Dancing plague of 1518 (71: payoff weaker, death counts disputed); Mary Celeste (68). Guards: pillar ≠ Napoleon (hidden truths) / Antikythera (new tech); civilisation USSR after France/Greece. Status check: no 2025–26 change; 2022 follow-up (same authors) found avalanche traces ~3 km away but says "the case itself remains open".
Hooks: 1) "Nine hikers slashed their tent from inside." ← USED (7 words, 2.4 s; frame 0 = a blade already cutting the lantern-lit canvas, night snow through the slit; contradiction + stakes, true) 2) "Nine hikers ran into minus thirty in socks." (weaker image, temperature is a route figure) 3) "Scientists used Frozen's code on a 1959 mystery." (gimmick first, no stakes). Editorial hook score 8.5/10.
Growth V4: skill commit 899adbe | experiment FORMAT=mystery (test day 9) | frame0: action (blade cutting from inside) | 2–5 s map pin + FEB 1959 | payoff: unresolved "What drove them out?" over the slashed tent with nine lights scattering downhill (loops to the blade)
Applied from GPT review: none pending today (latest HM reply 2026-12-04-hm-somerton: frame 0 = the clue; dates ride as tags; scene edges lit + moving → all three kept).
## Script by scene (s) · 129 words · 46.0 s
0.1 hook "Nine hikers slashed their tent from inside." | lantern-lit canvas, blade cuts, snow blows in, CUT FROM INSIDE stamp
3.0 place "February, nineteen fifty-nine." | parchment-ice map, Ural range draws N→S, pin drops, FEB 1959
5.1 place_b "Russia's Ural Mountains." | moonlit ridges fly-over, fog bands, snow
6.8 tent "Searchers found the tent weeks later, with boots and clothes still inside." | grey day, sagging snow-buried tent, 3 searchers walk in, cutaway panel of boots + clothes on "boots"
10.9 socks "Many had fled into the freezing dark in socks." | night slope, 5 silhouettes stumble down, −5→−30 °C counter, sock-feet inset
13.5 cedar "Two lay under a cedar tree, beside a dead fire." | giant cedar silhouette, fire glows then dies to smoke on "fire"
16.7 cedar_b "The last four weren't found until May." | thawing ravine, 4 marker stakes pop up on "four", MAY 1959
19.0 verdict "Some had chest and skull fractures." | lightbox, schematic skull/rib outlines, crack lines on the words (no gore)
21.0 verdict_b "The Soviet verdict: a compelling natural force." | case file slides in, typewriter, CASE CLOSED stamp
24.3 theory "In twenty twenty-one, Swiss scientists proposed a theory: a small slab avalanche." | journal title page (Gaume/Puzrin), slope diagram draws, THEORY stamp
29.1 theory_b "The hikers had cut into the slope." | cross-section, notch dug, tent drops in (schematic)
31.0 theory_c "Wind piled snow above them." | wind arrows, snow load grows above the cut
32.7 theory_d "Hours later, it gave way." | +0→9+ HOURS counter, slab cracks and slides, shake + flash (signature)
35.0 frozen "To simulate the impact, they adapted snow code from the movie Frozen." | grain-snow block falls on a crash-test frame, ADAPTED FROM 'FROZEN'
38.7 doubt "But searchers saw no avalanche debris," | 1959-style search photo, magnifier sweep, NO DEBRIS SEEN
40.8 doubt_b "and critics say the slope is too gentle." | protractor sweeps < 30°, TOO GENTLE?
43.3 question "So what really drove nine hikers out into the dark?" | the slashed tent at night, nine lights scatter downhill and dim, STILL DEBATED
## Visual plan
New scenes in docs/historical-mysteries/src/Dya.tsx (Title/Tag/Stamp from Som.tsx; new helpers NightSky, Ridges, Snow, FogBand, TentShape, Walker, SlopeSection). Ice/amber palette: lantern amber vs moonlit ice. Stills fixes: hook stamp moved off the slit; map pin collided with the USSR tag → moved; journal page covered "2021" → lowered; SCHEMATIC labels moved out of the caption band and off the left edge; final title fit on one line; "+9 HOURS" → "9+ HOURS" to match "at least nine hours".
## Claims (claims.json; claims_check --kind history: CLAIMS OK)
- Tent cut from inside → history.com · nationalgeographic.com (confirmed)
- 9 hikers, northern Urals, night 1–2 Feb 1959 → eurekalert.org/news-releases/923224 · history.com · longread.epfl.ch (confirmed)
- Tent found 26 Feb with boots/clothes inside → longread.epfl.ch · nationalgeographic.com · history.com (confirmed)
- Many fled in socks/bare feet → nationalgeographic.com · longread.epfl.ch (confirmed); "as low as −30 °C" = route category figure (EPFL)
- Two under a cedar by a fire; last four in May, ravine, under snow → longread.epfl.ch · history.com (confirmed)
- Chest and skull fractures; "compelling natural force" verdict → longread.epfl.ch · history.com (confirmed; NatGeo says "unknown natural force")
- 2021 slab avalanche (cut, wind load, release ≥9 h later) → eurekalert.org · nationalgeographic.com · longread.epfl.ch (THEORY, said "proposed a theory")
- Frozen snow code adapted for impact simulation → nationalgeographic.com · techcrunch.com (confirmed)
- No debris seen, slope too gentle, still open → longread.epfl.ch · nationalgeographic.com · nature.com/articles/s43247-022-00393-x (disputed). Accuracy 9.5/10
- Not used: footprints downhill (none of the 5 sources read), departure date (23 vs 27 Jan conflict), the 2019/2020 prosecutor conclusion (sources differ on the year).
## QC
qc_gate: {"verdict": "PASS", "auto_score": 100.0, "hard_fail": [], "soft_warn": [], "lufs": -14.3, "tp": -1.3, "dur": 46.6, "beats_per_10s": 11.18, "max_beat_gap_s": 3.0, "comparison": "OK", "regressions": []} (vs hm-franklin)
script_lint: LINT OK (129 words; first draft's 10-word hook trimmed to 7)
Creative: hook 8.5 story 9 visuals 8 motion 8.5 captions 9 audio 8.5 accuracy 9.5 payoff 8.5 identity 9 shareability 9 = 87.5/100
Weak spots: vector silhouettes stay flat (searchers, walkers); the Frozen simulation scene is abstract and its block lands low in frame; the theory section is 4 diagram scenes in a row (24–35 s), the likeliest mid-video dip; rendered at --concurrency=2 per the prompt (tiled-frame gate passed).
## Narration
- gemini-3.8-flash-tts, voice Orus (speed 1.1) · stem dya_vo_master.wav · videos/2026-12-08/hm-dyatlov.mp4
- 46.0 s, 129 words → 168.3 wpm incl. pauses (listen_check PASS, WER 0.031; names heard: Ural, Soviet, Swiss, Frozen, May)
- Gen 1 (10 lines) = 180.4 wpm (hard fail). Fix at $0: the same cached take re-split at sentence boundaries into 17 lines with 0.25–0.4 s pauses (0.6 s before the final question) → 168.3 wpm. No paid regeneration, no pron/en.json change.
- Voice/music: px_unsolved-story-documentary-music (Pixabay licence) ducked under speech, wind bed, booms on "inside"/"force"/"way", 4 thumps on the stakes; −14.3 LUFS, TP −1.3
- Subtitle sync: align.py 125/129 matched (rest interpolated); captions merge nineteen fifty-nine→1959, twenty twenty-one→2021
- narration_cost_usd ≈0.009 (1 paid gen, job 20261208T172115-historicalmy-b3d6434a) · shared_month_spend_usd ≈0.76 · fallback_used: false
- Retention vs pre-Gemini median: pending the user's Studio numbers
## 3 questions for GPT
1. Four schematic theory scenes run back to back (24–35 s). Would a cut back to the real slope between them hold viewers better, or does the step-by-step diagram earn its time?
2. Is "Swiss scientists proposed a theory" hedged enough, given that the 2022 follow-up found avalanche traces but the authors still call the case open?
3. Does the Frozen fact land as a reason to share, or does it undercut the tragedy's tone?
Distribution: YouTube, posted manually by the user (pending). Playback audit: sampled frames (contact sheet, frame 0, 0–2 s at 5 fps, theory_d/frozen/question edges) + qc_gate audio; not a full real-time playback. Next test: frame0 action vs clue (needs Studio numbers).
MP4: videos/2026-12-08/hm-dyatlov.mp4

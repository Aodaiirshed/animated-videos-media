Channel: Historical Mysteries
# hm-vitrified · Vitrified Forts: Who Melted Scotland's Stone Walls? (10 Dec 2026) · FORMAT: mystery · TOPIC: core · test day 11 of ~14 · frame0: object (fire-lit glassy wall)
Topic: Scotland's vitrified hillforts | pillar: archaeological mysteries | evidence: weekly competitor scan 6 Dec (WhatLurksBeneath "…Scottish Forts Melted Into Glass?" 3.8× channel median; "makes no sense" contradiction hint, learnings 2026-12-06); title not copied
Scores: cur 9 emo 7 rec 6 nov 9 vis 9 prog 8 pay 8 share 8 | evid 7 | total 71/90. Runners-up: Kaspar Hauser + 2024 DNA (68: lower recognition, death scene); Dancing plague 1518 (67: death counts disputed); Mary Celeste (66). Guards: pillar ≠ Caesar (hidden truths) / Dyatlov (unexplained events); civilisation Iron Age Scotland after Rome/USSR. Status: no 2025–26 resolution found; PMC 2021 + EGU: debate continues.
Hooks: 1) "Someone melted these stone walls into glass." ← USED (7 words, 2.6 s; frame 0 = fire-lit wall already glassing, embers; contradiction: stone→glass) 2) "Over a thousand degrees turned this fort to glass." (number before image) 3) "Seventy Scottish forts are made of melted rock." (overstates: only parts are vitrified). Editorial hook score 8.5/10.
Growth V4: skill commit 08e4c49 | experiment FORMAT=mystery (test day 11) | frame0: object/action | 2–5 s: map, ~70 dots pop | signature: 1937 test wall burns and collapses into rubble (20.5–21.8 s) | payoff: unresolved "So who set Scotland's hills on fire?" over hilltops igniting (loops to the burning wall)
Applied from GPT review: none pending (latest HM reply 2026-12-04-hm-somerton; frame 0 = the clue, dates as tags, lit+moving scene edges: kept).
## Script by scene (s) · 122 words · 45.1 s
0.15 hook "Someone melted these stone walls into glass." | glowing-joint wall, stones turn to green glass, fire, STONE → GLASS stamp
3.0 spread "Across Scotland, around seventy ancient hillforts look like this." | parchment map draws, ~70 dots pop, 5 named forts
6.8 heat "Melting rock takes over a thousand degrees Celsius," | stone in fire, °C counter 20→1,100, thermometer
9.6 heat_b "held for hours." | rampart fire, clock spins through 10 h
11.0 date "Scholars first described them in seventeen seventy-seven." | Williams' book page, engraved rampart sketch, 1777 stamp
14.0 test "In nineteen thirty-seven, archaeologists built a timber-laced test wall and set it alight." | sepia site, wall builds, timber ends, torch → fire
19.0 test_b "The stone did melt." | core cutaway, rubble melts, IT MELTED, CORE 950–1,200°C
20.5 test_c "Then the wall collapsed." | signature: faces fall into a burning rubble pile, shake, boom, COLLAPSED
21.8 why "So who lit these fires, and why?" | night hill fort burning above fog, WHO? / WHY?
24.4 t1 "Maybe attackers burned captured forts as a warning." | torch-bearers climb, ramparts ignite, THEORY 1 ATTACK
27.6 t2 "Maybe it was a ritual, ending a fort's life with fire." | ring of silhouettes round the fire, THEORY 2 RITUAL
30.7 t3 "Or maybe it was engineering." | blueprint section: faces + rubble core
32.9 t3_b "A twenty sixteen study found the heat weakens big stones," | lab furnace, block cracks, BLOCKS CRACK
36.1 t3_c "but fuses the rubble between them into dense glass." | rubble melts into a glass seam, STRONGER JOINTS?
39.2 doubt "Every theory fits some forts, and none fits them all." | evidence board, strings to fort pins, NONE FITS ALL
43.3 question "So who set Scotland's hills on fire?" | hilltops ignite in fog, STILL DEBATED
## Visual plan
New scenes in docs/historical-mysteries/src/Vit.tsx (Title/Tag/Stamp from Dya.tsx; new helpers StoneWall, Fire, Embers, Hill, Figure, ScotMap/inPoly). Fire/amber palette with night blues. Stills fixes: frame 0 too flat → glowing joints + darker stone + fire raised; map shrunk out of the caption band, 2 label collisions fixed; collapse bricks fell through the floor → pile on the ground (frames 600–669 re-rendered and spliced); yellow core blob → blurred ember glow; final title fitted on one line.
## Claims (claims.json; claims_check --kind history: CLAIMS OK)
- Walls melted to glass → nationalgeographic.com/history/article/160303-archaeology-history-forts-vitrification · blogs.egu.eu (2016 "Great walls of fire") · pmc.ncbi.nlm.nih.gov/articles/PMC7809384 (confirmed)
- ~70 in Scotland (~200 Europe) → NatGeo · en.wikipedia.org/wiki/Vitrified_fort (confirmed; PMC's "~3%" figure ambiguous, not used)
- >1,000 °C held for hours → PMC (1000–1250 °C; up to 10 h) · EGU (1050–1250 °C, >10 h) · NatGeo 1,100 °C (confirmed, range)
- First described 1777 (John Williams) → Wikipedia · EGU (confirmed; Sweden's Broborg noted 1744 per PMC — "scholars first described them" kept generic, Scottish forts)
- 1937 timber-laced test wall, vitrified, faces collapsed → journals.socantscot.org PSAS 72 (Childe & Thorneycroft, primary) · NatGeo (confirmed); label 950–1,200 °C = PSAS + PMC
- Attack / ritual → PMC · NatGeo · Wikipedia (THEORY, said "maybe")
- 2016 study: blocks weaken, rubble fuses to dense glass → EGU · NatGeo (lab result confirmed; "engineering" motive = THEORY, said "maybe")
- None fits all / debate continues → PMC · EGU (disputed). Accuracy 9.5/10
- Not used: "atomic bomb"/fringe ideas (NatGeo calls implausible), Pictish dates (not in sources read), Ralston 1980 TV test (1980 vs 1986 conflict).
## QC
qc_gate: {"verdict": "PASS", "auto_score": 100.0, "hard_fail": [], "soft_warn": [], "lufs": -14.3, "tp": -1.3, "dur": 45.71, "beats_per_10s": 12.24, "max_beat_gap_s": 1.75, "comparison": "OK", "regressions": []} (vs hm-franklin)
script_lint: LINT OK (122 words, first sentence 7 words)
Creative: hook 8.5 story 9 visuals 8 motion 8 captions 9 audio 8.5 accuracy 9.5 payoff 8.5 identity 9 shareability 8.5 = 87/100
Weak spots: the "glass" in frame 0 reads as green tiles more than molten rock; the melt cutaway (test_b) looks like glowing discs; silhouettes are flat vectors; map outline is rough (labelled illustrative, no islands); rendered --concurrency=2 per the prompt (tiled-frame gate passed).
## Narration
- gemini-3.8-flash-tts, voice Orus (speed 1.1) · stem vit_vo_master.wav · videos/2026-12-10/hm-vitrified.mp4
- 45.11 s, 122 words → 162.3 wpm incl. pauses (listen_check PASS, WER 0.09 = numbers/hyphens only: 70, 1777, 1937, 2016, "hill forts", "timber laced"; names heard: Scotland, Celsius)
- Gen 1 of 3, first take on pace: 16 sentence lines, pauses 0.2–0.35 s, 0.5 s before the final question. No pron/en.json change.
- Voice/music: px_unsolved-story-documentary-music (Pixabay licence) ducked under speech, fire-crackle bed, booms on "glass"/"collapsed"/"none", thumps on 1777/"weakens"; volume + alimiter → −14.3 LUFS, TP −1.3
- Subtitle sync: align.py 114/122 matched (rest interpolated); captions merge seventy→70, seventeen seventy-seven→1777, nineteen thirty-seven→1937, twenty sixteen→2016
- narration_cost_usd 0.0097 (job 20261210T172110-historicalmy-39f2836f) · shared_month_spend_usd 0.92 · fallback_used: false
- Retention vs pre-Gemini median: pending the user's Studio numbers
## 3 questions for GPT
1. Three "maybe" theory scenes run back to back (24–33 s). Does the rhythm hold, or should one theory be cut to give the 1937 collapse more time?
2. Is "Someone melted these stone walls into glass" fair, given lightning is a fringe-listed cause in one paper? Would "These stone walls were melted into glass" be safer at no cost?
3. Lower-recognition topic (rec 6) chosen on competitor evidence: is that the right trade for the MYSTERY arm, or should recognisable mysteries win ties?
Distribution: YouTube, posted manually by the user (pending). Playback audit: sampled frames (contact sheet, 0–2 s at 5 fps, collapse at 5 fps, splice edges) + qc_gate audio; not a full real-time playback.
MP4: videos/2026-12-10/hm-vitrified.mp4

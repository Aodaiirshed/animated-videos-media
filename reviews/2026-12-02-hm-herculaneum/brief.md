Channel: Historical Mysteries
# hm-herculaneum · This Burned Scroll Was Unreadable. Then AI Read It (2 Dec 2026) · FORMAT: mystery · TOPIC: adjacent · test day 3 of ~14
Topic: Herculaneum scroll PHerc. 1667 read in full (June 2026) | pillar: new tech reads the past | evidence: idea bank (Herculaneum scrolls + AI); fresh 2026 result covered by ESRF, Diamond, Live Science, NatGeo, Archaeology (n/a numbers)
Scores: cur 9 emo 7 rec 7 nov 9 vis 10 prog 9 pay 8 share 9 | evid 8 | total 76/90. Runner-up: Somerton Man (72: the 2022 name is a researcher's claim; official status unclear, code still unread); Dyatlov Pass (69). Guards: civilisation Roman/Greek after 2 English days; pillar differs from Newton/Roanoke.
Hooks: 1) "This scroll was declared unreadable. This year, AI read all of it." ← USED (contradiction, 5-word first sentence ~2.1 s) 2) "A volcano baked this book into charcoal 2,000 years ago." 3) "What's written inside a scroll that turns to dust if you touch it?"
Applied from 2026-12-01-hm-newton: every scene opens lit and already moving (checked on scene-edge stills); no setup line without a new visual; anecdote shots get an event (blade + flaking, peeling layers, dye bloom).
## Script by scene (s) · 124 words
0.2 hook "This scroll was declared unreadable." | lit charred scroll under an X-ray sweep, UNREADABLE stamp
2.5 hook2 "This year, AI read all of it." | scroll turns translucent, spiral + Greek letters rise, READ IN FULL
4.9 burial "In the year 79, Vesuvius buried Herculaneum," | eruption column, flash, surge rolls over the town, AD 79
7.9 burial2 "and baked a Roman library into charcoal." | villa shelves; scrolls glow and blacken left→right, CARBONISED
10.5 dig "In the 1750s, diggers found hundreds of scrolls." | lantern tunnel, swinging pick, scroll pile builds, 1750s
14.2 dig2 "Trying to open them often destroyed them." | blade slides in, scroll crumbles to flakes, DESTROYED
16.7 zero "In the 1980s, someone tried to unroll this one." | lamp-lit lab desk, layers peel off, PHerc. 1667
19.8 zero2 "Its verdict: unreadable." | conservation report card, UNREADABLE stamp
21.5 purple "Then, in 2023, a student's AI found a single hidden word." | grey scan slice, detection box, ΠΟΡΦΥΡΑΣ lights up letter by letter (2023 · ANOTHER SCROLL)
25.4 purple2 "Purple." | purple dye bloom
26.1 scan "So scientists X-rayed the whole scroll, unrolled it virtually," | synchrotron beam through the rotating scroll; spiral unspools into a sheet
29.3 scan2 "and trained AI to find the faint carbon ink." | amber sweep reveals the Greek
32.5 columns "It's not peer-reviewed yet, but 20 columns of Greek appeared." | signature pull-back along the whole roll, counter 1→20, PREPRINT tag
35.8 text "Philosophy, probably Stoic, more than 2,000 years old." | stoa at dusk, robed figure (ILLUSTRATIVE), STOIC? · THEORY
39.5 author "But nobody knows who wrote it." | end of the roll: AUTHOR line, "?" stamp, UNKNOWN
41.6 payoff "And over 600 scrolls are still sealed." | track along vault shelves, counter → 600+ SEALED
44.5 payoff2 "What's hiding inside them?" | single sealed scroll, scan line returning (loops to frame 0)
## Claims (ledger in claims.json; claims_check --kind history: CLAIMS OK)
- PHerc. 1667 read in full 2026, X-ray CT + AI ink detection → archaeology.org 2026/06/29 · ESRF "the day the Herculaneum scrolls began speaking again" · Live Science (confirmed)
- AD 79, carbonised → research.uky.edu grand-prize page · archaeology.org (confirmed)
- 1750s, hundreds found, opening often destroyed them → UKY · NatGeo 2026 · SciAm 2023 (confirmed)
- 1980s partial opening, deemed unreadable → ESRF · Live Science · Diamond (confirmed)
- 2023 "porphyras"/purple, Luke Farritor (different scroll) → SciAm · UKY · UNL (confirmed)
- ~20 columns, ~1.5 m; preprint arXiv:2606.29085 not yet peer-reviewed → ESRF · Diamond · Live Science (confirmed; UKY says ~22 columns/1.4 m: spoken "20" follows 3 of 4 sources)
- Likely Stoic, 2nd or late 3rd c. BC → archaeology · ESRF; NatGeo: possibly an Epicurean in debate (theory, said "probably")
- Author unknown (Chrysippus link only suggested, Diamond) → archaeology · Live Science (confirmed)
- 600+ unopened → ESRF · Live Science · SciAm (confirmed). Accuracy 9.5/10.
## Visual plan
New scenes in docs/historical-mysteries/src/Scr.tsx (helpers Title/Tag/Stamp from Roa/Nwt); new helpers: Lump (charred scroll with x-ray spiral), ScanLine, Papyrus (Greek columns with ink reveal), Volcano. Greek on the sheets is illustrative filler except ΠΟΡΦΥΡΑΣ.
## QC
qc_gate: {"verdict": "PASS", "auto_score": 100.0, "hard_fail": [], "soft_warn": [], "lufs": -14.3, "tp": -1.2, "dur": 46.8, "beats_per_10s": 12.41, "max_beat_gap_s": 1.75, "comparison": "OK"} (vs hm-franklin). First render had a soft warn (frame 0 luma 22.7) → hook lighting raised, frame 0 now ~34.
Creative: hook 8.5 story 9 visuals 8.5 motion 8.5 captions 9 audio 8.5 accuracy 9.5 payoff 8.5 identity 9 shareability 8.5 = 87.5/100
Weak spots: diggers/stoa are flat silhouettes; scan2 sheet still dim; purple2 is a 0.7 s beat; 46.8 s is mid-range.
## Narration
- gemini-3.8-flash-tts, voice Orus (speed 1.1) · stem scr_vo_master.wav · videos/2026-12-02/hm-herculaneum.mp4
- 46.19 s, 124 words → 161 wpm incl. pauses (listen_check PASS). Gen 1 ran 177 wpm → split into 17 lines with short pauses; gen 2 154 wpm → pauses trimmed to 0.2–0.25 s (cache, $0).
- Pronunciation: all names heard (Vesuvius, Herculaneum, Roman, Greek, Stoic); Whisper small heard "the Suvius", medium on that span hears "Vesuvius" (p=0.87) → no pron fix.
- Voice/music: px_history-documentary bed ducked under speech, booms on unreadable/Vesuvius/destroyed/purple/nobody; −14.3 LUFS, TP −1.2
- Subtitle sync: align.py 110/124 matched; spoken numbers merged to 79/1750s/1980s/2023/20/2,000/600 and "A, I"→AI in captions
- narration_cost_usd ≈0.02 (2 paid generations; gen 1 $0.00998, job 20261202T172211-historicalmy-73b2a57e) · shared_month_spend_usd ≈0.15 · fallback_used: false
- Retention vs pre-Gemini median: pending the user's Studio numbers
## 3 questions for GPT
1. Is "AI" in the first 2 s a pull or a turn-off for a history audience?
2. Does the 2023 "purple" beat strengthen the escalation, or delay the main payoff?
3. Is "600 still sealed" a strong enough unresolved ending versus a single named open question?
MP4: videos/2026-12-02/hm-herculaneum.mp4

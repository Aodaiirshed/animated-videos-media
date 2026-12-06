Channel: Historical Mysteries
# hm-antikythera · Antikythera Mechanism: Did This Ancient Computer Work? (6 Dec 2026) · FORMAT: mystery · TOPIC: adjacent · test day 7 of ~14 · frame0: clue
Topic: Antikythera mechanism | pillar: new tech reads the past / archaeological mystery | evidence: GPT pitch in the 4 Dec review (MYSTERY idea bank), live 2025 preprint news (jamming model, Live Science/ScienceAlert/Archaeology), n/a numbers
Scores: cur 9 emo 6 rec 7 nov 7 vis 10 prog 8 pay 8 share 8 | evid 7 | total 70/90. Runner-up: Dancing plague of 1518 (67; weaker payoff, theories only). Guards: pillar ≠ Cleopatra (people) / Somerton (identities); civilisation Greek after Ptolemaic Egypt / Australia (Herculaneum Roman was 4 days ago). Status check: still no consensus on maker; 2025 jamming model = arXiv preprint (not yet peer-reviewed), 2024 Glasgow 354-hole calendar paper (Horological Journal, not used on screen).
Hooks: 1) "Divers pulled this from a Greek shipwreck." + lump in a diver's torch, gear arc glinting ← USED (object on frame 0 = the clue, readable muted with the 1901 tag; 7 words) 2) "Nothing this complex appears again for a thousand years." (strong but abstract on frame 0) 3) "Ancient Greeks built a computer. It may never have worked." (gives away the payoff). Editorial hook score 8.5/10.
Growth V4: skill commit ba32e31 | experiment FORMAT=mystery (test day 7), frame0=clue (Somerton reply test), LEN ~43 s (the queued shorter mystery cut) | opening 0–2 s underwater lump + diver torch + bubbles, ANTIKYTHERA · 1901 | 2–5 s X-ray sweep reveals the gear train, ANALOG COMPUTER stamp | payoff: back to the same lump, gear glowing through the crust, "did it ever actually work?" (loops to frame 0)
Applied from 2026-12-04-hm-somerton reply: frame 0 = the clue itself (object + tag); no standalone date/map card (dates ride as tags); ONE final question on the same prop that opened; ~42 s cut. No new pending reviews today.
## Script by scene (s) · 112 words · 42.4 s
0.1 hook "Divers pulled this from a Greek shipwreck." | seabed, diver silhouette, torch on the corroded lump, bubbles
2.3 hook2 "It's a two-thousand-year-old computer." | X-ray line sweeps the lump, gear train turns inside, ANALOG COMPUTER
4.8 gears "A year later, someone spotted gear teeth inside." | Athens museum case, magnifier finds a tooth row, 1902
7.7 frags "Eighty-two fragments. About thirty bronze gears." | 82 fragments fly into a grid → 30 gears lift out (counters)
10.9 scan "Then X-ray scans looked deep inside," | CT ring rotates round a fragment, slice stack
13.2 scan2 "and revealed hidden writing on its covers." | Greek letters surface (ILLUSTRATIVE)
15.4 crank "Turn a crank, and it predicted eclipses," | reconstruction box, crank turns, Moon covers Sun, ECLIPSE
18.0 crank2 "tracked the Moon's phases, the planets, even the Olympic Games." | phase ball + planet rings → 4-year Olympic dial
21.7 gap "Nothing this complex appears again for over a thousand years." | timeline slides through empty centuries, 1,000+ YEARS
25.1 who "Who built it? One theory says Archimedes. Nobody knows for sure." | fire-lit workshop silhouette, ARCHIMEDES? THEORY, MAKER UNKNOWN
28.6 twist "Then a twenty twenty-five computer model, not yet peer-reviewed," | amber blueprint gears draw, punch-in, NOT YET PEER-REVIEWED
32.3 twist2 "suggested its gears would jam after cranking just four months ahead." | two triangular-tooth gears mesh, MONTH 1→4 cut-ins, lock, JAMMED?
36.3 rust "Unless corrosion has warped the parts we measured." | verdigris creeps over a gear, caliper reading flickers, WARPED?
39.3 payoff "So did this ancient computer ever actually work?" | the lump again in the torch beam, DID IT EVER WORK? (loop)
## Visual plan
New scenes in docs/historical-mysteries/src/Ant.tsx (Title/Tag/Stamp from Som.tsx). New helpers: Gear (triangular teeth), Lump (clipped crust + embedded gears), Sea (god rays, caustics), Bubbles, Diver, Box. Reconstruction, Greek letters and simulation are tagged ILLUSTRATIVE.
## Claims (claims.json; claims_check --kind history: CLAIMS OK)
- Divers, Antikythera shipwreck, 1900–1901 → history.com · smithsonianmag.com · gla.ac.uk (confirmed)
- Over 2,000 years old; "oldest known analogue computer" → gla.ac.uk · Nature 2006 (ADS) · history.com (confirmed)
- Gearwheels noticed 1902, Athens museum → history.com · SciAm (confirmed)
- 82 fragments, ~30 gears → SciAm · history.com · computerhistory.org (confirmed)
- X-ray CT revealed hidden inscriptions incl. covers → Nature 2006 · SciAm · Smithsonian (confirmed; year 2005 dropped from narration: only one source gives it)
- Hand crank; eclipses, Moon phases, planets, Olympics → history.com · Smithsonian · archaeology.org (confirmed)
- Nothing as complex for 1,000+ years → Nature 2006 ("at least a millennium") · Smithsonian (confirmed)
- Archimedes = one theory; maker unknown → history.com · SciAm · Smithsonian (theory, said "one theory")
- 2025 jamming model, ~4 months ahead → archaeology.org · sciencealert.com · arxiv.org/abs/2504.00327 (theory; said "not yet peer-reviewed")
- Corrosion may have warped parts → archaeology.org · sciencealert.com (theory, said "unless"). Accuracy 9.5/10.
## QC
qc_gate: {"verdict": "PASS", "auto_score": 95.0, "hard_fail": [], "soft_warn": ["visual_beat_cadence"], "lufs": -14.3, "tp": -1.2, "dur": 42.86, "beats_per_10s": 10.29, "max_beat_gap_s": 3.5, "comparison": "OK"} (vs hm-franklin). Soft warn = the final-question hold (39.3–42.8 s), looked at: deliberate, gear keeps glowing + beam/bubbles move. Two earlier gaps (twist 28.5 s, twist2 32.3 s) fixed with a punch-in and month cut-ins, re-rendered.
Creative: hook 8.5 story 8.5 visuals 8 motion 8.5 captions 9 audio 8.5 accuracy 9.5 payoff 8.5 identity 9 shareability 8.5 = 86.5/100
Weak spots: diver and craftsman are flat silhouettes; blueprint gears cross the PEER-REVIEWED stamp (readable); Greek letters are illustrative, not the real inscription.
## Narration
- gemini-3.8-flash-tts, voice Orus (speed 1.1) · stem ant_vo_master.wav · videos/2026-12-06/hm-antikythera.mp4
- 42.36 s, 112 words → 158.6 wpm incl. pauses (listen_check pace OK, PASS). Gen 1: 161.9 wpm but "Archimedes" heard as "our comedies" (small + medium) → pron/en.json Archimedes→Ar-kih-MEE-deez; gen 2 heard correctly.
- Voice/music: px_unsolved-story-documentary-music ducked under speech, booms on computer/thousand/Nobody/payoff, gear ticks on crank + jam; −14.3 LUFS, TP −1.2
- Subtitle sync: align.py 107/112 matched; captions merge 2025/82/30/2,000-year-old
- narration_cost_usd ≈0.0176 (2 paid gens; last job 20261206T172324-historicalmy-5270f74c) · shared_month_spend_usd ≈0.563 · fallback_used: false
- Retention vs pre-Gemini median: pending the user's Studio numbers
## 3 questions for GPT
1. Does the 43 s cut feel rushed anywhere vs the 47–49 s mysteries, or tighter?
2. Is "did it ever actually work?" a strong enough open question, or would "who built it?" hold better?
3. Does the 2025 preprint twist read as honest uncertainty or as a debunk that deflates the wonder?
Distribution: YouTube, posted manually by the user (pending). Playback audit: sampled frames (contact sheet, first 2 s at 5 fps, scene stills) + qc_gate audio; not a full real-time playback. Next test: frame0 clue vs context (needs Studio numbers).
MP4: videos/2026-12-06/hm-antikythera.mp4

Channel: Historical Mysteries
# hm-cleopatra · Guess Who: Her Tomb Has Never Been Found (5 Dec 2026) · FORMAT: guesswho · TOPIC: adjacent · test day 6 of ~14
Topic: Cleopatra VII's lesser-known side (lost tomb, Greek dynasty, Plutarch on languages/voice, Moon-landing time fact) | pillar: famous people's hidden truths | evidence: format-test idea bank (Cleopatra/Moon landing seed); live 2025 news (NatGeo Sept 2025 sunken port, tomb still unfound) (n/a numbers)
Scores: cur 9 emo 7 rec 10 nov 7 vis 9 prog 8 pay 9 share 9 | evid 7 | total 75/90. Runner-up: Julius Caesar and the pirates (68: single ancient account, weaker visuals; and Rome would stack on today's Caesar clue). Guards: pillar ≠ Somerton (unsolved identities); civilisation Ptolemaic Egypt after Australia/France.
Hooks: 1) "Her tomb has never been found." ← USED (6 words, ~1.7 s; true, sourced 2025–26, doesn't give the name; ties to the channel's mystery promise; on screen muted as HER TOMB: NEVER FOUND) 2) "She lived closer to the Moon landing than to the Great Pyramid." (rejected for the hook: a widely shared meme that names her for many viewers in second 1 → moved to clue 5) 3) "The kings before her never learned their people's language." (weaker image, needs the "ancient writer" hedge in 2 s). Editorial hook score 8/10.
Growth V4: skill commit faa8874 | experiment FORMAT=guesswho (test day 6) | frame0: clue (seabed search, sonar sweep, empty niche "?", WHO AM I? + HER TOMB: NEVER FOUND) | 2–5 s counter 2,000+ YEARS, second diver's torch on "archaeologists" | payoff: CLEOPATRA VII name card on the last spoken word (loops to the tomb search)
Applied from 2026-12-04-hm-somerton (reply today): the hook clue reads muted on frame 0; no standalone date/map card (dates ride as tags on moving shots); scene edges checked lit + moving. From 2026-12-01-hm-newton: "Guess who" spoken over clue-1 visuals with CLUE 1/6 already on screen; last clue ends 0.6 s before the reveal.
## Script by scene (s) · 131 words
0.0 hook "Her tomb has never been found. Two thousand years on, archaeologists are still searching for it." | night seabed, sonar sweep, sunken columns/amphorae, empty niche "?", divers' torches, 2,000+ YEARS counter, STILL SEARCHING · 2025
6.1 c1 "So, guess who before the end. Clue one. She took the throne at about eighteen." | torch-lit columned hall, young silhouette (back view) walks to the throne, plain diadem descends, QUEEN AT ≈18 counts up
11.4 c2 "Clue two. Her family weren't locals. They were Greeks, descended from one of Alexander the Great's generals." | parchment map, route draws from MACEDONIA south over the sea to a "?" pin, crested helmet + family branches, NOT LOCALS / ONE OF ALEXANDER'S GENERALS
18.0 c3 "Clue three. An ancient writer says she spoke many languages. The kings before her never even tried to learn the local one." | scroll unrolls by an oil lamp, illustrative scripts float up (ANCIENT ACCOUNT · PLUTARCH), row of crowned kings with red-sealed lips, NEVER LEARNED IT stamp
25.2 c4 "Clue four. He also says her beauty wasn't what stunned people. It was her conversation, and the sound of her voice." | fogged bronze mirror (no face), FAMOUS BEAUTY? struck out, amber voice rings, listeners turn, HER VOICE (myth-buster clue)
32.4 c5 "Clue five. She lived closer in time to the Moon landing, than to the building of the Great Pyramid." | signature: time ruler, pyramid c. 2560 BC · her c. 30 BC · Moon 1969, ice bar races right then amber bar left
37.5 c6 "Last clue. She won over Julius Caesar. Then, Mark Antony. And she lost to Rome's future first emperor." | spinning generic laurel coins (CAESAR, ANTONY, COINS ILLUSTRATIVE) → burning fleet at sea, eagle standard rises, ACTIUM · 31 BC, OCTAVIAN → AUGUSTUS
44.8 reveal "It was Cleopatra." | rim-lit Hellenistic silhouette with plain diadem (ILLUSTRATIVE), flash + CLEOPATRA VII c. 69–30 BC on "Cleopatra" (45.2 s), name = last word, 0.6 s hold, loops to frame 0
## Visual plan
New scenes in docs/historical-mysteries/src/Cle.tsx; Title/Tag/Stamp/ClueBadge from Cur.tsx; new helpers Queen (generic silhouette, no uraeus/asp), flick (torch flicker). No snake imagery (asp story only in the description, labelled). Captions exclude the reveal line; stills checked: no name or portrait before 45.2 s; labels re-laid on stills (clue-3 scripts overlapped the title, clue-5 tags collided, clue-6 opened ~1 s empty → coin from scene start).
## Claims (claims.json; claims_check --kind history: CLAIMS OK)
- Tomb never found; 2025 sunken port not linked → nationalgeographic.com/history/article/cleopatra-tomb-port-taposiris-magna · livescience.com/…/how-did-cleopatra-really-die (confirmed)
- Throne at ~18 (51 BC) → history.com/articles/cleopatra · worldhistory.org/Cleopatra_VII · NatGeo (confirmed)
- Macedonian Greeks from Alexander's general Ptolemy → History.com · WHE · musea-archive.univ-angers.fr (confirmed)
- Many languages; earlier kings never tried to learn Egyptian → Plutarch Antony 27.4 (cts.perseids.org) · WHE · History.com (confirmed as Plutarch's account, said "an ancient writer says"; her real fluency debated per Musea → not claimed)
- Beauty not incomparable, conversation + voice → Plutarch 27.2–3 · WHE · Musea (confirmed, attributed)
- Closer to Moon landing than Great Pyramid → worldatlas.com · britannica.com one-good-fact (confirmed; pyramid date given as c. 2560 BC)
- Caesar, then Antony; lost to Octavian/Augustus (Actium 31 BC) → History.com · Live Science · WHE (confirmed; "won over", not "allied", for Caesar)
- Asp story doubted → Live Science · History.com (disputed; description only, labelled). Accuracy 9.5/10
## QC
qc_gate: {"verdict": "PASS", "auto_score": 100.0, "hard_fail": [], "soft_warn": [], "lufs": -14.2, "tp": -1.3, "dur": 46.84, "beats_per_10s": 9.41, "max_beat_gap_s": 2.75, "comparison": "OK"} (vs hm-franklin; first render max gap 3.0 s @11.25 → clue-2 route now starts on the cut)
script_lint: LINT OK; SOFT `ending` (expected on GUESSWHO) + SOFT duration estimate 53.7 s (actual 46.8 s)
Creative: hook 8.5 story 9 visuals 8 motion 8 captions 9 audio 8.5 accuracy 9.5 payoff 9 identity 9 shareability 9 = 87.5/100
Weak spots: beat density 9.4/10 s is below Curie (11.7); silhouettes stay flat; Queen-at-throne walk-in opens on a large dark blob; the pace sits exactly at the 170 ceiling; rendered at --concurrency=2 per the prompt (0 tiled frames).
## Narration
- gemini-3.8-flash-tts, voice Orus (speed 1.1) · stem cle_vo_master.wav · videos/2026-12-05/hm-cleopatra.mp4
- 46.24 s, 131 words → 170.0 wpm incl. pauses (listen_check pace OK). Gen 1: 14 lines/116 words 35.1 s = 198 wpm (fastest Orus read so far); gen 2: 21 lines/127 words = 192; gen 3 (last allowed): 22 lines/131 words, all pauses 0.4 (0.6 before the reveal) = 175 → pauses re-applied from cache ($0) = 174.2 → three 0.37 s silences inserted at existing comma breaths ("on,", "Greeks,", "conversation,"; comma pause now ~0.45–0.55 s) = 170.0. Flag for the user: today's Orus takes ran ~215–233 wpm in speech; if that persists, 155–170 needs ~25 lines per script.
- Pronunciation: all names heard (Alexander, Julius Caesar, Mark Antony, Cleopatra); small Whisper heard "moon landing" as "Moonland(ing)", medium hears it right → accepted. No pron fix needed.
- Voice/music: px_the-egypt (Pixabay licence) ducked under speech, thump on every "Clue", booms on hook/stunned/lost/reveal; −14.2 LUFS, TP −1.3
- Subtitle sync: align.py 127/131 words matched; captions merge "two thousand"→2,000, "eighteen"→18
- narration_cost_usd ≈0.024 (3 paid gens; jobs 20261205T172657-…-92bce5b1, 20261205T172813-…-be97e292, 20261205T172942-…-65c6f38b) · shared_month_spend_usd ≈0.48 · fallback_used: false
- Retention vs pre-Gemini median: pending the user's Studio numbers
## 3 questions for GPT
1. Is "Her tomb has never been found" a strong enough GUESSWHO hook, or does a lost tomb promise a mystery the format doesn't pay off?
2. Is the Moon-landing clue (5/6) the moment most viewers guess, making clue 6 redundant?
3. Do the flat silhouettes (throne walk, listeners, reveal) cost more than they add vs object-only shots?
MP4: videos/2026-12-05/hm-cleopatra.mp4

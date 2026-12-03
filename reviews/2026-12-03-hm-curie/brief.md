Channel: Historical Mysteries
# hm-curie · Guess Who: She Took X-Ray Machines to War (3 Dec 2026) · FORMAT: guesswho · TOPIC: adjacent · test day 4 of ~14
Topic: Marie Curie's hidden side (WWI X-ray cars, secret Warsaw classes, still-contaminated notebooks) | pillar: famous people's hidden truths | evidence: format-test idea bank (Curie notebooks); runner-up on 1 Dec (73) (n/a numbers)
Scores: cur 9 emo 8 rec 9 nov 8 vis 9 prog 8 pay 9 share 8 | evid 7 | total 75/90. Runner-up: Napoleon height myth (69: myth now widely known, weaker visuals). Guards: pillar differs from yesterday (new tech), civilisation Polish/French after Roman/English.
Hooks: 1) "She took X-ray machines to war." ← USED (6 words, ~2 s; surprising, doesn't give the name) 2) "Her notebooks are still contaminated with radium." (too revealing as clue 0) 3) "She studied at a university the police hunted." (weaker image)
GPT review: none pending (latest reply 2026-12-01-hm-newton). Applied from 2026-12-01-hm-newton: guess prompt spoken over clue 1 visuals with CLUE 1/6 already on screen (no standalone silhouette beat); last clue ends 0.6 s before the reveal (Newton 6.1 s); each beat pairs object + event (vials light up, tile flips, needle jumps).
## Script by scene (s) · 128 words
0.0 hook "She took X-ray machines to war. In World War One, her X-ray cars rushed to the front lines." | ambulance van w/ glowing X-ray tube at dusk, WHO AM I?, hand X-ray plate (0.6 s), 1914 stamp, van accelerates + mud, trench line, MOBILE X-RAY CARS
6.1 c1 "Guess who before the end. Clue one. She studied in Warsaw, at a secret university that met at night to hide from the czar's police." | night townhouses, one lit window, WARSAW · RUSSIAN EMPIRE → cut-in lamp-lit class (SECRET NIGHT CLASSES) → lantern patrol, window goes dark, FORBIDDEN
14.1 c2 "Clue two. She worked for years as a governess, to pay for her sister's medical school in Paris." | slate ABC + coins into tin (GOVERNESS) → parchment route Warsaw → Paris with letter
19.4 c3 "Clue three. At night, her lab samples glowed. She said they looked like faint fairy lights." | dark shed, vials light one by one, fairy-light particles, "FAINT FAIRY LIGHTS" (her own description) — signature shot
25.7 c4 "Clue four. She helped discover a new element, and named it after her homeland, Poland." | crucible glints → element tile flips ? → Po 84, POLONIUM types, 1898, NAMED AFTER POLAND
31.2 c5 "Clue five. Over a century later, some of her notebooks still carry traces of radium contamination." | archive stacks push, 100+ YEARS LATER → notebook, detector sweep, needle jumps, faint traces, Ra-226 half-life ≈ 1,600 years
37.4 c6 "Last clue. She is the only person ever to win Nobel Prizes in two different sciences." | spotlight, crowd fades to one figure, two generic gold medals PHYSICS 1903 / CHEMISTRY 1911, TWO SCIENCES
43.8 reveal "It was Marie Curie." | rim-lit early-1900s silhouette (ILLUSTRATIVE), flash + MARIE CURIE 1867–1934 card on "Marie" (44.46 s), name = last word, 0.6 s hold, loops to frame 0
## Claims (full ledger in claims.json; claims_check --kind history: CLAIMS OK)
- WWI radiological cars, front Oct 1914 → https://spectrum.ieee.org/the-institute/ieee-history/how-marie-curie-helped-save-a-million-soldiers-during-world-war-i · https://nobelprize.org/prizes/physics/1903/marie-curie/article (confirmed; "drove" avoided: sources say she learned to drive, not that she drove them to the front)
- Secret night classes in Russian-ruled Warsaw → https://history.aip.org/exhibits/curie/brief/01_poland/poland_3.html · https://explore.psl.eu/en/discover/virtual-exhibits/marie-curie-1867-1934/warsaw-paris-1867-1891 (confirmed)
- Governess to fund Bronya's medical studies in Paris → AIP polgirl2 · PSL (confirmed)
- Glowing samples, "faint, fairy lights" → https://history.aip.org/exhibits/curie/brief/06_quotes/quotes_08.html · CS Monitor (confirmed, paraphrased "she said")
- Polonium named after her birth country, 1898 → Nobel 1903 page · BnF (confirmed)
- Archives still show radium traces, strict protocol → https://www.bnf.fr/fr/les-cahiers-de-marie-curie-conserves-la-bnf-sont-ils-radioactifs · CS Monitor · BBC 2025 (confirmed). Cut: "lead-lined boxes + waiver" (CS Monitor only; BnF describes plastic covers + strict protocol)
- Only person with Nobels in two sciences → Nobel 1903 page · Britannica (confirmed). Accuracy 9.5/10
## Visual plan
New scenes in docs/historical-mysteries/src/Cur.tsx; Title/Tag/Stamp/ClueBadge from Nwt.tsx; new: Van, XrayPlate, Townhouses, Lady (original silhouette, ILLUSTRATIVE), Medal (generic, not the Nobel die). Captions exclude the reveal line; stills checked: no name/portrait before 44.3 s, no overlapping labels (clue-1 tags fixed on stills).
## QC
qc_gate: {"verdict": "PASS", "auto_score": 100.0, "hard_fail": [], "soft_warn": [], "lufs": -14.5, "tp": -1.4, "dur": 46.19, "beats_per_10s": 11.68, "max_beat_gap_s": 1.75, "comparison": "OK"} (vs hm-franklin)
Re-run after d60e8c3 (new HARD gate no_tiled_glitch_frames): PASS, 0 tiled frames although rendered at --concurrency=2 (prompt rule; next runs use 1).
script_lint: LINT OK; SOFT `ending` (expected on GUESSWHO; no `late_answer` flag raised) + SOFT duration 53 s estimate (actual 46.2 s)
Creative: hook 8.5 story 9 visuals 8 motion 8 captions 9 audio 8.5 accuracy 9.5 payoff 9 identity 8.5 shareability 8.5 = 87/100
Weak spots: the van drifts slowly in 0–2 s (motion = wheels, glow, X-ray plate); c6 opens ~1.3 s on a sparse spotlight before the medals; medal glint is crude; reveal silhouette is deliberately generic; teal glow pushes the amber palette.
## Narration
- gemini-3.8-flash-tts, voice Orus (speed 1.1) · audio: videos/2026-12-03/hm-curie.mp4 (stem cur_vo_master.wav)
- 45.59 s, 128 words → 168.5 wpm incl. pauses (listen_check pace OK). Take 1 (8 long lines) read at 197 wpm → script split into 17 lines (clue labels as their own beats); take 2 = 171.9 → pauses lifted to 0.4 s from cache ($0)
- Pronunciation: all names heard (Warsaw, Paris, Poland, Nobel, Marie Curie); listen_check flags "One" only because Whisper writes "World War I"; "czar's" → "Tsar's" (spelling). No pron fix needed.
- Voice/music: px_history-documentary bed ducked under speech; thump + whoosh on each "Clue n", boom on "police" and on the reveal; mix −14.5 LUFS, TP −1.4
- Subtitle sync: align.py 126/128 words matched
- narration_cost_usd ≈0.017 (2 takes; take 1 $0.0084) · shared_month_spend_usd: backend reported $0 · fallback_used: false · backend_job_id 20261203T172627-historicalmy-9f118ba4 (take 1; take 2 id not captured)
- Retention vs pre-Gemini median: pending the user's Studio numbers
## 3 questions for GPT
1. Does splitting "Clue n." into its own spoken beat (with counter thump) help or slow the clue rhythm vs Newton's run-on clues?
2. Is "Po / POLONIUM" at clue 4 too big a giveaway before the "radium" and Nobel clues?
3. Is the hand X-ray plate in the first second a stronger frame-0/hook image than the van, i.e. should it open the video?
MP4: videos/2026-12-03/hm-curie.mp4

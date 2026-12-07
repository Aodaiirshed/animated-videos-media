Channel: Historical Mysteries
# hm-napoleon · Guess Who: His Land Sale Doubled America's Size (7 Dec 2026) · FORMAT: guesswho · TOPIC: adjacent · test day 8 of ~14
Topic: Napoleon's lesser-known side (Louisiana sale, Corsica timing, unpublished romance, Rosetta Stone, self-coronation, height myth) | pillar: famous people's hidden truths | evidence: format-test idea bank (Napoleon height myth seed); n/a numbers
Scores: cur 9 emo 7 rec 10 nov 8 vis 9 prog 9 pay 9 share 9 | evid 7 | total 77/90. Runner-up: Abraham Lincoln, wrestler + patent (64: weaker visuals; the "one loss in ~300 matches" story is legend). Guards: pillar = Cleopatra's 2 days ago (Antikythera in between); civilisation France after Greece and Ptolemaic Egypt. Status check: no 2025–26 change; the height figure stays "probably average" (NatGeo: historians disagree).
Hooks: 1) "His land sale doubled America's size." ← USED (6 words, 2.5 s; frame 0 = the map with Louisiana flooding amber + WHO AM I? + I SOLD THIS LAND; true, surprising, doesn't give the name to most viewers) 2) "Everyone thinks he was tiny." (rejected for the hook: the height myth names him in second 1 → clue 5, myth-buster) 3) "At twenty-six, he wrote a romance story." (weak frame-0 image). Editorial hook score 8.5/10.
Growth V4: skill commit 04cac70 | experiment FORMAT=guesswho (test day 8) | frame0: clue (map + sale) | 2–5 s GUESS WHO over a night island, CLUE 1/6 at 5.1 s | payoff: NAPOLEON BONAPARTE name card on the last spoken words (loops to the map)
Applied from GPT review: none pending today (latest HM reply 2026-12-04-hm-somerton: frame 0 = the clue; dates ride as tags; scene edges lit + moving).
## Script by scene (s) · 125 words · 46.2 s
0.0 hook "His land sale doubled America's size." | parchment map, Louisiana floods amber west of the Mississippi, U.S. SIZE ×2, LOUISIANA · 1803, $15 MILLION
3.1 c1 "So, guess who before the end. Clue one. He was born on an island that had become French only the year before." | night sea, island rises, Genoa banner lowers / French royal banner rises, GENOA → FRANCE · 1768 → BORN 1769, window lights
9.8 c2 "Clue two. At twenty-six, he wrote a romance story, about a soldier in love. The story was never published in his lifetime." | candle desk, AGE 26 · 1795, quill writes "Clisson et Eugénie", soldier + lady vignette, page drops into a chest, UNPUBLISHED
17.1 c3 "Clue three. While his army was in Egypt, one of his soldiers found the Rosetta Stone." | desert dusk, pyramids on "Egypt", two diggers, the slab rises glowing, THE ROSETTA STONE, SCRIPT ILLUSTRATIVE
22.4 c4 "Clue four. At thirty-five, he put the emperor's crown on his own head." | gothic nave, rose window, light shafts, back-view figure lifts a laurel crown onto his head, flash, SELF-CROWNED, AGE 35 · 1804
27.1 c5 "Clue five. Everyone thinks he was tiny. In fact, he was probably average height for his time. British cartoonists helped shrink him." | signature: height wall, TINY? → MYTH, the figure grows level with four men of the period (≈1.68 m), London print slides in and he shrinks
35.8 c6 "Last clue. He was exiled to one island, and he escaped. He lost at Waterloo, then died on another island." | island rises, chain drops then snaps, boat slips away, ESCAPED · 1815 → Waterloo fog, line, tricolour falls, DEFEAT → lone rock, window dims, ST HELENA · DIED 1821
44.6 reveal "It was Napoleon Bonaparte." | rim-lit bicorne silhouette (ILLUSTRATIVE), flash + NAPOLEON BONAPARTE 1769–1821 on "Napoleon" (44.8 s), loops to frame 0
## Visual plan
New scenes in docs/historical-mysteries/src/Nap.tsx (Title/Tag/Stamp/ClueBadge/flick from Cle.tsx; new helpers Man and RimDef). No bicorne, face or name before the reveal scene (checked on stills; the bicorne appears 0.24 s before "Napoleon" in the reveal crossfade). Stills fixes: c4 figure read as a gown → cloak; c5 MYTH/height tags collided → re-laid; ESCAPED stamp lingered under WATERLOO/ST HELENA → tied to panel A; tags ≥30 px; MAP SCHEMATIC clipped the right edge → moved; reveal card moved above the caption band.
## Claims (claims.json; claims_check --kind history: CLAIMS OK)
- Louisiana sale doubled the US, $15 M, ~828,000 sq mi → monticello.org · history.com (confirmed)
- Born Corsica 15 Aug 1769, ~15 months after France acquired it from Genoa (1768) → history.com · britannica.com (confirmed)
- Romance Clisson et Eugénie, 1795, aged 26, unpublished in his lifetime (printed 2007) → smithsonianmag.com · csmonitor.com (confirmed)
- Rosetta Stone found by French soldiers, July 1799, Egypt campaign → history.com · nationalgeographic.com (confirmed; the day differs 15 vs 19 July, so the day is not given)
- Crowned himself, 1804, aged 35, Notre-Dame → history.com (2 pages) · worldhistory.org (confirmed)
- Height ≈5′6″–5′7″ (≈1.67–1.70 m), "5 ft 2" in French units, probably average; Gillray's 1803 cartoons → britannica.com · history.com · nationalgeographic.com (confirmed, said "probably"; NatGeo notes historians disagree)
- Elba 1814, escape 1815, Waterloo 1815, St Helena death 1821 → history.com · worldhistory.org (confirmed). Accuracy 9.5/10
## QC
qc_gate: {"verdict": "PASS", "auto_score": 100.0, "hard_fail": [], "soft_warn": [], "lufs": -14.3, "tp": -1.9, "dur": 46.8, "beats_per_10s": 8.98, "max_beat_gap_s": 2.5, "comparison": "OK"} (vs hm-franklin; first render had a 3.25 s gap at 35.75 s → island rise + chain drop added, re-rendered)
script_lint: LINT OK; SOFT `ending` (expected on GUESSWHO) + SOFT duration estimate 54.6 s (actual 46.2 s)
Creative: hook 8.5 story 8.5 visuals 8 motion 8 captions 9 audio 8.5 accuracy 9.5 payoff 9 identity 8.5 shareability 9 = 87/100
Weak spots: beat density 9.0/10 s (Curie 11.7); silhouettes stay flat (period men in c5 are blobs); the map is schematic; rendered at --concurrency=2 per the prompt (qc_gate tiled-frame gate passed).
## Narration
- gemini-3.8-flash-tts, voice Orus (speed 1.1) · stem nap_vo_master.wav · videos/2026-12-07/hm-napoleon.mp4
- 46.18 s, 125 words → 162.4 wpm incl. pauses (listen_check PASS, WER 0.056, all names heard: Rosetta, Egypt, Waterloo, Napoleon, Bonaparte)
- Gen 1 (117 words): 173.7 wpm + "crowned" heard as "cried" → reworded clue 4, +7 words, longer clue pauses. Gen 2: 161.3 wpm, but "It was never published" heard as "He was…" (small + medium Whisper). Gen 3 (last allowed; text fix) re-read the whole script at 175 wpm with the reveal heard as "He was" → rejected; its one corrected line (c2d) spliced into gen 2 at the pauses (15 ms crossfades, RMS-matched) = final. No pron/en.json change.
- Voice/music: px_history-documentary (Pixabay licence) ducked under speech, thump on every "Clue", booms on doubled/head/Waterloo/reveal; −14.3 LUFS, TP −1.9
- Subtitle sync: align.py 125/125 matched; captions merge twenty-six→26, thirty-five→35; reveal line not captioned (name card)
- narration_cost_usd ≈0.026 (3 paid gens; jobs 20261207T172128-…-ae2027e3, gen 2, 20261207T172502-…-5b19cdcd) · shared_month_spend_usd ≈0.67 · fallback_used: false
- Retention vs pre-Gemini median: pending the user's Studio numbers
## 3 questions for GPT
1. Does the map hook ("His land sale doubled America's size") give the answer away to US viewers in second 1, or is it the right difficulty?
2. Clue 5 (the height myth) is where most viewers will guess. Is clue 6 (Elba/Waterloo) then redundant, or does it reward the ones who already know?
3. Is the "probably average height" hedge strong enough given that historians disagree?
Distribution: YouTube, posted manually by the user (pending). Playback audit: sampled frames (contact sheet, frame 0, 0–2 s, c6 and the reveal edge) + qc_gate audio; not a full real-time playback. Next test: frame0 clue vs context (needs Studio numbers).
MP4: videos/2026-12-07/hm-napoleon.mp4

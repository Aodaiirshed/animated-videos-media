Channel: Historical Mysteries
# hm-newton · Guess Who: He Hunted London's Counterfeiters (1 Dec 2026) · FORMAT: guesswho · TOPIC: adjacent · test day 1 of ~14
Topic: Isaac Newton's hidden side (Mint, alchemy, apple myth) | pillar: famous people's hidden truths | evidence: format-test idea bank (Newton: alchemy + Mint); high-recognition name, myth-bust built in (n/a numbers)
Scores: cur 9 emo 7 rec 10 nov 8 vis 9 prog 9 pay 9 share 8 | evid 7 | total 76/90. Runner-up: Marie Curie, radioactive notebooks (73); Cleopatra/Moon-landing (72: hook too widely known, gives the answer away at clue 0). Guards: civilisation English 2nd day running (Roanoke), pillar differs from Voynich/Roanoke.
Hooks: 1) "This genius hunted counterfeiters. He sent some of London's forgers to the gallows." ← USED (4-word first line ~1.3 s; surprising, doesn't give the name away) 2) "He wrote over a million words on alchemy, and kept quiet about it." 3) "His mother reportedly said he'd fit in a quart mug. He changed physics." (too soft as an opener)
GPT review: none pending (latest reply 2026-11-29-hm-voynich, accepted points already applied on hm-roanoke). Applied again here: lit frame 0 with motion, no fade, each beat adds a new fact.
## Script by scene (s) · 112 words
0.0 hook "This genius hunted counterfeiters. He sent some of London's forgers to the gallows." | coin under a sweeping magnifier, falling coins, WHO AM I? stamp; COUNTERFEIT stamp; London skyline rises, distant empty gallows
5.1 guess "Guess who before the end." | rim-lit wig silhouette with "?", six empty clue slots I–VI
6.8 c1 "Clue one. Born early, he was so tiny he could reportedly fit in a quart mug." | snowy farmhouse, CHRISTMAS 1642 stamp → pewter quart mug with swaddled bundle, FAMILY STORY tag
12.5 c2 "Clue two. When plague closed his university in sixteen sixty-five, he kept working at home." | gothic gate swings shut, PLAGUE notice, 1665 stamp → candlelit desk, quill writing
17.8 c3 "Clue three. He split sunlight with a prism, and showed white light is a mix of colours." | shutter hole, beam, prism, spectrum fans out (signature shot)
23.3 c4 "Clue four. He quietly wrote over a million words about alchemy." | furnace, bubbling flask, swirling manuscript pages, counter → 1,000,000+ WORDS ON ALCHEMY
27.4 c5 "Clue five. He was knighted, and ran England's Royal Mint until he died." | knighting silhouette, KNIGHTED · 1705 → screw press striking coins, MASTER OF THE ROYAL MINT · 1727
32.3 c6 "Last clue. An apple never hit his head. But watching one fall got him thinking about gravity." | dusk orchard; "popular version" card + MYTH stamp; apple falls to the grass, not on him; GRAVITY
38.4 reveal "It was Sir Isaac Newton." | silhouette gains detail, flash, ISAAC NEWTON name card on "Isaac" (39.2 s), name = last word (39.4 s), 0.6 s hold, loops to frame 0
## Claims (full ledger in claims.json; claims_check --kind history: CLAIMS OK)
- Mint pursuit, forgers hanged (Chaloner 1699) → https://www.history.com/articles/9-things-you-may-not-know-about-isaac-newton · https://www.aps.org/publications/apsnews/201103/physicshistory.cfm · https://newtonandthemint.history.ox.ac.uk/newtons-london/newton-at-the-mint (confirmed)
- Premature, "quart mug" (family anecdote, said as "reportedly"; Christmas 1642 stamp) → https://nottingham.ac.uk/physics/about/history/isaac-newton.aspx · History.com 9 things (confirmed)
- Plague closed Cambridge 1665, worked at Woolsthorpe → History.com 9 things · https://www.history.com/articles/did-an-apple-really-fall-on-isaac-newtons-head (confirmed)
- Prism: white light is a mix of colours → https://www.cabinet.ox.ac.uk/node/4307 · https://press.princeton.edu/node/5578 (confirmed)
- 1,000,000+ words on alchemy, kept quiet → https://www.nationalgeographic.com/science/article/160404-isaac-newton-alchemy-mercury-recipe-chemistry-science · Princeton (confirmed)
- Knighted 1705; Master of the Mint 1699–death 1727 → History.com · APS · Oxford (confirmed)
- Apple didn't hit his head; told Stukeley a falling apple set him thinking → History.com apple · https://www.scientificamerican.com/blog/observations/whats-the-real-story-with-newton-and-the-apple-see-for-yourself/ (confirmed; myth-bust clue)
- Softened: "in disguise" (APS only; Physics World says he hired undercover agents) cut; "had his best ideas at home" cut to "kept working at home". Accuracy 9.5/10.
## Visual plan
New scenes in Nwt.tsx (docs/historical-mysteries/src/Nwt.tsx); helpers Title/Tag/Stamp from Roa.tsx; new: ClueBadge (CLUE n/6 + pips), Bust (original wig silhouette, labelled ILLUSTRATIVE), Coin, Skyline, Gate, screw press. Reveal-line captions removed so the name never shows before it's spoken; stills checked: no name/portrait before 39.2 s, no overlapping labels.
## QC
qc_gate: {"verdict": "PASS", "auto_score": 100.0, "hard_fail": [], "soft_warn": [], "lufs": -14.2, "tp": -1.3, "dur": 40.61, "beats_per_10s": 13.33, "max_beat_gap_s": 2.25, "comparison": "OK"} (vs hm-franklin)
script_lint: LINT OK, SOFT `ending` (expected on GUESSWHO: ends on the name, not a question; no `late_answer` flag raised)
Creative: hook 8.5 story 9 visuals 8 motion 8.5 captions 9 audio 8.5 accuracy 9.5 payoff 9 identity 9 shareability 8.5 = 87/100
Weak spots: c3 opens ~1.3 s on a dim room before the beam; the mug + bundle composition is a little literal; reveal portrait is deliberately generic (wig silhouette); 40.6 s is the short end of the range.
## Narration
- gemini-3.8-flash-tts, voice Orus (speed 1.1) · audio: videos/2026-12-01/hm-newton.mp4 (stem nwt_vo_master.wav)
- 40.01 s, 112 words → 168 wpm incl. pauses (listen_check PASS, range 155–170)
- Pronunciation: every name heard (London's, England's, Royal Mint, Sir Isaac Newton); Whisper small "quart"→"court" (medium hears "quart": British non-rhotic, fine); "is"→"as" in c3 (reduced vowel, p=0.58; caption reads "is"). No pron fix needed.
- Voice/music: px_history-documentary bed ducked ~16 dB under speech; thump + whoosh on each CLUE, boom on the reveal; mix −14.2 LUFS, TP −1.3
- Subtitle sync: align.py 110/112 words matched; "sixteen sixty-five" merged to "1665" in captions
- narration_cost_usd 0.00918 · shared_month_spend_usd 0.0512 · fallback_used: false · backend_job_id 20261201T172053-historicalmy-35946ad6
- Retention vs pre-Gemini median: pending the user's Studio numbers
## 3 questions for GPT
1. Is a 1.3 s "Guess who before the end" line worth its time, or should the first clue start at ~2 s?
2. Six clues in ~33 s: would 5 clues with longer visual beats hold better than 6?
3. Is the counterfeiter hook too dark for a mass audience, or exactly the "you didn't know" hit the channel needs?
MP4: videos/2026-12-01/hm-newton.mp4

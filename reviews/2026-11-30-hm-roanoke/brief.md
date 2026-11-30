Channel: Historical Mysteries
# hm-roanoke — Roanoke: 100+ Colonists Vanished and Left One Word (30 Nov 2026)
Topic: Lost Colony of Roanoke / 2025 Hatteras hammerscale claim | pillar: disappearances (unsolved) | evidence: high-recognition search topic + 2025 news re-angle; GPT 29 Nov hook idea "last message nobody could solve" (n/a numbers)
Scores: cur 9 emo 9 rec 9 nov 8 vis 9 prog 9 pay 8 share 9 | evid 7 | total 77/90. Runner-up: Somerton Man / Tamam Shud (74; second cipher story in a row after Voynich). Project docs unreachable; used: Ötzi, Franklin, Voynich.
Hooks: 1) "Over a hundred settlers vanished. They left one word carved into a post." ← USED (object + count + gap; first sentence 5 words, ~2 s) 2) "A grandfather came home after three years. His whole colony was gone." 3) "What does CROATOAN mean? 400 years later, nobody knows."
Applied from 2026-11-29-hm-voynich: clue (carved post) lit at frame 0, no fade; beat 2 adds a new fact (place/year/governor), no premise repeat; dating folded into a stamp; one before/after transform (flakes → forge, illustrative); ending names 3 concrete options then the question. Hook scene is 4.8 s (two sentences); first spoken line lands at 2 s.
## Script by scene (s)
0.0 hook "Over a hundred settlers vanished. They left one word carved into a post." | torch-lit CROATOAN post, settler silhouettes dissolve on "vanished"
5.3 gap "Roanoke Island, 1587. Governor John White sails home for supplies." | illustrative map, 1587 stamp, ship leaves
10.3 family "He leaves behind his newborn granddaughter, Virginia Dare." | sunset shore, mother + infant silhouette, ship on horizon
13.8 years "He can't get back for three years." | year counter 1587→1590, WAR WITH SPAIN
16.2 arrive "He lands on her third birthday. Everyone is gone." | 18 AUG 1590 stamp, empty palisade, GONE
19.6 clues "No sign of distress. The letters C, R, O on a tree, and Croatoan on a post." | crossed-out distress cross, letters carve in sync, whip-pan to post
24.8 island "Croatoan was an island to the south, home to the Croatoan people." | map pans south, dashed route to Croatoan (now Hatteras)
28.5 storm "White tries to sail there. A storm drives his ship away. He never sees them again." | storm sea, lightning, NEVER RETURNED
33.0 reveal "In 2025, archaeologists on that island reported blacksmith's iron flakes, in soil dated to the colony's era." | soil section, magnifier on flakes → forge (illustrative)
39.5 doubt "Not yet peer-reviewed. Critics say passing ships could explain it." | field report + NOT YET PEER-REVIEWED stamp, passing ship, DISPUTED
42.9 end "So did they join the Croatoan, move inland, or die? Where did they go?" | 3 option cards, WHERE DID THEY GO?
## Claims (full ledger with 2–3 sources each: claims.json; claims_check: CLAIMS OK)
- 100+ colonists (sources 115–118), White governor, left 1587 for supplies, 3-year delay (war with Spain) → https://www.history.com/articles/what-happened-to-the-lost-colony-of-roanoke , https://www.nationalgeographic.com/magazine/article/lost-colony-roanoke-history-theories-croatoan → confirmed
- Returned 18 Aug 1590 = Virginia Dare's 3rd birthday; no distress cross; CRO on tree, CROATOAN on post → https://northcarolinahistory.org/encyclopedia/john-white-ca-1540-1593/ , https://home.nps.gov/people/johnwhite.htm , https://www.dncr.nc.gov/blog/2016/08/18/origins-lost-colony-mystery → confirmed
- Storm/weather stopped the search; never reunited → NPS John White (hurricane), DNCR, NCH → confirmed
- 2025 hammerscale on Hatteras (Horton), layer dated to colony era → https://www.livescience.com/archaeology/lost-colony-of-roanoke-may-have-assimilated-into-indigenous-society-archaeologist-claims-but-not-everyone-is-convinced , https://www.history.com/articles/lost-colony-roanoke-assimilation → theory, NOT YET PEER-REVIEWED (said aloud + stamp)
- Critics (Ewen: ships/trade, no hearth; Leeson) → same → disputed. Three fates → theories (end card "ALL THEORIES · UNSOLVED").
- Softened: "houses gone" → "everyone is gone" (only one source); "hurricane" → "storm".
## QC
QC machine: PASS auto 100 | LUFS -14.3 TP -1.3 | beats 10.8/10s max gap 2.0 s | vs ref hm-franklin: OK (first render had 2 soft warns: frame-0 luma, motion in 0.5 s → fixed: torch glow + snap-in camera)
QC creative: hook 8.5 · story 9 · visuals 8 · motion 8.5 · captions 9 · audio 8.5 · accuracy 9.5 · payoff/question 8.5 · identity 9 · shareability 8.5 = 87/100
Weak spots: silhouettes are simple flat shapes (mother/infant, settlers); storm scene is sparse; maps are stylised (tagged illustrative); no real object image exists for the carving (the original post doesn't survive), so the post is a reconstruction.
## Narration
- gemini-3.8-flash-tts · Orus (1.1), GitHub Actions job 20261130T172229-historicalmy-d37e5a93; audio public/audio/roa_vo.wav (+ roa_vo_master.wav as mix stem); 48.2 s
- Pace: 135 words ÷ 48.2 s × 60 = 168.1 wpm incl. pauses (listen_check PASS; pauses 0.3–0.4 s, 0.6 s before the question). 0 regenerations.
- Pronunciation: Whisper transcript matches (Roanoke, John White, Virginia Dare, Croatoan, 1587, 2025 all heard); C-R-O spelled out letter by letter (checked on a 1.6 s clip); "Dare" heard once as "Dair" by the aligner (same sound). No pron/en.json change.
- Voice/music: Pixabay px_unsolved-story-documentary-music ~15–20 dB under the voice, ducked; procedural booms/wind; final −14.3 LUFS, TP −1.3.
- Subtitle sync: word-synced from Whisper timestamps (126/135 matched, rest interpolated; years merged to 1587 / 2025).
- narration_cost_usd 0.0107 · shared_month_spend_usd 0.221 of $6 · fallback_used: false
- Retention vs pre-Gemini median: pending user analytics.
## Questions for GPT
1. Is the carved-word post a stronger frame 0 than a human/ship image, given the title and the first line both name the mystery?
2. Does the 2025 "not yet peer-reviewed" turn at 33–43 s land as escalation, or does the doubt beat deflate the payoff before the question?
3. With no surviving artifact to show, which real images (if any) would add trust here: White's 1590 account page, his 1585 watercolour map, or none?
MP4: videos/2026-11-30/hm-roanoke.mp4

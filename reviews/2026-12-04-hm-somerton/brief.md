Channel: Historical Mysteries
# hm-somerton · The Somerton Man: Two Words, Five Lines, No Name (4 Dec 2026) · FORMAT: mystery · TOPIC: core · test day 5 of ~14
Topic: Somerton Man / "Tamam Shud" (Adelaide 1948) | pillar: unsolved identities | evidence: idea bank (core) + GPT backlog note 29 Nov; runner-up in the 2 Dec brief; live 2026 news (ABC 6 Jul 2026: police report to the coroner pending) (n/a numbers)
Scores: cur 9 emo 8 rec 7 nov 7 vis 9 prog 9 pay 8 share 9 | evid 7 | total 73/90. Runner-up: Dyatlov Pass (69). Guards: pillar ≠ Curie (people) / Herculaneum (new tech); civilisation Australia after France/Rome. Status check: DNA name (2022) still not confirmed by SAPOL/FSSA as of Jul 2026 → said as "researchers concluded" + "police haven't confirmed".
Hooks: 1) "A dead man on an Australian beach. Every label was cut from his clothes." ← USED (concrete anomaly, 7 words, readable muted) 2) "Hidden in his pocket: two words torn from a book of poems." 3) "It took 74 years to give this man a name. Maybe." Editorial hook score 8/10.
Growth V4: skill commit 3e64bd4 | experiment FORMAT=mystery (test day 5) | opening 0–2 s dawn beach, figure by the sea wall, birds/waves moving + "A dead man on an Australian beach." | 2–5 s scissors cut the label, LABELS: REMOVED | payoff: five lines glowing, "what do those five lines say?" (loops to the beach)
Applied from GPT review: 2026-12-01-hm-newton (latest reply): every scene opens lit and moving; no setup line without a new visual. No new pending reviews today.
## Script by scene (s) · 135 words
0.1 hook "A dead man on an Australian beach." | dawn beach, reclining silhouette at the sea wall, torch beam, ADELAIDE · 1948
2.6 hook2 "Every label was cut from his clothes." | jacket lining, scissors snip, label falls, LABELS: REMOVED
5.0 date "December first, 1948. Adelaide." | period map, pin drops on Adelaide, 1 DEC 1948
7.7 noid "No ID, and no name." | police card types NONE FOUND / REMOVED, UNKNOWN stamp
9.6 poison "Doctors suspected poison, but found none." | test tubes, drops fall, liquid stays clear, NO POISON FOUND
12.2 pocket "Then, in a tiny pocket sewn inside his trousers," | torch on waistband, fob pocket opens, tweezers enter
15.1 scrap "a rolled scrap with two printed words." | roll unrolls: "Tamám Shud"
17.8 words "Tamam Shud. Persian for 'it is finished.'" | words fill frame, IT IS FINISHED stamp
21.8 book "Torn from the last page of a book of poems: the Rubaiyat." | page flips, scrap flies into the torn gap (signature), IT FITS
25.4 car "Then the ripped copy turned up in a man's car." | night street, 1940s open car, book on the seat, GLENELG · 1949
27.5 code "In the back: a nurse's phone number," | back cover, TEL. ▇▇▇ (redacted), nurse silhouette
29.7 code1 "and five lines of strange letters." | five lines rake in, line 2 struck out (ILLUSTRATIVE letters)
32.0 code2 "Nobody has ever decoded them." | spinning cipher wheels, letters scramble, UNSOLVED
33.9 dna "In 2022, DNA researchers concluded" | hair under a lens, helix spins up, 2022 · DNA
36.3 dna2 "he was Carl Webb, an engineer from Melbourne." | case card (silhouette, no portrait), route Melbourne→Adelaide
39.6 official "But police still haven't officially confirmed it." | file into a police folder, NOT CONFIRMED, AS OF JULY 2026
42.3 why "So why was he in Adelaide, with nothing to say who he was?" | dusk beach, lone figure walking, footprints, WHY ADELAIDE?
46.3 payoff "And what do those five lines say?" | five lines glow in the dark (loop)
## Visual plan
New scenes in docs/historical-mysteries/src/Som.tsx (helpers Title/Tag/Stamp from Scr.tsx); new helpers: Beach (waves, surf), Figure, SeaWall, Birds, Card, Lamp. Code letters are illustrative, not the real ones (tagged). Phone number redacted.
## Claims (claims.json; claims_check --kind history: CLAIMS OK)
- Found 1 Dec 1948, Somerton Beach → smithsonianmag.com (2022) · indaily.com.au 2022 (confirmed)
- All labels removed → Smithsonian · Wikipedia (confirmed)
- No ID; poison suspected, none found → Smithsonian (coroner) · Wikipedia · ABC 2026 (confirmed)
- "Tamam Shud" scrap in a fob pocket sewn in the trousers; Persian "finished" → Wikipedia · Smithsonian · InDaily (confirmed)
- Torn from the last page of the Rubaiyat → Smithsonian · Wikipedia (confirmed)
- Copy found in a man's car → Smithsonian · Wikipedia (confirmed; finder pseudonymous, timing disputed → not said)
- Nurse's phone number + five lines (one struck out) → Wikipedia · Smithsonian (confirmed)
- Never decoded → Wikipedia · InDaily (confirmed; some say shorthand, not a code)
- 2022 DNA name Carl Webb, engineer from Melbourne → Smithsonian · InDaily · ABC 2022 (theory, said "researchers concluded")
- Not confirmed by police as of Jul 2026 → abc.net.au/news/2026-07-06/… · Wikipedia (confirmed). Accuracy 9.5/10.
## QC
qc_gate: {"verdict": "PASS", "auto_score": 100.0, "hard_fail": [], "soft_warn": [], "lufs": -14.2, "tp": -1.3, "dur": 48.98, "beats_per_10s": 10.82, "max_beat_gap_s": 2.25, "comparison": "OK"} (vs hm-franklin)
Creative: hook 8.5 story 9 visuals 8 motion 8 captions 9 audio 8.5 accuracy 9.5 payoff 9 identity 9 shareability 8.5 = 87.5/100
Weak spots: figures are flat silhouettes; car/nurse beats are diagrammatic; 49 s is at the long end; "Tamam Shud" heard by Whisper small as "to mom should" (medium + prompt hears it right).
## Narration
- gemini-3.8-flash-tts, voice Orus (speed 1.1) · stem som_vo_master.wav · videos/2026-12-04/hm-somerton.mp4
- 48.38 s, 135 words → 167.4 wpm incl. pauses (listen_check pace OK). Gen 1: 15 lines, 179 wpm → split to 18 lines, pauses 0.3–0.4 s + 6 words; gen 2: 167 wpm.
- Pronunciation: pron/en.json adds Tamam→Tah-mahm, Shud→Shood. listen_check flags Shud/Rubaiyat (Whisper small); medium on those spans hears "Tamam Shud" and "Rubaiyat" → accepted. "ripped" slightly clipped ("rip copy").
- Voice/music: px_unsolved-story-documentary-music ducked under speech, booms on dead/Shud/decoded/payoff, ticks on the five lines; −14.2 LUFS, TP −1.3
- Subtitle sync: align.py 126/135 matched; captions merge 1948/2022/ID
- narration_cost_usd ≈0.019 (2 paid gens; gen 1 $0.00957, job 20261204T172649-historicalmy-dda34f23) · shared_month_spend_usd ≈0.39 · fallback_used: false
- Retention vs pre-Gemini median: pending the user's Studio numbers
## 3 questions for GPT
1. Does "a dead man" on frame 0 hook harder than the "Tamam Shud" scrap would have?
2. Does the 2022 DNA beat deflate the mystery, or does "not confirmed" keep it open?
3. Is the two-question ending (why Adelaide / what do the lines say) one question too many?
Distribution: YouTube, posted manually by the user (pending). Playback audit: sampled frames + qc_gate audio; next test: a shorter (~42 s) mystery cut.
MP4: videos/2026-12-04/hm-somerton.mp4

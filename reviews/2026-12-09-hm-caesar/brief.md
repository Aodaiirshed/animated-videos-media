Channel: Historical Mysteries
# hm-caesar · Guess Who: He Was Never Emperor. Most People Think He Was (9 Dec 2026) · FORMAT: guesswho · TOPIC: adjacent · test day 10 of ~14
Topic: Julius Caesar's lesser-known side (pirate kidnapping, caesarean myth, Rubicon, Julian calendar, never emperor, July, Ides + "Et tu, Brute" myth) | pillar: famous people's hidden truths | evidence: format-test idea bank (Caesar pirates seed); n/a numbers
Scores: cur 9 emo 7 rec 10 nov 8 vis 8 prog 9 pay 9 share 9 | evid 7 | total 76/90. Runner-up: Joan of Arc, teen commander + retrial 25 years later (68: fewer myth-busters, recent France). Others: Hatshepsut (64, lower recognition), Ada Lovelace (62, weak visuals). Guards: pillar = Napoleon's 2 days ago (Dyatlov in between); civilisation Rome after USSR and France. Status check: no 2025–26 finding changes any clue (2026 news = sling bullet, Gallic Paris wall).
Hooks: 1) "Pirates kidnapped him. According to ancient writers, he demanded a bigger ransom." ← USED (true and surprising, names nobody, hedged audibly; frame 0 = sunset galley + bound captive + WHO AM I?) 2) "He was not born the way his name suggests." (gives the name away to many) 3) "His famous last words? He probably never said them." (gives the name away in second 1 → kept as the last clue). Editorial hook score 8.5/10.
Growth V4: skill commit aa9ce6b | experiment FORMAT=guesswho (test day 10) | frame0: clue (galley at sunset, captive) | 2–5 s ransom scroll 20 → 50 TALENTS, PLUTARCH · ANCIENT ACCOUNT | payoff: JULIUS CAESAR name card on the last spoken words (loops to the galley)
Applied from GPT review: none pending (latest HM reply 2026-12-04-hm-somerton: frame 0 = the clue; dates ride as tags; scene edges lit + moving — kept).
## Script by scene (s) · 126 words · 44.85 s
0.15 hook "Pirates kidnapped him. According to ancient writers, he demanded a bigger ransom." | sunset Aegean, galley, rope binds the captive, scroll unrolls RANSOM DEMANDED 20 TALENTS, struck out, 50 TALENTS stamp
5.05 c1 "So, guess who before the end. Clue one. He was not born by caesarean section. That's a myth. His mother lived nearly fifty years after his birth." | lamp-lit Roman room, cradle, C-SECTION? scroll + MYTH stamp, seated mother, 100 BC → 54 BC timeline counts to 46 YEARS
14.44 c2 "Clue two. He led his army across a river, and started a civil war." | dawn fog, legion + eagle standard ford the river, sky turns red, CIVIL WAR + 49 BC
19.58 c3 "Clue three. He gave us a calendar of 365 days, with a leap day every four years." | bronze calendar wheel (Roman months incl. QVIN/SEXT) spins, counter 1→365, YR 1–4 pips, +1 LEAP DAY, IN USE FROM 45 BC
25.78 c4 "Clue four. People call him an emperor. He never was. Rome's first emperor came after him." | marble hall, empty throne, EMPEROR? → NEVER, DICTATOR · ROME STILL A REPUBLIC; second figure takes the throne: ROME'S FIRST EMPEROR · 27 BC · NOT HIM
31.71 c5 "Clue five. A summer month is still named after him." | summer wheat field, month tablet flips IVNIVS → QVINTILIS, struck out, RENAMED ?, RENAMED IN HIS HONOUR · 44 BC (July is never shown)
35.12 c6 "Last clue. Senators killed him on the Ides of March. There's no evidence he said, Et tu, Brute. Shakespeare made that line famous." | senate columns, toga silhouettes close in, daggers rise (no blood), IDES OF MARCH · 15 MARCH 44 BC → "Et tu, Brute?" + NO EVIDENCE → curtains open on a stage, folio + quill, SHAKESPEARE · 1599
43.08 reveal "It was Julius Caesar." | coin-style laurel profile (ILLUSTRATIVE), flash + JULIUS CAESAR 100 – 44 BC on "Julius" (43.62 s), loops to frame 0
## Visual plan
New scenes in docs/historical-mysteries/src/Cae.tsx (Title/Tag/Stamp/ClueBadge/flick/RimDef from Nap.tsx; new helpers Toga, Legion). No laurel, profile or name before the reveal scene (checked on stills; the profile appears ~0.4 s before "Julius" inside the reveal crossfade; captions say "caesarean", which is the spoken clue). Stills fixes: 50 TALENTS stamp covered the Plutarch line → moved; hook tags sat on the ship → raised; C-SECTION scroll bled under the timeline → cut at "mother"; leap-year pips overlapped the wheel → moved up; after the first full render, "Et tu, Brute?" crossfaded over IDES OF MARCH for ~0.4 s → separated, re-rendered.
## Claims (claims.json; claims_check --kind history: CLAIMS OK)
- Kidnapped by pirates c. 75 BC, aged ~25, ransom paid → history.com (5 things) · britannica.com · livius.org (Plutarch) (confirmed)
- Demanded a bigger ransom, 20 → 50 talents → livius.org (Plutarch) · history.com (legend article: "likely grew in embellishment") · britannica.com (legend; said "according to ancient writers")
- Probably not born by C-section; Aurelia lived to 54 BC, ~half a century after his birth (100 BC) → history.com · discovermagazine.com · livescience.com · historyhit.com (confirmed)
- Rubicon 49 BC started a civil war → history.com · historyhit.com (confirmed; the river's size isn't stated anywhere, so "small" was cut)
- Julian calendar 365 days + leap day every 4 years, in effect 45 BC → history.com · livescience.com (confirmed)
- Never emperor (dictator, Rome still a republic); first emperor Augustus 27 BC → historyhit.com · history.com · livescience.com (confirmed)
- Quintilis renamed July in his honour, 44 BC → history.com · livescience.com (confirmed)
- Killed by senators on the Ides of March 44 BC → history.com · historyhit.com (confirmed; place not shown: sources differ between "the senate" and the Theatre of Pompey)
- No evidence for "Et tu, Brute?"; Shakespeare 1599 → livescience.com · historyhit.com · todayifoundout.com (confirmed). Accuracy 9.5/10
## QC
qc_gate: {"verdict": "PASS", "auto_score": 100.0, "hard_fail": [], "soft_warn": [], "lufs": -14.4, "tp": -1.1, "dur": 45.45, "beats_per_10s": 8.57, "max_beat_gap_s": 2.5, "comparison": "OK"} (vs hm-franklin)
script_lint: LINT OK; SOFT `ending` (expected on GUESSWHO; no `late_answer` flag this time because the sub-line split puts the reveal at 98 %)
Creative: hook 8.5 story 8.5 visuals 8 motion 8 captions 9 audio 8.5 accuracy 9.5 payoff 9 identity 8.5 shareability 9 = 87/100
Weak spots: the galley is small on frame 0 (reads as a postcard, not a close-up); silhouettes stay flat; clue 5 is a text-led tablet beat; the MYTH stamp shows for only ~1 s; render at --concurrency=2 per the prompt (tiled-frame gate passed).
## Narration
- gemini-3.8-flash-tts, voice Orus (speed 1.1) · stem cae_vo_master.wav · videos/2026-12-09/hm-caesar.mp4
- 44.85 s, 126 words → 168.6 wpm incl. pauses (listen_check pace OK; small Whisper flags "Brute" as "tube routet", medium hears "Et tu, Brute?" and "Julius Caesar" correctly → accepted)
- Gen 1 (9 lines): 185 wpm, "Julius" heard "Julia". Gen 2 (22 sentence lines): 180 wpm, all names clean. Gen 3 (28 lines, last allowed): 180 wpm, 136 words (over the limit: my miscount) and "Julius" misheard again → rejected. Final = gen 2 at $0: pauses re-applied from cache (all 0.4 s, 0.6 s before the reveal) = 42.95 s, then 5 silences inserted at the comma breaths ("writers," "So," "river," "days," "said,"; 0.3–0.4 s) = 44.85 s. Flag: Orus speech runs ~200–220 wpm; with pauses capped at 0.4 s, 155–170 only fits with ~25+ lines or comma silences.
- Pronunciation: pron/en.json + "Brute" → "Broo-tay" (added before gen 2).
- Voice/music: px_history-documentary (Pixabay licence, as hm-napoleon) ducked under speech, thump on every "Clue", booms on ransom/myth/civil/never/Ides/reveal; −14.4 LUFS, TP −1.1
- Subtitle sync: align.py 122/126 matched (rest interpolated); captions merge fifty→50, "three hundred and sixty-five"→365; reveal line not captioned (name card)
- narration_cost_usd ≈0.027 (3 paid gens; jobs 20261209T172022-…-becb4671, gen 2, 20261209T172442-…-9742066d) · shared_month_spend_usd ≈0.85 · fallback_used: false
- Retention vs pre-Gemini median: pending the user's Studio numbers
## 3 questions for GPT
1. The hook clue is an ancient account (Plutarch), hedged with "according to ancient writers". Does the hedge cost hook strength, and is a hedged legend acceptable as the frame-0 clue in GUESSWHO?
2. Clue 4 (never emperor) and clue 6 (Ides of March) both give it away to many viewers. Is 6 clues too many when the subject is this famous?
3. Inserting comma silences locally to hit 155–170 wpm: does it hurt the delivery enough that the pause rule (≤0.4 s) should be revisited for Orus?
Distribution: YouTube, posted manually by the user (pending). Playback audit: sampled frames (contact sheet, frame 0, 0–2 s, the c6 quote edge, stills of every scene) + qc_gate audio; not a full real-time playback. Next test: frame0 clue vs context (needs Studio numbers).
MP4: videos/2026-12-09/hm-caesar.mp4

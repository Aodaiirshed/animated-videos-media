Channel: Historical Mysteries
# hm-tesla · Guess Who: This Genius Dug Ditches to Survive (11 Dec 2026) · FORMAT: guesswho · TOPIC: adjacent · test day 12 of ~14 · frame0: clue (ditch digger at night under a sparking wire)
Topic: Nikola Tesla's hidden side (four cents, Edison's "joke", ditch digging, AC patents, Niagara → Buffalo, died nearly penniless, pigeons, a car named after him) | pillar: famous people's hidden truths | evidence: format-test idea bank (Tesla seed); n/a numbers
Scores: cur 9 emo 8 rec 9 nov 8 vis 9 prog 8 pay 9 share 9 | evid 7 | total 76/90. Runner-up: Leonardo da Vinci (70: mirror writing is well known). Others: Abraham Lincoln (64 earlier: weak visuals), Hatshepsut (64, lower recognition), Mansa Musa (63, key clue is a contemporary account). Guards: pillar = Caesar's 2 days ago (Vitrified forts in between); civilisation USA/Austrian Empire after Scotland and Rome. Status check: no 2025–26 finding changes a clue (2026 coverage = 170th-birthday pieces, FBI-files retellings; not used).
Hooks: 1) "This genius dug ditches to survive." ← USED (contradiction, names nobody, visual on frame 0) 2) "He arrived in New York with four cents." (weaker stakes) 3) "His boss called a $50,000 promise a joke." (gives Edison away in second 1 → became clue 3). Editorial hook score 8.5/10.
Growth V4: skill commit e9f05c2 | experiment FORMAT=guesswho (test day 12) | frame0: clue (night trench, swinging shovel, telegraph arc, WHO AM I?) | 2–5 s: GUESS WHO + empty 7-pip clue bar, then the map | payoff: NIKOLA TESLA name card on the last spoken words (loops to the trench). Signature: match cut from Edison's slammed door back to the frame-0 trench ("$2 A DAY").
Applied from GPT review: none pending (latest HM reply 2026-12-04-hm-somerton: frame 0 = the clue; dates ride as tags; scene edges lit + moving: kept).
## Script by scene (s) · 132 words · 49.2 s narration
0.15 hook "This genius dug ditches to survive. Guess who before the end." | night street, digger silhouette swings a shovel in a trench, dirt flies, wire arc flashes on "genius", WHO AM I? stamp from frame 0, 7 empty pips
4.15 c1 "Clue one. He was born in eighteen fifty-six, in today's Croatia." | parchment map AUSTRIAN EMPIRE, pin drops on a mountain village, red modern border draws, 1856 · A MOUNTAIN VILLAGE, TODAY: CROATIA
7.90 c2 "Clue two. He reached New York with four cents in his pocket. His first boss? Thomas Edison." | dawn harbour, steamship glides in, hand rises with four 1¢ coins, NEW YORK · 1884 → workshop, bulbs switch on one by one, EDISON'S WORKS
14.05 c3 "Clue three. According to him, Edison promised fifty thousand dollars to improve his generators. When he delivered, Edison called it a joke. So he quit. He later said he dug ditches for two dollars a day." | dynamo + $50,000 note ("by his own account") rises; flash/punch-in + arcs on "improve"; bulbs come on at "delivered"; A JOKE? stamp; doors slam, HE QUIT; match cut to the trench, two diggers, $2 A DAY
26.58 c4 "Clue four. Westinghouse bought his alternating current patents." | LETTERS PATENT, motor drawing spins, inventor name redacted, 3-phase waves, wax seal SOLD · WESTINGHOUSE · 1888
30.28 c5 "Clue five. In eighteen ninety-six, power from Niagara Falls reached Buffalo, using his system." | falls at night, powerhouse, pulses run along the line, camera pans, Buffalo lights block by block, 1896
35.53 c6 "Clue six. He died in a New York hotel, nearly penniless. In his last years, he preferred pigeons to people." | hotel window 1943, bulb, NEARLY PENNILESS stamp; punch-in as pigeons land on the sill, old man (back view) reaches out, PIGEONS OVER PEOPLE
42.96 c7 "Last clue. Today, a famous electric car company carries his name." | generic EV (no logo) glides past, charging arc, NAMED AFTER HIM
47.37 reveal "He was Nikola Tesla." | stylised suited silhouette before a sparking coil (ILLUSTRATIVE), flash + NIKOLA TESLA 1856 – 1943 on "Nikola"
## Visual plan
New scenes in docs/historical-mysteries/src/Tes.tsx (Title/Tag/Stamp/ClueBadge/flick/RimDef from Cae.tsx; new helpers Arc, Digger, Pigeon). No name, face or coil before the reveal; the generic silhouette shows only in the ~0.2 s crossfade into the reveal. Stills fixes: digger, coins, note and pigeons sat behind the caption band → raised; AC tag collided with the captions → moved to the patent head; glows turned into hard blobs → blurred; after render 1, two beat gaps (16.75–21.75, 38.5–43.0 s) → added dynamo flash/punch, bulbs at "delivered", sill punch-in and pigeon flap; re-rendered.
## Claims (claims.json; claims_check --kind history: CLAIMS OK)
- Dug ditches after leaving Edison ($2/day, his account) → history.com (9 things) · smithsonianmag (extraordinary life) · smithsonianmag (rise and fall) (confirmed; wage said as "he later said")
- Born 1856, Smiljan, now Croatia → britannica.com · biography.com · aps.org (confirmed)
- New York 1884 with four cents → britannica.com · smithsonianmag (rise and fall) · discoverniagara.org (confirmed)
- First boss Edison → britannica.com · history.com · biography.com (confirmed)
- $50,000 promise called a joke → smithsonianmag ×2 · history.com (disputed: Tesla's own account; said "According to him")
- Westinghouse bought his AC patents, 1888 → britannica.com · biography.com · aps.org (confirmed)
- Niagara power reached Buffalo 1896 with his system → britannica.com · pbs.org · discoverniagara.org (confirmed)
- Died 1943 in a New York hotel, nearly penniless → aps.org · smithsonianmag ×2 (confirmed)
- Preferred pigeons to people → history.com · smithsonianmag (rise and fall) · biography.com (confirmed)
- Electric car company named after him → britannica.com · smithsonianmag (confirmed). Accuracy 9.5/10
- Not used: lightning-storm birth (only his claim, one source), the white-pigeon story, "invented radio"/1943 court ruling (sources word it differently), FBI-seized papers (Britannica vs Debrief accounts conflict), room 3327 (not in sources read).
## QC
qc_gate: {"verdict": "PASS", "auto_score": 95.0, "hard_fail": [], "soft_warn": ["visual_beat_cadence"], "lufs": -13.7, "tp": -1.5, "dur": 49.81, "beats_per_10s": 8.04, "max_beat_gap_s": 3.75, "comparison": "OK"} (vs hm-franklin). The 16.75–20.5 s gap was checked on frames: the dynamo flash, arcs and punch-in at 18.4 s are a visible beat the detector misses.
script_lint: LINT OK on the scene-level script (9 scenes); SOFT `ending` + SOFT nominal duration 52.1 s estimate (actual 49.8 s); no `late_answer` flag (reveal at 97 %). The 22-line narration file fails the lint's duration model (it adds pauses on top of 162 wpm), so the lint was run on the scene version.
Creative: hook 8.5 story 8.5 visuals 8 motion 8 captions 9 audio 8.5 accuracy 9.5 payoff 9 identity 8.5 shareability 8.5 = 86.5/100
Weak spots: 49.8 s is the longest GUESSWHO so far (7 clues); clue 3 runs 12 s; the Niagara falls are simple stripes; the reveal silhouette is generic; render at --concurrency=2 per the prompt (tiled-frame gate passed).
## Narration
- gemini-3.8-flash-tts, voice Orus (speed 1.1) · stem tes_vo_master.wav · videos/2026-12-11/hm-tesla.mp4
- 49.21 s, 132 words → 160.9 wpm incl. pauses (listen_check PASS, gen 1 of 3; 22 sentence lines, pauses 0.4 s, 0.6 s before the reveal)
- Pronunciation: all names heard (Croatia, Edison, Westinghouse, Niagara, Buffalo, Nikola Tesla); Whisper diffs are digits and "cents"→"scents" only; no pron/en.json change
- Voice/music: px_history-documentary (Pixabay licence) side-chain ducked under speech, thud on every "Clue", low booms on joke/quit/penniless/Nikola; −13.7 LUFS, TP −1.5
- Subtitle sync: align.py 123/132 matched (rest interpolated); captions merge 1856, 1896, $50,000, $2; reveal line not captioned (name card)
- narration_cost_usd 0.0101 · shared_month_spend_usd 1.01 · fallback_used: false · backend_job_id 20261211T172134-historicalmy-ad707a38
- Retention vs pre-Gemini median: pending the user's Studio numbers
## 3 questions for GPT
1. Seven clues at 49.8 s vs six at ~45 s on the other GUESSWHO days: should the arm cap at 6 clues to keep length constant across the test?
2. Clue 3 hedges the $50,000 story ("According to him"). Is a hedged anecdote a good mid-video escalation, or does it blunt the payoff?
3. The hook doesn't say "inventor": is "genius" enough context for the swipe decision, or too vague?
Distribution: YouTube, posted manually by the user (pending). Playback audit: sampled frames (contact sheet, frame 0, stills of every scene, the 16.5–20.7 s gap strip) + qc_gate audio; not a full real-time playback. Next test: frame0 clue vs context (needs Studio numbers).
MP4: videos/2026-12-11/hm-tesla.mp4

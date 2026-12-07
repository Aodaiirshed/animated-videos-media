Channel: SecretFootFiles
# bosman-ruling — "His club cut his wages by seventy-five percent." (7 Dec 2026)
Topic: Jean-Marc Bosman, RFC Liège 1990 → wage cut to a quarter → Dunkirk move blocked (4× fee) → suspended → five years in court, his club and UEFA → ECJ ruling 15 Dec 1995 → free transfers + no EU quotas (Mbappé 2024) → his career never recovered | pillar: club-vs-player conflict / unknown story behind a famous name | evidence: competitor scan 6 Dec (Offsideman "Why did Agüero sue Barcelona?" 23×; weekly hint "conflict stories every 2–3 days", last one Cantona 3 Dec, our best v3 IG 2,223); 31st anniversary next week; used-players checked (no Bosman)
Scores: cur 9 emo 8 rec 8 nov 8 vis 7 prog 9 pay 9 share 9 | evid 8 | total 75/90
Runner-up: Figo's pre-contract with Pérez before the 2000 Real Madrid election (rec 10, conflict, but heavier legal detail to check and a pig's-head payoff we can't show well) — 71/90
Hooks: 1) "His club cut his wages by seventy-five percent." (personal stakes; frame 0 = contract offer, wage bar full, pen moving, "WAGES CUT" on screen) 2) "Every free transfer in football exists because of this man." (extraordinary fact; gives the payoff away, weak frame 0) 3) "He changed football forever. Football forgot him." (contradiction, vague) → used 1 (editorial 9/10): bar collapses 100%→25% at 1.5 s, "So he sued them. Then he sued UEFA." lands 2.9–5.5 s.
Growth V4: skill commit 6bd8992 (main at upload 190f19d) | experiment CTA arm A (spoken share line, resumes A/B alternation per weekly review 6 Dec) | caption line 2 = opinion question (weekly review change 1) | opening 0–2s: contract offer under a desk lamp, backlit figure in the doorway, pen moving, wage bar collapses to 25% + "−75%" stamp | 2–5s: courthouse steps, writs "SUED: RFC LIÈGE" then "SUED: UEFA" slam in | payoff: gavel + "RULED FOR BOSMAN", chain snaps on "free", Mbappé fee board flips to €0, then the cost and his own words
Applied from GPT review: none new (no pending reviews; latest reply 2026-12-01-barbados-own-goal). Carried: exposition as state changes (wage bar, contract time bar, coin stacks ×1 vs ×4, year counter 1990→1995), fixed geography (north-up map, Liège → Dunkirk arrow), payoff over action.
## Script by scene (Fenrir, 42.9 s VO, 43.3 s video)
| t | scene | line |
|---|---|---|
| 0.2 | hook | His club cut his wages by seventy-five percent. |
| 2.9 | twist | So he sued them. Then he sued UEFA. |
| 5.9 | context | Jean-Marc Bosman. Belgium, 1990. His contract at Liège was running out. |
| 11.4 | dunkirk | A French club, Dunkirk, wanted him. |
| 13.4 | block | But Liège demanded four times what they'd paid for him. The move collapsed. |
| 17.7 | suspend | Then he was suspended. He couldn't play. |
| 20.4 | court | Five years in court. |
| 22.2 | ruling | Fifteenth of December, 1995. The European Court of Justice ruled for him. |
| 27.3 | reveal | Contract over? You leave for free. And no more limits on EU players. |
| 31.6 | mbappe | It's why Mbappé joined Real Madrid on a free. |
| 34.4 | cost | But Bosman's own career never recovered. |
| 37.6 | quote | In his words: everyone made money, except me. (Le Soir via AFP, Dec 2015) |
| 41.1 | cta | Send this to a mate who's out of contract. (arm A) |
## Visual plan (src/Bosman.tsx; helpers Stadium/Athlete/Ball/Stamp/Paper/Label reused, all scenes new)
hook: desk + lamp cone, contract "NEW CONTRACT OFFER", wage bar 100%→25%, red pen, figure in lit doorway | twist: night courthouse, he climbs the steps, two writs slam (screen shake) | context: floodlit pitch, name box, contract card whose time bar drains to EXPIRED
dunkirk: north-up map, FRANCE/BELGIUM, dashed arrow Liège→Dunkirk | block: coin stack PAID ×1 vs four DEMANDED stacks rising, transfer form tears, "DEAL OFF" | suspend: through bars, gate shuts, padlock, floodlights die, ball rolls away
court: year counter 1990→1995 + timeline + case files piling | ruling: bench, five judges light up on "European", gavel falls on "ruled", flash, "RULED FOR BOSMAN" | reveal (signature): chain snaps on "free", he walks forward; tactics board floods with players "NO LIMIT ON EU PLAYERS"
mbappe: white-shirt walk-out from a tunnel, "TRANSFER FEE ???" flips to €0, "FREE TRANSFER" | cost: coins rain past him, he sits alone on a bench as the lights die | quote: rain, word-by-word quote | cta: back to the desk (loops to frame 0), "OUT OF CONTRACT"
## Claims (claims.json; claims_check --kind football: CLAIMS OK)
- Wages cut 75% / to a quarter, 1990 → en.wikipedia.org/wiki/Jean-Marc_Bosman + fifpro.org (2020) + qz.com — confirmed (Bosman_ruling article says 70%; majority 75%/quarter used)
- Sued club, then UEFA → fifpro.org ("one year later" UEFA) + Wikipedia Bosman_ruling case caption (UEFA v Bosman, C-415/93) — confirmed
- Dunkirk wanted him; Liège demanded 4× what they paid; move collapsed → Guardian (Bosman, 12 Dec 2015, via inkl) + qz.com + Wikipedia + FIFPRO — confirmed
- Suspended, couldn't play → Wikipedia + FIFPRO + Guardian (Bosman says the federation suspended him: wording kept neutral "he was suspended") — confirmed
- Five years in court → FIFPRO + qz.com + Sky Sports (2015) — confirmed
- 15 Dec 1995, ECJ ruled for him; free at contract end; no EU-player quotas → Wikipedia + FIFPRO + qz.com + herodote.net — confirmed
- Mbappé to Real Madrid on a free (2024) → aljazeera.com 3 Jun 2024 + espn.com + euronews — confirmed
- Career never recovered → Guardian ("no one would touch him") + Wikipedia (retired 1996; compensation spent on legal fees) + qz.com — confirmed
- Quote "Everyone made money, except me." → Bosman to Le Soir, Dec 2015, via AFP: taipeitimes.com 16 Dec 2015 + scmp.com + worldsoccertalk.com — quote
Accuracy 9/10. Cut/softened: "I gave people rights" (Guardian) replaced because only one outlet had it verbatim; €400,000 compensation (single AFP figure) left out; personal-life material after football deliberately excluded; "LUXEMBOURG" label removed (not in ledger).
## QC
QC machine: qc_gate PASS auto 100 | LUFS -14.8 TP -1.8 | 12.0 beats/10s, max gap 2.5 s | mirrored text: none | vs ref SecretFootFiles_Adriano_v2: OK (no regressions)
QC creative: hook 9 script 9 pacing 9 animation 8 character motion 7 camera 8 audio 9 emotion 8 readability 9 accuracy 9 = 85/100
Weak spots: silhouettes still stick figures (judges are abstract robed shapes); map coastline north of Belgium is simplified to a straight line; Dunkirk label touches the dashed border; first pass failed loudness (-15.1) and had a 3.5 s beat gap at 22–26 s → judges light-up beat added, volume +1 dB + limiter, re-rendered; Mbappé fee box was blank before the flip → shows "???" now.
Playback audit: preview stills, qc sheet, first 2 s at 5 fps + loudness/peak + Whisper transcript; no real-time playback in this headless run.
## Narration
- Engine / model: gemini / gemini-3.8-flash-tts · Voice: Fenrir (1.1) · audio: public/audio/Bosman_vo.wav (42.9 s) · voice stem -16.0 LUFS, TP -1.5 (narration.json)
- Pace: 175.3 wpm (narration.json) / 159.3 wpm listen_check (range 155–195) · verdict PASS · names heard: UEFA, Liège, Dunkirk, European Court of Justice, Mbappé (Whisper "Mbappe"), Real Madrid; Bosman heard as "Boseman" after fix · subtitle sync: align.py matched 112/114 words
- Pronunciation: take 1 Whisper heard "Bozeman" → added pron/en.json "Bosman": "Boss-man" (native stress), take 2; "sued them" heard as "sued him" (Whisper; left)
- Voice/music balance: px_suspense-cinematic → px_the-epic-dramatic-movie-score-short at the ruling → px_inspiration-piano-music at the cost beat, ducked, 19.7 dB under the voice; SFX: pen, slams, ticks, coins, paper tear, gate, gavel, chain snap, crowd, rain
- narration_cost_usd 0.00933 (final take; 2 takes) · shared_month_spend_usd 0.59974 · fallback_used false · backend_job_id 20261207T085043-secretfootfi-4569f114 · retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. The hook is a personal-stakes number (75%) rather than the "why did he sue" question the competitor outlier uses. Which opening better fits a 0–2 s TikTok decision?
2. The Mbappé beat bridges 1995 to 2024. Does it make the payoff land, or does it pull focus away from Bosman just before the emotional ending?
3. Spoken CTA (arm A) closes on "Send this to a mate who's out of contract" after the quote. Does it kill the sad ending or does the desk loop rescue it?
Distribution: vidIQ post e7ccf36b (YouTube https://www.youtube.com/watch?v=z7J4TdgiZ7U uploaded, status completed 09:1x UTC, private until publishAt, privacy state not independently verified; IG secretfootyfiles + TikTok footballstories scheduled 13:15 IST = 11:15 UTC; YouTube secretfootfiles public, categoryId 17, publishAt 13:15 IST requested) | metadata: search-first YT title, sources + "Original animation. Narration: AI voice.", TikTok isAiGenerated true; music Pixabay library
MP4: videos/2026-12-07/sff-bosman-ruling.mp4

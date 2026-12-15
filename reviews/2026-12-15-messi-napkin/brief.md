Channel: SecretFootFiles
# messi-napkin — "Barcelona's record goalscorer was signed… on a napkin." (15 Dec 2026)
Topic: Messi's Barcelona trial (Sep 2000) → growth hormone deficiency → Barcelona hesitate → family ultimatum → Carles Rexach's napkin, Pompeia tennis club (14 Dec 2000) → 672 Barça goals → napkin sold £762,400 (Bonhams, May 2024) | pillar: unknown story behind a famous player / transfer that almost didn't happen | evidence: napkin anniversary this week (14 Dec); learnings "famous name + unknown chapter" (Adriano pilot); no repeat in used-players (Messi appeared only as a wrong guess / quiz name in Nov) | slot: non-conflict day after Tevez (12-13) and Legia (12-14, held)
Scores: cur 9 emo 8 rec 10 nov 6 vis 9 prog 8 pay 9 share 9 | evid 6 | total 74/90
Runner-up: Gerrard's Chelsea U-turn, July 2005 (~67: conflict pillar already twice this week; weaker visual payoff). Pirlo free to Juventus 2011 (~65) parked.
Hooks: 1) "Barcelona's record goalscorer was signed… on a napkin." (contradiction; frame 0 = RECORD GOALSCORER + SIGNED ON A NAPKIN? + napkin sliding onto a lamp-lit table, boy juggling through the window; 9/10) 2) "This napkin sold for seven hundred and sixty-two thousand pounds." (extraordinary fact, 8/10, gives away the payoff) 3) "He was thirteen. Barcelona kept him waiting." (stakes, 7/10, vague and slower) → used 1
Growth V4: skill commit 0d2fd41 (main at upload 316643d) | no spoken CTA (default since 13 Dec) | COMMENT-PROMPT caption (Messi) | 0–2 s: both halves of the contradiction readable muted at frame 0 | 2–5 s: napkin ink + "on a napkin" sting → SEPTEMBER 2000 calendar | payoff: 672 counter → £762,400 SOLD → loop back to the frame-0 table
Applied from 2026-12-13-tevez reply: (1) one large consequence word at frame 0, no fine print; (2) the twist drives the loop, no disputed figure (all numbers here are single-valued across sources); (3) board/paper beats alternate with pitch or character scenes.
## Script by scene (Fenrir, 43.6 s VO, 44.1 s video)
| t | scene | line |
|---|---|---|
| 0.2 | hook | Barcelona's record goalscorer was signed… on a napkin. |
| 3.7 | trial | September 2000. A tiny thirteen-year-old from Rosario has a trial at Barcelona. |
| 8.8 | hormone | He has a growth hormone deficiency. He needs injections every night. |
| 12.4 | wait | Barcelona hesitate. Weeks turn into months. |
| 15.3 | patience | His family run out of patience. They threaten to walk away. |
| 18.4 | club | Fourteenth of December. A tennis club in Barcelona. |
| 21.4 | napkin | Barcelona's Carles Rexach grabs the nearest piece of paper. A napkin. |
| 25.9 | ink | In blue ink, he commits to signing Lionel Messi. Regardless of any dissenting opinions. |
| 31.1 | payoff | That boy scored six hundred and seventy-two goals for Barcelona. More than anyone, ever. |
| 36.7 | auction | In 2024, the napkin sold at auction for seven hundred and sixty-two thousand pounds. |
| 42.1 | loop | Not bad for a napkin. |
## Visual plan (src/Messi.tsx; Stadium/Athlete/Ball/Goal/Stamp/Label/Paper reused from Tevez; new Table, Napkin, map arc, height chart, month tear-off, departures board, tennis court, auction room; lib Scenes `cuts`)
hook: lamp-lit table, window onto a floodlit pitch with a garnet-tinted boy juggling, napkin slides in and blue ink writes | trial: Rosario→Barcelona flight arc, cut to a small boy (AGE 13) among tall trialists, TRIAL stamp
hormone: wall height chart, red line at his height, 7 moon nights fill on "injections" | wait: boardroom shrugs, UNDECIDED, calendar tears SEP→OCT→NOV→DEC | patience: father silhouette on the phone, suitcase, DEPARTURES · ARGENTINA, ULTIMATUM
club: night clay court, ball bouncing, clubhouse windows, 14 DECEMBER 2000 | napkin: Rexach silhouette reaches across the table, napkin pulled in, A NAPKIN | ink (signature): top-down napkin, translated text writes itself, three signatures
payoff: hard cut, the boy grows into a man and scores; counter rolls 0→672 | auction: napkin in a glass case, paddles rise, ticker £300,000→£762,400, gavel, SOLD | loop: hard cut back to the frame-0 table, NOT BAD FOR A NAPKIN
## Claims (claims.json; claims_check --kind football: CLAIMS OK)
- Record goalscorer; signed on a napkin → fcbarcelona.com + iffhs.com + inside.fifa.com + npr.org — confirmed
- Sep 2000 trial, aged 13, from Rosario → espn (oral history) + irishtimes.com + foxsports.com (AP) — confirmed
- Growth hormone deficiency, nightly injections → irishtimes.com + espn oral history + foxsports.com — confirmed
- Barcelona hesitated → si.com (Minguella) + espn oral history + foxsports.com — confirmed
- Family threatened to go elsewhere → espn (auction story) + inside.fifa.com ("ultimatum") + foxsports.com — confirmed (on screen as paraphrase, no quote marks)
- 14 Dec 2000, Pompeia tennis club → npr.org + foxsports.com + si.com — confirmed ("Thursday" on screen computed from the date)
- Nearest paper, a paper napkin, blue ink → foxsports.com + npr.org + espn — confirmed
- Napkin text "regardless of any dissenting opinions" (Rexach, 14 Dec 2000) → npr.org + espn oral history — confirmed
- 672 goals, club record → fcbarcelona.com + iffhs.com — confirmed
- Sold £762,400, Bonhams, May 2024 → npr.org + espn — confirmed
Accuracy 9/10. Fixed before posting: on-screen "under his own responsibility" → "under his responsibility" (source wording); cut an invented on-screen line "SIGN HIM — OR WE GO" and "NO CONTRACT PAPER". Remaining nit: the napkin card puts the translated fragments in a different order, with ellipses.
## QC
QC machine: qc_gate PASS auto 100 | LUFS -14.4 TP -1.3 | 11.8 beats/10s, max gap 2.25 s | no soft warnings | vs ref SecretFootFiles_Adriano_v2: OK (no regressions)
QC creative: hook 9 script 9 pacing 9 animation 8 character motion 7 camera 9 audio 8 emotion 8 readability 9 accuracy 9 = 85/100
Weak spots: stick-figure silhouettes again (character motion 7); the hook goes still after 0.5 s apart from the juggling boy and camera drift; the napkin overlaps the caption band in the hook (captions stay readable); two renders after the stills pass (Rexach's head touched a label; translation wording fix).
Playback audit: qc sheet + first 2 s at 5 fps + ~20 stills + Whisper small/medium on the name span; no real-time playback in this headless run.
## Narration
- Engine / model: gemini / gemini-3.8-flash-tts · Voice: Fenrir (1.1) · audio: public/audio/Messi_vo.wav (43.6 s), 1 take
- Pace: 166.1 wpm (range 155–195) · subtitle sync: align.py matched 102/114 words (numbers are written as digits in the transcript)
- Pronunciation: pron "Rexach": "Reh-shack" added before take 1. listen_check flagged "Carles Rexach" (full-file Whisper heard "Carlos Reschak"); span check, Whisper medium: "Carles Rayshack", small.en: "Carles Raychak" → accepted (≈ Catalan [rəˈʃak]). Messi, Rosario, Barcelona clean.
- Voice/music balance: px_inspiration-piano-music → px_suspense-cinematic (ultimatum) → px_the-epic-dramatic-movie-score-short (672 payoff), ducked, 19.6 dB under the voice; SFX: juggling touches, pen scratch, flight whoosh, whistle, page tears, suitcase, tennis ball, crowd + ball strike, gavel, booms
- narration_cost_usd 0.0103 · shared_month_spend_usd 1.38805 · fallback_used false · backend_job_id 20261215T084901-secretfootfi-735d58a8 · retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. Frame 0 shows "RECORD GOALSCORER" and "SIGNED ON A NAPKIN?" but no name. Does keeping "Messi" out of the first 2 s add curiosity, or does it lose recognition (our strongest lever)?
2. 12–21 s is wait → ultimatum → tennis club with no football on screen. Is that the likely mid-video drop, and what pitch-level beat could go there without inventing anything?
3. Two payoffs back to back (672 goals, then £762,400). Should the auction come first and the goals land last as the bigger emotional beat?
Distribution: vidIQ post 35eb1244-1991-4c75-b597-b7fc1cab426b | IG secretfootyfiles + TikTok footballstories scheduled 13:15 IST (11:15 UTC) | YouTube https://www.youtube.com/watch?v=iiIyWnWMaOs uploaded, publishAt 13:15 IST | YT title "Messi's Napkin Contract: How Barcelona Signed Him on a Napkin #shorts", categoryId 17, sources + "Original animation. Narration: AI voice."; TikTok PUBLIC, comments on, isAiGenerated true; music Pixabay library
MP4: videos/2026-12-15/sff-messi-napkin.mp4

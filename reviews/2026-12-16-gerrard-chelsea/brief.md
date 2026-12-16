Channel: SecretFootFiles
# gerrard-chelsea — "Fans burned Steven Gerrard's shirt. Six weeks after he lifted the Champions League." (16 Dec 2026)
Topic: Istanbul (25 May 2005) → Liverpool's club-record £100k/week offer refused, Chelsea's reported £32m British-record bid, fans burn his shirt (Jul 2005) → same-night U-turn, four-year deal → 27 Apr 2014, Liverpool top with 3 games left, Gerrard slips v Chelsea at Anfield, Ba scores, 0–2 → City champions by 2 points; he never won the league | pillar: transfer that almost happened + club-vs-player conflict | evidence: conflict stories are our best performers (learnings lean, n=4: Cantona-Leeds 2,234 IG, Ronaldo 1998 91% YT viewed); last conflict story 13 Dec (Tevez) → due; famous name + unknown chapter (Adriano pilot); runner-up yesterday; not in used-players
Scores: cur 9 emo 9 rec 10 nov 6 vis 8 prog 9 pay 9 share 9 | evid 7 | total 76/90
Runner-up: Ronaldinho's 2003 near-move to Man United (~68: weaker payoff, no single filmable turn). Kießling phantom goal (~64) still parked.
Hooks: 1) "Fans burned Steven Gerrard's shirt. Six weeks after he lifted the Champions League." (contradiction + name + consequence word BURNED at frame 0; 9/10) 2) "Steven Gerrard nearly joined Chelsea. Nine years later, Chelsea broke his heart." (gives away the irony, 'broke' is editorial; 7/10) 3) "He turned down a club record. Then he signed it." (no name, vague; 6/10) → used 1
Growth V4: skill commit f673d0b (main at upload 9a0e610) | no spoken CTA (default) | COMMENT-PROMPT caption (Gerrard) | 0–2 s: BURNED + "STEVEN GERRARD'S SHIRT" + shirt in flames, fans' arms up, readable muted at frame 0 | 2–5 s: "6 WEEKS EARLIER" cup inset pops in on "six", flames flare on "lifted" | payoff: 2014 slip v the club he said no to → hard cut back to the frame-0 burning shirt
Applied from 2026-12-15-messi-napkin reply: (1) famous name spoken + on screen inside 0–2 s with one big consequence word (name-in-hook arm A); (2) no 9 s stretch without a football object: shirt / cup / ball / pitch / contract alternate through the 2005 saga; (3) twist drives the loop back to frame 0.
## Script by scene (Fenrir, 49.2 s VO, 49.7 s video)
| t | scene | line |
|---|---|---|
| 0.2 | hook | Fans burned Steven Gerrard's shirt. Six weeks after he lifted the Champions League. |
| 5.8 | istanbul | May 2005. Istanbul. Three-nil down at half-time, his Liverpool come back and win it. |
| 12.6 | offer | In July, Liverpool offer him a club-record hundred thousand pounds a week. He says no. |
| 18.3 | bid | Chelsea bid a reported thirty-two million pounds. A British record. |
| 22.3 | burn | And Liverpool fans set his shirt on fire. |
| 25.5 | night | Then, that same night, he changes his mind. A four-year deal. He stays. |
| 30.7 | top | Nine years later, Liverpool are top of the league with three games left. |
| 34.9 | visitors | The visitors? Chelsea. |
| 36.6 | slip | Just before half-time, Gerrard slips. Demba Ba runs through and scores. |
| 41.1 | title | Liverpool lose two-nil. City win the title by two points. |
| 44.9 | loop | He never won the league. And the team that beat him that day… was the one he said no to. |
## Visual plan (src/Gerrard.tsx; Stadium/Athlete/Goal/Board/Stamp/Paper/Crowd/Table reused; new Flames, Shirt (nameplate, no number/crest), generic Cup, tunnel, league-table card)
hook: night, stadium glow, red GERRARD shirt in flames, fans' arms up; BURNED stamp; cup inset "6 WEEKS EARLIER" | istanbul: board AC MILAN 3–0 LIVERPOOL HALF-TIME, heads down, captain steps up, board flips to 3–3 WON ON PENALTIES, cup lift + gold confetti
offer: contract slides in, £ counter to 100,000 PER WEEK, CLUB RECORD, player turns away, HE SAYS NO | bid: blue-lit stadium, newspaper "CHELSEA BID FOR GERRARD", £32M REPORTED, BRITISH RECORD | burn: closer shirt, flames climb, LIVERPOOL FANS / SET IT ON FIRE
night: moonlit window, contract back, signature writes, 4 YEARS, U-TURN, HE STAYS | top: 2005→2014 year roll, table card 1 LIVERPOOL, three ball icons GAMES LEFT | visitors: tunnel, blue silhouettes walk to the light, CHELSEA
slip (signature): slow-mo, red silhouette slips, blue striker runs through and scores, board 0–0 → 0–1 "45+ · FIRST HALF" | title: FULL-TIME 0–2, head-down figure → MANCHESTER CITY champions, BY 2 POINTS | loop: hard cut to frame-0 burning shirt, NEVER WON THE LEAGUE / THE CLUB HE SAID NO TO
## Claims (claims.json; claims_check --kind football: CLAIMS OK)
- Fans burned his shirt, ~6 weeks after he lifted the cup → irishexaminer.com (9 Jul 2005) + goal.com/de + empireofthekop + lfchistory 821 (Echo: "lifted the European Cup in Istanbul only six weeks ago") — confirmed
- Istanbul 3–0 down at HT, 3–3, won on penalties → liverpoolfc.com + lfchistory 822 (BBC timeline) — confirmed
- Club-record £100,000/week offer, refused → lfchistory 822 + irishtimes.com + thedailystar (6 Jul 2005) — confirmed
- Chelsea bid a reported £32m, British record → irishtimes.com + arabnews (Reuters) + thedailystar — confirmed, narrated as "reported"
- Same-night U-turn, four-year deal (to 2009) → empireofthekop + goal.com/de + lfchistory 821 + arabnews (Reuters) + irishexaminer — confirmed
- Top with 3 games left (Apr 2014) → si.com + washingtontimes (AP) + uefa.com — confirmed
- Slip before half-time, Ba scores, 0–2 → the42.ie (AFP) + uefa.com + si.com — confirmed
- City champions by 2 points; Gerrard never won the league → washingtontimes (AP, 11 May 2014) + planetsport + espn — confirmed
Accuracy 9/10. Cut before narration: "outside Anfield" (only one source places it) and any "transfer request" wording (not confirmed by two sources); no Gerrard quote used (the 5 Jul statement had one source).
## QC
QC machine: qc_gate PASS auto 100 | LUFS -14.1 TP -1.5 | 9.25 beats/10s, max gap 2.5 s @27.3 | no soft warnings | vs ref SecretFootFiles_Adriano_v2: OK (no regressions). First render had a 4.5 s gap in Istanbul (7.3–11.8 s) → added heads-down/captain/3–0 DOWN beats, re-rendered.
QC creative: hook 9 script 9 pacing 9 animation 8 character motion 7 camera 8 audio 8 emotion 9 readability 9 accuracy 9 = 85/100
Weak spots: stick-figure silhouettes (character motion 7; the slip fall is stiff); "bid a" runs together in the VO (Whisper hears "bidder"; captions read correctly); the bid scene's blue grade turns the pitch teal; the CAPTAIN label floats high above the figure.
Playback audit: qc sheet + first 2 s at 5 fps + ~25 stills + Whisper small/medium on the "bid a" span; no real-time playback in this headless run.
## Narration
- Engine / model: gemini / gemini-3.8-flash-tts · Voice: Fenrir (1.1) · audio: public/audio/Gerrard_vo.wav (49.15 s), 1 take
- Pace: 158.7 wpm by listen_check (range 155–195) · subtitle sync: align.py matched 124/130 words (digits vs words)
- Pronunciation: listen_check PASS, every name heard (Steven Gerrard, Liverpool, Chelsea, Istanbul; "Ba" heard as "bar" ≈ correct). No pron fix needed.
- Voice/music balance: px_suspense-cinematic → px_inspiration-piano-music (U-turn) → px_suspense-cinematic (2014) → px_cvilni-violin-1 (slip → end), ducked, 19.2 dB under the voice; SFX: crowd, fire bed + crackles, whistles, contract whoosh, pen, ball strike, booms
- narration_cost_usd 0.01186 · shared_month_spend_usd 1.49155 · fallback_used false · backend_job_id 20261216T085110-secretfootfi-46fdbd05 · retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. The hook names Gerrard and shows BURNED at frame 0 (name-in-hook arm A). Does "six weeks after he lifted the Champions League" land as the contradiction, or is it too long for 0–2 s?
2. The 2005 saga takes 25 s before the 2014 turn. Is that the likely drop zone, and which beat could go without losing the irony?
3. The loop line explains the irony ("the one he said no to"). Would ending on "The visitors? Chelsea." style understatement work better for rewatch?
Distribution: vidIQ post 47081559-658b-42f0-9d65-3f35a87ba123 | IG secretfootyfiles + TikTok footballstories scheduled 13:15 IST (11:15 UTC) | YouTube https://www.youtube.com/watch?v=qeMdRx6AvK8 uploaded (completed), publishAt 13:15 IST | YT title "Steven Gerrard Nearly Joined Chelsea in 2005… Then the Slip #shorts", categoryId 17, sources + "Original animation. Narration: AI voice."; TikTok PUBLIC, comments on, isAiGenerated true; IG AI label; music Pixabay library
MP4: videos/2026-12-16/sff-gerrard-chelsea.mp4

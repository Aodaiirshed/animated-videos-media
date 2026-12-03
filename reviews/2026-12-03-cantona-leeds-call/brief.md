Channel: SecretFootFiles
# cantona-leeds-call — "Leeds rang United to buy a defender. They ended up selling them Eric Cantona." (3 Dec 2026)
Topic: Leeds phone Man Utd for Denis Irwin and sell Cantona (26 Nov 1992) | pillar: transfers that almost happened / unknown story behind a famous player | evidence: Premier League 30-year feature (2022) + FFT long read; recognition sweet spot (famous name + unknown chapter, per Adriano); no outlier numbers read (n/a)
Scores: cur 9 emo 7 rec 10 nov 7 vis 8 prog 9 pay 9 share 9 | evid 6 | total 74/90
Runner-up: Di Canio catches the ball instead of scoring v Everton, 16 Dec 2000 (fair play; lost on story progression, one beat) | Hook seed: Leeds called to buy Denis Irwin and ended up selling Cantona.
Hooks: 1) "Leeds rang United to buy a defender. They ended up selling them Eric Cantona." (contradiction) 2) "The champions of England made one phone call… and handed their rivals a king." (stakes) 3) "How did Leeds lose Cantona? They asked for a full-back." (question) → used 1: concrete names, closes into the twist by 4.6 s.
Applied from GPT review 2026-12-01-barbados-own-goal (no new review pending today): exposition as game state (dossier card, NO stamp, 24-h clock, fee ticker, year calendar, sliding league row), fixed geography (Leeds white LEFT/top, United red RIGHT/bottom in every split), payoff over action (trophy lift + confetti + season stars), not a still card. CTA test: arm B (no spoken CTA; loop line instead) after arm A on 2 Dec.
## Script by scene (Fenrir, 41.7 s VO, 42.5 s video)
| t | scene | line |
|---|---|---|
| 0.1 | hook | Leeds rang United to buy a defender. |
| 2.9 | twist | They ended up selling them Eric Cantona. |
| 5.5 | context | November 1992. Leeds are the champions of England, and Cantona helped win it. |
| 10.7 | call | Their director, Bill Fotherby, phones United's chairman, Martin Edwards. He wants Denis Irwin. |
| 16.6 | no | Edwards says no. |
| 17.6 | idea | But Alex Ferguson is in the room, and he has an idea. Ask about Cantona. |
| 22.5 | deal | Within a day, the deal is done. A reported one million pounds. |
| 26.4 | drought | United hadn't been champions for twenty-five years. |
| 29.6 | payoff | That May, they were. And Cantona won four titles in five seasons. |
| 34.7 | leeds | Leeds? Seventeenth. Not one away win all season. |
| 39.4 | loop | All because they asked for a defender. |
## Visual plan (src/Cantona.tsx; reuses Athlete/Stadium/Stamp from Glass.tsx, all scenes new)
hook: split-screen night offices, Leeds (top) receiver lifting, United phone (bottom) ringing, gold signal pulse down the line; "WANTED: A DEFENDER" on "defender"
twist (signature): backlit figure strides from the white half into the red half while the screen wipes white→red; "SOLD: ERIC CANTONA"
context: newspaper "NOVEMBER 1992 · LEEDS: CHAMPIONS" drops in; white silhouette pumps the trophy under floodlights
call: two directors gesturing, dotted line arcs between them, name labels; punch-in on "chairman"; "TARGET: DENIS IRWIN" dossier slides up on "Denis"
no: red "NO." stamp slams on the dossier, receiver slammed, camera shake
idea: Ferguson steps out of the shadow into the lamp, chairman lowers his phone, light-bulb flare; "ASK ABOUT CANTONA" (narrated paraphrase, no quote marks)
deal: 24-hour clock races, transfer agreement signs itself, "£1.0M REPORTED" ticker
drought: tear-off calendar flips 1968→1992 under "NO LEAGUE TITLE", "25 YEARS" stamp
payoff: red-flooded stadium, United silhouette lifts trophy, confetti, "CHAMPIONS · MAY 1993", star row '92–93 '93–94 [–'94–95] '95–96 '96–97, "4 TITLES · 5 SEASONS"
leeds: rain, PL 1992–93 table, Leeds row slides 1→17, "17TH" + "AWAY WINS: 0"
loop: back to the phones, receiver put down, "ALL FOR A DEFENDER", end line "LEEDS → UNITED · 26 NOV 1992"
## Claims (claims.json; claims_check --kind football: CLAIMS OK)
- Leeds asked for Denis Irwin; Edwards said no → premierleague.com/news/59999 + fourfourtwo.com/features/why-did-leeds-sell-eric-cantona-to-manchester-united + manutd.com "Born is the King" — confirmed
- Ferguson urged Edwards to ask about Cantona → FFT (note: "Ask about Cantona") + manutd.com ("impulsively urged") — confirmed, narrated as paraphrase
- Deal within a day, 26 Nov 1992 → manutd.com (completed after lunchtime the following day) + PL 59999 — confirmed
- Fee "reported" ~£1m → PL 59999 ("around £1million") + FFT (Edwards: £1m; announced £1.2m) — reported
- Leeds reigning champions; Cantona key to 1991-92 title → premierleague.com/en/news/58731 + PL 59999 + FFT — confirmed
- 25 years without a title / 26-year wait ended May 1993 → PL 58731 + 11v11.com 1992-93 — confirmed
- United champions 1992-93; four titles in five seasons; 1994-95 = Blackburn → PL 58731 + 11v11 + PL 59999 + FFT + premierleague.com/en/news/60236 + Wikipedia 1994-95 PL — confirmed
- Leeds 17th, no away league win → PL 58731 + Wikipedia 1992-93 Leeds season (W0 D7 L14 away) — confirmed
Accuracy 10/10. Cut (one source only): Ferguson's handwritten note, United "8th" / "nine points off the top", "17 goals in 16 games". Wikipedia's 12 Nov transfer date contradicts PL + MUFC (26 Nov) → used 26 Nov. Fee kept as "reported". No shirt numbers or crests anywhere.
## QC
QC machine: qc_gate PASS auto 95.0 | LUFS -14.3 TP -1.2 | 8.71 beats/10s, max gap 3.0 s | soft: narration_pace_wpm (149.5) | mirrored text: none | vs ref SecretFootFiles_Adriano_v2: OK (no regressions)
QC creative: hook 8 script 9 pacing 8 animation 8 character motion 8 camera 8 audio 9 emotion 8 readability 9 accuracy 10 = 85/100
Weak spots: hook's first 2 s is setup (contradiction completes at 4.6 s); silhouettes remain flat suits/stick figures; first render had a 3.5 s beat gap in the call scene (fixed with a punch-in) and a label overlapping the trophy (removed); first mix -15.6 LUFS (fixed with volume+alimiter to -14.3).
## Narration
- Engine / model: gemini / gemini-3.8-flash-tts · Voice: Fenrir (1.1) · audio: public/audio/Cantona_vo.wav (41.7 s) · voice stem -16.5 LUFS, TP -1.5
- Pace: listen_check 149.5 wpm (range 155–195, soft) · WER 0.077 (small); small Whisper hears "Contana", medium hears "Cantona" ×4
- Pronunciation: take 1 drifted to "Con-TEE-na" (medium Whisper "Contina" ×4) → pron/en.json "Cantona": "Can-toe-nah", take 2 heard as written; Fotherby, Edwards, Irwin, Ferguson OK. 2 takes (1 regeneration)
- Voice/music balance: px_suspense-cinematic (Pixabay, suspense) ducked, 19.5 dB under voice during speech, thinned under the call; SFX: phone ring, stamp thumps, crowd + boom on "they were"
- Subtitle sync: align.py matched 104/104 words; captions word-synced
- narration_cost_usd 0.00951 (take 2; take 1 0.00971) · shared_month_spend_usd 0.22605 · fallback_used false · backend_job_id 20261203T155711-secretfootfi-2081063f
- Retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. The first 2 s only set up ("Leeds rang United to buy a defender."); the twist lands at ~4.6 s. Would leading with "Leeds sold Cantona… by accident" beat the setup-first order?
2. Arm B ends on a loop line ("All because they asked for a defender.") with no spoken CTA: does the loop read clearly against the hook's split-screen?
3. The suit silhouettes carry three scenes (call/no/idea): enough to hold a phone viewer, or do they feel like the same shot?
MP4: videos/2026-12-03/sff-cantona-leeds-call.mp4

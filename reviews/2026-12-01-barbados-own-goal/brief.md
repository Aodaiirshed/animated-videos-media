Channel: SecretFootFiles
# barbados-own-goal — "To win, they scored against themselves" (1 Dec 2026)
Topic: Barbados v Grenada 1994 — the deliberate own goal | pillar: strange matches | evidence: none (no competitor scan read; widely re-shared story, n/a numbers)
Scores: cur 10 emo 6 rec 5 nov 7 vis 9 prog 9 pay 9 share 9 | evid 4 | total 68/90
Runner-up: Ronaldinho's 2003 near-move to Man United (near-transfer pillar; lost on visual potential + used-players.md unreadable, repeat risk)
Hook seed: Barbados needed to win by two, so at 2–1 they scored in their own net to force a golden goal worth two.
Hooks: 1) "To win, they scored against themselves." (contradiction) 2) "Two teams. One match. Both trying to score own goals." 3) "One rule made a defender shoot at his own keeper." → used 1 (6 words, ≤2 s, gap only the video closes)
Applied from GPT review: 2026-11-29-football-analytics — share prompt in caption line 1 + forwardable payoff (quote). CTA test: arm B (no spoken CTA) today; next SFF run = arm A.
Structure: same-video payoff (Master Strategy v3 default; reveal-timing verdict pending the user's decision).
## Script by scene (Fenrir, 43.7 s VO, 44.7 s video)
| t | scene | line |
|---|---|---|
| 0.0 | hook | To win, they scored against themselves. |
| 2.8 | ctx | January 1994. Barbados versus Grenada. |
| 6.1 | rule | One strange rule: no draws, and a golden goal in extra time counted as two. |
| 11.1 | need | Barbados needed to win by two. Anything less, and Grenada went through. |
| 14.4 | late | Eighty-three minutes gone. Barbados lead two-one. Not enough. |
| 18.2 | og | So in the eighty-seventh minute, defender Terry Sealey scores in his own net. On purpose. |
| 22.9 | why | Two-two. Now it goes to extra time, and a golden goal worth two. |
| 26.8 | chaos | Grenada attack both goals. A goal at either end sends them through. |
| 30.0 | defend | Barbados defend both nets until the whistle. |
| 32.8 | reveal | Four minutes into extra time, Trevor Thorne scores. Four-two. Barbados go through. |
| 37.8 | quote | Grenada's manager, James Clarkson: "The person who came up with these rules must be a candidate for a madhouse." |
## Visual plan (src/Own.tsx, new articulated Athlete rig: run cycle, kick, celebrate)
hook: floodlit pitch, gold player dribbles at own goal, keeper steps aside, kick → net ripple + flash on "themselves"; "← THEIR OWN GOAL" on frame 0
ctx: Caribbean map, Barbados/Grenada light on their names, dashed VS line; newspaper "27 JANUARY 1994" slams on "January"
rule: rulebook page push-in, "NO DRAWS" on "no", spinning golden ball + "×2" on "golden"/"two"
need: two captains face off under floodlights; condition rows slide in on "two"/"anything"
late: Grenada scorer celebrates (83'), clock ticking, "NOT ENOUGH" stamp
og (signature): chalk tactics board — Sealey and keeper Stoute pass between themselves, Sealey rolls it into his own net; "ON PURPOSE" stamp
why: 2–2, EXTRA TIME flip, golden ball rises over the players, "GOLDEN GOAL = 2"
chaos: board — Grenada markers split toward both goals, "2–3 / 3–2", "EITHER END = GRENADA THROUGH"
defend: side view, Barbados keepers at both goals, Grenada runners switching direction, 87'→90' clock
reveal: Thorne run + strike, flash, scoreboard 4–2 A.E.T., "BARBADOS QUALIFY"
quote: press-room silhouette, camera flashes, quote card, "madhouse" in gold, end line "BARBADOS 4–2 GRENADA · 27 JAN 1994"
## Claims (claims.json; claims_check --kind football: CLAIMS OK)
- 27 Jan 1994, Caribbean Cup qualifier, National Stadium → en.wikipedia.org/wiki/Barbados_4–2_Grenada + thesefootballtimes.co (2019) — confirmed
- No draws; extra-time golden goal = 2 → Wikipedia + planetfootball.com (2020) + TFT — confirmed
- Barbados needed to win by 2 → Wikipedia + TFT — confirmed
- 2–1 at 83'; Sealey own goal 87' → Wikipedia + Planet Football + Gardiner, Sports Law (2005) via snopes — confirmed
- Grenada attacked both goals, Barbados defended both for the last 3 min → Wikipedia + TFT + Planet Football — confirmed
- Thorne golden goal ~4 min into ET, 4–2, Barbados qualified → Wikipedia + TFT + Gardiner — confirmed
- Clarkson quote (verbatim, post-match 1994) → Wikipedia + Planet Football + TFT ("a"/"the madhouse" varies; used "a") — quote
Accuracy 9/10: no BBC/Guardian primary report found; the hook still shows a run-up own goal (stylised) — the real sequence (Sealey–Stoute passes) is shown in scene og.
## QC
QC machine: qc_gate PASS auto 100 | LUFS -14.6 TP -1.7 | 10.7 beats/10s, max gap 2.5 s @6.0 | vs ref SecretFootFiles_Adriano_v2: OK (no regressions)
QC creative: hook 9 script 9 pacing 9 animation 8 character motion 8 camera 8 audio 8 emotion 8 readability 9 accuracy 9 = 85/100
Weak spots: vector silhouettes still flat (no shorts/boots detail, stiff torsos); emotion is tension/absurdity more than heart; first fix after render: last 0.9 s was black (Scenes ended at VO end) → extended; music was 27 dB under voice → raised to ~19 dB.
## Narration
- Engine / model: gemini / gemini-3.8-flash-tts · Voice: Fenrir (1.1) · audio: public/audio/sff_vo.wav (43.72 s)
- Pace: listen_check 170.2 wpm (range 155–195) · WER 0.105 (number formatting: "4 2", "2 -1") · verdict PASS
- Pronunciation: Barbados, Grenada, Terry Sealey, Trevor Thorne, James Clarkson all heard as written (Whisper spells Sealy/Thorn) — no pron fix needed, 1 take
- Voice/music balance: music (px_epic-sport-trap, Pixabay) ~19 dB under the voice, ducked during speech; final -14.6 LUFS
- Subtitle sync: align.py matched 120/124 words; captions word-synced
- narration_cost_usd 0.00971 · shared_month_spend_usd 0.00971 (Dec) · fallback_used false · backend_job_id 20261201T084746-secretfootfi-53efb2ec
- Retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. Low-recognition topic (no famous name): does the contradiction hook carry it, or should SFF stay with famous name + unknown chapter (Adriano)?
2. The hook visual stylises the own goal as a run-up shot; the accurate pass-back version comes at 18 s. Is that acceptable or should frame 0 show the real sequence?
3. Ending on the manager's quote with no spoken CTA (arm B): does the quote work as a share trigger, judged on shares/1k reach at 48 h?
MP4: videos/2026-12-01/sff-barbados-own-goal.mp4

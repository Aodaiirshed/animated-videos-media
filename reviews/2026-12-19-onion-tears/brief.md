Channel: WonderSynapse
# onion-tears — Why Do Onions Make You Cry? (2026-12-19)
Topic: cut onion cells mix a sulfur compound + enzyme → irritant gas → eye-surface nerves → reflex tears; hedged defense payoff; sharp-knife consequence | pillar: "why does your body do this?" (daily body moment) | evidence: learnings hint "daily body moments win" (n=3) + "act on a big body part won" (lean, n=51); classic search phrasing; no fresh outlier scan → exploratory
Scores: cur 8 emo 6 rec 10 nov 7 vis 10 prog 8 pay 8 share 8 | evid 5 | stakes 4 | total 74/100 | Runner-up: ringing ears after a concert (78 on paper: stakes 8, but the ringing mechanism itself is debated → accuracy risk). Also dropped: bruise colours (weaker symptom face), eye twitch (mechanism unclear).
Hooks: 1) "A whole onion can't make you cry. A cut one can." (contradiction, 8.5) 2) "Your eyes aren't sad. The onion is gassing them." (stakes, 7: "gassing" overstates) 3) "Chop an onion and it builds a gas on the spot." (fact, 7) → used 1 | HOOKTEST symptom (odd date): frame 0 = crying face over a knife mid-chop, gas already rising
FRAME0: subject ~70 % of height (face + torso + board), 4 words "WHY ONIONS MAKE TEARS" (98 px, one line), key colour warm kitchen cream/amber + cyan rim (new vs 18 Dec pale teal)
Growth V4: repo rev f933948 (skills 6396e58) | experiment HOOKTEST symptom; LEN natural 36.9 s | topic evidence exploratory | 0–2 s chop hit, whole onion drops in with mint check, eyes squeeze on "cry" | 2.4 s second chop on "cut", gas swells | payoff: reflex tears answered at 55 %, defense (hedged) at 74 % | editorial hook score 8.5
Applied from 2026-12-18-held-sneeze: readable face lit on a light base first, inset/insides second; one recurring object changing state (cell field: intact → burst → mixed → gas; eye: dry → nerves lit → flooded → washed); 48 px care card in the payoff slot; hedge kept ("scientists think", "LIKELY DEFENSE"). Owner 19 Dec test: cause shown moving (knife, bursting cells, rising gas) before any technical word.
RETENTION: ref = Held Sneeze (18 Dec, last approved; same pipeline/look) | test = cause in motion before technical terms (cells burst on screen at 5–6 s; "sulfur/enzyme" only at 9.9 s) | frame-zero action = knife mid-chop + teary face + gas rising | 4–10 s = continuous dive face→knife→iris into cells, blade bursts cells (6.1 s), contents spill (6.4–8 s) | timed proof = tear gland floods + gas washed out 20.7–22.6 s; bite → gas → biter recoils 29.2–30.5 s | QC evidence = qc_gate PASS + 20 decoded frames of the final encode incl. 0/0.5/1/2/2.4 s and each transition | metric = 12 s retention point + avg view duration vs last 2 symptom-arm videos at 24 h/48 h/D7, native Stayed-to-watch separately | next = if 4–10 s still drops, cut the 0.6 s face push-in at 3.8–4.4 s so the blade enters at 4.0 s
## Script by scene
|0.15|hook|A whole onion can't make you cry. A cut one can.|
|3.79|burst|Watch the knife. Every cell it bursts spills two things the onion kept apart.|
|9.38|mix|A sulfur compound meets an enzyme, and they react.|
|13.13|gas|That makes a gas. It drifts up, straight into your eyes.|
|17.18|nerve|Nerves on the surface of your eye sense an irritant.|
|19.99|reveal|So your tear glands flood your eyes to wash it out.|
|23.68|question|But why would an onion make a gas at all?|
|26.75|defense|Scientists think it's a defense: anything that bites into an onion gets stung.|
|31.60|loop|So a sharp knife bursts fewer cells, and makes less gas.|
## Visual plan (scene code Onion.tsx; v5 Face rig + fx; Focus camera pattern; all story scenes new)
hook: warm kitchen, cook (Face, pain/tears) behind board, half onion, knife mid-chop on frame 0, gas wisps rising to eyes; whole onion drops in with mint check on "whole"; second chop on "cut"
burst: camera dives face → blade contact; magnifier iris opens into onion cell field; blade slices down, cells along the cut burst (coral, dashed), amber + cyan contents spill | CELLS BURST → KEPT APART
mix: zoom on the cut: amber (sulfur compound) and cyan (enzyme) pair up; flash on "react" → orange gas blobs rise | SULFUR → + ENZYME → REACT stamp
gas: one camera travel from the cut, up along the wisps, to the eyes | IRRITANT GAS
nerve: whip to an extreme close-up of the cook's left eye; gas lands on the cornea; nerve endings light coral, signal runs off past the outer corner | EYE-SURFACE NERVES → NERVE ALARM
reveal: tear gland (upper outer) glows, ducts drip, tear film sweeps across, gas carried to the inner corner, tears spill over the lower lid | TEAR GLAND → WASHED OUT
question: whip to an onion growing in soil (cutaway), vole tunnel | WHY MAKE GAS?
defense: vole bites the bulb (hit), gas puff, vole squints and backs off; doctor card on | LIKELY DEFENSE → STUNG
loop: split screen DULL vs SHARP blade over the same cells (dull opens many cells, more gas; sharp few) → back to the cook, tears drying, relief; doctor card + WONDERSYNAPSE
## Claims (claims.json, claims_check OK)
- Uncut onion holds no tear gas; damage makes it → RSC (education article) + Live Science
- Sulfur compound and enzyme kept apart; cutting mixes them → Live Science + Smithsonian (on 2017 ACS Chem Biol study) + RSC
- They react (via sulfenic acid + LFS) into syn-propanethial-S-oxide → RSC + Live Science + Library of Congress (cites Imai 2002 Nature)
- Gas reaches the eyes → LOC + Live Science
- Corneal/sensory nerves detect it → Smithsonian + Live Science
- Tear glands release reflex tears to wash it out → LOC + Cleveland Clinic (Tears) + RSC
- Defense (debated, hedged on screen and in narration) → RSC "is thought to be" + Live Science "likely"
- Sharp knife damages fewer cells → less gas → Live Science + RSC
- Card "Eye pain or irritation that won't go away? Talk to a doctor." → Cleveland Clinic (Eye irritation) + MedlinePlus (Eye pain)
Accuracy 9/10: cells stylised as an epidermis brick grid; sac = enzyme compartment (Smithsonian), amber dots = sulfur compound; enzyme names and the two-enzyme chain not drawn; corneal nerves drawn over the iris area (cornea is the clear front), gland upper outer + drainage toward inner corner correct; no numbers or speeds shown; "sulfuric acid in the eye" not claimed (no source supports it).
## QC
QC machine: PASS auto 100 | LUFS -14.4 TP -1.5 | beats 15.1/10s max gap 1.5 s | 36.9 s | vs ref wonder-funny-bone: OK
QC creative: hook 8.5 script 9 pacing 9 animation 8.5 motion 8.5 camera 8.5 audio 8.5 curiosity 8.5 readability 8.5 accuracy 9 = 86.5/100. Renders: 1 full (stills pass fixed hook title over hair, gas tag over hair, eye-scene edge gap, wisp fade).
Weak spots: in the hook most gas wisps stop at nose/mouth height instead of visibly entering the eyes; doctor card wraps "away?" onto its own line; 3.8–4.4 s spends ~0.6 s pushing toward the face before diving to the blade; gas wisps overlap the "DULL" label in the split screen.
Playback audit: sampled only — 10-still sheet + 20 decoded frames of the final encode (0, 0.5, 1, 2, 2.4, 3.7, 4.0, 4.4 s, each scene boundary, payoff bite, final hold) and measured audio (ebur128, voice-music balance); no full real-time playback with sound, no phone-device playback.
## Narration
- gemini-3.8-flash-tts, Kore (1.05) · public/audio/WonderOnion_vo.wav · 36.01 s · 166.6 wpm incl. pauses (range 150–185) · listen_check PASS, Whisper small WER 0.0 %, no names flagged; "sulfur", "enzyme", "irritant" transcribed correctly
- Regenerations: 0 · voice/music: music 18.6 dB under voice in speech, ducked; final −14.4 LUFS, TP −1.5 dB (volume +2.4 dB + alimiter) · subtitle sync: align.py matched 100/100 words
- narration_cost_usd $0.00734 · shared_month_spend_usd $1.83 · fallback_used false · backend_job_id 20261219T131815-wondersynaps-9efb6432
- Retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. Muted at phone size, does frame 0 (teary face, knife mid-chop, rising gas, 4 words) read as "onion → tears" in under a second?
2. Does the 4–10 s dive (face → blade → cells bursting) show the cause before the words, or does the 0.6 s push-in at ~4 s feel like a pause?
3. Is the practical last line ("sharp knife… less gas") a stronger ending than a loop line for a daily-moment topic?
MP4: videos/2026-12-19/wonder-onion-tears.mp4
Distribution: requested 18:00 Asia/Jerusalem (16:00 UTC) | vidIQ post ab12333f-fecf-4bca-8865-98b25b526a89 | YouTube 9WwBvaZtohw upload completed (vidIQ YT slot 3 of 3), public per draft, publish time per vidIQ schedule; not verified public at write time | TikTok + Instagram scheduled 16:00 UTC (not yet on platform) | Metadata: "Send this to…" caption, AI voice + illustrative animation disclosed, TikTok isAiGenerated, sources in YouTube description; music = Pixabay library track (license per tools/sfx).

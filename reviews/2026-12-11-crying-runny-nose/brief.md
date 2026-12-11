Channel: WonderSynapse
# crying-runny-nose — Why Does Your Nose Run When You Cry? (2026-12-11)
Topic score: Topic: Why your nose runs when you cry | pillar: "why does your body do this?" | evidence: runner-up 30 Nov (crying → runny nose 8.2); learnings hint "recognition 9–10 + everyday experience"; no fresh outlier (exploratory)
Scores: cur 8 emo 8 rec 9 nov 8 vis 9 prog 7 pay 9 share 8 | evid 5 | total 71/90
Runner-up: onion tears (70; two-step chemistry + reflex chain breaks one-mechanism rule). Also: photic sneeze (65, mechanism debated), hypnic jerk (60, debated).
Hooks: 1) "Your nose isn't running. It's crying." (contradiction, 9/10) 2) "Why does crying make your nose run?" (question, 7) 3) "Those drips in your nose came from your eyes." (extraordinary fact, 8) → used: 1 (clearest anomaly, loops) | HOOKTEST symptom (odd date): frame 0 = crying face, tears + nose drip already moving
Growth V4: skill commit 6f3aeb3 | experiment HOOKTEST symptom; LEN long arm #6 (48.4 s) | topic evidence exploratory (backlog runner-up) | opening 0–2s crying face + "Your nose isn't running. It's crying." | 2–5s flood + skin turns transparent ("where's it all coming from?") | payoff tears drain eye → duct → nose (answered by 40 %) | editorial hook score 9
Applied from GPT review: none pending (latest foot-asleep already answered); standing 27 Nov rules applied (one mechanism, no gauges, answer by ~40 %, doctor line on screen, labels ≥34 px)
## Script by scene
| t | scene | line |
|0.15|hook|Your nose isn't running. It's crying.|
|2.8|gap|Cry hard, and it floods. So where's it all coming from?|
|6.4|gland|Tears are made in a gland above the outer corner of each eye.|
|10.1|blink|Every blink spreads them across your eye.|
|12.6|puncta|They need a way out. At the inner corner: two tiny holes, one in each eyelid.|
|18.1|reveal|They lead to thin tubes, a small sac, then a duct that empties into your nose.|
|24.0|allday|That drain runs all day. Every blink sends used tears into your nose. You never notice.|
|30.6|flood|But when you cry, the gland floods your eye, and those tiny holes can't keep up.|
|36.1|payoff|So tears spill two ways: down your cheeks, and down the duct, into your nose.|
|41.5|answer|That runny nose? It's your tears, taking the back exit.|
|45.9|loop|Your nose isn't running. It's crying.|
## Visual plan
Front-view stylised face (subject's right eye on screen-left), skin fades to a transparent cutaway; anatomy mirrored both sides.
hook: crying face, sob shake, cheek tears + nose drip, blink | RUNNING? → IT'S CRYING stamps | sync "crying"
gap: push to nose on "floods", pull out, skin goes transparent on "where's" → SOURCE ?
gland: camera travels to upper-outer orbit, lacrimal gland lobules pulse, droplets leave → LACRIMAL GLAND / UPPER · OUTER
blink: lid closes on "blink", tear film sweeps outer → inner
puncta: travel to inner corner, two puncta pulse on "two" → PUNCTA, UPPER LID / LOWER LID
reveal (signature): canaliculi → sac → nasolacrimal duct draw on their words, drops flow, camera follows down into the nasal cavity → EYE → NOSE
allday: pull back, drops pass on each blink, skin returns on "never" → ALL DAY, EVERY BLINK → NOSE, UNNOTICED
flood: crying, gland floods (coral), tears pool on lid, puncta strain → DRAINS OVERLOADED
payoff: two routes — cheek streams + duct flow + nose drip → ① CHEEKS ② INTO THE NOSE
answer: close on nostril drip → YOUR TEARS, BACK EXIT; on screen "Watery eyes all the time? Talk to a doctor."
loop: skin closes, back to the hook framing
## Claims (full ledger: claims.json, claims_check OK)
- Gland upper-outer → https://my.clevelandclinic.org/health/body/24415-lacrimal-apparatus + https://kidshealth.org/en/parents/eyes-water.html (institution pages)
- Blink spreads tears / pumps used tears to the drain → Cleveland Clinic 24415 + https://www.ipm.org/amomentofscience/crying-nose-run.php
- Two puncta, upper + lower lid, inner corner → https://my.clevelandclinic.org/health/diseases/17260-blocked-tear-duct-nasolacrimal-duct-obstruction + https://medlineplus.gov/ency/article/001016.htm
- Canaliculi → sac → nasolacrimal duct → nose → Cleveland Clinic 17260 + 24415 + MedlinePlus 001016
- Drains all day, not only when crying → MedlinePlus + IPM + Cleveland Clinic
- Crying overloads the drain → spill on cheeks AND into nose → KidsHealth + IPM + Cleveland Clinic 24415
- Constant watery eyes can be a blocked duct (on-screen doctor line) → MedlinePlus + Cleveland Clinic 17260
No numbers/quantities used. Accuracy 9.5/10: duct drawn as a front projection (overlaps turbinates/nose outline; really lies within the lateral nasal wall); opening placed low on the lateral wall, not labelled.
## QC
QC machine: PASS auto 100 | LUFS -14.2 TP -1.2 | beats 10.57/10s max gap 2.75 s | 48.37 s | vs ref wonder-funny-bone: OK (first render: soft beat gap 3.75 s @25.5 → added EVERY BLINK → NOSE stamp; payoff stamps touched → moved; orbit rim read as glasses → removed)
QC creative: hook 9 script 9 pacing 9 animation 8.5 motion 8.5 camera 9 audio 8.5 curiosity 9 readability 9 accuracy 9.5 = 89/100
Weak spots: line-art face is simpler than the pilots' cutaways; doctor line crosses the mouth line in the answer scene; nose drip small at phone size in the hook; no cell/tissue zoom level this time.
## Narration
- gemini-3.8-flash-tts, Kore (1.05) · audio public/audio/WonderTears_vo.wav · 48.34 s · 163.8 wpm (listen_check PASS)
- Pronunciation: Whisper WER 1.5 % (only "where's"→"where is"); no medical names in narration (anatomy terms on labels only); delivery natural, documentary.
- Voice/music: music 19.3 dB under voice in speech, ducked; final −14.2 LUFS, TP −1.2 dB · subtitle sync: align.py matched 131/132 words
- narration_cost_usd 0.01076 · shared_month_spend_usd 1.00191 · fallback_used false · backend_job_id 20261211T131746-wondersynaps-cadaf5be
- Retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. The answer lands at 40 % and the rest is "all day" + flood escalation — does the 24–36 s stretch hold, or should the long arm end on the payoff sooner?
2. Is a front-view line-art face a strong enough frame 0 for the symptom arm, versus a realistic close-up of a tearful eye?
3. "Taking the back exit" — clear payoff phrase, or too vague versus naming the nasolacrimal duct on the spoken line?
Distribution: vidIQ post 6c448dfb-da94-48c5-9a68-453aa4c63f63, 18:00 Asia/Jerusalem (16:00 UTC): TikTok + Instagram scheduled; YouTube 1lZgOE-OVyc uploaded via vidIQ (3rd of today), private until 18:00. Metadata: "Send this to…" caption, AI voice + illustrative animation disclosed, TikTok isAiGenerated, YouTube category 27, sources in description.
Playback audit: sampled frames (12 stills + 10-frame strip of 0–2 s) and measured audio; no full real-time playback. Weakness: line-art face; next test: realistic eye close-up for frame 0.
MP4: videos/2026-12-11/wonder-crying-runny-nose.mp4

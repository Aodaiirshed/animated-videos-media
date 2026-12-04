Channel: WonderSynapse
# head-rush — Why You Get Dizzy When You Stand Up Too Fast (4 Dec 2026, 45.1 s)
Video: videos/2026-12-04/wonder-head-rush.mp4 · sheet.png · scene code: HeadRush.tsx · claims.json · qc.json · vidIQ post 5eaf1e02-5bdc-4d18-a6c4-bc764b942163

## Topic score
Topic: head rush on standing (orthostatic pooling + baroreflex lag) | pillar: "why does your body do this?" | evidence: recurring "why do I see stars / get dizzy when I stand up" explainer phrasing in web search (4 Dec); no competitor-scan entry, so evidence is moderate
Scores: cur 8 emo 7 rec 10 nov 7 vis 9 prog 8 pay 8 share 8 | evid 6 | total 71/90
Runner-up: onion tears (69; chemistry-heavy, weaker body-cutaway fit). Also scored: stomach growl (67, low payoff), recorded voice (rejected 2 Dec as too close to ear-pop; still ear anatomy).
Hook seed: standing moves up to ~1 L of blood below the heart, and the fix takes seconds.

## Hooks (3 written) — HOOKTEST: cutaway (4 Dec, even)
1. **Used:** "Stand up fast, and your blood drops." (extraordinary fact; ends 2.08 s; editorial 8/10)
2. "For a few seconds after you stand, your brain is short on blood." (immediate danger; 7, too long for ≤2 s)
3. "Why does the room go fuzzy when you stand up?" (unresolved question; 7, weak frame-0 image)
Frame 0 = transparent side-view body already rising off a stool, blood glow sliding into the legs, falling arrows; BLOOD DROPS ↓ stamp at 1.4 s. 2–5 s: GRAVITY arrows + "UP TO ~1 LITRE" + LEGS/BELLY callouts.
Growth V4: skill commit c6f4d73 | experiment HOOKTEST=cutaway, LEN long arm #3 | topic evidence: web phrasing 2026-12-04 (no outlier) | payoff: the reflex is seconds behind the drop = head rush.
Applied from GPT review: none pending today (latest reply 2026-12-01-hiccups: one signal at a time, post-answer beats stay on the same chain, loop ending — all kept).

## Script by scene (s)
hook 0.15–2.1 Stand up fast, and your blood drops. · pool 2.5–7.2 The moment you stand, gravity pulls up to a litre of it down, into your legs and belly. · heart 7.6–11.1 Less blood flows back to your heart, so your blood pressure dips. · brain 11.5–16.5 For a moment, your brain gets less blood. You feel light-headed. Your vision can blur. (core question answered 16.5 s = 37 %) · gap 17.0–19.7 So why doesn't this knock you down every time you stand? · sensors 20.2–25.0 Because your arteries have pressure sensors. Here, in your neck. And here, by your heart. · reflex 25.4–31.0 They feel the dip and alert your brain. Your heart beats faster, and your vessels squeeze, pushing blood back up. (mechanism complete 31 s = 69 %) · payoff 31.4–41.4 But that fix needs a few seconds to kick in. Stand up fast, and the drop gets there first. For those seconds, your brain runs short. That gap is the head rush. · loop 41.8–44.0 And it all begins the instant you… (→ frame 0 "Stand up fast")
One mechanism (pooling → pressure dip → baroreflex lag). script_lint SOFT late_answer 72 %: the lint counts the payoff scene; the "why dizzy" answer lands at 37 %.

## Visual plan
New articulated transparent body (stool → standing, ankle fixed), vein (blue, returns up the back) + arteries (red, arch → neck → brain; descending → legs) with flowing particles, pooled-blood gradient in legs/belly, brain glow that dims, beating heart, baroreceptor rings (carotid sinus, aortic arch), signal paths sensor → base of brain → heart. Hook: rise + blood falls · pool: gravity field, litre tag, LEGS/BELLY · heart: vein marker, LESS BLOOD BACK, BLOOD PRESSURE ↓ · brain: zoom to head, brain dims, sway on "light-headed", cut to POV room that blurs/dims (signature 1) · gap: coral ghost body tips over, real body stays, WHY NOT? · sensors (signature 2): rings light on "neck" then "heart" · reflex: signals, heart rate up, legs' arteries narrow (mint glow), flow back up, brain relights · payoff: race line — DROP: INSTANT vs FIX: A FEW SECONDS, gap fills coral, HEAD RUSH stamp; doctor box on screen · loop: back on the stool, rising toward frame 0. No numbers on screen except the sourced "~1 litre"; no gauges.

## Claims → sources (claims.json; claims_check: CLAIMS OK)
- Up to ~1 L pools in legs/abdomen on standing: AAFP 2022 review ("500 to 1,000 mL") + PMC8103784 (review, 0.5–1.0 L below diaphragm, tilt) + MSD Manual. StatPearls says 300–800 mL in the legs alone, so "up to a litre" is the upper bound.
- Less venous return → BP briefly dips: Mayo Clinic + AAFP + Cleveland Clinic
- Brain gets less blood → light-headed; blurry/dimmed vision: MSD + Harvard Health + Mayo + AAFP table
- Baroreceptors in carotid arteries (neck) + aortic arch: Harvard Health + IU Pressbooks physiology text + Mayo
- Signal to the brain (medulla): Mayo + IU Pressbooks
- Heart rate up + vasoconstriction restore BP: Mayo + AAFP + MSD
- Reflex needs seconds (onset 2–3 s, max ~10 s; transient dip within 15 s): PMC8103784 (review) + PubMed 17199559 (Clin Sci 2007 review) + Harvard
- Doctor line: Cleveland Clinic + Mayo. Not claimed: "seeing stars" mechanism, "greying" vision (no source), brainstem nucleus names.

## QC
QC machine: PASS auto 95.7 | LUFS -14.4 TP -1.4 | beats 8.89/10s max gap 3.0 s | soft: narration_pace_wpm (186.1 vs 185 ceiling) | vs ref wonder-funny-bone: OK, no regressions. First render also PASS 95.7; re-rendered once to fix the heart scene: "BLOOD PRESSURE ↓" tag sat against the "LESS BLOOD BACK" callout, and that callout pointed at the artery, not the vein.
QC creative: hook 8.5 script 9 pacing 8.5 animation 8 motion 8.5 camera 8.5 audio 8.5 curiosity 8.5 readability 8.5 accuracy 9 = 85.5/100, no hard fails
Stills checked at full res: no label-on-label overlap, nothing touches the frame edge; callout leader lines in the sensors scene cross their own label text (still readable).

## Weak spots
- The body is a stylised capsule figure and the heart is an icon, not anatomical; less rich than the brain-freeze head cutaway.
- Pace 186 wpm is just over the channel ceiling; the reflex beat (heart rate + squeeze + flow in 5.5 s) is dense.
- The "few seconds" race line is a schematic (no time axis numbers by design); viewers may read it as a measured chart.
- Topic demand evidence is web phrasing only, no competitor outlier.

## Narration
- gemini-3.8-flash-tts, Kore 1.05 · audio kitv3/public/audio/wonderheadrush_vo.wav (not stored; MP4 carries it) · 44.17 s, listen_check 186.1 wpm (range 150–185, soft)
- Pronunciation: Whisper small WER 0.007; only "litre"→"liter" (spelling); no names; no pron/en.json change. 1 regeneration (first take 39.8 s at 185.6 wpm was short of the long arm; added 15 words + longer pauses).
- Voice stem -16.1 LUFS; music px_ambient-electronic-background-explainer ducked, -33.3 LUFS (~17 dB under); SFX: whoosh + low hit on "drops", heartbeat at 66 bpm (heart scene) and 118 bpm from "faster", monitor pings on the sensors, boom on "head rush"; final -14.4 LUFS / -1.4 dBTP (volume + alimiter) · captions word-aligned (align.py 137/137 words)
- narration_cost_usd 0.0187 (0.00895 + 0.00974 regen) · shared_month_spend_usd 0.35015 · fallback_used false · backend_job_id 20261204T132809-wondersynaps-f7c77362 (first take 20261204T132636-wondersynaps-d2e57691)
- Retention vs pre-Gemini median: weekly review

## Questions for GPT
1. Is the race line (DROP: INSTANT vs FIX: A FEW SECONDS) a clear payoff, or does it read as a chart of something nobody measured?
2. Does the POV blur (cut from body to "your view") help the 11–17 s stretch, or break the single-body continuity?
3. Frame 0 shows a full body mid-rise at normal scale: is that recognisable enough as "standing up too fast" with sound off, before the BLOOD DROPS stamp at 1.4 s?
Distribution: YouTube | 18:00 Asia/Jerusalem requested | vidIQ returned completed ~13:52 UTC (15:52 Jerusalem, before the requested time), https://www.youtube.com/watch?v=ebMiazbv1xI (3rd vidIQ YT upload today; on earlier days vidIQ published YT immediately despite publishAt; not re-verified) · TikTok + Instagram | 18:00 Asia/Jerusalem | vidIQ status scheduled 16:00Z, not yet on platform. Metadata: AI voice + illustrative animation disclosed; TikTok isAiGenerated; music from repo Pixabay library.
Playback audit: sampled frames (sheet, first 2 s at 5 fps, 4 full-res checks) + loudness measures; no full real-time playback. Next test: frame-0 framing on even dates (full body vs close cutaway).
MP4: videos/2026-12-04/wonder-head-rush.mp4

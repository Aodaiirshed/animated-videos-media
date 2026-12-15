Channel: WonderSynapse
# teeth-cold — Why Does Cold Make Your Teeth Hurt? (2026-12-15)
Topic: Cold-sensitive teeth = fluid in dentin tubules (hydrodynamic theory) | pillar: "why does your body do this?" | evidence: learnings hint "daily body moments win" (n=3) + "why do my teeth hurt when I drink cold water" search phrasing; no outlier → exploratory
Scores: cur 9 emo 7 rec 9 nov 8 vis 9 prog 8 pay 8 share 8 | evid 6 | total 72/90 | Runner-up: why mint feels cold (GPT seed, TRPM8; 66, too close to 12 Dec spicy/TRPV1). Dropped: stuffy-nose voice (overlaps 14 Dec nasal + 10 Dec voice), cold pale fingers (borders on Raynaud's, needs diagnosis care).
Hooks: 1) "Ice water hits. Your tooth zings." (symptom on a person, 9) 2) "Your enamel has no nerves. So why does cold hurt?" (contradiction, 8; used as line 2) 3) "That zing isn't the cold touching a nerve." (7) → used 1 (3-word first sentence, frame 0 = the moment itself) | HOOKTEST symptom (odd date): frame 0 = mouth close-up, ice cube resting on a lower tooth that already glows coral, frost drifting
Growth V4: repo rev f672896 (skills 0d2fd41) | experiment HOOKTEST symptom; LEN closed → natural 45.8 s | topic evidence exploratory | 0–2 s ice on tooth + "Ice water hits" | 2–5 s contradiction "enamel has no nerves" as the mouth dissolves into the tooth cutaway (inside view by 3 s, per 13 Dec learning) | payoff: fluid shifts outward in tubules → nerve endings near pulp fire (answered at 35 %, ≤60 %) | editorial hook score 8.5
Applied from 2026-12-14-nasal-cycle: bright, recognisable person-level frame 0 (not a faint outline); every 15–35 s beat changes a visible state (flow, firing, wear, gum line), never only text; captions in a band clear of the focal subject; title names the payoff. Standing 27 Nov rules: one mechanism + one hedge line ("Scientists call this… leading explanation"), no gauges/numbers, doctor line on screen in payoff, labels ≥34 px.
## Script by scene
|0.15|hook|Ice water hits. Your tooth zings.|
|2.74|gap|But enamel has no nerves. So what felt the cold?|
|7.27|inside|Under the enamel sits dentin, packed with microscopic tubes.|
|11.72|fluid|Each tube is filled with fluid, and leads to the nerve-rich pulp.|
|16.03|reveal|Cold makes that fluid shift outward, and the flow sets off nerve endings near the pulp.|
|21.44|zing|Zing. A short, sharp jolt.|
|23.98|theory|Scientists call this the hydrodynamic theory. It's the leading explanation.|
|28.10|why|So why don't all teeth do it?|
|30.63|seal|Normally, enamel on top and gums around the root keep those tubes covered.|
|35.58|open|Wear the enamel down, or let the gums pull back, and the tubes open to the cold.|
|40.75|loop|That zing isn't your enamel feeling cold. It's fluid moving inside your tooth.|
## Visual plan (mouth → tooth section → one tubule → back out; scene code Teeth.tsx)
hook: smile close-up, ice cube on a lower tooth, coral pulse, zing spikes + shake on "zings" | ICE WATER, ZING!
gap: mouth dissolves into a sagittal tooth section (enamel, dentin, pulp, nerve, gum, bone); enamel rims cyan on "enamel"; big "?" on "cold" | ENAMEL NO NERVES → SO WHAT FELT THE COLD?
inside: push into dentin; dentin glows on "dentin", ~40 tubules draw in on "microscopic" | DENTIN, MICROSCOPIC TUBES
fluid: tubules fill with moving fluid dots; pulp + nerve light up on "pulp" | FILLED WITH FLUID, NERVE-RICH PULP
reveal (signature): one tubule zoomed vertical, frost at the outer opening, fluid streams up (outward), the nerve ending at the pulp end flashes and a signal runs down | COLD, FLUID SHIFTS OUTWARD ↑, NERVE ENDING FIRES
zing: pull back to the whole tooth, all tubules flow outward, pulp nerves flash, zing spikes | SHORT · SHARP · JOLT
theory: tooth slides left, 3-step chain COLD → FLUID MOVES → NERVE FIRES lights in turn | HYDRODYNAMIC THEORY, LEADING EXPLANATION
why: two teeth, one zinging, one calm | WHY NOT EVERY TOOTH?, ZING / NO ZING
seal: enamel shell and gum glow; tubule ends capped mint on "covered" | ENAMEL, GUMS, TUBES COVERED
open: cusps wear (coral), gum and bone line slide down the root, exposed tubule ends open (coral rings), cold → firing | ENAMEL WEARS, GUMS PULL BACK, TUBES OPEN TO THE COLD
loop: back to the hook mouth, x-ray of the tooth shows fluid moving | NOT THE ENAMEL → FLUID MOVING INSIDE; on screen "New, lasting or one-tooth pain? Talk to a dentist or doctor."
## Claims (full ledger: claims.json, claims_check OK; c5 "debated" + hedged, rest "established")
- Short, sharp pain to cold from exposed dentin → PMC7409672 (Liu 2020 review) + UAB School of Dentistry patient page
- Enamel has no nerves/cells → UPMC/Pitt (Zaky 2024: "does not contain cells, blood vessels or nerves") + Frontiers fpain.2024.1376564 (Ronan 2024 mini review: "acellular") + ADA MouthHealthy
- Dentin has microscopic fluid-filled tubules leading to the nerve-rich pulp → ADA MouthHealthy + Frontiers 2024 + UPMC
- Cold → outward tubular fluid flow → pulpal nerve terminals at the tubule inlets fire (hydrodynamic, "most widely accepted", challenged by newer evidence) → PMC7409672 + ADA MouthHealthy + Frontiers 2024
- Enamel/gums (cementum) cover dentin; wear/recession exposes tubules → PMC7409672 + Cleveland Clinic + UAB + Frontiers 2024
- On-screen: sensitivity can signal cavity/crack/gum disease → Cleveland Clinic + PMC7409672 + UAB
Accuracy 9/10: tooth drawn as a stylised single-rooted premolar while the hook highlights a lower front tooth; tubule count/size illustrative; nerve tree simplified; the "zing" scene shows an intact-looking tooth firing before the exposure explanation (narration resolves it 10 s later); odontoblast-transduction alternative not shown (kept to one mechanism).
## QC
QC machine: PASS auto 100 | LUFS -14.2 TP -1.2 | beats 10.71/10s max gap 2.0 s | 45.8 s | vs ref wonder-funny-bone: OK
QC creative: hook 8.5 script 8.5 pacing 8.5 animation 8.5 motion 8 camera 8.5 audio 8.5 curiosity 9 readability 8.5 accuracy 9 = 86/100. Renders: 1 → 2 (fluid→reveal and seal→open crossfades briefly stacked HUD labels; labels now fade before the cut).
Weak spots: frame 0 motion is subtle (frost + pulse; the zing lands at 1.6 s); mouth is a flat front view, less depth than BrainFreeze; the tooth section is one set-up for 7 of 11 scenes (states change, scale stays); the doctor line is small (40 px).
## Narration
- gemini-3.8-flash-tts, Kore (1.05) · public/audio/WonderTeeth_vo.wav · 45.78 s · 154.7 wpm incl. pauses (range 150–185), listen_check PASS
- Pronunciation: Whisper small WER 2.5 % ("zing" heard as "bzing", "nerve-rich" as "nerve rich": both fine on listen); "dentin", "hydrodynamic" heard as written; no pron/en.json change; 0 regenerations.
- Voice/music: music 18.2 dB under voice in speech, ducked; final −14.2 LUFS, TP −1.2 dB · subtitle sync: align.py matched 117/118 words
- narration_cost_usd 0.01042 · shared_month_spend_usd 1.44158 · fallback_used false · backend_job_id 20261215T132441-wondersynaps-01a00c7c
- Retention vs pre-Gemini median: pending analytics
## Questions for GPT
1. Symptom-arm frame 0 is a mouth + ice cube with the tooth already glowing. Is the "zing" readable muted in 0–1 s, or should the spikes start on frame 0?
2. The macro single-tubule shot (16–21 s) is the signature. Does it read as "inside the tooth", or does it need a scale cue linking it to the full section?
3. Is the "why not every tooth" turn (28 s) a real second hook, or does the answer at 35 % make the last 10 s feel like an epilogue?
Distribution: vidIQ post 94670e83-6c0d-4ae7-a2b4-73935516929d, requested 18:00 Asia/Jerusalem (16:00 UTC) | TikTok + Instagram: scheduled in vidIQ for 16:00 UTC (not yet on platform) | YouTube qdQYd3pIhKs: upload completed via vidIQ (3rd of today), publishAt 16:00 UTC requested; public status not verified at write time. Metadata: "Send this to…" caption, AI voice + illustrative animation disclosed, TikTok isAiGenerated, YouTube category 27, sources in description; music = Pixabay library track (license per tools/sfx).
Playback audit: 10-still sheet, full-res frame 0, 0–2 s strip at 5 fps, crossfade frames, measured audio; no full real-time playback. Next test: zing spikes on frame 0 for a symptom-arm hook.
MP4: videos/2026-12-15/wonder-teeth-cold.mp4

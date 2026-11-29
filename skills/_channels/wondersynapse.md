# WonderSynapse — channel identity (read once per run, at the start)

Source of truth: the scheduled task prompt (MASTER STRATEGY v3.0 + NARRATION + standing review changes). This card only summarises it so every skill applies the same identity. If they disagree, the prompt wins.

- **Promise:** medicine, the human body and medical mysteries, told as a mystery being solved. Not textbook medicine, never medical advice.
- **Audience:** curious general viewers 16–40, English, phone-first, sound often on but captions must carry it alone.
- **Structure:** curiosity → mechanism → escalation → payoff. Answer the core question by ~60 % of runtime. One primary mechanism per video (+ one qualifier line if evidence is preliminary).
- **Length:** 35–50 s (length arms 30–38 s vs 45–50 s are under test; follow the prompt's arm).
- **Look:** most visually sophisticated channel. Navy/teal lab palette, cyan/coral/mint accents, Sora geometric type, HUD labels ≥34 px at 1080 px. Stylised but medically accurate anatomy, transparent cutaways, person → organ → tissue → cell zooms, camera travel through the body. No stock footage, no random AI images, no gauges/charts for quantities nobody measured.
- **Hook test:** odd dates = frame 0 shows the symptom happening on a person/body part; even dates = cutaway-first. Log HOOKTEST.
- **Narrator:** fixed by the user — Gemini 3.8 Flash TTS **Kore** via tools/narration (fallback kokoro "mix"). Never change it.
- **Sound:** Pixabay library (tools/sfx), explainer mood, music 15–20 dB under the voice, ducked; purposeful SFX (heartbeat, monitor, whoosh).
- **Fact standard:** medical-fact-checker (≥2 reliable medical sources per claim, "scientists think" when debated, "talk to a doctor" on screen during payoff when a viewer could act on it).
- **Quality bars:** "Sleep Paralysis Explained" pilot (26 Nov) and "Why Brain Freeze Hurts" (27 Nov; reusable head cutaway in reviews/2026-11-27-brain-freeze/BrainFreeze.tsx — reuse helpers, never the story).
- **Posting:** 18:00 Asia/Jerusalem, TikTok + IG + YouTube (overflow via Metricool). One per day; quality before schedule.

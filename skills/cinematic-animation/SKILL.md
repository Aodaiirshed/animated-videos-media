---
name: cinematic-animation
description: Plan and build premium, original Remotion animation for the five channels with kit v3 (or the Sahaba engine for Daftar Noor) — real scenes with camera, depth, lighting and motivated motion instead of image-and-zoom slideshows. Use at the storyboard and scene-building stage of every production run, and whenever writing or fixing Remotion scene components, frame 0, transitions, captions or visual identity.
---

# Cinematic animation

The channels compete with millions of AI slideshows. What makes ours worth watching is that every second is a *scene*: something moves for a reason the narration just gave. This skill is the method; the kit is the toolbox.

## 1. Storyboard before code (cheap, catches slideshow thinking early)
For each narration scene write one line:
`scene_id | environment | subject | movement (what changes) | camera | fg/bg layers | lighting | transition in | sync word | caption behaviour`
Rules that make it cinematic:
- **A new visual beat every 1–3 s**, each motivated by a word in the narration (the sync word). A beat is a new element, a reveal, a cut, a camera move starting or a state change — not grain or particles.
- **No image→slow zoom.** At most one push-in per video longer than 3 s, and it must reveal something by its end.
- **Depth on every shot:** at least foreground + subject + background, moving at different speeds (parallax) or lit differently.
- **Frame 0 is the hook image already in motion** — never a fade-in, a title card or a dark/empty frame. The gate checks luma and motion at 0–0.5 s.
- Show, don't caption: text on screen is captions + at most a few labels/stamps. Labels ≥34 px at 1080 px.
- Plan one **signature moment** per video (a cutaway, a match-cut, a reveal stamp) that someone would screenshot.

## Growth V4: creative differentiation
Each beat must add a visible fact, causal step, decision, emotion or clue; decorative motion does not count. Before coding, plan a clear 0–5 s visual sequence and one story-specific signature reveal. Choose the technique that clarifies this story (cutaway, match cut, scale comparison, tactical reconstruction, evidence board or character decision), not a random effect. Reuse helpers, never interchangeable story scenes. Preserve channel visual restrictions; do not force cuts during a meaningful reveal. Check mobile safe areas and readable text against actual rendered frames.

## v5 visual rules (Dec 2026; evidence in docs/growth-v5.md)
Frame 0 must pass the shorts-retention v5 gate; these rules make the rest of the video earn the stay.
- **Faces that feel.** Human characters get a rig with eyes, brows and mouth, ≥6 expressions (calm, pain, shock, fear, relief, joy), blinks and head turns. No round-head stick figures or blank mannequins in story beats. Daftar Noor keeps its no-people rule.
- **Framing.** Wide → medium → extreme close-up, never the same framing twice in a row; ≥40 % close-ups; the subject fills 50–70 % of the frame.
- **Light and colour.** Frame 0 lit and high-contrast, never a navy/black frame 0; choose a key colour per video so consecutive videos don't look alike; the channel's type and signature devices carry its identity.
- **Text diet.** ≤1 label per beat, ≥60 px, no leader lines; only the hook words in the first 2 s.
- **A wow beat about every 10 s:** x-ray or peel-away reveal, scale comparison, match cut, freeze-frame + zoom punch, split screen.
- **Motion that hits:** spring easing with slight overshoot, a 2–4-frame shake on impacts, whip transitions on the SFX, slow motion on the key moment; a hit on frame 0, a riser into each reveal, 0.3 s of silence before the payoff line.
- **Check:** compare the 0.0/1.0/2.0 s stills with the channel's last 7 frame 0s (reviews/*/sheet.png) and log `FRAME0: subject %, words, key colour` in brief.md.

## 2. Build with kit v3 (`kit-v3.tgz` → `kitv3/`)
- `src/lib.tsx` helpers: `Scenes` (word-timed scene sequencing with crossfade), `Cam` (camera move: from/to, x, y, rot), `Particles`, `Grain`, `Vignette`, `Captions` (word-synced, `rtl` for Arabic), `lerp`, `ease`/`inOut`, `wordTime`/`sceneFrom`/`localF` to sync motion to a spoken word.
- Channel scene files are style references: `Wonder.tsx`, `Foot.tsx`, `Hist.tsx`, `Noor.tsx`. Reuse helpers, palettes and type; **write new scene components for each story** — never reuse an earlier episode's scenes as the visual story.
- **v5 characters and hooks (use them for people):** copy `tools/components/v5/{Face,Cast,Hook,fx}.tsx` into `kitv3/src/v5/` — `Face` (10 expressions, blink, talk, gaze, rim light), `Figure` + `poses` (body rig with clothes; same pose angles as the old stick figure), `HookTitle`, `ChoiceBeat`, `Hit`/`Flash`/`KeyLight`/`whip`. Usage and per-channel notes: `tools/components/v5/README.md`.
- Register only the new composition in `Root.tsx` — and remove the pilot imports there: they import `public/audio/*_scenes.json` files that are not shipped in kit-v3.tgz, so bundling fails otherwise (found in the 29 Nov dry run).
- `scripts/align.py` transcribes in Arabic only when the key is literally `noor` (`lang = "ar" if key == "noor"`): for any other Arabic key it matches 0 words. Copy `<key>_vo.wav`/`<key>_scenes.json` to `noor_*`, align, copy back (29 Nov dry run).
- Paths in the kit scripts are hard-coded to `/home/claude/studio` (audio) and `/home/claude/out` (mix): extract the kit there or symlink it.
- Bundle once (`npx remotion bundle src/index.ts --out-dir build`) and point `still`/`render` at `build` — each re-bundle costs ~30 s.
- Remotion correctness: drive all motion from `useCurrentFrame()` + `interpolate`/`spring`; CSS transitions/animations and Tailwind animation classes don't render. Use `fps` from `useVideoConfig()`. Arabic: `dir="rtl"`, animate words not letters (letter boxes break joining).
- Deeper Remotion topics (transitions, light leaks, motion blur, audio, Arabic text, timing): fetch the pinned official Remotion skills once per session with `bash tools/skills/fetch_remotion_skills.sh` and read only the one file you need from the list it prints. Don't load the whole set.

## 3. Preview, then render
1. Render key stills (frame 0, each scene's sync frame, the signature moment) one at a time: `npx remotion still src/index.ts <comp> out/f<N>.png --frame=<N>`. Look at them — including whether any two labels/stamps overlap or touch the frame edge (qc_gate can't see that; it caused the Historical Mysteries dry run's readability fail). Fix there — a still costs seconds, a re-render minutes.
2. Full render: `npx remotion render src/index.ts <comp> out.mp4 --muted --concurrency=1`, mux with the mix, then run video-quality-control. **Never `--concurrency=2`** on this box: parallel Chrome tabs sometimes capture a frame as a grid of small copies of the screen (a one-frame "overlapping screens" flash the user saw in the 2 and 3 Dec Daftar Noor reels). 1 is just as fast here; qc_gate's `no_tiled_glitch_frames` HARD gate catches any that slip through.

## 4. Channel identity
Read only `references/<channel>.md` — palette, type, signature devices and what each channel must never look like. Channels must not look alike: if a frame could belong to another channel, it is off-identity.

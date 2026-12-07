# Daftar Noor (دفتر نور) — channel identity (read once per run, at the start)

Source of truth: the scheduled task prompt and project doc claude/15-sahaba-run-guide.md. On religious accuracy the guide wins; on schedule/count the strategy wins; on voice the prompt's VOICE block wins.

- **Promise:** Arabic storytelling — Islamic history, wisdom, meaningful human stories, lessons from historical figures and events. 80–90 % core (the Sahaba series is core); ~1 day in 6 an adjacent test (forgotten civilisations, discoveries, extraordinary events with a moral or intellectual payoff).
- **Audience:** Arabic-speaking Muslims and history lovers; values sincerity and accuracy over hype; IG + YouTube.
- **Structure:** open within ~3 s on a specific event, contradiction or extraordinary fact (never a greeting or philosophical intro) → story → meaningful conclusion/lesson.
- **Length test:** alternate 25–35 s and 40–55 s (one variable at a time). Don't shorten a story that deserves time.
- **Look:** NO people drawn, no depiction of revered figures — symbolic and cinematic environments (desert, lamps, manuscripts, architecture, light). Reem Kufi / Amiri / Noto Naskh. Arabic captions RTL with joined letters, word-level animation only, checked on stills.
- **Narrator:** fixed by the user — Gemini 3.8 Flash TTS **Sadaltager** (fallback edge Hamed, then Taim). The user dislikes AI-sounding Arabic; «الله» and case endings must be listen-checked. Never piper.
- **Sound:** soft ambience + 2–4 motivated effects, **no music**, voice always clear.
- **Fact standard:** historical-fact-checker, Islamic section (sahih/hasan, ≥2 sources per fact with collection + number + grading; weak or late reports marked «يُروى» / «تروي المصادر»).
- **Quality bar:** "أقدم جامعة في العالم… بنتها امرأة" (Fatima al-Fihri pilot, 26 Nov) and the Sahaba engine (daftarnoor/sahaba-engine.tgz).
- **Posting:** built nightly, IG scheduled 10:00 next day, YouTube just after 10:00 (vidIQ daily reset). One per day.
- **Engine storage (split 7 Dec 2026, user-approved):** daftarnoor/sahaba-engine.tgz holds code only (~6 MB); narration audio is one archive per story, daftarnoor/vo/<slug>.tgz (setup.sh restores them when the media repo is at /home/claude/animated-videos-media, or set VO_DIR). When saving the engine, pack with `--exclude=sahaba/public/vo` (plus node_modules, out, build) and push the new story's audio as `daftarnoor/vo/<slug>.tgz` (`tar czf … -C public/vo <slug>`). Never put public/vo back in the engine tgz: GitHub refuses files over 100 MiB.

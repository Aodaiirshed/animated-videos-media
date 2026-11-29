---
name: arabic-storytelling
description: Natural, elegant Arabic storytelling for Daftar Noor (دفتر نور) — الفصحى المبسطة scripts that sound human, open on a specific event within 3 seconds, use selective tashkeel for correct narration, and render as joined RTL captions. Use for every Daftar Noor script, hook, caption, title or Arabic on-screen text, and whenever Arabic narration sounds robotic, mispronounces «الله» or case endings, or Arabic text breaks on screen.
---

# Arabic storytelling (Daftar Noor)

The audience hears in the first sentence whether the Arabic is human or machine-made, and the user has rejected AI-sounding Arabic more than once. The bar is a gifted storyteller speaking simplified classical Arabic — warm, clear, unhurried, never a news anchor and never a sermon.

## 1. Language
- الفصحى المبسطة: short sentences, common vocabulary, verbs early, concrete nouns. Avoid calques from English ("قام بـ…" chains, «في الواقع» fillers, «هل تعلم أن»).
- Write it in Arabic from the start; never translate an English draft line by line. Read it aloud in your head: if a sentence needs a breath in the middle, split it.
- Honorifics as the audience expects (ﷺ, رضي الله عنه/عنها) — on screen; in narration keep them but don't let them stack up in one breath.
- Weak or late reports: «يُروى أنّ…», «تروي المصادر…» — never stated as fact (see historical-fact-checker/islamic).

## 2. Story shape (see shorts-retention for the general rules)
- Open within ~3 s on a specific event, contradiction or extraordinary fact — a person in a moment, not a topic. Example opening shape: «رجلٌ أعطى كلَّ مالِه… في يومٍ واحد».
- Then the minimum context (who, when, where) in one or two lines, the turn, and one warm closing lesson sentence — the lesson is earned by the story, not preached.
- Length arm comes from the prompt (25–35 s or 40–55 s).

## 3. Tashkeel for the narrator (selective, not full)
Add تشكيل only where it changes or fixes pronunciation: names (أُبَيّ، جُلَيْبِيب), «الله» in positions where the TTS drifts, case endings that change meaning, passive verbs (قُتِلَ، دُفِنَ), and numbers written as words. Full diacritisation makes Gemini sound stilted. Put repeat fixes in `tools/narration/pron/ar.json` (engine:gemini section if Gemini-only) rather than in every script. Then narration-director's listen_check verifies names and «الله».

## 4. On-screen Arabic
- Captions: `dir="rtl"`, word-level animation (never per-letter — it breaks joining), Noto Naskh/Amiri, ≥54 px, dark band behind on bright scenes. kit `Captions` has `rtl`.
- Check stills at full resolution for: joined letters, correct word order (bidi), tashkeel not clipped by line height, Latin/digits not reversed.
- `python3 skills/arabic-storytelling/scripts/arabic_lint.py lines.json` flags banned openers, missing «يُروى» markers next to words like "قيل", over-diacritised lines (>35 % of letters marked), Latin letters in narration, and digits that should be words.

## 5. Visual rules (non-negotiable)
No people drawn, no depiction of the Prophet ﷺ, Sahaba or revered figures: symbolic environments, light, objects, architecture. No music — ambience and 2–4 motivated effects.

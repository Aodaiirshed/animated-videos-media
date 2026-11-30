# Historical Mysteries — channel identity (read once per run, at the start)

Source of truth: the scheduled task prompt and project doc history/channel-bible.md. If this card disagrees, they win.

- **Promise:** "There is something about history you probably don't know." Unsolved identities, lost expeditions, disappearances, archaeological mysteries, strange documents, lost cities, unexplained events, debated events, famous stories with a hidden truth.
- **Audience:** English-speaking history/mystery viewers on YouTube Shorts only. The user uploads himself from a ready-to-paste pack.
- **Structure:** hook → information gap → partial answer → escalation → new question → payoff, ending on the unresolved question. Label everything confirmed / theory / disputed / legend.
- **Length:** script 110–135 words, ~40–50 s.
- **Look:** atmospheric, cinematic, archaeological — amber/ice/fog palette, Cinzel/Garamond, maps, old documents, artifact close-ups, layered environments, fog, dust, fire light, silhouettes. Distinct from WonderSynapse's futuristic HUD. Captions need a dark band on light backgrounds. A new beat every 1–3 s; no long single slow push-ins (the 26 Nov Ötzi pilot holds one shot ~8 s at 6–14 s: don't repeat that).
- **Narrator:** fixed by the user — Gemini 3.8 Flash TTS **Orus** only (never Algenib). **155–170 wpm** over the whole narration including pauses; pauses ≤0.4 s (≤0.6 s before the final question). Fallback kokoro bm_lewis.
- **Sound:** Pixabay documentary/suspense bed under the voice.
- **Fact standard:** historical-fact-checker, history section (check whether the mystery was solved or changed in the last 2 years; preprints = "not yet peer-reviewed").
- **Quality bar:** Ötzi pilot (26 Nov, kit-v3 src/Hist.tsx) and the Franklin jawbone video (28 Nov).
- **Delivery:** finished MP4 + YouTube pack by ~21:00 Asia/Jerusalem; nothing posted by Claude.
- **Format test (user, 30 Nov 2026):** MYSTERY and GUESSWHO ("guess the historical figure", name revealed on the last spoken word) alternate daily from 1 Dec. Topics "mix freely" across core + adjacent pillars. Spec, idea bank and logging: docs/historical-mysteries/format-test.md.

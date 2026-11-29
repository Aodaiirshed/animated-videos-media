Channel: Historical Mysteries
# hm-voynich · 29 Nov 2026 · "The Voynich Manuscript: 600 Years and Nobody Can Read It"
MP4: videos/2026-11-29/hm-voynich.mp4 (1080×1920, 30 fps, 49.2 s, −14.7 LUFS, TP −1.4). Kit v3, new scene file src/Voy.tsx (10 new scenes). Music px_unsolved-story-documentary-music (Pixabay), ducked; procedural SFX.
Topic score 8.7/10: curiosity 10, emotion 7, recognition 9, novelty 8 (2024 folio-1r scans, 2025 Naibbe study), visuals 10 (pages, script, scans), progression 9, payoff 8, shares 9. Pillar: strange documents (unsolved). Project docs unreachable again; backlog not read. Used so far: Ötzi (26 Nov), Franklin (28 Nov).
Hooks: (1) "No one alive can read a single word of this book." ← USED (2.6 s; page + magnifier + title on screen at frame 0) (2) "In 2024, scans of a 600-year-old book revealed someone tried to crack it in the 1660s." (3) "Codebreakers have tried for a century. This book still hasn't given up one word."
GPT review applied: clue on screen at 0 s, hook ≤4 s (2.6 s, was 8.2), every reconstruction tagged "illustrative", theory/peer-review labels on screen, primary paper (DOI) cited.
## Script by scene (s)
0.0 hook: "No one alive can read a single word of this book." parchment + magnifier, title, UNREADABLE stamp
3.2 pages: "It's the Voynich Manuscript, 600 years old. About 240 pages, in a script nobody has ever cracked." book, year counter, pages flip, ~240
9.9 art: "Imaginary plants. Unknown stars. Women bathing in green pools." plant draws on, star wheel turns, bathing pool
14.4 carbon: "Radiocarbon tests date its calfskin pages to the early 1400s." vellum under scan beam, 2026→c.1425
19.1 tries: "Codebreakers have attacked it for a century. Every claimed solution has failed." pinned claims, red string, FAILED x4
23.5 scan: "Then, in 2024, a scholar studying scans of page one spotted something faded." UV/IR sweep reveals margin columns
28.9 columns: "Three hidden columns. Two Roman alphabets, and the book's own symbols." A→Z / symbols / shifted +1
33.1 marci: "She thinks a Prague doctor who owned it in the 1660s was trying to break the code." Prague skyline → candlelit writer, THEORY tag
37.9 cipher: "And in 2025, a study showed a historically plausible cipher can make text strikingly like it." Latin chopped into 1–2-letter chunks → glyphs
43.7 question: "So is it a lost language, a secret code... or a beautiful fake?" closed book, fog, STILL UNREAD
## Claims → source → label
- ~600 years; vellum radiocarbon-dated early 15th c. ("ca. 1425", Davis) → https://www.history.com/articles/voynich-manuscript-mystery , https://www.medievalists.net/2024/09/hidden-secrets-of-the-voynich-manuscript-revealed-through-cutting-edge-scans/ → confirmed
- About 240 pages (sources say 230–240) → https://www.theartnewspaper.com/2025/05/05/the-voynich-manuscript-revealed-five-things-you-probably-did-not-know-about-the-medieval-masterpiece → confirmed (approx., said "about")
- Plants partly imaginary, unrecognisable constellations, women bathing in green pools → History.com (above) → confirmed (description)
- Never deciphered; all claimed solutions failed (incl. 2026 Zenodo self-published claims, none accepted) → History.com; IFLScience Dec 2025 "remains uncracked" → confirmed
- 2024: Lisa Fagin Davis, multispectral images (taken 2014, Lazarus Project) of folio 1r show three added columns: Roman alphabet, Voynich characters, alphabet offset by one → https://www.theartnewspaper.com/2024/09/25/voynich-manuscript-scans-reveal-early-decoding-attempt → confirmed
- Columns written by Johannes Marcus Marci (owner 1662–1665), possibly a decoding attempt → same → THEORY (handwriting match; labelled on screen)
- 2025 Naibbe cipher, peer-reviewed, Cryptologia: historically plausible cipher makes Voynich-like text; not a decipherment → https://doi.org/10.1080/01611194.2025.2566408 , https://www.iflscience.com/is-this-how-the-voynich-manuscript-was-made-a-new-cipher-offers-fascinating-clues-81786 → confirmed (study exists); "it's a cipher" = theory
- Lost language / code / fake → open question (all three remain hypotheses)
- Not used (unverified in fetched sources): Rudolf II 600-coin purchase (sources say "appears"), dice/cards detail of the Naibbe method, Horčický signature.
## QC (target ≥85): 86
hook 8.5 · story/structure 9 · visuals 8.5 · motion 8 · captions 9 · audio 8.5 · accuracy 9 · payoff/question 8.5 · identity 9 · shareability 8.5. blackdetect/freezedetect clean; frame 0 not faded (title + magnifier + page lit at frame 0).
## Weak spots
- Script and pages are invented glyphs (illustrative), not real folio images; real Beinecke scans would be more authentic.
- Cipher scene is typographic; less cinematic than the rest. Marci silhouette is simple.
- No real named "payoff" fact as sharp as Franklin's DNA; the ending relies on the open question.
## Narration
- Model + voice: gemini-3.8-flash-tts · Orus (speed 1.1), GitHub Actions backend, job 20261129T172852-historicalmy-baac5877
- Audio: public/audio/voy_vo.wav (+ voy_vo_master.wav as mix stem); 47.95 s
- Pace: 134 words ÷ 47.95 s × 60 = 168 wpm overall incl. pauses (tool's own figure 183.6 counts spoken numerals as words). Pauses 0.4 s, 0.6 s before the question. 2 regenerations: #1 172 wpm (too fast) → longer pauses; #2 added "the Voynich Manuscript" to name the topic aloud.
- Pronunciation: faster-whisper transcript matches script (Voynich, Radiocarbon, Prague, 1660s, 2024, 2025 all correct); Whisper heard "claimed" as "claim" (soft -ed, not a mispronunciation). No pron/en.json change.
- Voice/music balance: music ~15–20 dB under voice, ducked during speech; final mix −14.7 LUFS, TP −1.4 dB.
- Subtitle sync: word-synced from Whisper timestamps (125/134 matched; spelled numbers merged to 600 / 240 / 1400s).
- narration_cost_usd 0.0101 (this job; 3 jobs today ≈ $0.031) · shared_month_spend_usd 0.152 of $6 · fallback_used: false
- Retention vs pre-Gemini median: pending user analytics.
## Questions for GPT
1. Is "No one alive can read a single word of this book" a stronger 0–3 s hook than a dated-news hook ("In 2024, scans revealed…")?
2. Does the shifted-alphabet reveal land as a payoff for a general audience, or is it too technical without a clear "so what"?
3. Would real public-domain Beinecke folio images (with credit) beat the invented-glyph reconstructions for trust and retention?

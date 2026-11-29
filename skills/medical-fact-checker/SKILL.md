---
name: medical-fact-checker
description: Strict fact-checking of medical and human-body claims for WonderSynapse — narration, on-screen labels AND what the animation implies. Use before narration is generated and again on the rendered stills, for any script about anatomy, physiology, symptoms, diseases, neuroscience or "what happens inside your body", and whenever a GPT review or viewer questions a medical claim.
---

# Medical fact-checker

A wrong medical claim costs more than a weak hook: it costs trust, and on health topics platforms down-rank misinformation. Accuracy is a hard QC gate (<9 = fail), and it is scored on what the visuals imply too, not only on the hedged narration.

## 1. Build the claims ledger (claims.json)
Every factual statement in the narration, every on-screen label and every visual claim (an arrow showing a nerve path, an organ position, a cell type) becomes one entry:
```json
{"id": "c3", "text": "The ulnar nerve runs in a groove behind the elbow with little padding",
 "where": "narration|label|visual", "scene": "s4",
 "label": "established|debated|preliminary",
 "sources": [{"url": "https://www.ncbi.nlm.nih.gov/books/…", "type": "review|textbook|guideline|primary-study|institution",
              "study_type": "systematic review", "sample": "n/a", "year": 2023, "supports": "exact sentence or table it supports"}]}
```
Run `python3 skills/medical-fact-checker/scripts/claims_check.py claims.json --kind medical` — it fails if any claim has fewer than 2 independent sources (different domains), a source without a URL or support note, a "preliminary" claim without a hedge word in its text, or a dose/treatment instruction.

## 2. Source hierarchy (use the highest you can reach)
1. Systematic reviews / StatPearls / NCBI Bookshelf textbooks, clinical guidelines (NICE, WHO).
2. Institutional patient pages: NIH/NLM MedlinePlus, Mayo Clinic, Cleveland Clinic, NHS, university medical centres.
3. Individual peer-reviewed studies — give study type and sample size; one small study alone never supports an "is" statement.
Never: content farms, wellness blogs, AI summaries, Wikipedia as a final source (fine as a pointer to its references), preprints presented as settled ("not yet peer-reviewed").

## 3. Language rules
- Debated mechanism → "scientists think", "one leading idea is". Preliminary → name it once, one qualifier line, not a scene.
- No numbers that weren't measured (no gauges/percentages for vibes). Every number in a label needs a source in the ledger.
- Never medical advice: no doses, treatments, diagnoses or "you should". Where a viewer could act on it, "talk to a doctor" goes on screen during the payoff.
- Never present an AI or animated character as a doctor.

## 4. Visual accuracy pass (on stills, after the preview renders)
Check left/right sides, nerve and vessel paths, organ positions and scale, cell types and colours-as-labels. Any visual that implies a claim must match a ledger entry. A beautiful but wrong cutaway is a fail.

## 5. Output for brief.md
`claim → direct source URL + study type/sample size` per line (the prompt's format), and `Accuracy: n/10` with the reason. Keep claims.json with the review pack so GPT can audit it.

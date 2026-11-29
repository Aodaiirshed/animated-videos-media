---
name: historical-fact-checker
description: Strict fact-checking for history, football and Islamic-history scripts (Historical Mysteries, SecretFootFiles, Daftar Noor) — every line traced to reliable sources and labelled confirmed / theory / disputed / legend, quotes verified word-for-word, hadith with collection, number and grading. Use before narration is generated and on the rendered stills, and whenever a date, name, quote, transfer, narration or "solved" status is in doubt.
---

# Historical fact-checker

Three channels, three evidence cultures, one rule: never invent facts, quotes, numbers or sources, and say how sure we are. Accuracy <9 is a hard QC fail.

## 1. Claims ledger
Same `claims.json` format as medical-fact-checker (id, text, where = narration|label|visual, scene, label, sources[{url, type, supports, …}]). Validate:
```
python3 skills/medical-fact-checker/scripts/claims_check.py claims.json --kind history|football|islamic
```
It enforces ≥2 independent sources per claim, labels, hedged wording for theory/disputed/legend, who+when for quotes, and collection+number+sahih/hasan grading for hadith. It checks structure; you still have to read the sources.

## 2. Read only the section for your channel
- **Historical Mysteries → `references/history.md`**
- **SecretFootFiles → `references/football.md`**
- **Daftar Noor → `references/islamic.md`** (the run guide claude/15-sahaba-run-guide.md wins on religious accuracy)

## 3. Always
- **Recency check:** search "<topic> 2025", "<topic> 2026", "new study" — mysteries get solved, records get broken, transfers get re-reported. A changed status is often the better hook, but only with a peer-reviewed or primary source; preprints are "not yet peer-reviewed".
- **Visual implication:** a map, date stamp, shirt number, scoreboard or building on screen is a claim. Check it against the ledger on the preview stills (wrong era architecture, wrong number, wrong flag).
- **Cache research:** append verified sources to the channel's research cache (history/research-cache.md for Historical Mysteries) so tomorrow's run doesn't pay to find them again.

## 4. Output for brief.md
`claim → direct source URL + label` (Daftar Noor: collection, number, grading), plus `Accuracy: n/10` and any claim you softened or cut and why.

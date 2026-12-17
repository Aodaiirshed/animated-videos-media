---
name: viral-topic-research
description: Evidence-based topic selection for the five short-form channels (WonderSynapse, SecretFootFiles, Daftar Noor, Historical Mysteries). Use at the topic-picking stage of every daily production run, and whenever choosing, scoring or comparing video ideas, backlog entries or competitor outliers — even if the request just says "pick today's topic".
---

# Viral topic research

Goal: pick the one topic most likely to hold and spread *on this channel*, with the evidence written down, in a few minutes and few tokens. A strong topic is the cheapest retention gain there is; a weak one cannot be rescued by animation.

## Inputs (read only what exists; never invent)
1. The channel card `skills/_channels/<channel>.md` (identity, pillars).
2. The channel's used-topics list from the prompt (topics-covered.md, used-players.md, topic-backlog.md "Used topics", 16-sahaba-log.md) — so nothing repeats.
3. `skills/analytics-learning/learnings/<channel>.json` if present — what the channel's real numbers say (winning pillars, hooks, lengths). Treat entries with `n < 6` as hints, not rules.
4. The newest competitor scan (project doc channel/competitor-outliers.md, written by the weekly review). Daily runs do **not** rescan competitors — that costs tokens and the weekly task owns it.
5. `references/<channel>.md` in this skill for the channel's evidence sources and red lines.

## Method
1. **Generate 5–8 candidates** from evidence, not imagination: competitor outliers (≥3× their channel median) re-angled for *our* channel; backlog entries; questions viewers asked in comments; recurring search phrasing (WebSearch suggestions are free). Write one line of evidence per candidate (where the demand signal came from). A candidate with no evidence line can still enter, but mark it `evidence: none` and it loses ties.
2. **Gate** each candidate before scoring: on-pillar for the channel; not used before; facts checkable with ≥2 reliable sources (quick search — if you can't find two in a minute or two, drop it); visually filmable with our original animation (no footage needed); within the channel's red lines.
3. **Score 0–10** on the 8 criteria the prompts use: curiosity, emotional power, recognition, novelty, visual potential, story progression, payoff, shareability. Add **evidence strength** (0–10) as a ninth column — it breaks ties and is the one that compounds learning — and, from v5 (Dec 2026), **stakes** (0–10: danger, money, pride, loss or a record) as a tenth. A topic under 5 on stakes needs an exceptional frame-0 picture to be picked.
4. **Pick** the highest total; if two are within 3 points, prefer the one with stronger evidence, then the one whose pillar the learnings file says is under-tested.
5. **Hook seed:** for the winner, note the single most surprising *verifiable* fact — shorts-retention builds the hooks from it.

## Output (paste into brief.md as "Topic score")
```
Topic: <title>  | pillar: <pillar> | slot: core|adjacent (Daftar Noor) | evidence: <source, e.g. outlier 4.1x on @chan, 2.3M views>
Scores: cur 9 emo 7 rec 8 nov 8 vis 9 prog 8 pay 9 share 8 | evid 7 | stakes 7 | total 80/100
Runner-up: <title> (total, why it lost)
Hook seed: <one verifiable fact>
```

## Growth V4 — evidence before production
- At selection, use the current channel learnings + latest competitor scan, or mark the missing input and fall back to the repo/known topic log. Do not invent a scan. If the leading topic has no demand evidence, prefer a strong sourced candidate; if none exists, label the choice an exploratory test and state why. Claim verification is not demand verification.
- Compare public outliers with ordinary posts by similar creators, not celebrity-scale raw views. Track source, date, relevant audience and whether the actual opening was viewed. Do not copy wording or footage. Weekly reviewer refreshes the bank using free sources; daily runs use it, without duplicated research or paid credits.
- For top two candidates articulate the viewer's existing question, visual proof, reason to share and exact payoff; prefer the one that makes a compelling promise in the first frame. Existing channel pillars and assigned experiment arms stay in force.

## Why the rules
- One-line evidence per candidate keeps the choice auditable by GPT reviews and the weekly analytics pass; otherwise we can never learn which signal predicted performance.
- The fact gate comes before scoring because an unverifiable topic wastes the whole run later at fact-check time.
- Never present engagement numbers you didn't see. If a source gave no numbers, write "n/a".

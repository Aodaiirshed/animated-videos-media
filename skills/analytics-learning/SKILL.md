---
name: analytics-learning
description: Turn real channel analytics from Windsor (TikTok, Instagram, YouTube) into tested learnings the daily runs can use — baselines, 48-hour and D7 comparisons, drop-off diagnosis, A/B arm verdicts with sample-size discipline, and a compact per-channel learnings file. Use in the weekly growth review, any 48-hour pilot/test check, and whenever someone asks what is working, why a video underperformed, or whether a test has a winner.
---

# Analytics learning

The channels only get better if each week's numbers change next week's videos — and only if we don't fool ourselves with one lucky post. Two rules above everything: **never invent a number** ("n/a" when missing) and **change one variable at a time**.

## 1. Pull (free only)
Windsor `get_data` for tiktok_organic, instagram, youtube on each connected account (the weekly prompt lists them): per video views, viewed-vs-swiped (skip), avg watch time, % viewed, retention drop-off where available, likes, comments, shares, saves, follows, traffic source. No vidIQ credits. Known gaps (29 Nov): YouTube per-video data lags ~3 days; Daftar Noor YouTube isn't in Windsor; IG has no per-reel follows. Write those as n/a, don't estimate.

## 2. Compute (script, not prose arithmetic)
Save rows to CSV (columns in `references/metrics.md`), then:
```
python3 skills/analytics-learning/scripts/analyze.py metrics.csv --baseline-days 14 --age-window D7 [--arm-col LEN|HOOKTEST|TYPE] --out report.json
```
It gives per-channel/platform medians, each video vs its account's prior-14-day median, per-arm comparisons with n, and a verdict per test using the decision rule below. Use its numbers in the log; don't re-derive them by hand.

For Growth V4, add `snapshot_age_hours` to each row and run separate reports with `--age-window 48h` or `--age-window D7`. This filters to 48±6 or 168±24 hours and deduplicates by channel/platform/video. Do not treat a current cumulative metric as a historical snapshot. Capture actual timestamps; if age or metric is unavailable, mark n/a and exclude from matched tests. No evidence of age matching = exploratory only. Keep platform metric definitions separate; do not mix raw Shorts views with engaged views. Record metric denominators and traffic-source changes. Keep existing assigned test arms, complete them before adding new tests; sample rules are heuristic, not statistical proof. Check retention and share/follow guardrails before proposing a winner. Do not change strategy without owner approval.

## 3. Diagnose by where people left
- High skip / big 0–1 s drop → frame 0 or first line (shorts-retention §1, cinematic-animation frame-0 rules).
- Mid-video bleed → pacing or visual sameness (check the qc_gate beat gaps for that video).
- Good retention, low reach → topic or packaging (title/caption/first frame as thumbnail); check sample size first.
- Watched but no follows/shares → identity or payoff.
Also compare the QC auto score and creative score with D7 performance once ≥10 scored videos exist — if they don't track, the QC rubric needs changing, not the videos.

## 4. Decision rule for tests (encoded in analyze.py)
- n < 3 per arm → `hint` (log it, change nothing).
- 3 ≤ n < 6 per arm and the median gap on the primary metric ≥15 % relative with no overlap of arm ranges → `lean`.
- n ≥ 6 per arm and gap ≥10 % → `decided`. Strategy-level changes still go to the user as proposals.
Name confounders every time (topic recognition, day, platform distribution shifts like the TikTok drop from 25 Nov).

## 5. Write learnings the daily runs read
Update `skills/analytics-learning/learnings/<channel>.json` (≤25 entries; replace superseded ones; keep `n`, `status`, `metric`, `date`, `source`). Daily runs load only their channel's file at the topic and script stages — so write each entry as one actionable sentence. The narrative still goes in channel/autopilot-log.md "Learnings" as the weekly prompt says.

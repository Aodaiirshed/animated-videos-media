# Growth System V4 — 2026-12-04
## Operating agreement
GPT owns creative growth reviews, free competitor/topic research and analytics; Claude owns production, facts, QC and approved delivery. The owner decides strategic changes. Use existing daily/weekly tasks and GitHub review loop, not additional jobs or duplicate reviews. Keep approved narrator configs, music restrictions, budgets, hard QC, publishing frequency/times and manual publishing for Historical Mysteries and Money Trap. No paid vidIQ credits, no automated Money Trap publishing.

## What changed
- Money Trap (moneytrap / money-trap-ar) now resolves through the same skill registry with channel-specific script, topic, visual, narration and consumer evidence references. Existing profile is unchanged.
- Topic selection records demand evidence, not just claim evidence; missing evidence marks exploratory selection. Free weekly competitor scan compares outliers and ordinary posts; inspect actual openings if accessible; log URL/date and uncertainty.
- Retention skill scores distinct openings and plans seconds 0–5; evidence and payoff must match. Use unique story-specific scenes, not repetitive templates or decorative motion.
- Review pack records skill revision, hook concept/visual and 2–5s beat, experiment arm, exact payoff, actual delivery status/time/ID, and playback coverage. Keep original brief/reply/ledger immutable.
- Machine QC and editorial scores remain distinct from measured growth. No relaxation of hard gates.
- Analytics script now accepts --age-window 48h or D7 with snapshot_age_hours, rejects unknown/out-of-window ages for matched comparisons, and deduplicates video observations. Legacy unfiltered output is exploratory unless ages were matched externally. Continue existing experiments before introducing new arms; evaluate only comparable platform/channel cohorts. No inference from missing data.
- Platform titles/captions/cover match the promise; verify publication rather than trusting scheduler acceptance. Avoid double-posts and respect rights/disclosure rules.

## Rollout checks for next production run
1. Pull current main, run python3 tools/skills_router.py --check, then --plan for the current channel. Verify references and token budget; if a test fails, report and fall back to safe approved defaults rather than disabling gates.
2. Run python3 tools/tests/test_skills.py --fast and bash tools/test_review_loop.sh when environment supports them. Do not claim pass without output; run full regression before modifying renderer/QC code.
3. Check Money Trap specifically: router recognizes moneytrap, approved Sadaltager remains unchanged, no music, deliver file only. Historical Mysteries remains manual. If external scheduled prompts don't load the router, report the exact workflow; do not change the owner-approved publishing arrangements.
4. Next review pack includes current skill commit SHA and new V4 fields. GPT's existing scheduled daily audit writes only new gpt.md per pack and verifies later reply/skill SHA.
5. Verify actual connected analytics per channel/platform, and owner authorization for missing accounts. Obtain missing private data only with owner-approved connection or manual exports; don't infer metrics from public views.
6. Weekly review: 48h/D7 snapshots, one active comparison per comparable cohort where feasible, sample sizes and confounders. Compare QC subscores with outcomes after enough scored posts. Proposed strategic changes go to owner; no automatic channel pivots or frequency increases.

## Verification at rollout
GitHub readback confirmed all five registry channel IDs, six newly added Money Trap references/learnings, existing Money Trap profile/manual delivery and approved voice, and changed hook/analytics/review files. Full Python/renderer tests and live Claude adoption are not yet verified. Some analytics connections are missing; no paid credits were spent. The existing GPT daily audit was updated to use automatic GitHub handoff and verify uptake without asking the owner to relay every instruction.

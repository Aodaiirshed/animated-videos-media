# Project skills (Claude Agent Skills, SKILL.md format)

Channel-aware skills for the five-channel production system. Version-controlled here so that **every
scheduled run gets the same skills from git**, independent of what is installed in any one chat session.

| skill | stage | what it adds (measurable part) |
|---|---|---|
| viral-topic-research | topic | evidence-scored topic pick (9-column score incl. evidence) |
| shorts-retention | script | best-of-3 hooks, structure; `scripts/script_lint.py` |
| arabic-storytelling | script (Daftar Noor only) | natural MSA, selective tashkeel, RTL; `scripts/arabic_lint.py` |
| medical-fact-checker | factcheck (WonderSynapse) | claims ledger; `scripts/claims_check.py` |
| historical-fact-checker | factcheck (other four) | history / football / islamic / consumer sections; same validator |
| narration-director | narration | direction for the approved voices; `scripts/listen_check.py` (wpm + Whisper names) |
| cinematic-animation | animation | scene spec, beat cadence, kit v3 usage, pinned Remotion docs |
| video-quality-control | qc | `scripts/qc_gate.py` on real frames/audio + Standard v3 score + regression vs reference |
| gpt-feedback-loop | review, publish | the existing loop as a procedure + reply/brief templates |
| analytics-learning | weekly | `scripts/analyze.py` (baselines, arm verdicts), `learnings/<channel>.json` |
| token-budget-manager | start | the router, caching and surgical-reading rules |
| vendor/verification-before-completion | qc | (obra/superpowers, MIT) evidence before "done" |
| vendor/systematic-debugging | debug | (obra/superpowers, MIT) only when something breaks |

Channel identity cards: `_channels/<channel>.md`; machine-readable gate parameters: `_channels/channels.json`.
Narrators are **not** configured here (tools/narration/channels.json, user-approved, unchanged).

## How a run discovers and loads them (works in fresh scheduled sessions)
1. The run's sparse checkout includes `skills` (`git sparse-checkout set reviews tools skills`).
2. `python3 tools/skills_router.py --check` — discovery self-test (all referenced files exist, frontmatter valid).
3. At each stage: `python3 tools/skills_router.py <channel> <stage>` prints only the files to Read for that
   stage and channel, remembers what was loaded, and shows the token estimate (~10–11k tokens for a whole
   daily run). Nothing is loaded "just in case".

This does not rely on the Skill tool, plugins or account-level skill installs, which a scheduled session
may not have. In an interactive Claude Code session that registers this repo, `.claude/skills/` exposes the
same folders (symlinks) to the Skill tool.

Growth V4: Money Trap is registered as `moneytrap`, uses the existing approved narrator and remains manual delivery. Existing schedules, voice profiles, fact-check and QC gates remain unchanged. See `docs/growth-v4.md` for scope and verification.

## Tests
`python3 tools/tests/test_skills.py` (offline, ~1.5 min) — structure, router, linters, guards (approved
voices and review loop unchanged, no secrets, no third-party executables) and the video gate on synthetic
broken clips plus real published videos. `bash tools/test_review_loop.sh` for the review loop.

## Claude.ai upload (optional)
`dist/skills/*.zip` are uploadable packages. Not required for the scheduled tasks (they read from git), and an
uploaded copy does not update itself when the repo changes — prefer the repo.

ZIP note: each package also carries the channel cards under `references/_channels/`. Its scripts locate
`skills/_channels/channels.json` relative to the repo layout, so the bundled scripts only run from a clone of this repo;
an uploaded ZIP on its own gives the instructions, not the gates.

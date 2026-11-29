# Skills integration — 29 Nov 2026 (promoted to main 29 Nov ~20:20 with the user's approval)

## What exists on the branch
- `skills/` — 11 project skills (SKILL.md format) + `_channels/` identity cards and gate parameters + `registry.json`
  (which files each stage loads per channel) + `vendor/` (2 reviewed third-party skills).
- `tools/skills_router.py` — progressive loader used by runs; `--check` is the discovery self-test.
- `skills/*/scripts/` — script_lint, arabic_lint, claims_check, listen_check, qc_gate, analyze, route.
- `tools/qc/baselines/` — gate reports for 9 published/pilot videos (regression references).
- `tools/tests/test_skills.py` — 55 offline checks; `tools/test_review_loop.sh` fixed (2 stale assertions).
- `tools/narration/pron/en.json` — one new respelling ("Jarque" → "Har-keh"), found by the SFF dry run.
- `.claude/skills/` symlinks + a short `CLAUDE.md` for interactive Claude Code sessions.
- `dryruns/2026-11-29/` — four dry-run videos with full reports.
- `docs/skills-prompt-block.md` — the SKILLS block to add to the daily prompts on promotion.
- `dist/skills/*.zip` — optional Claude.ai upload packages.
Unchanged: narrators (`tools/narration/channels.json`), narration backend and workflows, `tools/review_loop.py`,
`reviews/` (ledger, rules, every review folder), publishing schedules, all scheduled tasks.

## Third-party skills: review and decisions
Method: read every SKILL.md used; grep all files for network calls, process execution, encoded payloads, key/secret
handling, prompt-injection phrasing and hidden Unicode; check licences and executable files.

| source | finding | decision |
|---|---|---|
| obra/superpowers (zip, MIT) | Docs-only skills are clean. A SessionStart hook injects `using-superpowers` into every session; `find-polluter.sh` and a .ts example exist. | Vendored **verification-before-completion** (qc stage) and **systematic-debugging** (debug only) as Markdown. Not installed as a plugin, hook not used (it would load text into every run). |
| anthropics/skills (zip) | skill-creator scripts call `claude -p` (local CLI) — expected; Apache-2.0. Document skills irrelevant to video. | Used skill-creator to build/validate/package; nothing vendored. |
| remotion-dev/skills (git, a3f4098) | Docs + example assets; placeholders for paid map/tile keys (MapTiler, Mapbox, Google); a public read-only Algolia docs key; **no licence file**. | Not copied into this public repo. `tools/skills/fetch_remotion_skills.sh` fetches the pinned commit on demand; cinematic-animation points to the 13 relevant files (Arabic text, timing, transitions, light leaks, motion blur, audio…). Maps techniques excluded (paid keys). |
| elevenlabs/skills (git, f828f8e, MIT) | Every useful skill needs `ELEVENLABS_API_KEY` (paid) and recommends `npx -y @elevenlabs/cli@latest` (unpinned remote code). | **Rejected**: paid dependency, and narration voices are fixed by the user. |
| coreyhaines31/marketingskills (zip, MIT) | Web/SaaS marketing focus; `social` includes curl recipes against Reddit/HN/Bluesky APIs; `video` is about AI-avatar/ads tools. | **Rejected** for production (not compatible with the channels' workflow; the session already has a marketing-psychology skill). |

## Discovery in scheduled runs (why it works without installing anything)
Scheduled runs start fresh and run with `enabled_plugins: []`, so nothing installed in a chat session can be assumed.
The skills live in git; each run already clones this repo, and `--check` verifies the files it will load. Tested from
a fresh `--sparse --filter=blob:none` clone of the branch: `--check` PASS (80 references), and every stage of all four
channels loaded only its files (≈10.3–11.0k tokens of skill text per full run).
Not tested: an actual scheduled task picking this up — creating one-off dry-run scheduled tasks was refused by the
permission system in this session.

## Test results (all from commands run in this session)
- `python3 tools/tests/test_skills.py` → 55/55 PASS (incl. YAML frontmatter parsing) (structure, router, linters, guards, synthetic broken clips:
  black start, frozen + quiet, landscape, mirrored text; real videos: wrinkly-fingers PASS, Ötzi pilot loudness FAIL).
- `bash tools/test_review_loop.sh` → ALL PASS (was FAIL on main: tests 4 and 11 broke once real reviews were pending).
- Dry runs: see dryruns/2026-11-29/README.md. All four pass every hard machine gate; none reached the 85 creative bar.

## Bugs found by the dry runs and fixed on the branch
listen_check crashed on faster-whisper + PyAV (now decodes with ffmpeg); claims_check didn't know "thinks/believes" as
hedges; listen_check flagged correct Spanish "J" (phonetic matching added); Whisper small gave a false Arabic
case-ending alarm (Arabic now uses medium); script_lint split hooks only on full stops (ellipsis added); qc_gate
pace now prefers listen_check's whitespace-word count over narrate.py's (which splits contractions, +6 %).
Kit facts documented in cinematic-animation: Root.tsx imports unshipped pilot JSON; align.py treats only key `noor`
as Arabic; paths are hard-coded to /home/claude/studio.

## Remaining blockers / open items
1. **Promoted 29 Nov.** skills-v1 merged into main (698a8a1); a SKILLS block was added to the 4 daily tasks and the weekly review (everything else in each prompt unchanged). First runs using it: Daftar Noor 29 Nov 22:00, WonderSynapse 30 Nov 15:14, Historical Mysteries 30 Nov 19:17, SecretFootFiles 1 Dec (30 Nov is the Adriano pilot day), weekly review 6 Dec.
2. **No scheduled-session test** (permission refused). First promoted run of each task is the real test.
3. **Creative quality** of the dry runs is below the pilots (75–82/100). Skills add method and gates, not polish.
4. **qc_gate cannot see overlapping/clipped on-screen text** (found by eye in the HM run). Still a visual check.
5. **Claude cannot listen.** Whisper flags are "check this span"; tone/naturalness still needs the user's ear.
6. Empty React console errors while rendering the HM dry-run composition (frames look correct; cause unknown).
7. Daftar Noor YouTube and Historical Mysteries analytics are not in Windsor (learnings show n/a).

## Expected additional costs
- Money: **$0** fixed. Narration stays within the existing $6/month Gemini cap; the gates make regenerations less
  likely. Dry runs used $0.072. No new subscriptions, APIs or paid tools.
- Tokens: ≈10–11k tokens of skill text per full daily run (loaded stage by stage), against the much larger project
  docs the runs already read; listen_check adds ~40 s (Arabic medium) of CPU, qc_gate ~1 min per video.
- Disk/repo: dry-run MP4s add ~40 MB to the branch only.

## Rollback
- Before promotion: nothing to roll back (production reads main; the branch is inert). Delete the branch to discard.
- After promotion (merge + prompt block): (1) `git revert -m 1 <merge-commit>` on main and push; (2) remove the
  SKILLS block from the five scheduled-task prompts (update_trigger, prompt only); the rest of each prompt is
  unchanged, so the previous behaviour returns. The prompts' existing QC and narration fallbacks don't depend on skills.
- Partial rollback: a single skill can be disabled by removing its path from `skills/registry.json`.

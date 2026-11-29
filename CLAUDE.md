# animated-videos-media

Media + tooling repo for four short-form channels (WonderSynapse, SecretFootFiles, Daftar Noor, Historical Mysteries).
The scheduled task prompts are the source of truth for each daily run; this file only points at shared tooling.

- Skills: load progressively with `python3 tools/skills_router.py <channel> <stage>` (see skills/README.md). Don't read every skill.
- Narration: tools/narration (approved voices in channels.json — never change without the user).
- Review loop: reviews/README.md + tools/review_loop.py (append-only ledger; never edit gpt.md, brief.md or an existing reply.md).
- QC gate: skills/video-quality-control/scripts/qc_gate.py on the rendered MP4 before anything is published.
- Tests: `python3 tools/tests/test_skills.py`, `bash tools/test_review_loop.sh`.

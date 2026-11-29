# Vendored third-party skills (security-reviewed 29 Nov 2026)

| skill | source | commit / archive | licence | what was copied | loaded when |
|---|---|---|---|---|---|
| verification-before-completion | obra/superpowers | superpowers-main.zip uploaded by the user 29 Nov 2026 | MIT (LICENSE-superpowers) | SKILL.md only (no scripts) | qc stage, before any "done/passed" claim |
| systematic-debugging | obra/superpowers | same | MIT | SKILL.md + 3 .md references; the .ts example and find-polluter.sh were NOT copied | debug stage only (a render/narration/tool failure) |

Not vendored, used by pinned fetch: **remotion-dev/skills** @ a3f4098a2afd0e13f6a6f8c8760e275f75457ea9 —
`bash tools/skills/fetch_remotion_skills.sh` (the repo has no licence file, so it is not copied into this
public repo; docs only, no scripts are run).

Review method: every file read or grepped for network calls (curl/wget/requests), process execution,
encoded payloads, secret/API-key handling, prompt-injection phrasing and hidden Unicode. Findings are in
docs/skills-integration-2026-11-29.md. Upstream updates are not pulled automatically: re-review before bumping.

# Dry runs of the skills layer — 29 Nov 2026 (branch skills-v1, nothing published)

Each channel was produced end to end from a **fresh sparse clone of `skills-v1`** (reviews, tools, skills, docs + kit-v3.tgz),
loading skills only through `tools/skills_router.py`, with real narration from the production backend (approved
Gemini voices), a real Remotion render with new scene code, and the QC gate on the final MP4. No vidIQ/Metricool
calls, no posts, no scheduled tasks, no project-doc or review-ledger writes (GPT replies are drafts here only).

Limitation: the plan was to run these as one-off **scheduled tasks** (truly fresh sessions). Creating scheduled tasks
was refused by the permission system in this session, so they ran in this session instead, each with its own
router state file. Discovery from git was still exercised from a fresh clone.

| channel | qc_gate (new) | reference (published / pilot) | LUFS new / ref | beats per 10 s new / ref | max beat gap new / ref | regression check | creative /100 | would auto-publish |
|---|---|---|---|---|---|---|---|---|
| wondersynapse | PASS 100.0 | PASS 94.0 (wonder-funny-bone) | -14.2 / -14.5 | 9.09 / 9.11 | 3.0 / 3.25 | OK | 82 | no |
| historicalmysteries | PASS 94.0 | PASS 88.0 (hm-franklin) | -14.4 / -13.6 | 6.37 / 8.7 | 4.5 / 3.75 | REGRESSION | 78 | no |
| secretfootfiles | PASS 100.0 | FAIL 75.6 (Adriano pilot, loudness) | -14.5 / -15.2 | 6.63 / 4.66 | 2.75 / 4.75 | OK | 79 | no |
| daftarnoor | PASS 90.0 | FAIL 75.0 (Fatima pilot, loudness) | -14.4 / -15.4 | 7.23 / 9.69 | 4.75 / 3.25 | REGRESSION | 75 | no |

Reading it honestly:
- **Mechanics improved or held:** every dry-run video passes all hard gates (format, frame 0, black/frozen, −14 LUFS,
  true peak, sync, mirrored text). Two of the four v3 pilots fail loudness today (−15.2 to −16.9 LUFS).
- **Creative quality did not beat the existing videos.** All four creative scores are under the 85 bar, so production
  would have held them and asked the user. The skills caught the problems (static spans, overlapping labels, a
  mispronounced name, an unsourced number, an unhedged theory), but a dry run made by one session in ~30 min per
  channel is not as polished as the pilots. The skills are not a substitute for animation effort.
- Historical Mysteries and Daftar Noor have a lower visual-beat density than their references (slideshow risk) and
  are flagged by the regression check. That check is doing its job.

Per channel: `run_report.json` (gates, scores, costs, problems), `skills_trace.md` (router calls per stage and
what changed because of a skill), `qc.json`, `sheet.png`, `final.mp4`, `lines.json`, `claims.json`, `listen.json`,
`reply-draft.md`. Scene code: `*/Dry*.tsx`, `tooling/`.

Narration cost of all dry runs: 7 uncached Gemini takes (WS 1, HM 1, SFF 3, DN 2; the DN take-1 restore came from the cache at $0) = $0.072 by the backend ledger (shared month spend $0.049 before → $0.122 after, of the $6 cap).

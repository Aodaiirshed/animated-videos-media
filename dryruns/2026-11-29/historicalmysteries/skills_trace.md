### $ python3 tools/skills_router.py historicalmysteries start
skills/_channels/historicalmysteries.md	~540 tok
skills/token-budget-manager/SKILL.md	~933 tok
# stage start: ~1473 tok new (budget 1800)
### $ python3 tools/skills_router.py historicalmysteries review
skills/gpt-feedback-loop/SKILL.md	~937 tok
# stage review: ~937 tok new (budget 1500)
### $ python3 tools/skills_router.py historicalmysteries topic
skills/viral-topic-research/SKILL.md	~987 tok
skills/viral-topic-research/references/historicalmysteries.md	~178 tok
skills/analytics-learning/learnings/historicalmysteries.json	~133 tok
# stage topic: ~1298 tok new (budget 2500)
### $ python3 tools/skills_router.py historicalmysteries script
skills/shorts-retention/SKILL.md	~867 tok
skills/shorts-retention/references/historicalmysteries.md	~112 tok
# stage script: ~979 tok new (budget 3000)
### $ python3 tools/skills_router.py historicalmysteries factcheck
skills/historical-fact-checker/SKILL.md	~657 tok
skills/historical-fact-checker/references/history.md	~216 tok
# stage factcheck: ~873 tok new (budget 2500)
skills/narration-director/SKILL.md	~1046 tok
skills/narration-director/references/historicalmysteries.md	~204 tok
# stage narration: ~1250 tok new (budget 2000)
### $ python3 tools/skills_router.py historicalmysteries animation
skills/cinematic-animation/SKILL.md	~1168 tok
skills/cinematic-animation/references/historicalmysteries.md	~170 tok
# stage animation: ~1338 tok new (budget 2500)
### $ python3 tools/skills_router.py historicalmysteries qc
skills/video-quality-control/SKILL.md	~1101 tok
skills/vendor/verification-before-completion/SKILL.md	~1028 tok
# stage qc: ~2129 tok new (budget 3000)
### $ python3 tools/skills_router.py historicalmysteries publish
skills/gpt-feedback-loop/references/brief-template.md	~224 tok
# stage publish: ~224 tok new (budget 600)

## Notes (dry run, SKILLS_RUN_STATE=/tmp/dry_hm.json)
- router --check PASS; each stage's printed files read; nothing else loaded. Stage budgets respected (start 1473/1800).
- GPT review pending: 2026-11-28-hm-franklin → reply-draft.md written here only (dry run: no reply.md, no ledger write; tonight's 19:17 production run owns it).
- Gates that changed the output: script_lint failed at 136 words (limit 135) → trimmed; claims_check rejected h8 because "thinks" was not a known hedge word → validator vocabulary extended (bug in the new layer, fixed); qc_gate beat-density regression vs hm-franklin (5.6 vs 8.7 beats/10 s) → added 12 word-synced beats → 6.4 (still just under 75 % of the reference).
- My look at the sheet (not the machine gate) found overlapping/clipped stamps (STAR CHARTS over the title, WRITING: clipped at the right edge, UNCRACKED over page text). One fix pass moved them; two overlaps remain. qc_gate cannot see text overlap → listed as a gate gap.
- Listen check: 160.3 wpm (hard range 155–170 ✓). Whisper heard "nobody is cracked" for "nobody has cracked" → needs an ear check (can't listen in this environment). WER 9.7 % is mostly numbers written as words vs digits.
- Unexplained: Remotion render prints empty React console.error lines from frame ~15 of dhm (not in stills, not in dws). Frames checked on the sheet; cause not found.

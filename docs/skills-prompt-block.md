# SKILLS block for the daily scheduled-task prompts (added on promotion)

Inserted right after each daily prompt's GPT REVIEW LOOP section, with CH = the channel id. Not yet in
production: it goes in only after the dry runs pass and the user approves promotion.

```
SKILLS (project skills in the media repo, user-approved 29 Nov 2026). Your sparse checkout must include `skills` (git sparse-checkout set reviews tools skills …).
- First: `python3 tools/skills_router.py --check`. If it fails, carry on with this prompt's rules and name the missing file in the final message.
- At each stage run `python3 tools/skills_router.py CH <stage>` and Read exactly the files it prints, nothing more: start, review, topic, script, factcheck, narration, animation, qc, publish (debug only when something breaks). This prompt wins wherever a skill disagrees.
- Gates (each must pass before the next paid or public step): script_lint.py on lines.json and claims_check.py on claims.json before narration (Daftar Noor also arabic_lint.py); listen_check.py after narration; qc_gate.py on the final MP4 with --compare tools/qc/baselines/<reference from tools/qc/README.md>.json --listen listen.json. A qc_gate HARD fail counts as a QC hard fail (don't publish).
- Put qc.json and claims.json in the review pack next to brief.md.
```

---
name: token-budget-manager
description: Keep production runs efficient — load skills progressively through the skill router (only the files a stage needs, once per run), reuse caches and assets instead of regenerating them, and read large docs and repos surgically. Use at the start of every scheduled production or review run, and whenever a run is reading many files, cloning big repos, re-rendering, or repeating paid narration calls.
---

# Token budget manager

Priority order from the strategy: quality > retention > … > token efficiency. So: never cut quality to save tokens — cut *waste*. Most waste is re-reading things, loading instructions that don't apply, and redoing work a cache already holds.

## 1. Load skills by stage, not all at once
```
python3 tools/skills_router.py <channel> <stage>     # prints the files to Read for this stage
```
Stages in a daily run: `start → review → topic → script → factcheck → narration → animation → qc → publish` (+ `debug` only when something breaks; `weekly` for the weekly review). Read exactly the files it prints and nothing else from skills/. It remembers what this run already loaded and won't print it twice. A full daily run loads ≈10–11k tokens of skill text in total (`--plan` shows the breakdown); each stage has a budget in skills/registry.json and the router flags overruns.
`python3 tools/skills_router.py --check` verifies every file the registry points at exists — run it once at the start; if it fails, continue with the prompt's own rules and report the missing file.

## 2. Clone and read surgically
- Media repo: shallow, blob-filtered, sparse (`--depth 1 --filter=blob:none --sparse`, then `git sparse-checkout set reviews tools skills` + only the tarball you need). Never fetch videos/ unless you're pushing a new MP4 into it.
- Project docs: read the newest rows you need (tail/grep a section), not whole multi-week logs; append rows with a script that reads the doc (the prompts already require this).
- Reviews: only `pending` folders and the channel's `latest` reply — never browse old review folders.

## 3. Cache and reuse
| what | cache | rule |
|---|---|---|
| Narration | `~/.cache/narration` + backend 7-day cache | unchanged scripts cost $0; change only the lines that need it |
| Research | history/research-cache.md, claims.json in the review pack | look there before searching; append new verified sources |
| Remotion docs | `~/.cache/remotion-skills/<sha>` | fetched once by tools/skills/fetch_remotion_skills.sh |
| Kit / engine | kit-v3.tgz, daftarnoor/sahaba-engine.tgz | extract once per session; `npm i` once |
| Visual helpers | lib.tsx, BrainFreeze.tsx Focus camera, Foot.tsx Stadium/Player | reuse helpers; write new story scenes |
| QC references | tools/qc/baselines/*.json | compare against them instead of re-measuring old videos |

## 4. Render economically (time is tokens too: the turn stays open)
Stills before full renders; fix on stills. Re-render only failed scenes where the pipeline allows. `--concurrency=1` on this 2-CPU box (as fast as 2 here, and 2 causes tiled glitch frames — see cinematic-animation).

## 5. Don't spend money to save tokens
No vidIQ credits, no paid APIs beyond the approved Gemini narration (shared $6/month cap, enforced by the backend). If a cheaper path lowers quality, take the quality path and say so.

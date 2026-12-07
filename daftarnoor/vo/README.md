# Daftar Noor narration audio (one archive per story)
Split out of `daftarnoor/sahaba-engine.tgz` on 7 Dec 2026 (the engine archive had reached 96.5 MiB, near GitHub's 100 MiB file limit).
Each `<slug>.tgz` unpacks to `<slug>/` (per-scene wavs, stems, `<slug>_scenes.json`, `<slug>_narration.json`) inside the engine's `public/vo/`.
The engine's `setup.sh` restores them automatically when this repo is at `/home/claude/animated-videos-media` (or `VO_DIR=<path to this folder>`).
They are only needed to re-render an earlier reel; a new reel writes its own audio.
Add a new story with: `tar czf <repo>/daftarnoor/vo/<slug>.tgz -C <engine>/public/vo <slug>`

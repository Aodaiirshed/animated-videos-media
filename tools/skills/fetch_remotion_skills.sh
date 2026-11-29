#!/usr/bin/env bash
# Fetch the official Remotion agent skills at a pinned, security-reviewed commit (read-only reference).
# They are not copied into this public repo because remotion-dev/skills has no licence file.
# usage: bash tools/skills/fetch_remotion_skills.sh   -> prints the cache path and the useful files
set -euo pipefail
SHA=a3f4098a2afd0e13f6a6f8c8760e275f75457ea9   # reviewed 2026-11-29 (docs only; no scripts are run)
DIR="${HOME}/.cache/remotion-skills/${SHA}"
if [ ! -f "$DIR/.ok" ]; then
  rm -rf "$DIR"; mkdir -p "$DIR"
  git -C "$DIR" init -q
  git -C "$DIR" remote add origin https://github.com/remotion-dev/skills.git
  git -C "$DIR" fetch -q --depth 1 origin "$SHA"
  git -C "$DIR" checkout -q FETCH_HEAD
  [ "$(git -C "$DIR" rev-parse HEAD)" = "$SHA" ] || { echo "pinned commit mismatch" >&2; exit 1; }
  touch "$DIR/.ok"
fi
M="$DIR/skills/remotion-best-practices/remotion-markup"
echo "remotion skills @ ${SHA:0:7}: $DIR"
for f in REFERENCE.md arabic-text.md sequencing.md timing.md transitions.md light-leaks.md motion-blur.md audio.md sfx.md text-highlights.md measuring-text.md local-fonts.md 3d.md; do
  [ -f "$M/$f" ] && printf '  %-18s %6s bytes  %s\n' "$f" "$(wc -c < "$M/$f")" "$M/$f"
done
echo "Read only the file you need. Do not run any script from this cache."

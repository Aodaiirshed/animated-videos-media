#!/usr/bin/env python3
"""Skill router: print only the skill files a stage needs for a channel (progressive loading).

usage (from the repo root):
  python3 tools/skills_router.py <channel> <stage>        # files to Read now (skips ones already loaded this run)
  python3 tools/skills_router.py <channel> --plan         # whole run: stages, files, token estimate
  python3 tools/skills_router.py --check                  # discovery self-test: every referenced file exists
  python3 tools/skills_router.py <channel> <stage> --all  # ignore the per-run "already loaded" memory
Stages: start review topic script factcheck narration animation qc publish weekly debug
Token estimate = characters / 3.5 (Arabic-heavy files are counted the same way; it is an estimate).
The per-run memory lives in $SKILLS_RUN_STATE (default /tmp/skills_loaded_<channel>.json); a fresh
scheduled session starts empty, so nothing is skipped by mistake.
"""
import json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
SKILLS = os.path.normpath(os.path.join(HERE, "..", ".."))
REG = json.load(open(os.path.join(SKILLS, "registry.json")))


def files_for(ch, stage):
    st = REG["stages"][stage]
    out = []
    for f in st.get("all", []) + st.get(ch, []):
        out.append(f.replace("{ch}", ch))
    return out


def est(path):
    try:
        return int(len(open(path, encoding="utf-8").read()) / 3.5)
    except FileNotFoundError:
        return None


def state_path(ch):
    return os.environ.get("SKILLS_RUN_STATE", f"/tmp/skills_loaded_{ch}.json")


def check():
    bad, n = [], 0
    for ch in REG["channels"]:
        for stage in REG["stages"]:
            for f in files_for(ch, stage):
                n += 1
                if not os.path.exists(os.path.join(SKILLS, f)):
                    bad.append(f"{ch}/{stage}: {f}")
    for d in sorted(os.listdir(SKILLS)):
        p = os.path.join(SKILLS, d, "SKILL.md")
        if os.path.isfile(p):
            head = open(p, encoding="utf-8").read(600)
            if not head.startswith("---") or "\nname:" not in head or "\ndescription:" not in head:
                bad.append(f"{d}/SKILL.md: missing frontmatter name/description")
    print(json.dumps({"checked_refs": n, "missing": bad, "verdict": "PASS" if not bad else "FAIL"}, indent=1))
    return 0 if not bad else 1


def main(argv):
    if not argv or argv[0] in ("-h", "--help"):
        print(__doc__); return 0
    if argv[0] == "--check":
        return check()
    ch = argv[0]
    if ch not in REG["channels"]:
        print(f"unknown channel {ch!r}; one of {REG['channels']}", file=sys.stderr); return 2
    if len(argv) > 1 and argv[1] == "--plan":
        tot = 0
        for stage in REG["stage_order"]:
            fs = files_for(ch, stage)
            t = sum(est(os.path.join(SKILLS, f)) or 0 for f in fs)
            tot += t
            print(f"{stage:10} ~{t:5d} tok  " + ", ".join(fs))
        print(f"{'TOTAL':10} ~{tot:5d} tok for a full daily run (each file read once)")
        return 0
    stage = argv[1] if len(argv) > 1 else "start"
    if stage not in REG["stages"]:
        print(f"unknown stage {stage!r}; one of {list(REG['stages'])}", file=sys.stderr); return 2
    sp = state_path(ch)
    loaded = set(json.load(open(sp))) if os.path.exists(sp) and "--all" not in argv else set()
    fs = files_for(ch, stage)
    todo = [f for f in fs if f not in loaded]
    tot = 0
    for f in fs:
        p = os.path.join(SKILLS, f)
        t = est(p)
        if f in loaded:
            print(f"# already loaded this run: skills/{f}")
            continue
        if t is None:
            print(f"# MISSING: skills/{f}")
            continue
        tot += t
        print(f"skills/{f}\t~{t} tok")
    budget = REG["budget_tokens"].get(stage)
    print(f"# stage {stage}: ~{tot} tok new (budget {budget})" + ("  OVER BUDGET" if budget and tot > budget else ""))
    json.dump(sorted(loaded | {f for f in todo if os.path.exists(os.path.join(SKILLS, f))}), open(sp, "w"))
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))

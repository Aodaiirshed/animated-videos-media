#!/usr/bin/env python3
"""Regression tests for the skills layer (offline; ~2-4 min, mostly the video gate).

usage: python3 tools/tests/test_skills.py [--fast]   (--fast skips the real-video gate checks)
Prints PASS/FAIL per check and exits 1 if anything fails. Never touches the network, the real
reviews/ folder, scheduled tasks or publishing.
"""
import json, os, re, subprocess, sys, tempfile

REPO = os.path.normpath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", ".."))
FX = os.path.join(REPO, "tools", "tests", "fixtures")
SK = os.path.join(REPO, "skills")
PY = sys.executable
results = []


def run(args, **kw):
    return subprocess.run(args, capture_output=True, text=True, cwd=REPO, **kw)


def check(name, ok, detail=""):
    results.append((name, bool(ok)))
    print(("PASS " if ok else "FAIL ") + name + (f"  [{detail}]" if detail and not ok else ""))


EXPECTED_SKILLS = ["viral-topic-research", "shorts-retention", "cinematic-animation", "narration-director",
                   "medical-fact-checker", "historical-fact-checker", "arabic-storytelling", "video-quality-control",
                   "analytics-learning", "gpt-feedback-loop", "token-budget-manager"]


def frontmatter(p):
    s = open(p, encoding="utf-8").read()
    m = re.match(r"^---\n(.*?)\n---\n(.*)$", s, re.S)
    if not m:
        return None, s
    fm = {}
    for line in m.group(1).splitlines():
        if ":" in line and not line.startswith(" "):
            k, v = line.split(":", 1); fm[k.strip()] = v.strip()
    return fm, m.group(2)


def t_structure():
    try:
        import yaml
    except ImportError:
        yaml = None
    for s in EXPECTED_SKILLS + ["vendor/verification-before-completion", "vendor/systematic-debugging"]:
        raw = open(os.path.join(SK, s, "SKILL.md"), encoding="utf-8").read()
        block = raw.split("---", 2)[1] if raw.startswith("---") else ""
        if yaml:
            try:
                ok = isinstance(yaml.safe_load(block), dict)
            except Exception as e:  # e.g. an unquoted ": " in a description breaks skill loading
                ok = False
            check(f"skill {s}: frontmatter is valid YAML (what Claude Code / Claude.ai parse)", ok)
    for s in EXPECTED_SKILLS:
        p = os.path.join(SK, s, "SKILL.md")
        fm, body = frontmatter(p) if os.path.exists(p) else (None, "")
        ok = fm is not None and fm.get("name") == s and 50 <= len(fm.get("description", "")) <= 1024 \
            and len(body.splitlines()) < 500 and "<" not in fm.get("description", "")
        check(f"skill {s}: SKILL.md frontmatter valid, name matches folder, body <500 lines", ok, str(fm)[:120])
    r = run([PY, "tools/skills_router.py", "--check"])
    check("router --check: every registry reference exists", r.returncode == 0 and '"PASS"' in r.stdout, r.stdout[-300:])
    for ch in ["wondersynapse", "secretfootfiles", "daftarnoor", "historicalmysteries"]:
        r = run([PY, "tools/skills_router.py", ch, "--plan"])
        tot = int(re.search(r"TOTAL\s+~\s*(\d+)", r.stdout).group(1)) if r.returncode == 0 else 10 ** 9
        check(f"router plan {ch}: full run loads < 16k tokens of skills", tot < 16000, str(tot))  # 14k -> 16k for v5 rules (17 Dec 2026)
    env = dict(os.environ, SKILLS_RUN_STATE=tempfile.mktemp())
    r1 = run([PY, "tools/skills_router.py", "daftarnoor", "script"], env=env)
    r2 = run([PY, "tools/skills_router.py", "daftarnoor", "script"], env=env)
    check("router: daftarnoor script stage includes arabic-storytelling", "arabic-storytelling/SKILL.md" in r1.stdout)
    check("router: second call in the same run loads nothing new", "~0 tok new" in r2.stdout)
    r = run([PY, "tools/skills_router.py", "wondersynapse", "script"], env=dict(os.environ, SKILLS_RUN_STATE=tempfile.mktemp()))
    check("router: wondersynapse never gets arabic-storytelling", "arabic-storytelling" not in r.stdout)
    r = run([PY, "tools/skills_router.py", "wondersynapse", "factcheck"], env=dict(os.environ, SKILLS_RUN_STATE=tempfile.mktemp()))
    check("router: wondersynapse factcheck = medical only", "medical-fact-checker" in r.stdout and "historical" not in r.stdout)


def t_linters():
    L = "skills/shorts-retention/scripts/script_lint.py"
    check("script_lint: good HM script passes", run([PY, L, f"{FX}/hm_lines_ok.json", "--channel", "historicalmysteries"]).returncode == 0)
    r = run([PY, L, f"{FX}/hm_lines_short.json", "--channel", "historicalmysteries"])
    check("script_lint: 97-word HM script fails word count", r.returncode == 1 and "word_count" in r.stdout)
    r = run([PY, L, f"{FX}/ws_lines_bad.json", "--channel", "wondersynapse"])
    check("script_lint: 'Did you know' opener + slow hook fail", r.returncode == 1 and "banned_opener" in r.stdout and "slow_hook" in r.stdout)
    r = run([PY, L, f"{FX}/sff_lines_context.json", "--channel", "secretfootfiles"])
    check("script_lint: date/age line after the hook = SOFT context_beat, still passes (v5)", r.returncode == 0 and "context_beat" in r.stdout)
    C = "skills/medical-fact-checker/scripts/claims_check.py"
    check("claims_check: sourced medical claim passes", run([PY, C, f"{FX}/claims_med_ok.json", "--kind", "medical"]).returncode == 0)
    r = run([PY, C, f"{FX}/claims_med_bad.json", "--kind", "medical"])
    check("claims_check: dose advice, 1 source and unhedged preliminary claim fail",
          r.returncode == 1 and "medical advice" in r.stdout and "independent sources" in r.stdout and "hedge" in r.stdout)
    r = run([PY, C, f"{FX}/claims_isl_weak_unmarked.json", "--kind", "islamic"])
    check("claims_check: weak report without «يُروى» fails", r.returncode == 1 and "يُروى" in r.stdout)
    A = "skills/arabic-storytelling/scripts/arabic_lint.py"
    check("arabic_lint: natural script passes", run([PY, A, f"{FX}/ar_lines_ok.json"]).returncode == 0)
    r = run([PY, A, f"{FX}/ar_lines_bad.json"])
    check("arabic_lint: «هل تعلم», Latin letters, full tashkeel flagged", r.returncode == 1 and "Latin" in r.stdout and "diacritised" in r.stdout)
    r = run([PY, "skills/analytics-learning/scripts/analyze.py", f"{FX}/metrics_len.csv", "--arm-col", "LEN"])
    j = json.loads(r.stdout) if r.returncode == 0 else {}
    t = j.get("tests", {}).get("wondersynapse/instagram/LEN", {})
    check("analyze: 4 vs 4 arms with a 25% gap = 'lean' (not 'decided')", t.get("status") == "lean" and t.get("leader") == "short", str(t))
    check("analyze: missing follows stay missing (null), never 0", j.get("baselines", {}).get("wondersynapse/instagram", {}).get("follows") is None)


def make_video(path, kind):
    """Synthetic 1080x1920 test clips with a known defect."""
    base = ["ffmpeg", "-y", "-v", "error"]
    vid = "gradients=size=1080x1920:rate=30:duration=36:speed=0.03:n=4,noise=alls=12:allf=t"  # text-free, always moving
    tone = "sine=frequency=330:sample_rate=48000:duration=36"
    if kind == "good":
        cmd = base + ["-f", "lavfi", "-i", vid, "-f", "lavfi", "-i", tone, "-af", "volume=-6dB,loudnorm=I=-14:TP=-2:LRA=7",
                      "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", path]
    elif kind == "black_start":
        cmd = base + ["-f", "lavfi", "-i", vid, "-f", "lavfi", "-i", tone, "-vf", "fade=in:0:30",
                      "-af", "loudnorm=I=-14:TP=-2", "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", path]
    elif kind == "frozen_quiet":
        cmd = base + ["-f", "lavfi", "-i", "color=c=0x406080:size=1080x1920:rate=30:duration=36", "-f", "lavfi", "-i", tone,
                      "-af", "volume=-30dB", "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", path]
    elif kind == "mirrored":
        font = next((f for f in subprocess.run(["fc-list", "-f", "%{file}\n"], capture_output=True, text=True).stdout.split()
                     if f.endswith((".ttf", ".otf")) and "Italic" not in f and "[" not in f and ":" not in f), None)
        dt = ",".join(f"drawtext=fontfile='{font}':text='{t}':fontsize=90:fontcolor=white:x=(w-text_w)/2:y={y}"
                      for t, y in (("THE NEXT RONALDO", 500), ("ONE PHONE CALL", 700), ("BROKE HIS CAREER", 900)))
        cmd = base + ["-f", "lavfi", "-i", "color=c=0x101820:size=1080x1920:rate=30:duration=36", "-f", "lavfi", "-i", tone,
                      "-vf", dt + ",hflip,noise=alls=8:allf=t", "-af", "loudnorm=I=-14:TP=-2",
                      "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", path]
    elif kind == "tiled":  # the 2/3 Dec headless-Chrome glitch: every 10th frame is a 2x5 grid of copies of itself
        g = "[b]scale=540:384,split=10" + "".join(f"[c{i}]" for i in range(10)) + ";" + \
            "".join(f"[c{2*r}][c{2*r+1}]hstack[r{r}];" for r in range(5)) + "".join(f"[r{r}]" for r in range(5)) + "vstack=5[t];"
        cmd = base + ["-f", "lavfi", "-i", "testsrc2=size=1080x1920:rate=30:duration=36", "-f", "lavfi", "-i", tone, "-filter_complex",
                      "[0]split[a][b];" + g + "[a][t]overlay=enable='eq(mod(n\\,10)\\,5)',format=yuv420p[v]", "-map", "[v]", "-map", "1:a",
                      "-af", "loudnorm=I=-14:TP=-2", "-c:v", "libx264", "-preset", "ultrafast", "-c:a", "aac", "-shortest", path]
    elif kind == "landscape":
        cmd = base + ["-f", "lavfi", "-i", "testsrc2=size=1920x1080:rate=25:duration=36", "-f", "lavfi", "-i", tone,
                      "-af", "loudnorm=I=-14:TP=-2", "-c:v", "libx264", "-preset", "ultrafast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-shortest", path]
    subprocess.run(cmd, check=True)


def t_video_gate(fast):
    G = "skills/video-quality-control/scripts/qc_gate.py"
    d = tempfile.mkdtemp()
    cases = {"good": [], "black_start": ["first_frame_not_dark_or_empty", "no_fade_in_on_frame0"],
             "frozen_quiet": ["no_frozen_video_2s", "loudness_-14_lufs"], "landscape": ["format_1080x1920_30fps"], "mirrored": ["mirrored_text"],
             "tiled": ["no_tiled_glitch_frames"]}
    for k, expect in cases.items():
        p = os.path.join(d, k + ".mp4"); make_video(p, k)
        r = run([PY, G, p, "--channel", "wondersynapse"])
        try:
            j = json.loads(r.stdout.strip().splitlines()[-1])
        except Exception:
            j = {}
        if k == "good":
            check("qc_gate: clean synthetic clip has no hard fail", r.returncode == 0 and j.get("hard_fail") == [], r.stdout[-300:])
        else:
            check(f"qc_gate: '{k}' clip fails {expect}", r.returncode == 1 and all(e in j.get("hard_fail", []) for e in expect), r.stdout[-300:])
    if fast:
        return
    vids = [("videos/2026-11-28/wonder-wrinkly-fingers.mp4", "wondersynapse", 0, "wonder-funny-bone.json"),
            ("videos/v3/HistoricalMysteries_Otzi_v2.mp4", "historicalmysteries", 1, "hm-franklin.json")]
    for v, ch, code, ref in vids:
        if not os.path.exists(os.path.join(REPO, v)):
            check(f"qc_gate real video {v}: present", False, "missing (sparse checkout?)"); continue
        r = run([PY, G, v, "--channel", ch, "--compare", f"tools/qc/baselines/{ref}"])
        j = json.loads(r.stdout.strip().splitlines()[-1])
        if code == 0:
            check("qc_gate: published wrinkly-fingers passes and is not a regression vs funny-bone", r.returncode == 0 and j.get("comparison") == "OK", r.stdout)
        else:
            check("qc_gate: Ötzi pilot fails loudness (-16.6 LUFS) and shows the 6-14 s static shot", r.returncode == 1 and "loudness_-14_lufs" in j["hard_fail"]
                  and j["max_beat_gap_s"] >= 6, r.stdout)


def t_guards():
    # "this branch did not touch them": diff from the merge-base with main (main itself keeps moving: the daily
    # runs append to the ledger). Needs main's history; a single-branch shallow clone skips these two guards.
    run(["git", "fetch", "-q", "--depth=200", "origin", "main"])
    mb = run(["git", "merge-base", "HEAD", "FETCH_HEAD"]).stdout.strip()
    if not mb:
        print("SKIP guards vs main: no merge-base available (shallow single-branch clone)")
    else:
        r = run(["git", "diff", "--quiet", mb, "HEAD", "--", "tools/narration/channels.json"])
        check("guard: this branch does not change tools/narration/channels.json (approved voices)", r.returncode == 0)
        r = run(["git", "diff", "--quiet", mb, "HEAD", "--", "tools/review_loop.py", "reviews/"])
        check("guard: this branch does not change the review loop, ledger, rules or any review folder", r.returncode == 0)
    r = run(["bash", "tools/test_review_loop.sh"])
    check("existing review-loop test still ALL PASS", r.returncode == 0 and "ALL PASS" in r.stdout, r.stdout[-200:])
    pat = re.compile(r"(AIza[0-9A-Za-z_\-]{30,}|sk-[A-Za-z0-9]{20,}|ghp_[A-Za-z0-9]{30,}|xi-api-key\s*[:=]\s*\w{10,})")
    leaks = []
    for root, _, fs in os.walk(SK):
        for f in fs:
            p = os.path.join(root, f)
            try:
                if pat.search(open(p, encoding="utf-8", errors="ignore").read()):
                    leaks.append(p)
            except Exception:
                pass
    check("guard: no API keys or tokens in skills/", not leaks, str(leaks))
    exe = [os.path.join(r, f) for r, _, fs in os.walk(os.path.join(SK, "vendor")) for f in fs if f.endswith((".sh", ".js", ".ts", ".py"))]
    check("guard: vendored third-party skills contain no executable scripts", not exe, str(exe))


if __name__ == "__main__":
    fast = "--fast" in sys.argv
    t_structure(); t_linters(); t_guards(); t_video_gate(fast)
    n_fail = sum(1 for _, ok in results if not ok)
    print(f"\n{len(results) - n_fail}/{len(results)} passed" + ("" if n_fail else " — ALL PASS"))
    sys.exit(1 if n_fail else 0)

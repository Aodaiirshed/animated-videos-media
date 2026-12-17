#!/usr/bin/env python3
"""Lint a narration script (lines.json) for retention rules before paying for narration.

usage: python3 script_lint.py lines.json --channel <channel> [--json]
lines.json = [["scene_id", "text", pause_s], ...]
Exit 1 on any HARD issue. Pure Python, no network.
"""
import argparse, json, os, re, sys

HERE = os.path.dirname(os.path.abspath(__file__))
PROFILES = os.path.normpath(os.path.join(HERE, "..", "..", "_channels", "channels.json"))
BANNED_EN = [r"^did you know", r"^today\b", r"^welcome", r"^in this video", r"^hey (guys|everyone)", r"^hi\b", r"^hello\b",
             r"^let'?s talk about", r"^today we'?re going"]
BANNED_AR = ["السلام عليكم", "مرحبا", "مرحبًا", "في هذا الفيديو", "اليوم سنتحدث", "هل تعلم", "أهلا", "أهلًا"]
TASHKEEL = re.compile(r"[ً-ٰٟۖ-ۭ]")
CONTEXT_EN = re.compile(r"^(in\s+)?((19|20)\d\d|(nineteen|twenty)[- ]?(oh[- ])?\w+)\b", re.I)  # "Twenty-ten.", "In 1998,"
AGE_EN = re.compile(r"\b\w+-year-old\b", re.I)
CONTEXT_AR = re.compile(r"^(في\s+)?(عام|سنة)\s")


def words(text):
    t = TASHKEEL.sub("", text)
    return [w for w in re.split(r"\s+", t.strip()) if re.search(r"\w", w)]


def lint(lines, channel):
    prof = json.load(open(PROFILES))[channel]
    issues = []  # (level, code, message)
    if not isinstance(lines, list) or not lines or not all(isinstance(l, list) and len(l) >= 2 for l in lines):
        return {"hard": [("HARD", "format", "lines.json must be a non-empty list of [scene_id, text, pause_s]")], "soft": [], "stats": {}}
    ids = [l[0] for l in lines]
    if len(set(ids)) != len(ids):
        issues.append(("HARD", "duplicate_scene_id", "scene ids must be unique"))
    texts = [str(l[1]) for l in lines]
    pauses = [float(l[2]) if len(l) > 2 and l[2] is not None else 0.0 for l in lines]
    nwords = sum(len(words(t)) for t in texts)
    wlo, whi = prof["wpm"]
    wpm_mid = (wlo + whi) / 2
    est = nwords / wpm_mid * 60 + sum(pauses)
    dlo, dhi = prof["duration_s"]
    stats = {"words": nwords, "scenes": len(lines), "pause_total_s": round(sum(pauses), 2),
             "est_duration_s": round(est, 1), "est_range_s": [round(nwords / whi * 60 + sum(pauses), 1), round(nwords / wlo * 60 + sum(pauses), 1)]}
    if channel == "historicalmysteries" and not (110 <= nwords <= 135):
        issues.append(("HARD", "word_count", f"{nwords} words; Historical Mysteries scripts are 110–135 words"))
    if est < dlo - 3 or est > dhi + 5:
        issues.append(("HARD", "duration", f"estimated {est:.1f} s at {wpm_mid:.0f} wpm, channel range {dlo}–{dhi} s"))
    elif not (dlo <= est <= dhi):
        issues.append(("SOFT", "duration", f"estimated {est:.1f} s, nominal {dlo}–{dhi} s"))
    first = re.split(r"(?<=[.!?؟…])\s+", texts[0].strip())[0]  # an ellipsis ends the hook beat too
    fw = len(words(first))
    max_first = int(wpm_mid / 60 * 2.5 + 0.5)
    stats["first_sentence_words"] = fw
    if fw > max_first + 3:
        issues.append(("HARD", "slow_hook", f"first sentence has {fw} words (~{fw / wpm_mid * 60:.1f} s); keep the hook line ≤2 s (≈{max_first} words)"))
    elif fw > max_first:
        issues.append(("SOFT", "slow_hook", f"first sentence {fw} words; aim for ≤{max_first}"))
    # v5 (Dec 2026): the line after the hook must not be a date/age setup, and beats join with but/so
    if len(texts) > 1 and channel != "historicalmysteries":
        second = TASHKEEL.sub("", texts[1].strip())
        if CONTEXT_EN.match(second) or AGE_EN.search(" ".join(second.split()[:10])) or CONTEXT_AR.match(second):
            issues.append(("SOFT", "context_beat", f"scene {ids[1]} opens with a date/age setup; put context inside action (v5)"))
    and_then = sum(len(re.findall(r"\band then\b", t, re.I)) for t in texts)
    if and_then:
        issues.append(("SOFT", "and_then", f"{and_then}x 'and then': join beats with 'but' or 'so' (v5)"))
    low = TASHKEEL.sub("", texts[0].strip().lower())
    for pat in BANNED_EN:
        if re.search(pat, low):
            issues.append(("HARD", "banned_opener", f"opens with a banned phrase: {texts[0][:40]!r}"))
    for b in BANNED_AR:
        if low.startswith(b):
            issues.append(("HARD", "banned_opener", f"opens with a banned phrase: {b}"))
    if channel == "historicalmysteries":
        for i, p in enumerate(pauses):
            limit = 0.6 if i >= len(pauses) - 2 else 0.4
            if p > limit:
                issues.append(("HARD", "pause", f"scene {ids[i]} pause {p}s > {limit}s (155–170 wpm target)"))
        if not texts[-1].strip().endswith(("?", "؟")):
            issues.append(("SOFT", "ending", "Historical Mysteries should end on the unresolved question"))
    else:
        for i, p in enumerate(pauses):
            if p > 0.8:
                issues.append(("SOFT", "pause", f"scene {ids[i]} pause {p}s: long silences lose viewers"))
    for i, t in enumerate(texts):
        for s in re.split(r"(?<=[.!?؟،,;:])\s+", t):
            n = len(words(s))
            if n > 20:
                issues.append(("SOFT", "long_sentence", f"scene {ids[i]}: {n}-word sentence; split it"))
    # payoff position
    cum, tot = [], 0.0
    for t, p in zip(texts, pauses):
        cum.append(tot); tot += len(words(t)) / wpm_mid * 60 + p
    pay = [i for i, s in enumerate(ids) if re.search(r"payoff|reveal|answer", str(s), re.I)]
    if pay and tot > 0:
        pos = cum[pay[0]] / tot
        stats["payoff_starts_at_pct"] = round(pos * 100)
        if channel == "wondersynapse" and pos > 0.7:
            issues.append(("SOFT", "late_answer", f"payoff starts at {pos:.0%}; answer the core question by ~60 %"))
    spoken_cta = re.search(r"\b(follow|subscribe|like and)\b", " ".join(texts[-2:]).lower())
    if spoken_cta:
        issues.append(("SOFT", "spoken_cta", "spoken CTA over the ending; put it in the caption instead"))
    hard = [i for i in issues if i[0] == "HARD"]; soft = [i for i in issues if i[0] == "SOFT"]
    return {"hard": hard, "soft": soft, "stats": stats}


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("lines"); ap.add_argument("--channel", required=True); ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    res = lint(json.load(open(a.lines, encoding="utf-8")), a.channel)
    if a.json:
        print(json.dumps(res, ensure_ascii=False, indent=1))
    else:
        print("stats:", json.dumps(res["stats"], ensure_ascii=False))
        for lvl, code, msg in res["hard"] + res["soft"]:
            print(f"{lvl:4} {code}: {msg}")
        print("LINT FAIL" if res["hard"] else "LINT OK")
    sys.exit(1 if res["hard"] else 0)


if __name__ == "__main__":
    main()

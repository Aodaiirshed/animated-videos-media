#!/usr/bin/env python3
"""Validate a claims ledger (claims.json) before narration/publishing.

usage: python3 claims_check.py claims.json --kind medical|history|football|islamic [--json]
Shared by medical-fact-checker and historical-fact-checker (the copy in historical-fact-checker/scripts
imports this file). Exit 1 on any HARD issue. No network: it checks structure and rules, not truth —
truth comes from actually reading the sources.
"""
import argparse, json, re, sys
from urllib.parse import urlparse

HEDGES = ["scientists think", "researchers think", "may", "might", "could", "one idea", "leading idea", "possibly",
          "likely", "suggest", "theory", "debated", "not yet peer-reviewed", "يُروى", "يروى", "تروي المصادر", "قيل",
          "according to", "legend", "some historians", "it is said", "thinks", "believes", "believed", "experts think",
          "historians think", "probably", "perhaps"]
ADVICE = re.compile(r"\b(\d+\s?(mg|mcg|ml|iu)\b|take (a|an|two|\d)|you should (take|stop|start)|dose|dosage|treat(ment)? with|cure[sd]? by)", re.I)
LABELS = {
    "medical": {"established", "debated", "preliminary"},
    "history": {"confirmed", "theory", "disputed", "legend"},
    "football": {"confirmed", "disputed", "quote"},
    "islamic": {"sahih", "hasan", "historical", "weak-marked"},
}
GOOD_GRADES = {"sahih", "hasan", "صحيح", "حسن"}


def hedged(low):
    return any(re.search(r"(?<![\w])" + re.escape(h) + r"(?![\w])", low) for h in HEDGES)


def domain(u):
    try:
        h = urlparse(u).netloc.lower()
        return h[4:] if h.startswith("www.") else h
    except Exception:
        return ""


def check(claims, kind):
    hard, soft = [], []
    if not isinstance(claims, list) or not claims:
        return [("ledger", "claims.json must be a non-empty list")], soft
    ids = set()
    for c in claims:
        cid = c.get("id", "?")
        if cid in ids:
            hard.append((cid, "duplicate id"))
        ids.add(cid)
        text = str(c.get("text", "")).strip()
        if not text:
            hard.append((cid, "empty claim text"))
        lab = c.get("label")
        if lab not in LABELS[kind]:
            hard.append((cid, f"label {lab!r} not in {sorted(LABELS[kind])}"))
        srcs = c.get("sources") or []
        doms = {domain(s.get("url", "")) for s in srcs if s.get("url")}
        if any(not s.get("url") for s in srcs):
            hard.append((cid, "source without url"))
        if any(not s.get("supports") for s in srcs):
            hard.append((cid, "source without a 'supports' note (what exactly it says)"))
        need = 2
        if kind == "islamic" and lab == "weak-marked":
            need = 1
        if len(doms) < need:
            hard.append((cid, f"needs >= {need} independent sources (distinct domains), has {len(doms)}"))
        low = text.lower()
        if kind == "medical":
            if ADVICE.search(text):
                hard.append((cid, "looks like medical advice (dose/treatment); not allowed"))
            if lab in ("debated", "preliminary") and not hedged(low):
                hard.append((cid, f"{lab} claim stated without a hedge ('scientists think', 'may'...)"))
            for s in srcs:
                if s.get("type") == "primary-study" and not s.get("study_type"):
                    soft.append((cid, "primary study without study_type/sample"))
                if "preprint" in str(s.get("type", "")).lower() and "not yet peer-reviewed" not in low:
                    hard.append((cid, "preprint source: say 'not yet peer-reviewed'"))
        if kind == "history" and lab in ("theory", "disputed", "legend") and not hedged(low):
            hard.append((cid, f"{lab} claim stated as fact; label it in the narration"))
        if kind == "football" and lab == "quote":
            for s in srcs:
                if not (s.get("who") and s.get("when")):
                    hard.append((cid, "quote source needs who + when (word-for-word from a real interview)"))
        if kind == "islamic":
            if lab in ("sahih", "hasan"):
                for s in srcs:
                    if s.get("type") == "hadith":
                        if not (s.get("collection") and s.get("number")):
                            hard.append((cid, "hadith source needs collection + number"))
                        if str(s.get("grading", "")).lower() not in GOOD_GRADES:
                            hard.append((cid, f"hadith grading {s.get('grading')!r} is not sahih/hasan"))
            if lab == "weak-marked" and not any(h in text for h in ["يُروى", "يروى", "تروي المصادر", "قيل"]):
                hard.append((cid, "weak/late report must be marked «يُروى» or «تروي المصادر» in the narration"))
        if c.get("where") == "visual" and not c.get("scene"):
            soft.append((cid, "visual claim without a scene id"))
    return hard, soft


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("claims"); ap.add_argument("--kind", required=True, choices=sorted(LABELS)); ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    hard, soft = check(json.load(open(a.claims, encoding="utf-8")), a.kind)
    if a.json:
        print(json.dumps({"hard": hard, "soft": soft, "verdict": "FAIL" if hard else "PASS"}, ensure_ascii=False, indent=1))
    else:
        for cid, m in hard:
            print(f"HARD {cid}: {m}")
        for cid, m in soft:
            print(f"SOFT {cid}: {m}")
        print("CLAIMS FAIL" if hard else "CLAIMS OK")
    sys.exit(1 if hard else 0)


if __name__ == "__main__":
    main()

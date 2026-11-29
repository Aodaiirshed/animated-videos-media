#!/usr/bin/env python3
"""Lint Daftar Noor narration lines (lines.json) for natural-Arabic and TTS-safety rules.

usage: python3 arabic_lint.py lines.json [--json]
Exit 1 on HARD issues. Pure Python.
"""
import argparse, json, re, sys

TASHKEEL = re.compile(r"[ً-ْٰ]")
AR_LETTER = re.compile(r"[ء-ي]")
BANNED_OPEN = ["السلام عليكم", "مرحبا", "مرحبًا", "أهلا", "أهلًا", "في هذا الفيديو", "اليوم سنتحدث", "هل تعلم", "دعونا"]
CALQUES = ["قام بعمل", "في الواقع", "بشكل كبير", "من الجدير بالذكر", "تجدر الإشارة", "على الرغم من حقيقة"]
WEAK_TRIGGERS = ["قيل إن", "قيل أن", "ويقال", "يقال إن"]


def lint(lines):
    hard, soft = [], []
    texts = [str(l[1]) for l in lines]
    first = TASHKEEL.sub("", texts[0]).strip()
    for b in BANNED_OPEN:
        if first.startswith(b):
            hard.append(("opener", f"banned opener «{b}»"))
    for i, t in enumerate(texts):
        sid = lines[i][0]
        plain = TASHKEEL.sub("", t)
        letters = len(AR_LETTER.findall(t))
        marks = len(TASHKEEL.findall(t))
        if letters and marks / letters > 0.35:
            soft.append((sid, f"{marks / letters:.0%} of letters diacritised: full tashkeel sounds stilted; keep it selective"))
        if re.search(r"[A-Za-z]", t):
            hard.append((sid, "Latin letters in Arabic narration"))
        if re.search(r"[0-9٠-٩]", t):
            soft.append((sid, "digits in narration: write numbers as words so the narrator reads them correctly"))
        for c in CALQUES:
            if c in plain:
                soft.append((sid, f"translated-sounding phrase «{c}»"))
        for w in WEAK_TRIGGERS:
            if w in plain and not any(m in t for m in ("يُروى", "يروى", "تروي المصادر")):
                soft.append((sid, f"«{w}» suggests a weak report: mark it «يُروى» / «تروي المصادر» if the chain is weak"))
        words = [w for w in plain.split() if AR_LETTER.search(w)]
        for s in re.split(r"[.!؟?،]", plain):
            n = len([w for w in s.split() if AR_LETTER.search(w)])
            if n > 18:
                soft.append((sid, f"{n}-word sentence: split it for the ear"))
    return hard, soft


def main():
    ap = argparse.ArgumentParser(); ap.add_argument("lines"); ap.add_argument("--json", action="store_true")
    a = ap.parse_args()
    hard, soft = lint(json.load(open(a.lines, encoding="utf-8")))
    if a.json:
        print(json.dumps({"hard": hard, "soft": soft}, ensure_ascii=False, indent=1))
    else:
        for s, m in hard:
            print(f"HARD {s}: {m}")
        for s, m in soft:
            print(f"SOFT {s}: {m}")
        print("ARABIC LINT FAIL" if hard else "ARABIC LINT OK")
    sys.exit(1 if hard else 0)


if __name__ == "__main__":
    main()

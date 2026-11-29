#!/usr/bin/env python3
"""Pace + listen check for a narration take.

usage: python3 listen_check.py <vo.wav> <lines.json> --channel <ch> [--model small] [--no-asr] [--json out.json]
- pace: words in lines.json / full narration duration (incl. pauses) * 60, vs the channel range in
  skills/_channels/channels.json (hard only for Historical Mysteries, per the user's 155–170 wpm rule)
- ASR (faster-whisper, optional): word error rate vs the script, words missing/changed, and every
  name-like token (capitalised English word not at sentence start, any token containing «الله», or an
  Arabic token with tashkeel in the script) that the transcript does not contain.
Exit 1 on a hard failure (pace out of hard range, or a name missing). Whisper can mishear: a flagged
name means "listen to this span", not "certainly wrong".
"""
import argparse, difflib, json, os, re, subprocess, sys, unicodedata

HERE = os.path.dirname(os.path.abspath(__file__))
PROFILES = os.path.normpath(os.path.join(HERE, "..", "..", "_channels", "channels.json"))
TASHKEEL = re.compile(r"[ً-ٰٟۖ-ۭـ]")


def norm(w, lang):
    w = unicodedata.normalize("NFKC", w)
    if lang == "ar":
        w = TASHKEEL.sub("", w)
        w = re.sub("[إأآٱ]", "ا", w).replace("ى", "ي").replace("ة", "ه")
    w = re.sub(r"[^\w']", "", w.lower())
    return w


def phon(w):
    """Loose phonetic key for name matching: accents off, j/h and y/i merged (Spanish J is /x/, which
    Whisper writes as H: "Jarque" -> "Harque"), double letters collapsed ("Danny" ~ "Dani")."""
    w = "".join(c for c in unicodedata.normalize("NFKD", w) if not unicodedata.combining(c)).lower()
    w = re.sub(r"[^a-z]", "", w).replace("ph", "f").replace("ck", "k").replace("qu", "k").replace("j", "h").replace("y", "i")
    return re.sub(r"(.)\1+", r"\1", w)


def tokens(text, lang):
    return [t for t in (norm(w, lang) for w in text.split()) if t]


def duration(path):
    return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]).decode())


def name_tokens(lines, lang):
    out = []
    for _, text, *_ in lines:
        for sent in re.split(r"(?<=[.!?؟])\s+", text):
            ws = sent.split()
            for i, w in enumerate(ws):
                raw = re.sub(r"[^\w؀-ۿ']", "", w)
                if not raw:
                    continue
                if lang == "en" and i > 0 and raw[0].isupper() and len(raw) > 2:
                    out.append(raw)
                if lang == "ar" and ("الله" in TASHKEEL.sub("", raw) or TASHKEEL.search(raw)):
                    out.append(raw)
    seen, res = set(), []
    for t in out:
        k = norm(t, lang)
        if k and k not in seen:
            seen.add(k); res.append(t)
    return res


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("vo"); ap.add_argument("lines"); ap.add_argument("--channel", required=True)
    ap.add_argument("--model", default=None, help="Whisper size; default small for English, medium for Arabic"); ap.add_argument("--no-asr", action="store_true"); ap.add_argument("--json")
    a = ap.parse_args()
    prof = json.load(open(PROFILES))[a.channel]
    lang = prof["lang"]
    # 29 Nov dry run: Whisper small flagged a correct «شيءٍ» as «شيئا» (false case-ending alarm); medium heard it
    # correctly and takes ~40 s for a 40 s take on 2 CPUs, so Arabic defaults to medium.
    a.model = a.model or ("medium" if lang == "ar" else "small")
    lines = json.load(open(a.lines, encoding="utf-8"))
    script = " ".join(str(l[1]) for l in lines)
    nwords = len(tokens(script, lang))
    dur = duration(a.vo)
    wpm = nwords / dur * 60 if dur else 0
    lo, hi = prof["wpm"]
    hard_pace = a.channel == "historicalmysteries"
    rep = {"channel": a.channel, "duration_s": round(dur, 2), "words": nwords, "wpm": round(wpm, 1), "wpm_range": [lo, hi],
           "pace_ok": lo <= wpm <= hi, "pace_hard": hard_pace, "hard_fail": []}
    if hard_pace and not rep["pace_ok"]:
        rep["hard_fail"].append(f"pace {wpm:.1f} wpm outside {lo}-{hi}")
    if not a.no_asr:
        try:
            from faster_whisper import WhisperModel
        except Exception:
            rep["asr"] = {"skipped": "faster-whisper not installed"}
        else:
            m = WhisperModel(a.model, device="cpu", compute_type="int8")
            # decode with ffmpeg ourselves: passing a path makes faster-whisper use PyAV, whose installed
            # version can be incompatible (seen 29 Nov 2026: open() got an unexpected keyword 'metadata_errors')
            import numpy as np
            pcm = subprocess.run(["ffmpeg", "-v", "error", "-i", a.vo, "-ac", "1", "-ar", "16000", "-f", "f32le", "-"],
                                 capture_output=True, check=True).stdout
            audio = np.frombuffer(pcm, dtype=np.float32)
            segs, _ = m.transcribe(audio, language="ar" if lang == "ar" else "en", word_timestamps=True, vad_filter=False, beam_size=5)
            words = [(w.word, w.start) for s in segs for w in (s.words or [])]
            heard = [norm(w, lang) for w, _ in words]
            heard_t = [t for _, t in words]
            ref = tokens(script, lang)
            sm = difflib.SequenceMatcher(a=ref, b=[h for h in heard if h], autojunk=False)
            edits = sum(max(i2 - i1, j2 - j1) for op, i1, i2, j1, j2 in sm.get_opcodes() if op != "equal")
            changed = [{"script": " ".join(ref[i1:i2]), "heard": " ".join([h for h in heard if h][j1:j2])}
                       for op, i1, i2, j1, j2 in sm.get_opcodes() if op != "equal"][:25]
            names = name_tokens(lines, lang)
            hs = set(h for h in heard if h)
            missing = []
            for n in names:
                k = norm(n, lang)
                pk = phon(n) if lang != "ar" else k
                if k not in hs and not any(difflib.SequenceMatcher(a=k, b=h).ratio() >= 0.85 or (lang != "ar" and phon(h) == pk) for h in hs):
                    missing.append(n)
            rep["asr"] = {"model": a.model, "wer": round(edits / max(1, len(ref)), 3), "changed": changed,
                          "names_checked": names, "names_not_heard": missing,
                          "transcript": " ".join(w for w, _ in words).strip()}
            if missing:
                rep["hard_fail"].append("names not heard as written: " + ", ".join(missing) + " (listen to these spans)")
    rep["verdict"] = "FAIL" if rep["hard_fail"] else "PASS"
    s = json.dumps(rep, ensure_ascii=False, indent=1)
    if a.json:
        open(a.json, "w", encoding="utf-8").write(s)
    print(s)
    sys.exit(1 if rep["hard_fail"] else 0)


if __name__ == "__main__":
    main()

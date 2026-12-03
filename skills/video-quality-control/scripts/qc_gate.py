#!/usr/bin/env python3
"""Measurable quality gate for a rendered Short (actual frames + actual audio, no guessing).

usage:
  python3 skills/video-quality-control/scripts/qc_gate.py <video.mp4> --channel <ch> [--narration <key>_narration.json]
                              [--listen listen.json] [--sheet out.png] [--json out.json] [--compare ref_report.json]
Exit code 0 = no HARD gate failed, 1 = at least one HARD gate failed, 2 = could not analyse.

Needs only ffmpeg/ffprobe, numpy and Pillow. Optional: tesseract + wordfreq for the mirrored-text check
(skipped, and reported as skipped, when missing).

HARD gates (block publishing): format, duration (hard range), first frame not dark/empty, no fade-in on
frame 0, no black frames, no tiled glitch frames (a frame captured as a grid of small copies), no frozen video >= 2 s, loudness -14 +/-1 LUFS, true peak <= -1 dBTP,
audio present and in sync with video length, mirrored text (when OCR is available).
SOFT gates (reported, lower the auto score, never block on their own): nominal duration, visual beat
cadence (a new visual beat at least every max_beat_gap_s), motion in the first 0.5 s, long audio
silences, narration pace (needs --narration).
The auto score is only a regression signal for the mechanical side; the /100 creative QC score in the
scheduled prompts is still scored by the model from the contact sheet and the first 2 s it watched.
"""
import argparse, json, os, re, subprocess, sys, tempfile

import numpy as np
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
PROFILES = os.path.normpath(os.path.join(HERE, "..", "..", "_channels", "channels.json"))
REPO = os.path.normpath(os.path.join(HERE, "..", "..", ".."))
SAMPLE_FPS = 4
SW, SH = 108, 192


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def probe(path):
    r = run(["ffprobe", "-v", "error", "-show_entries",
             "stream=codec_type,width,height,r_frame_rate,duration:format=duration", "-of", "json", path])
    if r.returncode:
        raise RuntimeError(r.stderr.strip())
    d = json.loads(r.stdout)
    v = next((s for s in d["streams"] if s["codec_type"] == "video"), None)
    a = next((s for s in d["streams"] if s["codec_type"] == "audio"), None)
    num, den = (v["r_frame_rate"].split("/") + ["1"])[:2] if v else ("0", "1")
    return {
        "width": int(v["width"]) if v else 0, "height": int(v["height"]) if v else 0,
        "fps": float(num) / float(den or 1) if v else 0.0,
        "duration": float(d["format"]["duration"]),
        "video_duration": float(v.get("duration", d["format"]["duration"])) if v else 0.0,
        "audio_duration": float(a.get("duration", d["format"]["duration"])) if a else 0.0,
        "has_audio": a is not None,
    }


def gray_frames(path):
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={SAMPLE_FPS},scale={SW}:{SH},format=gray",
                        "-f", "rawvideo", "-"], capture_output=True)
    buf = np.frombuffer(r.stdout, dtype=np.uint8)
    n = len(buf) // (SW * SH)
    return buf[: n * SW * SH].reshape(n, SH, SW).astype(np.float32)


def full_frame(path, t):
    f = tempfile.mktemp(suffix=".png")
    subprocess.run(["ffmpeg", "-y", "-v", "error", "-ss", f"{t:.3f}", "-i", path, "-frames:v", "1", f], check=True)
    im = Image.open(f).convert("RGB"); im.load(); os.unlink(f)
    return im


def first_frame_stats(path):
    """Frame 0 exactly (no seek) and the frame at 0.5 s, full resolution luma."""
    f0 = np.asarray(full_frame(path, 0.0).convert("L"), dtype=np.float32)
    f5 = np.asarray(full_frame(path, 0.5).convert("L"), dtype=np.float32)
    return {"f0_mean": float(f0.mean()), "f0_std": float(f0.std()), "f05_mean": float(f5.mean()),
            "f0_to_05_diff": float(np.abs(f0[::8, ::8] - f5[::8, ::8]).mean())}


def detect(path, vf=None, af=None):
    cmd = ["ffmpeg", "-v", "info", "-hide_banner", "-nostats", "-i", path]
    cmd += ["-vf", vf, "-an"] if vf else ["-af", af, "-vn"]
    cmd += ["-f", "null", "-"]
    return run(cmd).stderr


def black_intervals(path):
    out = detect(path, vf="blackdetect=d=0.25:pic_th=0.98:pix_th=0.06")
    return [(float(a), float(b)) for a, b in re.findall(r"black_start:([\d.]+) black_end:([\d.]+)", out)]


def freeze_intervals(path):
    out = detect(path, vf="freezedetect=n=-60dB:d=2")
    starts = [float(x) for x in re.findall(r"freeze_start: ([\d.]+)", out)]
    durs = [float(x) for x in re.findall(r"freeze_duration: ([\d.]+)", out)]
    if len(starts) > len(durs):  # freeze running until the end
        durs.append(-1.0)
    return [{"start": s, "dur": d} for s, d in zip(starts, durs)]


def tiled_frames(path, thresh=4.0):
    """Every frame (not sampled): the headless-Chrome capture glitch where one frame comes out as a grid of
    small copies of the screen (seen 2 Dec Biruni, 3 Dec Abu Talha, renders at --concurrency=2). A tiled frame
    repeats itself every 1/5 of the height, so its self-difference at that shift is tiny next to its own texture
    (tiled ~1.8, normal frames >= 7.8 on 6 reels). Returns the frame indices that look tiled."""
    w, h = 60, 960
    r = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf", f"scale={w}:{h}", "-pix_fmt", "gray", "-f", "rawvideo", "-"],
                       capture_output=True)
    buf = np.frombuffer(r.stdout, dtype=np.uint8)
    n = len(buf) // (w * h)
    bad = []
    for i in range(n):
        f = buf[i * w * h:(i + 1) * w * h].reshape(h, w).astype(np.float32)
        tex = np.abs(f[1:] - f[:-1]).mean() + 1e-6   # row-to-row texture (what the threshold was calibrated on)
        per = np.abs(f[: h - h // 5] - f[h // 5:]).mean()           # the grid seen so far is 5 rows (period 384 px)
        half = np.abs(f[: h - h // 10] - f[h // 10:]).mean() + 1e-6  # half a tile: large for a real grid
        # tiled: per/tex ~1.8 and per/half <= 0.24; smooth gradients also have a low per/tex but per/half >= 1
        if per / tex < thresh and per / half < 0.5:
            bad.append(i)
    return bad


def loudness(path):
    out = detect(path, af="ebur128=peak=true")
    summ = out[out.rfind("Summary:"):] if "Summary:" in out else out
    I = re.search(r"I:\s+(-?[\d.]+) LUFS", summ)
    tp = re.search(r"Peak:\s+(-?[\d.]+|-inf) dBFS", summ)
    lra = re.search(r"LRA:\s+([\d.]+) LU", summ)
    return {"integrated_lufs": float(I.group(1)) if I else None,
            "true_peak_db": (float(tp.group(1)) if tp and tp.group(1) != "-inf" else None),
            "lra": float(lra.group(1)) if lra else None}


def silences(path, dur):
    out = detect(path, af="silencedetect=noise=-38dB:d=1.4")
    res = []
    for a, b in re.findall(r"silence_start: (-?[\d.]+)[\s\S]*?silence_end: ([\d.]+)", out):
        a, b = max(0.0, float(a)), float(b)
        if b < dur - 1.5:  # a quiet tail after the last line is fine
            res.append((round(a, 2), round(b, 2)))
    return res


def beat_analysis(fr, max_gap):
    """A 'visual beat' = a sample where the image changes much more than the running motion floor
    (cut, new element, camera move start, reveal). Returns beat times and the longest gap."""
    if len(fr) < 3:
        return {"beats": [], "max_gap_s": None, "beats_per_10s": 0}
    diff = np.abs(np.diff(fr, axis=0)).mean(axis=(1, 2))           # global motion energy per 0.25 s
    # Tile-level change: a new label, prop or reveal is small on a 1080x1920 frame, so look at
    # TR x TC tiles. Each tile's change is compared with its own rolling floor (grain, particles and
    # slow camera drift are not beats; a new element, cut or camera-move start is). Calibrated on
    # the approved pilots and the 27-29 Nov productions (see tools/qc/README.md).
    TR, TC = 12, 6
    th, tw = SH // TR, SW // TC
    d = np.abs(np.diff(fr[:, : th * TR, : tw * TC], axis=0)).reshape(len(fr) - 1, TR, th, TC, tw).mean(axis=(2, 4))
    k = int(3 * SAMPLE_FPS)
    floor = np.stack([np.median(d[max(0, i - k): i + k + 1], axis=0) for i in range(len(d))])
    ev = d > (floor * 2.0 + 10.0)
    strong = d > (floor * 2.0 + 25.0)
    # Captions change every word: mask the busiest tile row in the lower half (and a busy neighbour).
    rr = ev.mean(axis=(0, 2)); med = np.median(rr) + 1e-6
    top = max(range(TR // 2, TR), key=lambda r: rr[r])
    caption_rows = []
    if rr[top] >= 1.4 * med:
        caption_rows = [top] + [r for r in (top - 1, top + 1) if TR // 2 <= r < TR and rr[r] >= 1.4 * med]
        ev[:, caption_rows, :] = False; strong[:, caption_rows, :] = False
    beat = (ev.reshape(len(d), -1).sum(axis=1) >= 2) | (strong.reshape(len(d), -1).sum(axis=1) >= 1)
    beat |= diff > 12.0                                                # hard cut / full-frame change
    times = [(i + 1) / SAMPLE_FPS for i in np.nonzero(beat)[0]]
    # merge beats closer than 0.5 s
    merged = []
    for t in times:
        if not merged or t - merged[-1] >= 0.5:
            merged.append(t)
    end = len(fr) / SAMPLE_FPS
    pts = [0.0] + merged + [end]
    gaps = np.diff(pts)
    worst = int(np.argmax(gaps)) if len(gaps) else 0
    return {"beats": [round(t, 2) for t in merged], "max_gap_s": round(float(gaps.max()), 2),
            "max_gap_at_s": round(pts[worst], 2), "beats_per_10s": round(len(merged) / end * 10, 2),
            "gaps_over_limit": int((gaps > max_gap).sum()), "mean_motion": round(float(diff.mean()), 2),
            "caption_rows_masked": caption_rows}


def mirrored_text(path, dur):
    try:
        from wordfreq import zipf_frequency
    except Exception:
        return {"skipped": "wordfreq not installed"}
    if not run(["which", "tesseract"]).stdout.strip():
        return {"skipped": "tesseract not installed"}
    from PIL import ImageOps
    def real(tsv):
        # confident (>=70) OCR tokens of 4+ letters that are common English words; noise and textures
        # produce short low-confidence fragments ("ee", "age") that must not count as text
        n = 0
        for line in tsv.splitlines()[1:]:
            c = line.split("\t")
            if len(c) >= 12 and c[10] not in ("", "-1") and float(c[10]) >= 70:
                for t in re.findall(r"[A-Za-z]{4,}", c[11]):
                    n += zipf_frequency(t.lower(), "en") >= 3
        return n
    bad, rows = [], []
    for t in sorted({0.0, 1.0, round(dur / 2, 2), max(0.0, round(dur - 1, 2))}):
        im = full_frame(path, t).convert("L")
        res = []
        for img in (im, ImageOps.mirror(im)):
            p = tempfile.mktemp(suffix=".png"); img.save(p)
            res.append(real(run(["tesseract", p, "-", "--psm", "11", "tsv"]).stdout)); os.unlink(p)
        rows.append({"t": t, "normal_words": res[0], "mirrored_words": res[1]})
        if res[1] > res[0] and res[1] >= 2:
            bad.append(t)
    return {"frames": rows, "mirrored_at": bad}


def contact_sheet(path, dur, out, n=10):
    ts = [min(dur - 0.05, max(0.0, dur * (i + 0.5) / n)) for i in range(n)]
    ts[0] = 0.0
    thumbs = [full_frame(path, t).resize((216, 384)) for t in ts]
    sheet = Image.new("RGB", (216 * 5, 384 * 2), "black")
    for i, im in enumerate(thumbs):
        sheet.paste(im, ((i % 5) * 216, (i // 5) * 384))
    sheet.save(out)
    return [round(t, 2) for t in ts]


def gate(name, ok, hard, value, expect):
    return {"gate": name, "pass": bool(ok), "hard": hard, "value": value, "expect": expect}


def analyse(path, channel, narration=None, sheet=None, listen=None):
    prof = json.load(open(PROFILES))[channel]
    p = probe(path)
    gates = []
    gates.append(gate("format_1080x1920_30fps", p["width"] == 1080 and p["height"] == 1920 and abs(p["fps"] - 30) < 0.1,
                      True, f'{p["width"]}x{p["height"]}@{p["fps"]:.2f}', "1080x1920@30"))
    lo, hi = prof["duration_hard_s"]; nlo, nhi = prof["duration_s"]
    gates.append(gate("duration_hard", lo <= p["duration"] <= hi, True, round(p["duration"], 2), [lo, hi]))
    gates.append(gate("duration_nominal", nlo <= p["duration"] <= nhi, False, round(p["duration"], 2), [nlo, nhi]))
    ff = first_frame_stats(path)
    gates.append(gate("first_frame_not_dark_or_empty", ff["f0_mean"] >= 10 and ff["f0_std"] >= 12, True,
                      {"mean": round(ff["f0_mean"], 1), "std": round(ff["f0_std"], 1)}, "mean>=10, std>=12 (0-255)"))
    gates.append(gate("first_frame_bright_enough", ff["f0_mean"] >= 25, False, round(ff["f0_mean"], 1),
                      "mean luma >=25: a dim frame 0 reads as empty in a bright feed"))
    gates.append(gate("no_fade_in_on_frame0", ff["f0_mean"] >= 0.6 * ff["f05_mean"], True,
                      {"f0": round(ff["f0_mean"], 1), "t0.5": round(ff["f05_mean"], 1)}, "frame0 luma >= 60% of luma at 0.5 s"))
    gates.append(gate("motion_in_first_0.5s", ff["f0_to_05_diff"] >= 2.0, False, round(ff["f0_to_05_diff"], 2), ">=2.0 mean abs diff"))
    bl = black_intervals(path)
    gates.append(gate("no_black_frames", not bl, True, bl, "none >=0.25 s"))
    fz = freeze_intervals(path)
    gates.append(gate("no_frozen_video_2s", not fz, True, fz, "no freeze >=2 s"))
    tf = tiled_frames(path)
    gates.append(gate("no_tiled_glitch_frames", not tf, True,
                      {"frames": tf[:30], "count": len(tf), "times_s": [round(i / max(p["fps"], 1), 2) for i in tf[:30]]},
                      "no frame rendered as a grid of small copies (render with --concurrency=1)"))
    fr = gray_frames(path)
    beats = beat_analysis(fr, prof["max_beat_gap_s"])
    gates.append(gate("visual_beat_cadence", beats["max_gap_s"] is not None and beats["max_gap_s"] <= prof["max_beat_gap_s"],
                      False, {"max_gap_s": beats["max_gap_s"], "at_s": beats.get("max_gap_at_s"), "beats_per_10s": beats["beats_per_10s"]},
                      f'new beat at least every {prof["max_beat_gap_s"]} s'))
    gates.append(gate("audio_present", p["has_audio"], True, p["has_audio"], True))
    gates.append(gate("audio_video_in_sync", abs(p["audio_duration"] - p["video_duration"]) <= 0.25, True,
                      round(p["audio_duration"] - p["video_duration"], 3), "|a-v| <= 0.25 s"))
    ld = loudness(path)
    llo, lhi = prof["loudness_lufs"]
    gates.append(gate("loudness_-14_lufs", ld["integrated_lufs"] is not None and llo <= ld["integrated_lufs"] <= lhi, True,
                      ld["integrated_lufs"], [llo, lhi]))
    gates.append(gate("true_peak", ld["true_peak_db"] is not None and ld["true_peak_db"] <= prof["true_peak_max_db"], True,
                      ld["true_peak_db"], f'<= {prof["true_peak_max_db"]} dBTP'))
    si = silences(path, p["duration"])
    gates.append(gate("no_long_silence", not si, False, si, "no silence >1.4 s before the tail"))
    if prof["lang"] == "en":
        mt = mirrored_text(path, p["duration"])
        if "skipped" in mt:
            gates.append(gate("mirrored_text", True, False, mt, "skipped"))
        else:
            gates.append(gate("mirrored_text", not mt["mirrored_at"], True, mt["mirrored_at"], "none"))
    wpm = None
    if listen and os.path.exists(listen):   # listen_check counts whitespace words over the whole take (the user's definition)
        wpm = json.load(open(listen)).get("wpm")
    if wpm is None and narration and os.path.exists(narration):
        nj = json.load(open(narration))  # narrate.py splits contractions, so it reads ~5-8 % higher
        wpm = nj.get("wpm") or nj.get("words_per_minute") or (nj.get("pace") or {}).get("wpm")
        if wpm is None and nj.get("duration_s") and nj.get("words"):
            wpm = nj["words"] / nj["duration_s"] * 60
    if wpm is not None:
        a, b = prof["wpm"]
        gates.append(gate("narration_pace_wpm", a <= wpm <= b, channel == "historicalmysteries", round(float(wpm), 1), [a, b]))
    soft = [g for g in gates if not g["hard"]]
    hard = [g for g in gates if g["hard"]]
    auto = round(100 * (0.7 * sum(g["pass"] for g in hard) / len(hard) + 0.3 * (sum(g["pass"] for g in soft) / len(soft) if soft else 1)), 1)
    rep = {"video": os.path.relpath(path, REPO) if path.startswith(REPO) else path, "channel": channel,
           "probe": p, "first_frame": ff, "beats": beats, "loudness": ld, "silences": si,
           "gates": gates, "hard_fail": [g["gate"] for g in hard if not g["pass"]],
           "soft_warn": [g["gate"] for g in soft if not g["pass"]], "auto_score": auto}
    rep["verdict"] = "FAIL" if rep["hard_fail"] else "PASS"
    if sheet:
        rep["contact_sheet"] = {"path": sheet, "times_s": contact_sheet(path, p["duration"], sheet)}
    return rep


def compare(rep, ref):
    """Regression check against a reference report (e.g. the channel's approved pilot)."""
    out = {"reference": ref.get("video"), "regressions": [], "deltas": {}}
    def d(name, a, b):
        if a is not None and b is not None:
            out["deltas"][name] = round(a - b, 2)
    d("auto_score", rep["auto_score"], ref["auto_score"])
    d("beats_per_10s", rep["beats"]["beats_per_10s"], ref["beats"]["beats_per_10s"])
    d("max_beat_gap_s", rep["beats"]["max_gap_s"], ref["beats"]["max_gap_s"])
    d("integrated_lufs", rep["loudness"]["integrated_lufs"], ref["loudness"]["integrated_lufs"])
    d("duration_s", rep["probe"]["duration"], ref["probe"]["duration"])
    if rep["auto_score"] < ref["auto_score"] - 5:
        out["regressions"].append("auto_score dropped >5 vs reference")
    if (rep["beats"]["beats_per_10s"] or 0) < 0.75 * (ref["beats"]["beats_per_10s"] or 0):
        out["regressions"].append("visual beat density <75% of reference (slideshow risk)")
    if rep["hard_fail"] and not ref["hard_fail"]:
        out["regressions"].append("hard gate failing that the reference passes: " + ", ".join(rep["hard_fail"]))
    out["verdict"] = "REGRESSION" if out["regressions"] else "OK"
    return out


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("video"); ap.add_argument("--channel", required=True)
    ap.add_argument("--narration"); ap.add_argument("--listen"); ap.add_argument("--sheet"); ap.add_argument("--json"); ap.add_argument("--compare")
    a = ap.parse_args()
    try:
        rep = analyse(os.path.abspath(a.video), a.channel, a.narration, a.sheet, a.listen)
    except Exception as e:  # noqa
        print(json.dumps({"error": str(e)})); sys.exit(2)
    if a.compare:
        rep["comparison"] = compare(rep, json.load(open(a.compare)))
    s = json.dumps(rep, indent=1, ensure_ascii=False)
    if a.json:
        open(a.json, "w").write(s)
    summary = {"verdict": rep["verdict"], "auto_score": rep["auto_score"], "hard_fail": rep["hard_fail"],
               "soft_warn": rep["soft_warn"], "lufs": rep["loudness"]["integrated_lufs"], "tp": rep["loudness"]["true_peak_db"],
               "dur": round(rep["probe"]["duration"], 2), "beats_per_10s": rep["beats"]["beats_per_10s"],
               "max_beat_gap_s": rep["beats"]["max_gap_s"]}
    if "comparison" in rep:
        summary["comparison"] = rep["comparison"]["verdict"]; summary["regressions"] = rep["comparison"]["regressions"]
    print(json.dumps(summary, ensure_ascii=False))
    sys.exit(1 if rep["hard_fail"] else 0)


if __name__ == "__main__":
    main()

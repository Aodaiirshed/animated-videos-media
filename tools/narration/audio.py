"""Voice-stem processing and automatic QC. The final -14 LUFS mix stays in the kit's sound.py;
here the narration stem is cleaned and levelled to -16 LUFS / -1.5 dBTP so music ducking has headroom."""
import json, subprocess, tempfile, os, numpy as np, soundfile as sf

SR = 24000


def resample(x, sr_in, sr_out=SR):
    if sr_in == sr_out:
        return x.astype(np.float32)
    n = int(len(x) * sr_out / sr_in)
    return np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x).astype(np.float32)


def trim(x, thr=0.004):
    idx = np.where(np.abs(x) > thr)[0]
    if len(idx) == 0:
        return x
    return x[max(0, idx[0] - int(0.03 * SR)): min(len(x), idx[-1] + int(0.08 * SR))]


def master_voice(wav_in, wav_out, target_lufs=-16.0, tp=-1.5):
    """High-pass, gentle de-ess, gentle compression, then two-pass loudnorm."""
    chain = "highpass=f=70,deesser=i=0.35:m=0.5:f=0.5,acompressor=threshold=-20dB:ratio=2.5:attack=8:release=120:makeup=2"
    m = subprocess.run(["ffmpeg", "-hide_banner", "-y", "-i", wav_in, "-af", f"{chain},loudnorm=I={target_lufs}:TP={tp}:LRA=9:print_format=json", "-f", "null", "-"],
                       capture_output=True, text=True).stderr
    j = json.loads(m[m.rfind("{"): m.rfind("}") + 1])
    ln = (f"loudnorm=I={target_lufs}:TP={tp}:LRA=9:measured_I={j['input_i']}:measured_TP={j['input_tp']}:"
          f"measured_LRA={j['input_lra']}:measured_thresh={j['input_thresh']}:offset={j['target_offset']}:linear=true")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", wav_in, "-af", f"{chain},{ln}", "-ar", "48000", "-ac", "1", wav_out], check=True)
    return measure(wav_out)


def measure(wav):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-i", wav, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    tail = e[e.rfind("Summary:"):]
    def grab(label):
        for line in tail.splitlines():
            if line.strip().startswith(label):
                try:
                    return float(line.split(":")[1].split()[0])
                except ValueError:
                    return None
    return {"lufs": grab("I:"), "true_peak_db": grab("Peak:")}


def qc(audio, sr, scenes, script_chars):
    """Automatic checks. They catch broken audio; they do not replace listening."""
    issues = []
    a = np.asarray(audio, np.float32)
    dur = len(a) / sr
    if dur < 1:
        issues.append("missing or near-empty audio")
    clip = float(np.mean(np.abs(a) > 0.995))
    if clip > 0.0005:
        issues.append(f"clipping on {clip:.2%} of samples")
    # abnormal silence inside speech (> 1.4 s)
    win = int(0.05 * sr)
    if len(a) > win:
        rms = np.sqrt(np.convolve(a ** 2, np.ones(win) / win, mode="valid")[::win])
        quiet = rms < 0.003
        run = best = 0
        for q in quiet:
            run = run + 1 if q else 0
            best = max(best, run)
        if best * 0.05 > 1.4:
            issues.append(f"silence gap {best * 0.05:.1f}s")
    # speech rate sanity per scene (truncated or runaway lines)
    for s in scenes:
        d = s["end"] - s["start"]
        cps = len(s["text"]) / max(d, 0.05)
        if cps > 30:
            issues.append(f"scene {s['id']}: too fast/truncated ({cps:.0f} chars/s)")
        if cps < 6 and len(s["text"]) > 12:
            issues.append(f"scene {s['id']}: suspiciously slow/garbled ({cps:.0f} chars/s)")
    # ending cut off: last 40 ms still loud
    if len(a) > win and np.sqrt(np.mean(a[-win:] ** 2)) > 0.05:
        issues.append("audio ends abruptly (possible truncated sentence)")
    return {"duration_s": round(dur, 2), "issues": issues, "pass": not issues}

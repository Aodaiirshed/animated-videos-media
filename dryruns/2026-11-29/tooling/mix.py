"""Dry-run mixer: reuse kit-v3 sound.py helpers, music from the Pixabay library, duck under the voice,
then hit -14 LUFS / TP <= -1 with volume + alimiter (single-pass loudnorm lands ~-16.6, per the kit notes).
usage: python3 mix.py <key> <spec.json> <video_silent.mp4> <out.mp4>
spec: {"music": "px_x.mp3" | null, "trim": 2.0, "gain": 0.07, "ambience": 0.0, "events": [[kind, scene, word|null, offset, gain], ...]}"""
import json, re, subprocess, sys
sys.path.insert(0, "/home/claude/studio/scripts")
import numpy as np, soundfile as sf
import sound as S

key, spec_p, silent, out = sys.argv[1:5]
spec = json.load(open(spec_p))
A = S.A; SR = S.SR
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.6
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(axis=1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
mus = np.zeros(n); sfx = np.zeros(n)
if spec.get("music"):
    mus += S.music(spec["music"], spec.get("trim", 1.0), d, spec.get("gain", 0.07))[:n]
if spec.get("ambience"):
    sfx += S.wind(d, spec["ambience"], 120, 700)[:n]
for kind, scene, word, off, g in spec.get("events", []):
    t = (S.word_t(sc, scene, word) if word else S.scene_t(sc, scene)) + off
    clip = {"thump": lambda: S.thump(gain=g), "boom": lambda: S.boom(1.8, g), "whoosh": lambda: S.whoosh(0.8, g),
            "beep": lambda: S.beep(0.15, 1000, g), "crowd": lambda: S.crowd(3.0, g), "buzz": lambda: S.buzz(1.5, g)}[kind]()
    S.place(sfx, clip, t)
for s in [s["start"] for s in sc["scenes"]][1:]:
    S.place(sfx, S.whoosh(0.7, spec.get("whoosh", 0.08)), s - 0.4)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
sf.write(f"/tmp/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)

def lufs(p):
    e = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", p, "-af", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True).stderr
    s = e[e.rfind("Summary:"):]
    return float(re.search(r"I:\s+(-?[\d.]+)", s).group(1)), float(re.search(r"Peak:\s+(-?[\d.]+)", s).group(1))

gain = 0.0
for it in range(5):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"/tmp/{key}_mix.wav", "-af", f"volume={gain}dB,alimiter=limit=0.79:level=disabled", "-ar", "48000", f"/tmp/{key}_mixL.wav"], check=True)
    I, tp = lufs(f"/tmp/{key}_mixL.wav")
    print(f"pass {it}: gain {gain:+.1f} dB -> {I} LUFS, TP {tp}")
    if -14.6 <= I <= -13.4 and tp <= -1.0: break
    gain += -14.0 - I
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", silent, "-i", f"/tmp/{key}_mixL.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", out], check=True)
print("muxed", out)

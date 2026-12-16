import json, subprocess, numpy as np, soundfile as sf, sys
from sound import *
key = "Gerrard"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.5
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
t = t_arr(d)[:n]
def at(name, start, trim=0.0):
    m = music(name, trim, d, MUS)[:n]; m = np.roll(m, int(start * SR)); m[: int(start * SR)] = 0; return m
tn, tt, ts = scene_t(sc, "night"), scene_t(sc, "top"), scene_t(sc, "slip")
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
b = at("px_inspiration-piano-music.mp3", tn - 0.3)
c = at("px_suspense-cinematic.mp3", tt - 0.2, 20.0)
e = at("px_cvilni-violin-1.mp3", ts - 0.2)
def x(t0, w): return np.clip((t - t0) / w, 0, 1)
xb, xc, xe = x(tn - 0.3, 1.0), x(tt - 0.2, 0.8), x(ts - 0.2, 0.8)
mus = a * (1 - xb) + b * xb * (1 - xc) + c * xc * (1 - xe) + e * xe
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
W = lambda s, w: word_t(sc, s, w)
place(sfx, crowd(5.2, 0.16), 0.0)                                  # angry crowd outside
place(sfx, wind(5.2, 0.05, 200, 1200), 0.0)                    # fire bed
for k in range(10): place(sfx, beep(0.015, 2400 + 300 * (k % 3), 0.03), 0.1 + k * 0.47)   # crackles
place(sfx, boom(1.0, 0.22), W("hook", "burned"))
place(sfx, whoosh(0.6, 0.1, 3000), W("hook", "six") - 0.2)           # inset cup
place(sfx, beep(0.4, 2600, 0.035), W("istanbul", "halftime"))       # half-time whistle
place(sfx, crowd(3.5, 0.35), W("istanbul", "back") - 0.2)
place(sfx, boom(1.3, 0.28), W("istanbul", "win"))
place(sfx, whoosh(0.5, 0.1, 3500), W("offer", "july"))              # contract slides
place(sfx, thump(0.25, 60, 0.5), W("offer", "no"))                  # REJECTED
place(sfx, thump(0.2, 90, 0.35), W("bid", "chelsea"))
place(sfx, boom(1.0, 0.24), W("bid", "british"))
place(sfx, crowd(3.0, 0.2), scene_t(sc, "burn"))
place(sfx, wind(3.0, 0.06, 300, 1800), scene_t(sc, "burn"))
place(sfx, boom(1.0, 0.2), W("burn", "fire"))
for k in range(10): place(sfx, beep(0.02, 3800, 0.025), W("night", "fouryear") + k * 0.1)   # pen
place(sfx, thump(0.2, 80, 0.35), W("night", "stays"))
for k in range(3): place(sfx, thump(0.1, 180, 0.3), W("top", "three") + k * 0.12)
place(sfx, crowd(2.0, 0.18), scene_t(sc, "visitors"))                # tunnel murmur
place(sfx, boom(1.0, 0.25), W("visitors", "chelsea"))
place(sfx, thump(0.12, 140, 0.4), W("slip", "slips"))
place(sfx, thump(0.18, 110, 0.5), W("slip", "scores") - 0.1)        # strike
place(sfx, crowd(2.5, 0.3), W("slip", "scores"))
place(sfx, beep(0.5, 2600, 0.035), W("title", "lose") - 0.3)         # full-time whistle
place(sfx, boom(1.2, 0.25), W("title", "two"))
place(sfx, boom(1.4, 0.22), W("loop", "said"))
for s in [s["start"] for s in sc["scenes"]][1:]: place(sfx, whoosh(0.7, 0.07), s - 0.4)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"/home/claude/work/{key}_mix.wav", "-af", "volume=2.5dB,alimiter=limit=0.79:level=disabled,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", f"/home/claude/out/{key}_mix.m4a"], check=True)
sp = env > env.max() * 0.15
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print("VO-music gap during speech dB:", round(rms(vo[sp]) - rms((mus * duck)[sp]), 1))

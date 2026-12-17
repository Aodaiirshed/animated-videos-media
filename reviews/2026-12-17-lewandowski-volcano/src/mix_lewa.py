import json, subprocess, numpy as np, soundfile as sf, sys
from sound import *
key = "Lewa"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.5
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
t = t_arr(d)[:n]
def at(name, start, trim=0.0):
    m = music(name, trim, d, MUS)[:n]; m = np.roll(m, int(start * SR)); m[: int(start * SR)] = 0; return m
tg, tr, tf = scene_t(sc, "grounded"), scene_t(sc, "relegated"), scene_t(sc, "final")
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
b = at("px_cvilni-violin-1.mp3", tg - 0.3)
c = at("px_the-epic-dramatic-movie-score-short.mp3", tf - 0.3)
def x(t0, w): return np.clip((t - t0) / w, 0, 1)
xb, xc = x(tg - 0.3, 1.0), x(tf - 0.3, 0.6)
mus = a * (1 - xb) + b * xb * (1 - xc) + c * xc
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
W = lambda s, w: word_t(sc, s, w)
place(sfx, wind(4.2, 0.06, 80, 400), 0.0)                       # volcanic rumble bed
place(sfx, boom(1.4, 0.3), W("hook", "volcano"))
place(sfx, boom(1.0, 0.18), W("hook", "erupted"))
place(sfx, thump(0.18, 90, 0.35), W("poznan", "twentyten"))
place(sfx, thump(0.18, 110, 0.5), W("poznan", "striker") + 0.1)  # ball strike
place(sfx, crowd(1.8, 0.22), W("poznan", "striker") + 0.4)
place(sfx, whoosh(0.5, 0.1, 3500), W("offer", "sam"))             # offer slides
place(sfx, whoosh(0.5, 0.1, 3500), W("offer", "books") - 0.1)     # boarding pass
place(sfx, thump(0.2, 80, 0.35), W("offer", "books") + 0.2)
place(sfx, boom(1.3, 0.28), W("ash", "erupts"))
place(sfx, wind(3.0, 0.08, 150, 900), W("ash", "ash"))            # ash cloud
for k in range(4): place(sfx, beep(0.03, 1800, 0.03), W("grounded", "never") - 0.06 + k * 0.1)   # board flaps
place(sfx, thump(0.25, 60, 0.5), W("grounded", "never"))
for k in range(8): place(sfx, beep(0.02, 3800, 0.025), W("dortmund", "signed") + k * 0.1)       # pen
place(sfx, boom(1.0, 0.22), W("dortmund", "instead"))
place(sfx, wind(5.0, 0.07, 1500, 6000), tr)                        # rain
place(sfx, beep(0.5, 2600, 0.035), W("relegated", "wigan"))        # full-time whistle
place(sfx, boom(1.2, 0.25), W("relegated", "relegated"))
for wv in [("final", "scores", -0.1), ("final", "hattrick", 0.0)]:
    place(sfx, thump(0.18, 110, 0.5), W(wv[0], wv[1]) + wv[2]); place(sfx, crowd(1.6, 0.3), W(wv[0], wv[1]) + 0.2)
place(sfx, crowd(3.0, 0.32), W("double", "beat"))
place(sfx, boom(1.3, 0.26), W("double", "double"))
place(sfx, boom(1.0, 0.2), W("loop", "down"))
place(sfx, boom(1.4, 0.24), W("loop", "never"))
for s in [s["start"] for s in sc["scenes"]][1:]: place(sfx, whoosh(0.7, 0.07), s - 0.4)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
import os; os.makedirs("/home/claude/work", exist_ok=True); os.makedirs("/home/claude/out", exist_ok=True)
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"/home/claude/work/{key}_mix.wav", "-af", "volume=2.5dB,alimiter=limit=0.79:level=disabled,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", f"/home/claude/out/{key}_mix.m4a"], check=True)
sp = env > env.max() * 0.15
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print("VO-music gap during speech dB:", round(rms(vo[sp]) - rms((mus * duck)[sp]), 1))

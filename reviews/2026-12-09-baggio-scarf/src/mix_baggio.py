import json, subprocess, numpy as np, soundfile as sf, sys
from sound import *
key = "Baggio"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.4
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
t = t_arr(d)[:n]
tr = scene_t(sc, "return")
def at(name, start):
    m = music(name, 0.0, d, MUS)[:n]; m = np.roll(m, int(start * SR)); m[: int(start * SR)] = 0; return m
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
b = at("px_cvilni-violin-1.mp3", tr - 0.5)
xb = np.clip((t - (tr - 0.5)) / 1.5, 0, 1)
mus = a * (1 - xb) + b * xb
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
place(sfx, crowd(3.2, 0.35), 0.0)                                   # riot crowd from frame 0
place(sfx, boom(1.4, 0.35), word_t(sc, "hook", "sold"))
place(sfx, thump(0.2, 90, 0.35), word_t(sc, "hook", "rioted"))
place(sfx, crowd(3.0, 0.2), scene_t(sc, "name"))
place(sfx, thump(0.12, 140, 0.35), scene_t(sc, "name") + 0.8)       # touch on the ball
place(sfx, whoosh(0.5, 0.15, 7000), word_t(sc, "sale", "rivals"))   # pen
place(sfx, boom(1.4, 0.35), word_t(sc, "sale", "juventus"))
place(sfx, thump(0.2, 70, 0.4), scene_t(sc, "fee") + 0.05)          # paper slap
place(sfx, crowd(4.0, 0.35), scene_t(sc, "riot"))
for k in range(4): place(sfx, thump(0.15, 60 + 20 * k, 0.25), scene_t(sc, "riot") + 0.5 + 0.8 * k)
place(sfx, crowd(4.5, 0.22), scene_t(sc, "return"))
place(sfx, thump(0.12, 140, 0.4), word_t(sc, "goal", "scored") - 0.3)
place(sfx, crowd(2.0, 0.38), word_t(sc, "goal", "scored"))
place(sfx, beep(0.35, 2600, 0.05), word_t(sc, "penalty", "penalty") - 0.3)   # whistle
place(sfx, boom(1.2, 0.3), word_t(sc, "refuse", "refused"))
place(sfx, thump(0.12, 140, 0.4), word_t(sc, "save", "saved") - 0.3)
place(sfx, thump(0.2, 80, 0.4), word_t(sc, "save", "saved"))
place(sfx, crowd(2.2, 0.38), word_t(sc, "save", "saved") + 0.1)
place(sfx, wind(2.5, 0.05), scene_t(sc, "scarf"))
place(sfx, whoosh(1.0, 0.12, 3000), word_t(sc, "scarf", "purple"))
place(sfx, crowd(3.5, 0.3), word_t(sc, "payoff", "picked"))
place(sfx, crowd(4.5, 0.32), scene_t(sc, "reveal"))
for s in [s["start"] for s in sc["scenes"]][1:]: place(sfx, whoosh(0.7, 0.07), s - 0.4)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
sf.write(f"/tmp/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"/tmp/{key}_mix.wav", "-af", "loudnorm=I=-12.9:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", f"/home/claude/out/{key}_mix.m4a"], check=True)
sp = env > env.max() * 0.15
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print("VO-music gap during speech dB:", round(rms(vo[sp]) - rms((mus * duck)[sp]), 1))

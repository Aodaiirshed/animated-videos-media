import json, subprocess, numpy as np, soundfile as sf, sys
from sound import *
key = "Bergkamp"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.35
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
t = t_arr(d)[:n]
ts = scene_t(sc, "turn")
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
b = music("px_the-epic-dramatic-movie-score-short.mp3", 0.0, d, MUS)[:n]
b = np.roll(b, int((ts - 0.3) * SR)); b[: int((ts - 0.3) * SR)] = 0
xf = np.clip((t - (ts - 0.3)) / 1.2, 0, 1)
mus = (a * (1 - xf) + b * xf) * np.minimum(1, np.maximum(0, (d - t) / 1.8))
sfx = np.zeros(n)
place(sfx, wind(2.5, 0.06), 0.0)                       # jet hum under the hook
place(sfx, boom(1.8, 0.35), 0.05)
place(sfx, thump(0.22, 60, 0.5), word_t(sc, "hook", "ever"))
place(sfx, crowd(1.6, 0.25), word_t(sc, "twist", "worlds") + 0.25)
place(sfx, thump(0.15, 90, 0.4), word_t(sc, "twist", "worlds"))
place(sfx, boom(1.6, 0.4), word_t(sc, "context", "engine"))
place(sfx, thump(0.25, 55, 0.5), word_t(sc, "context", "cut"))
for k in range(4): place(sfx, beep(0.18, 880, 0.07), word_t(sc, "scare", "bomb") - 0.15 + k * 0.32)
place(sfx, whoosh(1.2, 0.12), word_t(sc, "vow", "not"))   # pass tears
place(sfx, thump(0.2, 70, 0.45), word_t(sc, "vow", "ever"))
place(sfx, thump(0.2, 75, 0.45), word_t(sc, "cost", "tenth"))
place(sfx, wind(1.6, 0.05), word_t(sc, "roads", "drove"))
place(sfx, whoosh(1.0, 0.14), word_t(sc, "roads", "trains"))
place(sfx, thump(0.2, 65, 0.5), word_t(sc, "roads", "missed"))
place(sfx, boom(2.0, 0.35), word_t(sc, "turn", "france"))
place(sfx, crowd(4.4, 0.22), scene_t(sc, "final"))
for k in range(4): place(sfx, beep(0.05, 1500, 0.04), word_t(sc, "final", "time") + k * 0.5)
place(sfx, thump(0.18, 95, 0.45), word_t(sc, "payoff", "sends"))   # long ball strike
place(sfx, whoosh(1.6, 0.1), word_t(sc, "payoff", "sends") + 0.1)
for w in ["control", "cut"]: place(sfx, thump(0.12, 110, 0.35), word_t(sc, "payoff", w))
place(sfx, thump(0.2, 90, 0.55), word_t(sc, "payoff", "goal"))
place(sfx, crowd(4.5, 0.5), word_t(sc, "payoff", "goal") + 0.1)
place(sfx, boom(2.2, 0.5), word_t(sc, "payoff", "goal") + 0.1)
place(sfx, wind(3.0, 0.05), scene_t(sc, "loop"))
for s in [s["start"] for s in sc["scenes"]][1:]: place(sfx, whoosh(0.7, 0.08), s - 0.4)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
sf.write(f"/tmp/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"/tmp/{key}_mix.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", f"/home/claude/out/{key}_mix.m4a"], check=True)
sp = env > env.max() * 0.15
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print("VO-music gap during speech dB:", round(rms(vo[sp]) - rms((mus * duck)[sp]), 1))

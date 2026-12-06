import json, subprocess, numpy as np, soundfile as sf, sys
from sound import *
key = "Lambert"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.35
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
t = t_arr(d)[:n]
ts = scene_t(sc, "callup")
a = music("px_inspiration-piano-music.mp3", 0.0, d, MUS)[:n]
b = music("px_the-epic-dramatic-movie-score-short.mp3", 0.0, d, MUS)[:n]
b = np.roll(b, int((ts - 0.3) * SR)); b[: int((ts - 0.3) * SR)] = 0
xf = np.clip((t - (ts - 0.3)) / 1.5, 0, 1)
mus = (a * (1 - xf) + b * xf) * np.minimum(1, np.maximum(0, (d - t) / 1.8))
sfx = np.zeros(n)
for k in range(3): place(sfx, thump(0.08, 420, 0.18), 0.45 + k * 1.1)   # lids clanking on the line
place(sfx, thump(0.1, 380, 0.25), word_t(sc, "hook", "lids"))
place(sfx, whoosh(0.6, 0.12), scene_t(sc, "twist") - 0.1)            # lid flies up
place(sfx, crowd(2.2, 0.25), word_t(sc, "twist", "scored"))
place(sfx, thump(0.18, 95, 0.5), word_t(sc, "twist", "scored"))
place(sfx, thump(0.25, 55, 0.5), word_t(sc, "cut", "go"))             # gate shuts
place(sfx, wind(3.0, 0.05), scene_t(sc, "quote"))                     # rain
place(sfx, thump(0.2, 70, 0.4), word_t(sc, "blackpool", "club"))
place(sfx, whoosh(0.8, 0.1), word_t(sc, "blackpool", "contract"))
for k in range(5): place(sfx, thump(0.08, 420, 0.16), scene_t(sc, "factory") + 0.3 + k * 0.9)
place(sfx, thump(0.2, 75, 0.45), word_t(sc, "factory", "twenty"))
for w in ["macclesfield", "stockport", "rochdale", "bristol", "southampton"]: place(sfx, thump(0.12, 110, 0.3), word_t(sc, "climb", w))
place(sfx, crowd(2.0, 0.2), word_t(sc, "climb", "goal"))
place(sfx, boom(1.8, 0.3), word_t(sc, "callup", "england"))
place(sfx, crowd(3.5, 0.22), scene_t(sc, "debut"))
place(sfx, thump(0.18, 95, 0.45), scene_t(sc, "payoff") - 0.6)        # cross struck
place(sfx, thump(0.2, 90, 0.55), word_t(sc, "payoff", "header"))
place(sfx, crowd(4.0, 0.5), word_t(sc, "payoff", "header") + 0.15)
place(sfx, boom(2.2, 0.45), word_t(sc, "payoff", "header") + 0.15)
place(sfx, thump(0.25, 60, 0.45), word_t(sc, "return", "bought"))
place(sfx, boom(2.0, 0.35), word_t(sc, "return", "liverpool"))
place(sfx, crowd(3.0, 0.3), scene_t(sc, "loop") + 0.8)
for s in [s["start"] for s in sc["scenes"]][1:]: place(sfx, whoosh(0.7, 0.07), s - 0.4)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
sf.write(f"/tmp/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"/tmp/{key}_mix.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", f"/home/claude/out/{key}_mix.m4a"], check=True)
sp = env > env.max() * 0.15
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print("VO-music gap during speech dB:", round(rms(vo[sp]) - rms((mus * duck)[sp]), 1))

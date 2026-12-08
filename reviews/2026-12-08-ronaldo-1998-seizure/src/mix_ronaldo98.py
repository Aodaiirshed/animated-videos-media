import json, subprocess, numpy as np, soundfile as sf, sys
from sound import *
key = "Ronaldo98"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.4
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
t = t_arr(d)[:n]
tk = scene_t(sc, "knee"); tw = scene_t(sc, "wc2002")
def at(name, start):
    m = music(name, 0.0, d, MUS)[:n]; m = np.roll(m, int(start * SR)); m[: int(start * SR)] = 0; return m
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
b = at("px_inspiration-piano-music.mp3", tk - 0.4)
c = at("px_the-epic-dramatic-movie-score-short.mp3", tw - 0.5)
xb = np.clip((t - (tk - 0.4)) / 1.2, 0, 1); xc = np.clip((t - (tw - 0.5)) / 1.0, 0, 1)
mus = (a * (1 - xb) + b * xb) * (1 - xc) + c * xc
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
for k in range(6): place(sfx, beep(0.04, 1500, 0.05), 0.05 + k * 0.45)                 # clock ticks
place(sfx, boom(1.6, 0.35), word_t(sc, "hook", "seizure"))
place(sfx, crowd(2.0, 0.25), scene_t(sc, "twist"))
place(sfx, crowd(3.0, 0.18), scene_t(sc, "context"))
place(sfx, thump(0.25, 70, 0.6), word_t(sc, "hotel", "roberto") - 0.1)               # door bursts
place(sfx, whoosh(0.5, 0.15, 7000), word_t(sc, "sheet", "without"))                  # pen strike
for k in range(3): place(sfx, beep(0.08, 1200, 0.06), scene_t(sc, "clinic") + 0.27 + 0.4 * k)
place(sfx, whoosh(0.5, 0.15, 7000), word_t(sc, "zagallo", "back"))
place(sfx, thump(0.2, 90, 0.4), word_t(sc, "zagallo", "back") + 0.2)
place(sfx, crowd(2.5, 0.3), word_t(sc, "final", "threenil"))
place(sfx, thump(0.15, 120, 0.4), word_t(sc, "final", "threenil"))
place(sfx, thump(0.3, 50, 0.6), word_t(sc, "knee", "knee"))
place(sfx, beep(0.3, 2400, 0.04), scene_t(sc, "again"))                               # whistle-ish
place(sfx, thump(0.3, 55, 0.6), word_t(sc, "again", "again"))
place(sfx, wind(2.0, 0.05), scene_t(sc, "out"))
place(sfx, boom(2.0, 0.4), word_t(sc, "wc2002", "2002"))
place(sfx, crowd(3.5, 0.3), word_t(sc, "wc2002", "2002"))
place(sfx, thump(0.15, 140, 0.45), word_t(sc, "payoff", "scored") - 0.25)            # ball strike
place(sfx, crowd(2.0, 0.35), word_t(sc, "payoff", "scored"))
place(sfx, thump(0.15, 140, 0.45), word_t(sc, "payoff", "both") - 0.1)
place(sfx, crowd(3.0, 0.4), word_t(sc, "payoff", "both") + 0.1)
place(sfx, boom(2.2, 0.45), word_t(sc, "reveal", "champion"))
place(sfx, crowd(3.5, 0.35), word_t(sc, "reveal", "world"))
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

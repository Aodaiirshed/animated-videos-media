import json, subprocess, numpy as np, soundfile as sf, sys, os
from sound import *
key = "Rat"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.6
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
t = t_arr(d)[:n]
def at(name, start, trim=0.0):
    m = music(name, trim, d, MUS)[:n]; m = np.roll(m, int(start * SR)); m[: int(start * SR)] = 0; return m
W = lambda s, w, k=0: word_t(sc, s, w, k)
ta = scene_t(sc, "aston")
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
c = at("px_the-epic-dramatic-movie-score-short.mp3", ta - 0.2)
xc = np.clip((t - (ta - 0.2)) / 0.8, 0, 1)
mus = a * (1 - xc) + c * xc
tl = scene_t(sc, "lights")
mus *= 1 - 0.85 * np.clip(1 - np.abs(t - (tl - 0.15)) / 0.35, 0, 1)     # hush before "Yellow meant caution"
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
place(sfx, thump(0.2, 80, 0.5), 0.0)                                     # frame-0 hit
place(sfx, crowd(3.8, 0.12), 0.0)                                        # Wembley crowd, outraged
place(sfx, beep(0.5, 2600, 0.035), 0.02)                                 # referee's whistle on frame 0
place(sfx, thump(0.15, 120, 0.35), W("hook", "refused") - 0.1)
place(sfx, thump(0.22, 70, 0.4), W("nocard", "red"))                     # NO CARDS stamp
place(sfx, crowd(4.5, 0.16), scene_t(sc, "stakes"))
for k in range(10): place(sfx, beep(0.03, 1800, 0.02), W("interp", "minutes") + 0.35 * k)  # clock ticks
place(sfx, thump(0.25, 70, 0.45), W("interp", "stopped"))
place(sfx, whoosh(0.5, 0.08, 3000), W("carpet", "crumpled"))
place(sfx, thump(0.15, 110, 0.3), W("carpet", "sat"))
place(sfx, thump(0.12, 140, 0.4), scene_t(sc, "win") + 0.7)              # header
place(sfx, crowd(2.2, 0.3), scene_t(sc, "win") + 0.75)                   # goal roar
place(sfx, beep(0.04, 700, 0.015), W("win", "booked"))
for k in range(5): place(sfx, beep(0.04, 900, 0.012), W("charlton", "newspaper") - 0.3 + 0.08 * k)  # paper rustle
place(sfx, wind(4.5, 0.03, 100, 400), ta)                                # engine idle
place(sfx, beep(0.06, 1200, 0.03), W("aston", "light"))
place(sfx, thump(0.2, 90, 0.45), W("lights", "yellow"))
place(sfx, boom(1.2, 0.2), W("lights", "red"))
place(sfx, crowd(2.0, 0.14), W("payoff", "cards"))
place(sfx, beep(0.45, 2600, 0.03), W("payoff", "cards") - 0.3)
place(sfx, thump(0.2, 80, 0.4), scene_t(sc, "loop"))
for s in [s["start"] for s in sc["scenes"]][1:]: place(sfx, whoosh(0.7, 0.05), s - 0.4)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"/home/claude/work/{key}_mix.wav", "-af", "volume=2.5dB,alimiter=limit=0.79:level=disabled,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", f"/home/claude/out/{key}_mix.m4a"], check=True)
sp = env > env.max() * 0.15
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print("VO-music gap during speech dB:", round(rms(vo[sp]) - rms((mus * duck)[sp]), 1))

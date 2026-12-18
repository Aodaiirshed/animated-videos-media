import json, subprocess, numpy as np, soundfile as sf, sys, os
from sound import *
key = "Lehm"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.5
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
t = t_arr(d)[:n]
def at(name, start, trim=0.0):
    m = music(name, trim, d, MUS)[:n]; m = np.roll(m, int(start * SR)); m[: int(start * SR)] = 0; return m
W = lambda s, w, k=0: word_t(sc, s, w, k)
ta, tp, tu = scene_t(sc, "ayala"), W("payoff", "saved"), scene_t(sc, "auction")
a = music("px_dark-mystery.mp3", 0.0, d, MUS)[:n]
b = at("px_the-epic-dramatic-movie-score-short.mp3", ta - 0.3)
c = at("px_inspiration-piano-music.mp3", tu - 0.4)
def x(t0, w): return np.clip((t - t0) / w, 0, 1)
xb, xc = x(ta - 0.3, 0.8), x(tu - 0.4, 1.0)
mus = a * (1 - xb) + b * xb * (1 - xc) + c * xc
# 0.3 s of near-silence in the music before the payoff line
mus *= 1 - 0.85 * np.clip(1 - np.abs(t - (tp - 0.2)) / 0.3, 0, 1)
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
place(sfx, crowd(2.4, 0.16), 0.0)                                   # stadium bed on frame 0
place(sfx, thump(0.2, 70, 0.45), 0.0)                               # hit on frame 0
place(sfx, whoosh(0.5, 0.08, 6000), W("hook", "secret"))            # paper slides
place(sfx, thump(0.25, 90, 0.55), W("million", "million") + 0.05)   # gavel
place(sfx, crowd(2.2, 0.2), W("berlin", "argentina"))
place(sfx, beep(0.45, 2600, 0.035), W("berlin", "penalties"))       # whistle
for k in range(10): place(sfx, beep(0.02, 3400 + 200 * (k % 3), 0.02), W("note", "pencilled") + k * 0.09)  # pencil scratch
for k in range(7): place(sfx, beep(0.02, 1500, 0.02), W("messi", "seven") + k * 0.07)  # ticks
place(sfx, boom(1.0, 0.16), W("messi", "never"))
place(sfx, whoosh(0.4, 0.08, 7000), W("sock", "pulls"))
place(sfx, crowd(3.0, 0.14), W("ayala", "roberto"))
place(sfx, thump(0.18, 110, 0.5), W("ayala", "saved") - 0.33)       # strike
place(sfx, thump(0.22, 70, 0.6), W("ayala", "saved") - 0.13)        # save
place(sfx, crowd(1.8, 0.3), W("ayala", "saved"))
for k in range(7): place(sfx, beep(0.025, 1200, 0.02), W("cambiasso", "name") - 0.4 + k * 0.08)
place(sfx, boom(1.2, 0.22), W("cambiasso", "note"))
place(sfx, wind(1.6, 0.03, 200, 700), W("reads", "lehmann"))       # held breath
place(sfx, thump(0.18, 110, 0.5), W("payoff", "saved") - 0.2)
place(sfx, thump(0.25, 60, 0.7), W("payoff", "saved"))
place(sfx, boom(1.4, 0.3), W("payoff", "saved"))
place(sfx, crowd(3.2, 0.36), W("payoff", "germany") - 0.2)
place(sfx, thump(0.25, 90, 0.45), W("auction", "million") + 0.05) # gavel
place(sfx, boom(1.2, 0.2), W("loop", "never"))
for s in [s["start"] for s in sc["scenes"]][1:]: place(sfx, whoosh(0.7, 0.07), s - 0.4)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
os.makedirs("/home/claude/work", exist_ok=True); os.makedirs("/home/claude/out", exist_ok=True)
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"/home/claude/work/{key}_mix.wav", "-af", "volume=2.5dB,alimiter=limit=0.79:level=disabled,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", f"/home/claude/out/{key}_mix.m4a"], check=True)
sp = env > env.max() * 0.15
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print("VO-music gap during speech dB:", round(rms(vo[sp]) - rms((mus * duck)[sp]), 1))

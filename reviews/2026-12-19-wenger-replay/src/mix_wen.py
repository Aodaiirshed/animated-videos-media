import json, subprocess, numpy as np, soundfile as sf, sys, os
from sound import *
key = "Wen"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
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
to, tr, tp = scene_t(sc, "offer"), scene_t(sc, "replay"), W("payoff", "arsenal")
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
b = at("px_inspiration-piano-music.mp3", to - 0.3)
c = at("px_the-epic-dramatic-movie-score-short.mp3", tr - 0.3)
def x(t0, w): return np.clip((t - t0) / w, 0, 1)
xb, xc = x(to - 0.3, 0.8), x(tr - 0.3, 0.8)
mus = a * (1 - xb) + b * xb * (1 - xc) + c * xc
mus *= 1 - 0.85 * np.clip(1 - np.abs(t - (tp - 0.2)) / 0.3, 0, 1)   # dip before the payoff line
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
place(sfx, crowd(2.6, 0.16), 0.0)
place(sfx, thump(0.2, 70, 0.5), 0.0)                                 # hit on frame 0
place(sfx, thump(0.18, 90, 0.35), W("hook", "tie"))                  # board punch
place(sfx, whoosh(0.5, 0.1, 5000), W("hook", "gave") - 0.1)          # ball handed across
place(sfx, beep(0.05, 900, 0.05), W("hook", "gave") + 0.1)           # strike-through
place(sfx, boom(1.0, 0.16), W("cost", "risked"))
place(sfx, crowd(3.0, 0.16), W("kickout", "oneall"))
place(sfx, thump(0.16, 110, 0.45), W("kickout", "kicks"))            # keeper's kick
place(sfx, whoosh(0.5, 0.07, 4000), W("throw", "throws"))
place(sfx, thump(0.15, 120, 0.35), W("kanu", "kanu") + 0.33)         # the touch
place(sfx, boom(1.0, 0.14), W("kanu", "know"))
place(sfx, thump(0.15, 110, 0.4), W("goal", "overmars") - 0.3)       # square ball
place(sfx, thump(0.22, 70, 0.6), W("goal", "scores") + 0.27)         # finish
place(sfx, crowd(2.0, 0.32), W("goal", "scores") + 0.3)
place(sfx, beep(0.5, 2700, 0.03), W("fury", "sheffield"))            # referee's whistle
place(sfx, crowd(2.6, 0.22), W("fury", "manager"))
place(sfx, wind(1.4, 0.03, 200, 700), W("offer", "then"))            # held breath before the decision
place(sfx, thump(0.25, 60, 0.6), W("void", "wiped"))                 # stamp
place(sfx, boom(1.2, 0.2), W("void", "wiped"))
for k in range(10): place(sfx, beep(0.02, 1500, 0.02), W("replay", "ten") + k * 0.09)  # calendar flips
place(sfx, beep(0.45, 2600, 0.035), W("replay", "play"))             # kick-off whistle
for k, w in enumerate(["arsenal", "win", "same"]): place(sfx, thump(0.15, 95, 0.35), W("payoff", w))  # score ticks
place(sfx, beep(0.6, 2600, 0.035), W("payoff", "twoone"))            # full-time whistle
place(sfx, crowd(3.0, 0.34), W("payoff", "twoone"))
place(sfx, boom(1.3, 0.22), W("loop", "back"))
for s in [s["start"] for s in sc["scenes"]][1:]: place(sfx, whoosh(0.7, 0.06), s - 0.4)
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

import json, subprocess, numpy as np, soundfile as sf, sys, os
from sound import *
key = "Pan"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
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
tb, tp = scene_t(sc, "bets"), W("payoff", "instead")
a = music("px_suspense-short.mp3", 0.0, d, MUS)[:n]
b = at("px_cvilni-violin-1.mp3", tb - 0.3)
c = at("px_the-epic-dramatic-movie-score-short.mp3", tp - 0.2)
def x(t0, w): return np.clip((t - t0) / w, 0, 1)
xb, xc = x(tb - 0.3, 0.8), x(tp - 0.2, 0.6)
mus = a * (1 - xb) + b * xb * (1 - xc) + c * xc
so = W("chip", "softly")
mus *= 1 - 0.8 * np.clip(1 - np.abs(t - (so + 0.3)) / 0.7, 0, 1)        # hush on the slow-motion chip
mus *= 1 - 0.85 * np.clip(1 - np.abs(t - (tp - 0.25)) / 0.3, 0, 1)      # dip before the payoff line
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
place(sfx, crowd(2.0, 0.14), 0.0)
place(sfx, thump(0.2, 70, 0.5), 0.0)                                    # hit on frame 0
place(sfx, thump(0.2, 90, 0.4), 1.0)                                    # ball into the net
place(sfx, crowd(2.4, 0.3), 1.05)
place(sfx, boom(1.0, 0.16), W("hook", "euros"))
place(sfx, whoosh(0.4, 0.12, 6000), W("cost", "miss") - 0.35)           # rewind
place(sfx, beep(0.4, 300, 0.05), W("cost", "back"))
place(sfx, thump(0.18, 110, 0.5), W("hoeness", "blasted"))              # Hoeness strike
place(sfx, whoosh(0.6, 0.1, 4000), W("hoeness", "blasted") + 0.05)
place(sfx, crowd(2.0, 0.24), W("hoeness", "bar"))
place(sfx, whoosh(0.5, 0.08), W("keeper", "sepp") - 0.25)               # split slides
place(sfx, whoosh(0.5, 0.08), W("keeper", "panenka") - 0.25)
place(sfx, crowd(3.0, 0.12), W("setup", "belgrade"))
place(sfx, thump(0.12, 140, 0.25), W("setup", "first") - 0.05)          # ball placed
place(sfx, wind(1.6, 0.03, 200, 700), W("runup", "panenka"))            # held breath
place(sfx, beep(0.45, 2600, 0.03), W("runup", "panenka") - 0.15)        # whistle
place(sfx, thump(0.12, 120, 0.3), W("chip", "chips") - 0.05)            # the soft chip
place(sfx, thump(0.2, 80, 0.45), W("chip", "middle") - 0.05)            # into the net
place(sfx, crowd(2.6, 0.34), W("chip", "middle"))
for k, w in enumerate(["bohemians", "chocolate", "losing"]): place(sfx, thump(0.14, 120, 0.3), W("bets", w) + (0.2 if k < 2 else -0.27))
place(sfx, beep(0.05, 700, 0.04), W("bets", "losing"))
place(sfx, thump(0.12, 120, 0.3), W("learn", "dive") - 0.1)
place(sfx, wind(2.0, 0.04, 100, 400), W("factory", "he"))               # factory drone
place(sfx, beep(0.6, 2600, 0.035), W("payoff", "instead"))              # final whistle
place(sfx, crowd(3.2, 0.36), W("payoff", "instead") + 0.1)
place(sfx, boom(1.2, 0.2), W("payoff", "fivethree"))
place(sfx, boom(1.3, 0.2), W("loop", "name") + 0.3)
for s in [s["start"] for s in sc["scenes"]][1:]: place(sfx, whoosh(0.7, 0.06), s - 0.4)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
os.makedirs("/home/claude/out", exist_ok=True)
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"/home/claude/work/{key}_mix.wav", "-af", "volume=2.5dB,alimiter=limit=0.79:level=disabled,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", f"/home/claude/out/{key}_mix.m4a"], check=True)
sp = env > env.max() * 0.15
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print("VO-music gap during speech dB:", round(rms(vo[sp]) - rms((mus * duck)[sp]), 1))

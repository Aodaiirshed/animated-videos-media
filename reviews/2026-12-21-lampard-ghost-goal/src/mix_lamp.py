import json, subprocess, numpy as np, soundfile as sf, sys, os
from sound import *
key = "Lamp"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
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
th, ta = scene_t(sc, "hurst"), scene_t(sc, "apology")
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
b = at("px_cvilni-violin-1.mp3", th - 0.3)
c = at("px_the-epic-dramatic-movie-score-short.mp3", ta - 0.2)
def x(t0, w): return np.clip((t - t0) / w, 0, 1)
xb, xc = x(th - 0.3, 0.8), x(ta - 0.2, 0.6)
mus = a * (1 - xb) + b * xb * (1 - xc) + c * xc
li = W("bar", "line")
mus *= 1 - 0.8 * np.clip(1 - np.abs(t - (li + 0.3)) / 0.7, 0, 1)        # hush on the freeze
tp = scene_t(sc, "payoff")
mus *= 1 - 0.85 * np.clip(1 - np.abs(t - (tp - 0.2)) / 0.3, 0, 1)      # dip before the payoff line
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
place(sfx, crowd(2.0, 0.16), 0.0)
place(sfx, thump(0.2, 80, 0.5), 0.0)                                    # ball lands on frame 0
place(sfx, thump(0.15, 140, 0.35), 1.0)                                 # spins back out off the bar
place(sfx, beep(0.35, 2600, 0.035), W("hook", "waved") - 0.1)           # whistle: play on
place(sfx, beep(0.4, 300, 0.05), W("cost", "gone"))
place(sfx, crowd(2.0, 0.22), W("cost", "twoall"))
place(sfx, whoosh(0.5, 0.12, 6000), W("lift", "rewind") - 0.3)          # rewind
place(sfx, thump(0.15, 110, 0.45), W("lift", "lifts"))                  # strike
place(sfx, thump(0.2, 160, 0.5), W("bar", "bar"))                       # crossbar clang
place(sfx, beep(0.25, 900, 0.03), W("bar", "bar"))
place(sfx, thump(0.15, 90, 0.4), W("bar", "line"))                      # lands behind the line
place(sfx, thump(0.15, 120, 0.35), W("grab", "grabs"))
place(sfx, whoosh(0.4, 0.12, 5000), W("grab", "plays"))
place(sfx, wind(1.8, 0.03, 200, 700), W("admit", "after"))              # tunnel hush
place(sfx, beep(0.6, 2600, 0.035), W("result", "germany"))              # final whistle
place(sfx, boom(1.0, 0.16), W("result", "fourone"))
place(sfx, thump(0.2, 150, 0.4), W("hurst", "bar"))
place(sfx, crowd(3.0, 0.3), W("hurst", "given"))
place(sfx, thump(0.2, 70, 0.4), W("apology", "reopened"))               # stamp
place(sfx, thump(0.25, 70, 0.5), W("payoff", "approved"))               # stamp
for k in range(6): place(sfx, beep(0.05, 1800, 0.03), W("payoff", "cameras") + 0.1 * k)
place(sfx, boom(1.2, 0.2), W("payoff", "line"))
place(sfx, boom(1.3, 0.2), W("loop", "never"))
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

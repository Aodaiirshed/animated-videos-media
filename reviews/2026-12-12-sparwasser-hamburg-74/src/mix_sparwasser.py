import json, subprocess, numpy as np, soundfile as sf, sys
from sound import *
key = "Sparwasser"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.4
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
t = t_arr(d)[:n]
tf = scene_t(sc, "final")
def at(name, start):
    m = music(name, 0.0, d, MUS)[:n]; m = np.roll(m, int(start * SR)); m[: int(start * SR)] = 0; return m
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
b = at("px_the-epic-dramatic-movie-score-short.mp3", tf - 0.3)
xb = np.clip((t - (tf - 0.3)) / 1.2, 0, 1)
mus = a * (1 - xb) + b * xb
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
W = lambda s, w: word_t(sc, s, w)
place(sfx, crowd(3.0, 0.3), 0.0)
place(sfx, thump(0.15, 120, 0.3), 0.05)                     # ball at frame 0
place(sfx, boom(1.2, 0.3), W("hook", "world"))
place(sfx, wind(2.5, 0.05), scene_t(sc, "split"))
place(sfx, thump(0.3, 55, 0.45), W("split", "split"))      # wall drops
place(sfx, thump(0.12, 200, 0.25), W("draw", "draw")); place(sfx, thump(0.12, 200, 0.25), W("draw", "same") - 0.2)
place(sfx, boom(1.0, 0.25), W("draw", "same"))
place(sfx, crowd(2.8, 0.35), W("hosts", "hosts"))
place(sfx, crowd(3.5, 0.22), scene_t(sc, "hamburg"))
place(sfx, beep(0.45, 2600, 0.05), W("hamburg", "both"))    # kick-off whistle
place(sfx, thump(0.15, 120, 0.35), W("goal", "long"))       # long ball strike
place(sfx, whoosh(0.8, 0.15, 3000), W("goal", "long") + 0.1)
place(sfx, thump(0.18, 110, 0.5), W("goal", "beats"))       # the shot
place(sfx, crowd(3.0, 0.45), W("goal", "maier") + 0.2)
place(sfx, boom(1.3, 0.3), W("score", "one"))
place(sfx, beep(0.6, 2600, 0.05), W("score", "nil") + 0.3)  # final whistle
place(sfx, thump(0.25, 70, 0.4), W("twist", "easier"))
for w in ["brazil", "netherlands", "argentina"]: place(sfx, thump(0.22, 65, 0.45), W("east", w))
for k in range(6): place(sfx, beep(0.03, 1800, 0.04), scene_t(sc, "final") + 0.2 + k * 0.18)   # calendar flips
place(sfx, crowd(4.0, 0.42), W("final", "final"))
place(sfx, boom(1.2, 0.3), W("payoff", "woke"))
place(sfx, thump(0.1, 300, 0.25), W("payoff", "woke") - 0.05)   # light switch clank
for k in range(7): place(sfx, beep(0.025, 5200, 0.03), W("reveal", "hamburg") + k * 0.06)    # chisel
for k in range(5): place(sfx, beep(0.025, 5200, 0.03), W("reveal", "1974") + k * 0.06)
place(sfx, boom(1.6, 0.3), W("reveal", "1974") + 0.4)
place(sfx, crowd(2.0, 0.3), W("reveal", "1974") + 0.85)
for s in [s["start"] for s in sc["scenes"]][1:]: place(sfx, whoosh(0.7, 0.07), s - 0.4)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
sf.write(f"/tmp/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"/tmp/{key}_mix.wav", "-af", "volume=2.5dB,alimiter=limit=0.79:level=disabled,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", f"/home/claude/out/{key}_mix.m4a"], check=True)
sp = env > env.max() * 0.15
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print("VO-music gap during speech dB:", round(rms(vo[sp]) - rms((mus * duck)[sp]), 1))

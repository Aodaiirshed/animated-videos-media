import json, subprocess, numpy as np, soundfile as sf, sys
from sound import *
key = "Figo"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.4
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
t = t_arr(d)[:n]
tp = scene_t(sc, "payoff")
def at(name, start):
    m = music(name, 0.0, d, MUS)[:n]; m = np.roll(m, int(start * SR)); m[: int(start * SR)] = 0; return m
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
b = at("px_the-epic-dramatic-movie-score-short.mp3", tp - 0.3)
xb = np.clip((t - (tp - 0.3)) / 1.2, 0, 1)
mus = a * (1 - xb) + b * xb
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
W = lambda s, w: word_t(sc, s, w)
place(sfx, crowd(2.6, 0.35), 0.0)                       # hostile crowd from frame 0
place(sfx, whoosh(0.8, 0.2, 3000), 0.05)                # object in flight
place(sfx, thump(0.2, 80, 0.4), W("hook", "head") + 0.3)
place(sfx, crowd(3.2, 0.2), scene_t(sc, "name"))
place(sfx, thump(0.12, 140, 0.35), scene_t(sc, "name") + 0.8)
for k in range(5): place(sfx, beep(0.04, 3000, 0.05), scene_t(sc, "pledge") + 0.3 + k * 0.33)   # camera shutters
place(sfx, boom(1.2, 0.25), W("election", "promise"))
place(sfx, crowd(1.5, 0.25), W("won", "won"))
place(sfx, thump(0.2, 70, 0.45), W("fee", "buyout") + 0.3)  # PAID stamp
place(sfx, boom(1.4, 0.35), W("fee", "worldrecord"))
place(sfx, crowd(3.2, 0.35), scene_t(sc, "return"))
for k in range(8): place(sfx, beep(0.05, 4200 + 300 * (k % 3), 0.035), W("return", "coins") + k * 0.12)   # coin clinks
place(sfx, boom(1.4, 0.3), W("worse", "worse"))
place(sfx, crowd(3.0, 0.22), scene_t(sc, "corner"))
place(sfx, wind(2.0, 0.05), scene_t(sc, "head"))
place(sfx, whoosh(1.0, 0.18, 2500), W("head", "pigs"))
place(sfx, thump(0.25, 60, 0.5), W("head", "lands"))
place(sfx, crowd(2.0, 0.38), W("head", "lands") + 0.1)
place(sfx, beep(0.5, 2600, 0.05), W("stop", "stopped") - 0.2)   # whistle
place(sfx, crowd(2.5, 0.3), W("payoff", "traitor"))
place(sfx, whoosh(0.6, 0.2, 6000), W("payoff", "ballon") - 0.3)
place(sfx, boom(1.6, 0.35), W("payoff", "ballon"))
place(sfx, crowd(3.5, 0.28), W("reveal", "ballon"))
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

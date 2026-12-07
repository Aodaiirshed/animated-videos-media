import json, subprocess, numpy as np, soundfile as sf, sys
from sound import *
key = "Bosman"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.35
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
t = t_arr(d)[:n]
tr = scene_t(sc, "ruling"); tc = scene_t(sc, "cost")
def at(name, start):
    m = music(name, 0.0, d, MUS)[:n]; m = np.roll(m, int(start * SR)); m[: int(start * SR)] = 0; return m
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
b = at("px_the-epic-dramatic-movie-score-short.mp3", tr - 0.3)
c = at("px_inspiration-piano-music.mp3", tc - 0.4)
xb = np.clip((t - (tr - 0.3)) / 1.2, 0, 1); xc = np.clip((t - (tc - 0.4)) / 1.2, 0, 1)
mus = (a * (1 - xb) + b * xb) * (1 - xc) + c * xc
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
place(sfx, whoosh(0.5, 0.12), word_t(sc, "hook", "cut"))                      # pen stroke
place(sfx, thump(0.25, 60, 0.5), word_t(sc, "hook", "seventyfive") + 0.3)     # bar collapses
for k in (0, 1): place(sfx, thump(0.22, 70, 0.5), word_t(sc, "twist", "sued", k) + 0.1)  # writs slam
place(sfx, thump(0.15, 110, 0.3), word_t(sc, "context", "contract"))
for k in range(4): place(sfx, beep(0.05, 1800, 0.05), word_t(sc, "context", "running") + k * 0.35)  # clock ticks
place(sfx, whoosh(0.9, 0.12), word_t(sc, "dunkirk", "dunkirk") - 0.1)
for k in range(4): place(sfx, thump(0.08, 420, 0.16), word_t(sc, "block", "four") + 0.1 * k)  # coins
place(sfx, whoosh(0.6, 0.18, 8000), word_t(sc, "block", "collapsed"))         # paper tear
place(sfx, thump(0.3, 50, 0.55), word_t(sc, "suspend", "suspended"))          # gate slam
for k in range(3): place(sfx, thump(0.12, 120, 0.25), word_t(sc, "suspend", "play") + 0.15 * k)  # lights off
for k in range(5): place(sfx, beep(0.04, 1200, 0.05), scene_t(sc, "court") + 0.3 * k)
place(sfx, thump(0.25, 80, 0.7), word_t(sc, "ruling", "ruled") + 0.0)          # gavel
place(sfx, boom(2.0, 0.4), word_t(sc, "ruling", "ruled") + 0.05)
place(sfx, thump(0.15, 200, 0.4), word_t(sc, "reveal", "free"))               # chain snaps
place(sfx, crowd(2.5, 0.2), word_t(sc, "reveal", "free") + 0.1)
place(sfx, crowd(3.0, 0.3), scene_t(sc, "mbappe"))
place(sfx, boom(1.6, 0.25), word_t(sc, "mbappe", "free"))
place(sfx, thump(0.3, 55, 0.35), word_t(sc, "cost", "never"))               # lights die
place(sfx, wind(3.5, 0.05), scene_t(sc, "quote"))
place(sfx, thump(0.2, 100, 0.35), word_t(sc, "cta", "out"))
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

import json, subprocess, numpy as np, soundfile as sf, sys
from sound import *
key = "She"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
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
tg, tp = scene_t(sc, "goals"), scene_t(sc, "payoff")
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
b = at("px_cvilni-violin-1.mp3", tg - 0.3)
c = at("px_the-epic-dramatic-movie-score-short.mp3", tp - 0.1)
xb = np.clip((t - (tg - 0.3)) / 0.8, 0, 1); xc = np.clip((t - (tp - 0.1)) / 0.6, 0, 1)
mus = (a * (1 - xb) + b * xb) * (1 - xc) + c * xc
mus *= 1 - 0.85 * np.clip(1 - np.abs(t - (tp - 0.15)) / 0.3, 0, 1)      # hush before "But he scored"
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
place(sfx, thump(0.2, 80, 0.5), 0.0)                                      # frame-0 hit as the folder is pushed
place(sfx, whoosh(0.5, 0.08, 2500), 0.02)                                 # folder slides
place(sfx, thump(0.15, 110, 0.4), W("hook", "no") - 0.05)
place(sfx, boom(1.0, 0.2), W("hook", "never") - 0.05)                     # empty plinth
for k in range(8): place(sfx, beep(0.03, 1800, 0.02), W("offer", "same") + 0.33 * k)  # clock ticks
place(sfx, beep(0.05, 900, 0.03), W("offer", "kevin")); place(sfx, beep(0.05, 700, 0.03), W("offer", "alex"))  # door chimes
place(sfx, thump(0.22, 70, 0.45), W("stakes", "title"))                   # CHAMPIONS stamp
place(sfx, wind(3.0, 0.04, 100, 500), scene_t(sc, "choice"))              # road
place(sfx, thump(0.2, 80, 0.45), W("choice", "home"))
for k in range(6): place(sfx, beep(0.02, 3200, 0.01), W("choice", "picked") + 0.12 * k)  # pen scratch
place(sfx, thump(0.22, 70, 0.45), W("choice", "worldrecord"))
place(sfx, crowd(2.0, 0.22), tg)                                          # goal roar
place(sfx, thump(0.15, 90, 0.35), W("goals", "trophies"))
place(sfx, crowd(3.0, 0.12), scene_t(sc, "f1998"))
place(sfx, beep(0.25, 1400, 0.06), W("f1998", "post")); place(sfx, thump(0.12, 200, 0.5), W("f1998", "post"))  # clang
place(sfx, crowd(2.5, 0.25), W("f1998", "post") + 0.1)
place(sfx, crowd(3.5, 0.18), W("f1999", "manchester"))
for k in range(3): place(sfx, thump(0.18, 90, 0.35), W("f1999", "way") - 0.25 + 0.23 * k)  # three cups
place(sfx, boom(1.0, 0.18), W("f1999", "treble"))
place(sfx, thump(0.22, 70, 0.45), W("payoff", "six") + 0.1)
place(sfx, crowd(2.0, 0.2), W("payoff", "six") + 0.1)
place(sfx, thump(0.22, 70, 0.4), W("record", "nobody"))
place(sfx, boom(1.2, 0.18), W("loop", "statue"))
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

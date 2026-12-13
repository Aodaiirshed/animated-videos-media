import json, subprocess, numpy as np, soundfile as sf, sys
from sound import *
key = "Tevez"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.5
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
t = t_arr(d)[:n]
def at(name, start):
    m = music(name, 0.0, d, MUS)[:n]; m = np.roll(m, int(start * SR)); m[: int(start * SR)] = 0; return m
tf, td = scene_t(sc, "finalday"), scene_t(sc, "down")
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
b = at("px_the-epic-dramatic-movie-score-short.mp3", tf - 0.3)
c = at("px_suspense-cinematic.mp3", td - 0.2)
xb = np.clip((t - (tf - 0.3)) / 1.2, 0, 1); xc = np.clip((t - (td - 0.2)) / 1.0, 0, 1)
mus = a * (1 - xb) + b * xb * (1 - xc) + c * xc
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
W = lambda s, w: word_t(sc, s, w)
place(sfx, crowd(3.2, 0.32), 0.0)
place(sfx, thump(0.15, 120, 0.3), 0.05)                      # ball at frame 0
place(sfx, whoosh(0.6, 0.12, 3000), 0.05)                    # bill slides in
place(sfx, boom(1.2, 0.28), W("hook", "millions"))
place(sfx, beep(0.03, 2400, 0.05), W("signing", "sign"))      # pen scratch
for k in range(6): place(sfx, beep(0.02, 3800, 0.03), W("signing", "sign") + 0.05 + k * 0.07)
place(sfx, thump(0.2, 70, 0.4), W("owned", "third"))          # strings drop
place(sfx, thump(0.28, 55, 0.5), W("owned", "broke"))         # red stamp
place(sfx, thump(0.25, 65, 0.45), W("fine", "record"))        # paper slam
place(sfx, thump(0.2, 90, 0.35), W("fine", "deduction"))
for k in range(7): place(sfx, thump(0.12, 120, 0.28), W("run", "playing") + k * 0.4)   # ball strikes on the tally
place(sfx, crowd(4.0, 0.25), scene_t(sc, "finalday"))
place(sfx, thump(0.18, 110, 0.5), W("finalday", "scores") - 0.27)   # the shot
place(sfx, crowd(3.0, 0.5), W("finalday", "scores"))
place(sfx, boom(1.3, 0.3), W("score", "one"))
place(sfx, beep(0.6, 2600, 0.05), W("score", "safe") - 0.1)        # full-time whistle
place(sfx, beep(0.6, 2600, 0.04), W("down", "wigan") + 0.2)         # whistle at Bramall Lane
place(sfx, thump(0.3, 50, 0.5), W("down", "down"))
place(sfx, thump(0.3, 60, 0.6), W("fight", "furious"))             # desk slam
place(sfx, whoosh(0.6, 0.12, 4000), W("fight", "furious") + 0.1)   # papers fly
place(sfx, thump(0.15, 200, 0.3), W("settle", "backed"))           # gavel-like knock
place(sfx, thump(0.25, 65, 0.4), W("settle", "settled"))
place(sfx, boom(1.0, 0.22), W("settle", "twenty"))
place(sfx, boom(1.6, 0.3), W("reveal", "manchester"))
place(sfx, crowd(2.5, 0.35), W("reveal", "club") - 0.1)            # match-cut back to Old Trafford
for s in [s["start"] for s in sc["scenes"]][1:]: place(sfx, whoosh(0.7, 0.07), s - 0.4)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"/home/claude/work/{key}_mix.wav", "-af", "volume=2.5dB,alimiter=limit=0.79:level=disabled,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", f"/home/claude/out/{key}_mix.m4a"], check=True)
sp = env > env.max() * 0.15
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print("VO-music gap during speech dB:", round(rms(vo[sp]) - rms((mus * duck)[sp]), 1))

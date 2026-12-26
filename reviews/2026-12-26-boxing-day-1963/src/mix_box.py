import json, subprocess, numpy as np, soundfile as sf, sys
from sound import *
key = "Box"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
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
tf, tp = scene_t(sc, "fall"), scene_t(sc, "payoff")
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
b = at("px_cvilni-violin-1.mp3", tf - 0.2)
c = at("px_the-epic-dramatic-movie-score-short.mp3", tp + 1.0)
xb = np.clip((t - (tf - 0.2)) / 0.8, 0, 1); xc = np.clip((t - (tp + 1.0)) / 0.6, 0, 1)
mus = (a * (1 - xb) + b * xb) * (1 - xc) + c * xc
mus *= 1 - 0.85 * np.clip(1 - np.abs(t - (tp + 0.9)) / 0.3, 0, 1)      # hush after "And Alf Ramsey?"
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
place(sfx, thump(0.2, 80, 0.5), 0.0)                                     # frame-0 hit, trophy rises
place(sfx, crowd(1.8, 0.18), 0.0)                                        # title cheer
place(sfx, thump(0.15, 110, 0.4), W("hook", "league") - 0.05)
place(sfx, whoosh(0.5, 0.08, 2500), W("hook", "then") - 0.2)
place(sfx, boom(1.0, 0.22), W("hook", "tenone") - 0.03)                  # 10-1 flip
place(sfx, thump(0.22, 70, 0.45), W("decision", "title"))
place(sfx, beep(0.05, 900, 0.03), W("decision", "england"))               # letter lands
place(sfx, thump(0.18, 90, 0.4), W("decision", "england"))
for k in range(5): place(sfx, thump(0.06, 140, 0.12), W("decision", "away") + 0.15 + 0.3 * k)  # footsteps out
place(sfx, wind(3.0, 0.05, 150, 700), scene_t(sc, "cost"))               # winter night
place(sfx, beep(0.3, 2200, 0.04), W("cost", "fulham"))                    # whistle
g0 = W("cost", "graham") - 4 / 30
for k in range(3):
    s0 = g0 + (4 + 20 * k) / 30
    place(sfx, thump(0.08, 160, 0.4), s0 + 8 / 30)                        # contact
    place(sfx, whoosh(0.3, 0.05, 3000), s0 + 9 / 30)
    place(sfx, crowd(1.0, 0.2), s0 + 15 / 30)                             # net + roar
for k in range(10): place(sfx, beep(0.02, 1800, 0.02), W("cost", "about") + 0.1 * k)  # stopwatch
place(sfx, thump(0.22, 70, 0.45), W("record", "record"))
place(sfx, thump(0.22, 70, 0.45), W("record", "years"))
for k in range(6): place(sfx, beep(0.02, 1500, 0.015), scene_t(sc, "rout") + 0.12 + 0.18 * k)  # board flips
place(sfx, beep(0.6, 2200, 0.05), W("rout", "full"))                      # full-time whistle
place(sfx, boom(1.0, 0.18), W("rout", "tenone") - 0.03)
for k in range(10): place(sfx, beep(0.03, 1100, 0.02), W("day", "blackburn") - 0.05 + (0 if k == 0 else (W("day", "ten") - W("day", "blackburn") - 0.13 + (k - 1) * 0.117)))  # teleprinter
place(sfx, boom(1.2, 0.22), W("day", "sixtysix") - 0.03)
place(sfx, crowd(2.0, 0.22), W("twist", "fourtwo"))
place(sfx, thump(0.18, 80, 0.4), W("twist", "fourtwo"))
place(sfx, thump(0.22, 70, 0.45), W("fall", "bottom"))
place(sfx, boom(1.2, 0.2), W("fall", "relegated") - 0.05)
place(sfx, crowd(3.0, 0.25), W("payoff", "world") - 0.05)
place(sfx, boom(1.2, 0.18), W("payoff", "world") - 0.05)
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

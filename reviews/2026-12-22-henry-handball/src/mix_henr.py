import json, subprocess, numpy as np, soundfile as sf, sys, os
from sound import *
key = "Henr"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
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
ts, tp = scene_t(sc, "secret"), W("payoff", "paid")
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
b = at("px_dark-mystery.mp3", ts - 0.3)
c = at("px_the-epic-dramatic-movie-score-short.mp3", tp - 0.2)
def x(t0, w): return np.clip((t - t0) / w, 0, 1)
xb, xc = x(ts - 0.3, 0.8), x(tp - 0.2, 0.5)
mus = a * (1 - xb) + b * xb * (1 - xc) + c * xc
st = W("touch", "stops")
mus *= 1 - 0.8 * np.clip(1 - np.abs(t - (st + 0.3)) / 0.7, 0, 1)        # hush on the freeze
tq = scene_t(sc, "payoff")
mus *= 1 - 0.85 * np.clip(1 - np.abs(t - (tq - 0.2)) / 0.3, 0, 1)      # dip before the payoff line
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
place(sfx, crowd(2.0, 0.16), 0.0)
place(sfx, thump(0.18, 120, 0.5), 0.0)                                  # ball on the hand, frame 0
place(sfx, thump(0.15, 140, 0.4), 26 / 30)                              # second touch
place(sfx, beep(0.45, 2600, 0.035), W("hook", "goal") - 0.05)           # whistle: goal given
place(sfx, crowd(2.2, 0.25), W("cost", "france"))
place(sfx, beep(0.4, 300, 0.05), W("cost", "not"))
place(sfx, whoosh(0.5, 0.12, 6000), W("rewind", "rewind") - 0.3)        # rewind
place(sfx, thump(0.12, 110, 0.35), W("rewind", "drops") - 0.4)          # free kick
place(sfx, thump(0.15, 150, 0.45), W("touch", "stops"))                 # hand 1
place(sfx, thump(0.15, 150, 0.45), W("touch", "controls"))              # hand 2
place(sfx, thump(0.12, 110, 0.35), W("cross", "crosses"))
place(sfx, thump(0.15, 120, 0.4), W("cross", "scores"))
place(sfx, crowd(2.0, 0.3), W("cross", "scores"))
place(sfx, wind(1.8, 0.03, 200, 700), W("admit", "after"))              # tunnel hush
place(sfx, thump(0.25, 70, 0.55), W("replay", "no"))                    # stamp
place(sfx, beep(0.5, 1200, 0.02), W("secret", "revealed") - 0.1)        # on-air tone
place(sfx, boom(1.2, 0.2), W("payoff", "five"))
for k in range(5): place(sfx, beep(0.04, 2200, 0.02), W("payoff", "five") + 0.08 * k)
for k in range(8): place(sfx, beep(0.05, 700, 0.015), W("payoff", "said") + 0.25 * k)   # typewriter
place(sfx, thump(0.2, 70, 0.5), W("stadium", "loan"))
place(sfx, thump(0.25, 70, 0.55), W("stadium", "off"))                  # stamp
place(sfx, boom(1.3, 0.2), W("loop", "million"))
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

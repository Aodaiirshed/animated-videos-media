import json, subprocess, numpy as np, soundfile as sf, sys, os
from sound import *
key = "Bart"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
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
tb = scene_t(sc, "bath")
a = music("px_dark-mystery.mp3", 0.0, d, MUS)[:n]
c = at("px_inspiration-piano-music.mp3", tb - 0.2)
def x(t0, w): return np.clip((t - t0) / w, 0, 1)
xc = x(tb - 0.2, 0.8)
mus = a * (1 - xc) + c * xc
tq = scene_t(sc, "payoff")
mus *= 1 - 0.85 * np.clip(1 - np.abs(t - (tq - 0.15)) / 0.35, 0, 1)      # hush before the policeman's line
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
place(sfx, wind(d, 0.035, 150, 700), 0.0)                                # fog ambience under everything
place(sfx, thump(0.18, 90, 0.45), 0.0)                                  # frame-0 hit
place(sfx, crowd(1.4, 0.05), 0.0)                                       # distant, fading crowd
place(sfx, thump(0.15, 120, 0.35), W("hook", "nobody") - 0.1)
place(sfx, crowd(2.5, 0.14), W("fog", "christmas"))
place(sfx, whoosh(1.4, 0.10, 1500), W("fog", "fog"))                    # the fog bank
place(sfx, beep(0.55, 2600, 0.04), W("whistle", "calls"))               # referee's whistle
place(sfx, thump(0.25, 70, 0.5), W("whistle", "calls") + 0.25)          # ABANDONED stamp
for k in range(6): place(sfx, thump(0.08, 160, 0.08), W("whistle", "players") + 0.3 * k)   # studs walking off
for k in range(10): place(sfx, beep(0.04, 700, 0.015), W("ontop", "words") + 0.15 + 0.12 * k)  # typewriter
for k in range(8): place(sfx, beep(0.03, 1800, 0.02), W("wait", "so") + 0.5 * k)  # clock ticks
for k in range(4): place(sfx, thump(0.12, 130, 0.12), W("figure", "walks") + 0.45 * k)  # footsteps
place(sfx, thump(0.2, 80, 0.45), W("figure", "policeman"))
for k in range(12): place(sfx, beep(0.04, 700, 0.015), W("payoff", "the") + 0.12 * k)
place(sfx, boom(1.2, 0.18), W("payoff", "empty"))
place(sfx, crowd(1.6, 0.08), W("bath", "convulsed"))                    # laughter-ish room murmur
for k in range(6): place(sfx, beep(0.04, 2200, 0.02), W("legacy", "six") + 0.1 * k)
place(sfx, boom(1.3, 0.16), W("legacy", "statue"))
place(sfx, wind(2.0, 0.05, 150, 700), scene_t(sc, "loop") - 0.2)
for s in [s["start"] for s in sc["scenes"]][1:]: place(sfx, whoosh(0.7, 0.05), s - 0.4)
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

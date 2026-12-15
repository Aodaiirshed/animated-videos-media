import json, subprocess, numpy as np, soundfile as sf, sys
from sound import *
key = "Messi"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.5
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
t = t_arr(d)[:n]
def at(name, start):
    m = music(name, 0.0, d, MUS)[:n]; m = np.roll(m, int(start * SR)); m[: int(start * SR)] = 0; return m
tp, tq = scene_t(sc, "patience"), scene_t(sc, "payoff")
a = music("px_inspiration-piano-music.mp3", 0.0, d, MUS)[:n]
b = at("px_suspense-cinematic.mp3", tp - 0.3)
c = at("px_the-epic-dramatic-movie-score-short.mp3", tq - 0.2)
xb = np.clip((t - (tp - 0.3)) / 1.2, 0, 1); xc = np.clip((t - (tq - 0.2)) / 0.8, 0, 1)
mus = a * (1 - xb) + b * xb * (1 - xc) + c * xc
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
W = lambda s, w: word_t(sc, s, w)
place(sfx, whoosh(0.5, 0.12, 3000), 0.0)                           # napkin slides in at frame 0
for k in range(6): place(sfx, thump(0.08, 160, 0.12), 0.05 + k * 0.42)   # juggling touches
for k in range(8): place(sfx, beep(0.02, 3600, 0.03), W("hook", "signed") + k * 0.06)  # pen scratch
place(sfx, boom(1.0, 0.22), W("hook", "napkin"))
place(sfx, whoosh(1.0, 0.1, 2500), W("trial", "rosario"))            # flight arc
place(sfx, thump(0.25, 70, 0.4), W("trial", "trial"))
place(sfx, beep(0.3, 2600, 0.03), W("trial", "trial") + 0.5)        # training whistle
place(sfx, thump(0.15, 90, 0.25), W("hormone", "growth"))
for k in range(5): place(sfx, beep(0.04, 1800, 0.03), W("hormone", "injections") + k * 0.3)
place(sfx, thump(0.28, 55, 0.45), W("wait", "hesitate"))
for k in range(3): place(sfx, whoosh(0.35, 0.08, 4500), W("wait", "weeks") + k * 0.55)   # pages tear
place(sfx, thump(0.28, 60, 0.5), W("patience", "threaten"))
place(sfx, thump(0.15, 120, 0.3), W("patience", "away"))           # suitcase
for k in range(4): place(sfx, thump(0.06, 300, 0.15), scene_t(sc, "club") + 0.3 + k * 0.67)   # tennis ball
place(sfx, thump(0.2, 80, 0.35), W("napkin", "napkin"))
for k in range(14): place(sfx, beep(0.02, 3800, 0.025), W("ink", "blue") + k * 0.12)          # ink scratch
for k in range(10): place(sfx, beep(0.02, 3500, 0.025), W("ink", "regardless") + k * 0.12)
place(sfx, crowd(5.0, 0.35), W("payoff", "scored") - 0.2)
place(sfx, thump(0.18, 110, 0.5), W("payoff", "scored") - 0.1)
place(sfx, boom(1.3, 0.3), W("payoff", "ever"))
place(sfx, thump(0.12, 220, 0.5), W("auction", "pounds"))          # gavel
place(sfx, thump(0.12, 220, 0.4), W("auction", "pounds") + 0.25)
place(sfx, boom(1.4, 0.28), W("auction", "pounds") + 0.05)
place(sfx, crowd(1.6, 0.15), scene_t(sc, "loop"))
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

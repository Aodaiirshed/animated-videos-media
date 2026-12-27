import json, subprocess, numpy as np, soundfile as sf, sys
from sound import *
key = "Fow"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.7
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
t = t_arr(d)[:n]
def at(name, start, trim=0.0):
    m = music(name, trim, d, MUS)[:n]; s = int(start * SR); m = np.roll(m, s); m[:s] = 0; return m
W = lambda s, w, k=0: word_t(sc, s, w, k)
tw, tt, tp = W("result", "won"), W("turn", "but"), W("payoff", "same")
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
b = at("px_epic-sport-trap.mp3", tw - 0.3)
c = at("px_suspense-short.mp3", tt + 0.6)
e = at("px_the-epic-dramatic-movie-score-short.mp3", tp - 0.2)
xb = np.clip((t - (tw - 0.3)) / 0.6, 0, 1); xc = np.clip((t - (tt + 0.6)) / 0.6, 0, 1); xe = np.clip((t - (tp - 0.2)) / 0.4, 0, 1)
mus = ((a * (1 - xb) + b * xb) * (1 - xc) + c * xc) * (1 - xe) + e * xe
mus *= 1 - 0.85 * np.clip(1 - np.abs(t - (tt + 0.25)) / 0.35, 0, 1)    # hush on "But then"
mus *= 1 - 0.8 * np.clip(1 - np.abs(t - (tp - 0.45)) / 0.3, 0, 1)      # 0.3 s hush before "same week"
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
place(sfx, thump(0.2, 80, 0.5), 0.0); place(sfx, crowd(2.0, 0.16), 0.0)          # frame-0 hit + crowd bed
place(sfx, beep(0.45, 2300, 0.05), W("hook", "ref") - 0.05)                      # whistle as the ref points
place(sfx, thump(0.15, 110, 0.4), W("hook", "penalty") - 0.05)
place(sfx, whoosh(0.4, 0.06, 3000), W("decision", "jumped"))
place(sfx, thump(0.2, 70, 0.5), W("decision", "fallen"))                          # landing
place(sfx, crowd(1.4, 0.18), W("decision", "fallen") + 0.1)
place(sfx, beep(0.35, 2300, 0.05), W("ruling", "pointed"))
place(sfx, thump(0.2, 80, 0.45), W("ruling", "spot"))
ck = W("cost", "took") + 2 / 30
place(sfx, thump(0.08, 160, 0.4), ck)                                             # contact
place(sfx, thump(0.1, 120, 0.45), W("cost", "saved") - 3 / 30)                    # the parry
place(sfx, crowd(0.9, 0.18), W("cost", "saved"))
place(sfx, thump(0.08, 170, 0.45), W("cost", "smashed") + 2 / 30)                 # McAteer's strike
place(sfx, crowd(2.2, 0.3), W("cost", "smashed") + 8 / 30)                        # net + roar
place(sfx, boom(1.0, 0.16), W("result", "twoone") - 0.03)
for k in range(8): place(sfx, beep(0.04, 1300 + (k % 2) * 200, 0.025), W("twist", "fax") + 0.12 * k)   # fax chirps
place(sfx, thump(0.18, 90, 0.35), W("twist", "praising"))
place(sfx, boom(1.1, 0.22), W("turn", "fined") - 0.04)
for k in range(5): place(sfx, beep(0.02, 1500, 0.02), W("turn", "nine") + 0.1 * k)                     # counter ticks
place(sfx, crowd(1.6, 0.2), W("why", "scored"))
place(sfx, whoosh(0.5, 0.07, 2500), W("why", "lifted") - 0.1)
place(sfx, thump(0.2, 70, 0.4), W("why", "dockers"))
place(sfx, thump(0.18, 90, 0.4), W("payoff", "praised"))
place(sfx, thump(0.18, 90, 0.4), W("payoff", "fined"))
place(sfx, boom(1.2, 0.2), W("payoff", "same") - 0.04)
for s in [s["start"] for s in sc["scenes"]][1:]: place(sfx, whoosh(0.7, 0.05), s - 0.4)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"/home/claude/work/{key}_mix.wav", "-af", "volume=2.5dB,alimiter=limit=0.79:level=disabled,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", f"/home/claude/out/{key}_mix.m4a"], check=True)
print("ok", d)

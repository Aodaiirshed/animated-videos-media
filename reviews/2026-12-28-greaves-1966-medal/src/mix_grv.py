import json, subprocess, numpy as np, soundfile as sf, sys
sys.path.insert(0, "/home/claude/studio/scripts")
from sound import *
key = "Grv"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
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
th, ts, tl = W("cost", "hurst"), W("suit", "greaves"), W("payoff", "late")
tf = W("twist", "fortythree")
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
b = at("px_epic-sport-trap.mp3", th - 0.3)
c = at("px_cvilni-violin-1.mp3", ts - 0.4)
e = at("px_the-epic-dramatic-movie-score-short.mp3", tf - 0.2)
xb = np.clip((t - (th - 0.3)) / 0.6, 0, 1); xc = np.clip((t - (ts - 0.4)) / 0.8, 0, 1); xe = np.clip((t - (tf - 0.2)) / 0.8, 0, 1)
mus = ((a * (1 - xb) + b * xb) * (1 - xc) + c * xc) * (1 - xe) + e * xe
mus *= 1 - 0.85 * np.clip(1 - np.abs(t - (ts - 0.2)) / 0.35, 0, 1)     # hush into the suit
mus *= 1 - 0.8 * np.clip(1 - np.abs(t - (tl - 0.45)) / 0.3, 0, 1)      # 0.3 s hush before "late"
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
place(sfx, thump(0.2, 80, 0.5), 0.0); place(sfx, crowd(2.0, 0.1), 0.0)            # frame-0 hit + distant crowd
place(sfx, whoosh(0.4, 0.06, 3000), 0.9)                                            # cut to the tunnel at 1.0 s
place(sfx, thump(0.22, 70, 0.5), W("decision", "left"))                             # LEFT OUT
place(sfx, crowd(1.2, 0.14), W("injury", "france"))
place(sfx, whoosh(0.35, 0.08, 2600), W("injury", "studs"))
place(sfx, thump(0.15, 95, 0.55), W("injury", "raked") + 2 / 30)                    # contact
for k in range(14): place(sfx, beep(0.02, 1400, 0.018), W("injury", "fourteen") + 2 / 30 + k * 1.6 / 30)   # stitch ticks
place(sfx, thump(0.08, 160, 0.4), W("replace", "scored") - 1 / 30)                  # strike
place(sfx, crowd(2.0, 0.28), W("replace", "scored") + 7 / 30)                       # net + roar
place(sfx, beep(0.4, 2300, 0.05), W("ruling", "fit"))                               # training whistle
place(sfx, thump(0.2, 80, 0.4), W("ruling", "kept"))
for s in [W("cost", "hurst") - 2 / 30, W("cost", "hurst") + 10 / 30, W("cost", "hattrick") + 2 / 30]:
    place(sfx, thump(0.08, 160, 0.4), s); place(sfx, crowd(1.0, 0.18), s + 0.1)
place(sfx, boom(1.0, 0.16), W("cost", "fourtwo") - 0.05)
place(sfx, crowd(2.6, 0.12), W("suit", "greaves"))                                  # distant celebration
for k in range(11): place(sfx, beep(0.03, 1800, 0.02), W("medals", "eleven") + k * 1.2 / 30)   # medals landing
place(sfx, thump(0.2, 70, 0.3), W("medals", "medals"))
for k in range(10): place(sfx, beep(0.02, 1200 + k * 40, 0.015), W("twist", "fortythree") + k * 0.12)  # year counter
place(sfx, thump(0.18, 90, 0.35), W("twist", "downing"))
place(sfx, boom(1.0, 0.16), W("twist", "handed") - 0.03)
place(sfx, boom(1.3, 0.2), W("payoff", "late") - 0.04)
for s in [s["start"] for s in sc["scenes"]][1:]: place(sfx, whoosh(0.7, 0.05), s - 0.4)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"/home/claude/work/{key}_mix.wav", "-af", "volume=2.5dB,alimiter=limit=0.79:level=disabled,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", f"/home/claude/out/{key}_mix.m4a"], check=True)
print("ok", d)

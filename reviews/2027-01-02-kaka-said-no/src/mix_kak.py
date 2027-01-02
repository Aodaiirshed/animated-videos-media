import json, subprocess, numpy as np, soundfile as sf, sys
sys.path.insert(0, "/home/claude/studio/scripts")
from sound import *
key = "Kak"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.8
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
t = t_arr(d)[:n]
def at(name, start, trim=0.0):
    m = music(name, trim, d, MUS)[:n]; s = int(start * SR); m = np.roll(m, s); m[:s] = 0; return m
W = lambda s, w, k=0: word_t(sc, s, w, k)
t_tw = W("twist", "five"); t_po = W("payoff", "kaká's")
a = music("px_cvilni-violin-1.mp3", 0.0, d, MUS)[:n]
b = at("px_suspense-cinematic.mp3", t_tw - 0.3)
c = at("px_the-epic-dramatic-movie-score-short.mp3", t_po - 0.3)
x1 = np.clip((t - (t_tw - 0.3)) / 0.3, 0, 1); x2 = np.clip((t - (t_po - 0.3)) / 0.3, 0, 1)
mus = a * (1 - x1) + b * x1 * (1 - x2) + c * x2
mus *= 1 - 0.9 * np.clip(1 - np.abs(t - (t_tw - 0.3)) / 0.3, 0, 1)   # hush before the twist
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
place(sfx, thump(0.2, 80, 0.45), 0.0)                                   # frame-0 hit
place(sfx, crowd(3.2, 0.10), 0.0)                                      # fans below from frame 0
place(sfx, whoosh(0.4, 0.06, 3000), 0.9); place(sfx, whoosh(0.4, 0.06, 3000), 1.9)
place(sfx, crowd(2.2, 0.14), W("window", "waved"))
dead = W("cost", "dead")
place(sfx, whoosh(0.25, 0.08, 5000), dead - 0.05); place(sfx, thump(0.2, 90, 0.4), dead + 0.1)   # paper tears, REJECTED
place(sfx, crowd(3.0, 0.22), W("cost", "fans") - 0.1); place(sfx, boom(0.9, 0.12), W("cost", "wild"))
place(sfx, whoosh(0.9, 0.05, 1500), W("record", "it"))                 # bar rises
place(sfx, boom(1.0, 0.16), W("record", "biggest") + 0.1)
place(sfx, thump(0.15, 70, 0.25), W("heart", "heart"))
place(sfx, thump(0.15, 100, 0.3), W("heart", "absolutely") - 0.1)      # quote card
for k in range(6): place(sfx, beep(0.03, 3000, 0.05), W("night", "that") + 0.3 + k * 0.7)   # camera shutters
place(sfx, thump(0.2, 90, 0.45), W("night", "staying") - 0.05)         # front page slams
for k in range(5): place(sfx, whoosh(0.12, 0.03, 4000), W("twist", "five") + 0.1 + k * 0.2)  # calendar flips
place(sfx, thump(0.25, 70, 0.5), W("twist", "sold") - 0.05)            # SOLD stamp
place(sfx, thump(0.3, 60, 0.35), W("real", "sixty") - 0.05)
for k in range(4): place(sfx, thump(0.05, 200, 0.1), W("real", "real") + k * 0.42)    # footsteps
place(sfx, thump(0.15, 100, 0.3), W("real", "economic") - 0.15)
for k in range(10): place(sfx, beep(0.03, 1800 + 60 * k, 0.05), W("payoff", "messi") - 0.2 + k * 0.073)  # trophies flip in
place(sfx, boom(1.3, 0.2), W("payoff", "ten") - 1 / 30)
place(sfx, crowd(2.0, 0.08), W("loop", "he") - 0.1)
place(sfx, thump(0.2, 80, 0.35), W("loop", "still"))
for s in [s["start"] for s in sc["scenes"]][1:]: place(sfx, whoosh(0.7, 0.035), s - 0.4)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"/home/claude/work/{key}_mix.wav", "-af", "volume=2.5dB,alimiter=limit=0.79:level=disabled,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", f"/home/claude/out/{key}_mix.m4a"], check=True)
print("ok", d)

import json, subprocess, numpy as np, soundfile as sf, sys
sys.path.insert(0, "/home/claude/studio/scripts")
from sound import *
key = "Rdh"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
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
tcr = W("reveal", "cristiano")
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
c = at("px_the-epic-dramatic-movie-score-short.mp3", tcr - 0.1)
xc = np.clip((t - (tcr - 0.1)) / 0.25, 0, 1)
mus = a * (1 - xc) + c * xc
mus *= 1 - 0.9 * np.clip(1 - np.abs(t - (tcr - 0.35)) / 0.35, 0, 1)   # hush before the name
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
def phone(t0, reps=3):
    for k in range(reps):
        place(sfx, buzz(0.32, 0.16), t0 + k * 0.55)
place(sfx, thump(0.2, 80, 0.45), 0.0)                                  # frame-0 hit
phone(0.0, 6)                                                          # phone buzzing from frame 0 to ~3.2 s
place(sfx, whoosh(0.4, 0.06, 3000), 0.9); place(sfx, whoosh(0.4, 0.06, 3000), 1.9)
phone(W("cost", "then"), 1)
place(sfx, beep(0.06, 1400, 0.06), W("cost", "phone"))                 # answer click
pen = W("cost", "pen")
place(sfx, thump(0.07, 320, 0.35), pen + 4 / 30); place(sfx, thump(0.05, 380, 0.2), pen + 9 / 30)   # pen hits the paper, bounces
for k, w in enumerate(["manchester", "barcelona"]):
    tt = W("cost", "barcelona") - (8 / 30 if k == 0 else 0)
    for j in range(5): place(sfx, beep(0.02, 2500 + 300 * j, 0.05), tt + j * 0.03)   # split-flap
place(sfx, thump(0.15, 120, 0.3), W("beckham", "madrid") - 0.15)       # magnet slides off
place(sfx, thump(0.12, 160, 0.35), W("beckham", "ronaldinho") + 0.3)   # magnet clicks in
place(sfx, whoosh(0.4, 0.06, 3000), W("caller", "the") - 0.1)          # split screen slides
place(sfx, thump(0.18, 90, 0.3), W("caller", "rosell"))
place(sfx, whoosh(0.6, 0.05, 2000), W("promise", "months") - 0.2)      # flashback
place(sfx, thump(0.15, 100, 0.3), W("promise", "if") - 0.05)
place(sfx, thump(0.2, 110, 0.5), W("yes", "yes") + 2 / 30)             # handshake
place(sfx, crowd(2.6, 0.12), W("yes", "won") - 0.1); place(sfx, boom(0.9, 0.12), W("yes", "won") - 0.05)
place(sfx, thump(0.2, 90, 0.4), W("word", "word"))                     # UNSIGNED stamp
place(sfx, thump(0.3, 60, 0.35), W("united", "twelve"))                # price stamp
for k in range(2): place(sfx, whoosh(0.15, 0.03, 4000), W("united", "weeks") + 0.3 + k * 0.12)   # calendar flip
for k in range(4): place(sfx, thump(0.05, 200, 0.1), W("united", "eighteenyearold") + k * 0.42)  # tunnel footsteps
place(sfx, boom(1.4, 0.24), tcr - 1 / 30)
place(sfx, crowd(2.2, 0.2), tcr + 0.05)
place(sfx, thump(0.15, 90, 0.3), W("payoff", "ballon") - 0.1); place(sfx, thump(0.15, 90, 0.3), W("payoff", "three") - 0.05)
phone(W("loop", "one") - 0.1, 2)
place(sfx, boom(1.3, 0.22), W("loop", "two") - 1 / 30)
for s in [s["start"] for s in sc["scenes"]][1:]: place(sfx, whoosh(0.7, 0.035), s - 0.4)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"/home/claude/work/{key}_mix.wav", "-af", "volume=2.5dB,alimiter=limit=0.79:level=disabled,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", f"/home/claude/out/{key}_mix.m4a"], check=True)
print("ok", d)

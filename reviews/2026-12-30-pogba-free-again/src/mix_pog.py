import json, subprocess, numpy as np, soundfile as sf, sys
sys.path.insert(0, "/home/claude/studio/scripts")
from sound import *
key = "Pog"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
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
tfe, tla, tno, tze = W("fee", "eightynine"), W("later", "six"), W("payoff", "nothing"), W("loop", "zero")
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
b = at("px_epic-sport-trap.mp3", tfe - 0.3)
c = at("px_suspense-short.mp3", tla - 0.3)
e = at("px_the-epic-dramatic-movie-score-short.mp3", tno - 0.15)
xb = np.clip((t - (tfe - 0.3)) / 0.5, 0, 1); xc = np.clip((t - (tla - 0.3)) / 0.8, 0, 1); xe = np.clip((t - (tno - 0.15)) / 0.3, 0, 1)
mus = ((a * (1 - xb) + b * xb) * (1 - xc) + c * xc) * (1 - xe) + e * xe
mus *= 1 - 0.85 * np.clip(1 - np.abs(t - (tno - 0.35)) / 0.3, 0, 1)    # hush before "nothing"
mus *= 1 - 0.8 * np.clip(1 - np.abs(t - (tze - 0.3)) / 0.3, 0, 1)      # hush before "zero"
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
place(sfx, thump(0.2, 80, 0.5), 0.0)                                    # frame-0 hit: contract pushed
place(sfx, whoosh(0.35, 0.05, 2600), 0.05)                              # paper slide
place(sfx, whoosh(0.4, 0.06, 3000), 0.9)                                # cut at 1.0 s
place(sfx, thump(0.15, 90, 0.35), W("decision", "nineteen"))
place(sfx, thump(0.2, 80, 0.4), W("decision", "go") - 1 / 30)
place(sfx, thump(0.12, 140, 0.35), W("decision", "eight") + 4 / 30)     # tag swings on
for k in range(3): place(sfx, beep(0.02, 900, 0.02), W("ferguson", "alex") - 0.15 + k * 0.05)   # TV click
place(sfx, thump(0.2, 70, 0.35), W("ferguson", "respect") - 1 / 30)
place(sfx, crowd(4.5, 0.1), W("juventus", "pogba"))
place(sfx, thump(0.08, 160, 0.45), W("juventus", "juventus") + 2 / 30) # strike
for k in range(4): place(sfx, beep(0.06, 1500 + 200 * k, 0.03), W("juventus", "four") + k * (W("juventus", "seasons") - W("juventus", "four")) / 3)
place(sfx, boom(0.8, 0.12), W("juventus", "final") - 1 / 30)
place(sfx, whoosh(0.45, 0.06, 2600), W("turn", "wanted") - 0.15)       # contract slides back
place(sfx, thump(0.2, 80, 0.4), W("turn", "back") - 1 / 30)
for k in range(16): place(sfx, beep(0.02, 1300, 0.015), W("fee", "eightynine") + k / 30)   # counter
place(sfx, boom(1.0, 0.18), W("fee", "world") - 2 / 30)
for k in range(8): place(sfx, beep(0.03, 2600, 0.02), W("fee", "most") + k * 0.28)        # flashbulbs
for k in range(6): place(sfx, whoosh(0.12, 0.03, 4000), W("later", "six") + k * 0.15)     # calendar flips
place(sfx, thump(0.2, 70, 0.4), W("later", "ran") - 2 / 30)
place(sfx, thump(0.25, 60, 0.5), W("later", "again") - 2 / 30)
place(sfx, whoosh(0.3, 0.06, 3200), tno - 0.1); place(sfx, boom(1.0, 0.16), tno + 2 / 30)
place(sfx, thump(0.15, 90, 0.35), W("payoff", "juventus") - 2 / 30)
place(sfx, thump(0.12, 120, 0.35), W("loop", "eight") - 2 / 30)
place(sfx, thump(0.12, 120, 0.35), W("loop", "eightynine") - 2 / 30)
place(sfx, boom(1.3, 0.22), tze - 1 / 30)
for s in [s["start"] for s in sc["scenes"]][1:]: place(sfx, whoosh(0.7, 0.05), s - 0.4)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"/home/claude/work/{key}_mix.wav", "-af", "volume=2.5dB,alimiter=limit=0.79:level=disabled,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", f"/home/claude/out/{key}_mix.m4a"], check=True)
print("ok", d)

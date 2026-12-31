import json, subprocess, numpy as np, soundfile as sf, sys
sys.path.insert(0, "/home/claude/studio/scripts")
from sound import *
key = "Pea"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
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
teu, tro, twe = W("euro", "euro"), W("roar", "roar"), W("loop", "wembley")
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
b = at("px_inspiration-piano-music.mp3", teu - 0.3)
c = at("px_the-epic-dramatic-movie-score-short.mp3", tro - 0.25)
xb = np.clip((t - (teu - 0.3)) / 0.6, 0, 1); xc = np.clip((t - (tro - 0.25)) / 0.25, 0, 1)
mus = (a * (1 - xb) + b * xb) * (1 - xc) + c * xc
mus *= 1 - 0.85 * np.clip(1 - np.abs(t - (tro - 0.4)) / 0.35, 0, 1)   # hush before the roar
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
place(sfx, thump(0.2, 80, 0.5), 0.0)                                  # frame-0 hit
place(sfx, crowd(3.2, 0.08), 0.0)
place(sfx, whoosh(0.4, 0.06, 3000), 0.9)                              # cut to the wide at 1.0 s
legs = W("cost", "legs")
place(sfx, thump(0.08, 160, 0.45), legs - 6 / 30)                     # strike
place(sfx, thump(0.12, 90, 0.5), legs)                                # off the knee
place(sfx, crowd(2.5, 0.06), legs + 0.1)
place(sfx, thump(0.25, 60, 0.4), W("cost", "out") - 2 / 30)
mi = W("turin", "missed")
place(sfx, thump(0.08, 160, 0.4), mi - 4 / 30)
place(sfx, boom(0.8, 0.1), W("turin", "west") - 1 / 30)
place(sfx, whoosh(0.5, 0.08, 3500), teu - 0.2)                        # match-cut night → day
place(sfx, crowd(4.0, 0.08), teu)
place(sfx, beep(0.35, 2900, 0.05), W("euro", "penalties") - 0.1)       # whistle
for k in range(3): place(sfx, thump(0.1, 120 + 20 * k, 0.3), W("ask", "terry") + k * 4 / 30)
place(sfx, thump(0.2, 80, 0.4), W("ask", "third") - 2 / 30)
place(sfx, beep(0.45, 1000, 0.07), W("sure", "swear") - 0.05)          # bleep
place(sfx, thump(0.15, 90, 0.3), W("reply", "until") - 2 / 30)
co = W("kick", "corner")
place(sfx, whoosh(0.5, 0.06, 3000), W("kick", "six") - 0.1)            # split screen opens
for k in range(4): place(sfx, thump(0.05, 200, 0.12), co - 30 / 30 + k * 5 / 30)   # run-up steps
place(sfx, thump(0.08, 160, 0.5), co - 6 / 30)                         # strike
place(sfx, thump(0.12, 90, 0.45), co - 6 / 30 + 0.2)                   # 1990 knee (top panel)
place(sfx, whoosh(0.3, 0.06, 2500), co - 0.05)                         # net
place(sfx, crowd(3.0, 0.22), co + 0.05)
place(sfx, boom(1.2, 0.2), tro - 4 / 30)
place(sfx, crowd(2.0, 0.25), tro - 0.1)
place(sfx, thump(0.2, 80, 0.35), W("payoff", "shootout") - 2 / 30)
for k in range(4): place(sfx, whoosh(0.12, 0.03, 4000), W("payoff", "four") + 0.15 + k * 0.15)   # calendar
sa = W("payoff", "scored")
place(sfx, thump(0.08, 160, 0.45), sa - 8 / 30)
place(sfx, crowd(2.0, 0.15), sa)
place(sfx, thump(0.15, 90, 0.35), W("loop", "turin") - 2 / 30)
place(sfx, boom(1.3, 0.22), twe - 1 / 30)
for s in [s["start"] for s in sc["scenes"]][1:]: place(sfx, whoosh(0.7, 0.04), s - 0.4)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"/home/claude/work/{key}_mix.wav", "-af", "volume=2.5dB,alimiter=limit=0.79:level=disabled,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", f"/home/claude/out/{key}_mix.m4a"], check=True)
print("ok", d)

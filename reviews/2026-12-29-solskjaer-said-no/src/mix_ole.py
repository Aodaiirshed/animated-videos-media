import json, subprocess, numpy as np, soundfile as sf, sys
sys.path.insert(0, "/home/claude/studio/scripts")
from sound import *
key = "Ole"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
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
tfo, tfi, twi = W("forest", "nottingham"), W("final", "then"), W("winner", "wins")
a = music("px_suspense-cinematic.mp3", 0.0, d, MUS)[:n]
b = at("px_epic-sport-trap.mp3", tfo - 0.3)
c = at("px_suspense-short.mp3", tfi - 0.3)
e = at("px_the-epic-dramatic-movie-score-short.mp3", twi - 0.15)
xb = np.clip((t - (tfo - 0.3)) / 0.6, 0, 1); xc = np.clip((t - (tfi - 0.3)) / 0.8, 0, 1); xe = np.clip((t - (twi - 0.15)) / 0.3, 0, 1)
mus = ((a * (1 - xb) + b * xb) * (1 - xc) + c * xc) * (1 - xe) + e * xe
mus *= 1 - 0.85 * np.clip(1 - np.abs(t - (twi - 0.4)) / 0.3, 0, 1)     # hush before "wins it"
tb = W("payoff", "because"); mus *= 1 - 0.8 * np.clip(1 - np.abs(t - (tb - 0.3)) / 0.3, 0, 1)
mus *= np.minimum(1, np.maximum(0, (d - t) / 1.5))
sfx = np.zeros(n)
place(sfx, thump(0.2, 80, 0.5), 0.0)                                                # frame-0 hit
for k in range(6): place(sfx, beep(0.05, 1100 + 300 * (k % 2), 0.02), 0.1 + k * 0.13)   # fax chirp
place(sfx, whoosh(0.4, 0.06, 3000), 0.9)                                            # cut at 1.0 s
place(sfx, thump(0.22, 70, 0.5), W("decision", "no") - 1 / 30)                      # HE SAID NO
for k in range(14): place(sfx, beep(0.02, 1300, 0.015), W("fax", "five") - 2 / 30 + k / 30)   # fee counter
place(sfx, thump(0.2, 90, 0.45), W("fax", "yes") - 1 / 30)                          # AGREED stamp
place(sfx, thump(0.15, 70, 0.3), W("ferguson", "called"))                           # door/knock
place(sfx, thump(0.2, 80, 0.4), W("ferguson", "stay") - 2 / 30)
place(sfx, crowd(2.2, 0.08), W("bench", "so"))
place(sfx, beep(0.35, 2300, 0.04), W("forest", "comes") - 0.1)                     # sub whistle
for s in [W("forest", "scores") - 4 / 30, W("forest", "scores") + 3 / 30, W("forest", "four") - 1 / 30, W("forest", "four") + 6 / 30]:
    place(sfx, thump(0.08, 160, 0.4), s); place(sfx, crowd(0.9, 0.16), s + 0.1)
place(sfx, boom(1.0, 0.16), W("forest", "eightone"))
place(sfx, crowd(5.0, 0.12), W("final", "then"))
for k in range(7): place(sfx, beep(0.02, 1500, 0.02), W("final", "ninety") + k * 0.1)    # clock ticks to 90
place(sfx, thump(0.2, 70, 0.35), W("final", "bayern"))
place(sfx, thump(0.08, 160, 0.35), W("equaliser", "beckhams") - 0.05)               # corner struck
place(sfx, thump(0.08, 170, 0.4), W("equaliser", "sheringham") - 1 / 30)
place(sfx, crowd(2.0, 0.3), W("equaliser", "equalises") - 2 / 30)                   # net + roar
place(sfx, thump(0.08, 160, 0.35), W("corner", "another") + 0.1)
place(sfx, thump(0.1, 120, 0.35), W("corner", "heads") - 1 / 30)                    # header
place(sfx, whoosh(0.5, 0.08, 2600), W("winner", "almost") - 0.1)                    # fax ghost
place(sfx, thump(0.08, 170, 0.45), twi - 6 / 30)                                    # toe-poke
place(sfx, boom(1.2, 0.2), twi + 1 / 30); place(sfx, crowd(3.0, 0.32), twi + 2 / 30)   # net + roar
for k in range(3): place(sfx, beep(0.05, 1800, 0.03), W("payoff", "treble") - 6 / 30 + k * 4 / 30)   # trophies light
place(sfx, boom(1.3, 0.2), tb + 2 / 30)
for s in [s["start"] for s in sc["scenes"]][1:]: place(sfx, whoosh(0.7, 0.05), s - 0.4)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"/home/claude/work/{key}_mix.wav", "-af", "volume=2.5dB,alimiter=limit=0.79:level=disabled,loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", f"/home/claude/out/{key}_mix.m4a"], check=True)
print("ok", d)

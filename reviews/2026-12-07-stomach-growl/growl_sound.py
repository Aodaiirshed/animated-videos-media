import sys, json, subprocess
sys.path.insert(0, '/home/claude/studio/kitv3/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'growl'
MG = float(sys.argv[1]) if len(sys.argv) > 1 else 0.10
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.3
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
mus = music("px_ambient-electronic-background-explainer.mp3", 3.0, d, MG)[:n]
sfx = np.zeros(n)
def growl(dur=1.4, gain=0.5, f0=70):
    t = t_arr(dur); nz = bp_fast(rng.standard_normal(len(t)), 60, 420)
    am = 0.55 + 0.45 * np.sin(2 * np.pi * (9 + 6 * t) * t) * np.sin(2 * np.pi * 2.3 * t + 1)
    tone = np.sin(2 * np.pi * (f0 + 25 * np.sin(2 * np.pi * 1.1 * t)) * t)
    env = np.minimum(1, t / 0.12) * np.minimum(1, (dur - t) / 0.4)
    x = (nz / (np.abs(nz).max() + 1e-9) * 0.7 + 0.3 * tone) * am * env
    return gain * x
def bubble(gain=0.12):
    t = t_arr(0.12); return gain * np.sin(2 * np.pi * (300 + 900 * t / 0.12) * t) * np.exp(-t * 35)
starts = [s["start"] for s in sc["scenes"]][1:]
place(sfx, growl(1.9, 0.55), 0.0)
place(sfx, growl(1.3, 0.4, 85), word_t(sc, "where", "rumbles") - 0.1)
for k in range(6): place(sfx, bubble(), word_t(sc, "mech", "gas") + 0.25 * k)
place(sfx, growl(1.2, 0.45, 60), word_t(sc, "mech", "noise") - 0.1)
place(sfx, whoosh(1.6, 0.16, 2500), word_t(sc, "reveal", "starts") - 0.2)
place(sfx, whoosh(1.6, 0.12, 2500), word_t(sc, "reveal", "sweeps"))
place(sfx, thump(0.25, 70, 0.4), word_t(sc, "clean", "large"))
for k in range(2): place(sfx, beep(0.12, 1200, 0.07), word_t(sc, "name", "migrating") + k * 0.18)
place(sfx, whoosh(1.2, 0.12, 3000), word_t(sc, "repeat", "runs") - 0.2)
for k in range(3): place(sfx, beep(0.1, 900, 0.06), word_t(sc, "motilin", "motilin") + k * 0.15)
place(sfx, thump(0.2, 90, 0.45), word_t(sc, "stop", "bite"))
place(sfx, growl(1.6, 0.4), word_t(sc, "end", "growl") - 0.1)
for s in starts: place(sfx, whoosh(0.7, 0.08), s - 0.4)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
musd = mus * duck
speech = env > env.max() * 0.15
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x[speech] ** 2)) + 1e-12)
print("voice-music dB in speech:", round(r(vo) - r(musd), 1))
mix = vo + musd + sfx
sf.write(f"/tmp/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)

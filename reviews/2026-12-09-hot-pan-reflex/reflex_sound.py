import sys, json
sys.path.insert(0, '/home/claude/studio/kitv3/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderReflex'
MG = float(sys.argv[1]) if len(sys.argv) > 1 else 0.10
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.3
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
mus = music("px_ambient-electronic-background-explainer.mp3", 3.0, d, MG)[:n]
sfx = np.zeros(n)
def powerdown(dur=0.8, gain=0.18, f0=900, f1=120):
    t = t_arr(dur); fr = f0 * (f1 / f0) ** (t / dur)
    ph = 2 * np.pi * np.cumsum(fr) / SR
    return gain * np.sin(ph) * np.exp(-t * 2.5) * np.minimum(1, t / 0.02)
def powerup(dur=0.6, gain=0.14):
    return powerdown(dur, gain, 200, 1100)[::-1][::-1] if False else gain / 0.18 * powerdown(dur, 0.18, 220, 1200) * 1.0
def crackle(dur=1.4, gain=0.16, dens=140):
    t = t_arr(dur); x = np.zeros(len(t))
    for _ in range(int(dens * dur)):
        i = rng.integers(0, len(t) - 300); x[i:i + 300] += rng.uniform(-1, 1) * np.exp(-np.arange(300) / 40)
    x = bp_fast(x, 1500, 9000)
    env = np.minimum(1, t / 0.08) * np.minimum(1, (dur - t) / 0.3)
    return gain * x / (np.abs(x).max() + 1e-9) * env
def heartbeat(gain=0.45):
    a = thump(0.18, 55, gain); b = thump(0.18, 50, gain * 0.7)
    out = np.zeros(int(0.5 * SR)); out[:len(a)] += a; out[int(0.22 * SR):int(0.22 * SR) + len(b)] += b
    return out

def sizzle(dur=1.2, gain=0.08):
    t = t_arr(dur); x = bp_fast(rng.uniform(-1, 1, len(t)), 3000, 10000)
    return gain * x / (np.abs(x).max() + 1e-9) * np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.4)
place(sfx, sizzle(1.6, 0.09), 0.0)
place(sfx, whoosh(0.35, 0.16, 2500), 0.12)           # the jerk away
place(sfx, beep(0.05, 1600, 0.05), 0.05)
place(sfx, whoosh(0.5, 0.08, 800)[::-1], word_t(sc, "gap", "your") - 0.1)  # rewind
place(sfx, sizzle(1.0, 0.07), word_t(sc, "gap", "burn"))
for k in range(4): place(sfx, beep(0.05, 1300 + 120 * k, 0.045), word_t(sc, "sensors", "fire") + k * 0.13)
place(sfx, whoosh(1.0, 0.1, 3000), word_t(sc, "sensors", "arm") - 0.2)
place(sfx, thump(0.25, 70, 0.4), word_t(sc, "reveal", "shortcut"))
place(sfx, beep(0.08, 1000, 0.06), word_t(sc, "reveal", "relay"))
place(sfx, whoosh(0.7, 0.09, 2000), word_t(sc, "reveal", "straight"))
place(sfx, thump(0.3, 60, 0.45), word_t(sc, "muscles", "contracts"))
place(sfx, whoosh(0.6, 0.1, 1500), word_t(sc, "muscles", "pull") - 0.3)
place(sfx, powerdown(0.8, 0.08, 400, 120), word_t(sc, "nobrain", "brain"))
for k in range(6): place(sfx, beep(0.05, 700 + 90 * k, 0.04), word_t(sc, "question", "climbing") + k * 0.3)
place(sfx, heartbeat(0.45), word_t(sc, "payoff", "then"))
place(sfx, thump(0.35, 55, 0.5), word_t(sc, "payoff", "pain"))
for k in range(3): place(sfx, beep(0.09, 900 + 250 * k, 0.06), word_t(sc, "loop", "report") + k * 0.1)
for s_ in [s_["start"] for s_ in sc["scenes"]][1:]: place(sfx, whoosh(0.6, 0.05), s_ - 0.35)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
musd = mus * duck
speech = env > env.max() * 0.15
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x[speech] ** 2)) + 1e-12)
print("voice-music dB in speech:", round(r(vo) - r(musd), 1))
mix = vo + musd + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)

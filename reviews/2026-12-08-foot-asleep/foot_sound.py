import sys, json
sys.path.insert(0, '/home/claude/studio/kitv3/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderFootAsleep'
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
# signal ticks on frame 0 (pulses travelling), then power-down on "silent"
for k in range(5): place(sfx, beep(0.06, 1400, 0.05), 0.05 + k * 0.26)
place(sfx, powerdown(), word_t(sc, "hook", "silent") - 0.05)
place(sfx, thump(0.25, 70, 0.45), word_t(sc, "pin", "pinned"))
place(sfx, thump(0.3, 50, 0.4), word_t(sc, "squeeze", "squeeze"))
place(sfx, whoosh(0.9, 0.08, 1200), word_t(sc, "squeeze", "vessels") - 0.1)
place(sfx, powerdown(1.0, 0.1, 500, 90), word_t(sc, "numb", "nothing"))
place(sfx, whoosh(1.0, 0.14, 4000), word_t(sc, "payoff", "pressure") - 0.15)
place(sfx, heartbeat(), word_t(sc, "payoff", "blood"))
place(sfx, crackle(1.6, 0.17), word_t(sc, "payoff", "burst") - 0.1)
place(sfx, crackle(1.2, 0.12, 90), word_t(sc, "reveal", "pins") - 0.1)
for k in range(3): place(sfx, beep(0.09, 900 + 250 * k, 0.06), word_t(sc, "loop", "online") + k * 0.12)
for s in [s["start"] for s in sc["scenes"]][1:]: place(sfx, whoosh(0.6, 0.06), s - 0.35)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
musd = mus * duck
speech = env > env.max() * 0.15
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x[speech] ** 2)) + 1e-12)
print("voice-music dB in speech:", round(r(vo) - r(musd), 1))
mix = vo + musd + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)

import sys, json
sys.path.insert(0, '/home/claude/studio/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderBlindSpot'
MG = float(sys.argv[1]) if len(sys.argv) > 1 else 0.10
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.9
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
mus = music("px_ambient-electronic-background-explainer.mp3", 3.0, d, MG)[:n]
sfx = np.zeros(n)
def noise(dur, lo, hi):
    t = t_arr(dur); x = bp_fast(rng.uniform(-1, 1, len(t)), lo, hi); return t, x/(np.abs(x).max()+1e-9)
def chop(gain=0.13):
    t, x = noise(0.12, 1500, 7000); return gain * x * np.exp(-t * 40)
def plink(gain=0.06, f0=1400):
    t = t_arr(0.18); fr = f0 * (0.55 ** (t / 0.18)); ph = 2*np.pi*np.cumsum(fr)/SR
    return gain * np.sin(ph) * np.exp(-t * 22) * np.minimum(1, t / 0.003)
def chime(gain=0.05, f0=880):
    t = t_arr(1.4); return gain * (np.sin(2*np.pi*f0*t) + 0.5*np.sin(2*np.pi*f0*1.5*t)) * np.exp(-t * 3) * np.minimum(1, t/0.005)
def fizz(dur=1.2, gain=0.05):
    t, x = noise(dur, 3000, 9000); return gain * x * np.minimum(1, t / 0.05) * np.exp(-t * 2.2) * (0.6 + 0.4*np.sin(2*np.pi*13*t))
def drip(gain=0.06):
    t = t_arr(0.25); fr = 600 * (2.2 ** (t / 0.25)); ph = 2*np.pi*np.cumsum(fr)/SR
    return gain * np.sin(ph) * np.exp(-t * 18) * np.minimum(1, t/0.002)
def puff(gain=0.09):
    t, x = noise(0.7, 200, 2500); return gain * x * np.minimum(1, t / 0.01) * np.exp(-t * 5)
w = lambda s, word: word_t(sc, s, word)
place(sfx, thump(0.18, 70, 0.16), 0.0); place(sfx, plink(0.05, 1500), 0.0)
place(sfx, thump(0.22, 60, 0.2), 0.88); place(sfx, beep(0.05, 440, 0.12), 0.9)
place(sfx, whoosh(0.6, 0.05, 1800), w("test", "Cover") - 0.3)
place(sfx, plink(0.05, 1200), w("test", "Stare"))
place(sfx, chime(0.035, 660), w("vanish", "dot"))
for k in range(5): place(sfx, beep(0.04, 700 + 120*k, 0.03), w("wires", "cells") + k*0.18)
place(sfx, fizz(1.4, 0.04), w("wires", "wired"))
place(sfx, whoosh(1.0, 0.05, 2200), w("exit", "leave"))
place(sfx, thump(0.18, 70, 0.16), w("exit", "optic"))
place(sfx, beep(0.05, 330, 0.25), w("reveal", "no"))
place(sfx, boom(1.0, 0.09), w("reveal", "never")); place(sfx, thump(0.2, 55, 0.2), w("reveal", "never"))
place(sfx, chime(0.045, 784), w("question", "hole"))
place(sfx, whoosh(0.9, 0.04, 1400), w("fill", "other"))
for k in range(4): place(sfx, plink(0.04, 900 + 150*k), w("fill", "fills") + k*0.12)
place(sfx, thump(0.16, 80, 0.16), w("payoff", "black"))
place(sfx, chime(0.05, 880), w("payoff", "background"))
place(sfx, chime(0.045, 660), w("loop", "guess"))
for s_ in [s_["start"] for s_ in sc["scenes"]][1:]: place(sfx, whoosh(0.6, 0.022), s_ - 0.35)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
musd = mus * duck
speech = env > env.max() * 0.15
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x[speech] ** 2)) + 1e-12)
print("voice-music dB in speech:", round(r(vo) - r(musd), 1))
mix = vo + musd + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)

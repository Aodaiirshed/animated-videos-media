import sys, json
sys.path.insert(0, '/home/claude/studio/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderSpin'
MG = float(sys.argv[1]) if len(sys.argv) > 1 else 0.10
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.9
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
mus = music("px_ambient-electronic-background-explainer.mp3", 3.0, d, MG)[:n]
sfx = np.zeros(n)
def plink(gain=0.07, f0=1400):
    t = t_arr(0.18); fr = f0 * (0.55 ** (t / 0.18)); ph = 2*np.pi*np.cumsum(fr)/SR
    return gain * np.sin(ph) * np.exp(-t * 22) * np.minimum(1, t / 0.003)
def chime(gain=0.06, f0=880):
    t = t_arr(1.4); return gain * (np.sin(2*np.pi*f0*t) + 0.5*np.sin(2*np.pi*f0*1.5*t)) * np.exp(-t * 3) * np.minimum(1, t/0.005)
def swirl(dur=1.6, gain=0.06, f0=500, f1=1800):
    # rotating whoosh: band-passed noise with a sweeping, wobbling pan-like amplitude
    t = t_arr(dur); x = bp_fast(rng.uniform(-1, 1, len(t)), f0, f1); x = x/(np.abs(x).max()+1e-9)
    return gain * x * np.sin(np.pi * t / dur) * (0.6 + 0.4 * np.sin(2*np.pi*3.2*t))
def slosh(dur=0.9, gain=0.05):
    t = t_arr(dur); x = bp_fast(rng.uniform(-1, 1, len(t)), 200, 900); x = x/(np.abs(x).max()+1e-9)
    return gain * x * np.exp(-t * 3) * (0.5 + 0.5 * np.sin(2*np.pi*5*t))
w = lambda s, word, nth=0: word_t(sc, s, word)
place(sfx, swirl(2.4, 0.07), 0.0); place(sfx, thump(0.2, 60, 0.15), 0.05)
place(sfx, chime(0.04, 660), w("hook", "didn't"))
place(sfx, thump(0.2, 70, 0.14), w("gap", "planted"))
place(sfx, beep(0.1, 660, 0.04), w("gap", "turning"))
place(sfx, whoosh(1.0, 0.06, 1800), w("canals", "deep") - 0.2)
for k in range(3): place(sfx, plink(0.06, 1200 + 300*k), w("canals", "three") + k*0.17)
place(sfx, slosh(0.9, 0.05), w("canals", "fluid"))
place(sfx, chime(0.04, 784), w("sensor", "gel"))
place(sfx, slosh(0.6, 0.05), w("sensor", "bend"))
for k in range(4): place(sfx, beep(0.06, 900 + 120*k, 0.03), w("sensor", "fire") + k*0.12)
place(sfx, swirl(1.8, 0.06, 400, 1500), w("spin", "spin") - 0.1)
place(sfx, slosh(0.8, 0.05), w("spin", "lags"))
place(sfx, thump(0.25, 50, 0.3), w("reveal", "stop")); place(sfx, boom(1.2, 0.12), w("reveal", "stop"))
place(sfx, swirl(1.6, 0.06, 300, 1200), w("reveal", "swirling") - 0.1)
place(sfx, chime(0.05, 990), w("reveal", "other"))
place(sfx, beep(0.12, 520, 0.035), w("brain", "opposite")); place(sfx, beep(0.12, 780, 0.035), w("brain", "still"))
for k in range(5): place(sfx, plink(0.04, 2200), w("eyes", "flick") + k*0.53)
place(sfx, slosh(1.2, 0.035), w("settle", "slows"))
place(sfx, chime(0.055, 880), w("settle", "stops"))
place(sfx, swirl(1.4, 0.04), w("loop", "inner") - 0.2); place(sfx, chime(0.045, 660), w("loop", "didn't"))
for s_ in [s_["start"] for s_ in sc["scenes"]][1:]: place(sfx, whoosh(0.6, 0.025), s_ - 0.35)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
musd = mus * duck
speech = env > env.max() * 0.15
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x[speech] ** 2)) + 1e-12)
print("voice-music dB in speech:", round(r(vo) - r(musd), 1))
mix = vo + musd + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)

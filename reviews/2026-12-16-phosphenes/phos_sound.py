import sys, json
sys.path.insert(0, '/home/claude/studio/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderPhos'
MG = float(sys.argv[1]) if len(sys.argv) > 1 else 0.10
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.3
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
def zing(gain=0.09, f0=2400):
    t = t_arr(0.45); fr = f0 * (1 + 0.5 * np.sin(2*np.pi*38*t)); ph = 2*np.pi*np.cumsum(fr)/SR
    return gain * np.sin(ph) * np.exp(-t * 9) * np.minimum(1, t / 0.004)
def clink(gain=0.08):
    out = np.zeros(int(0.5*SR))
    for f0, g in [(3100, 1), (4700, .6), (6200, .4)]:
        t = t_arr(0.5); out += g * np.sin(2*np.pi*f0*t) * np.exp(-t * 14)
    return gain * out / 2
def hiss(dur=1.2, gain=0.03):
    t = t_arr(dur); x = bp_fast(rng.uniform(-1, 1, len(t)), 3000, 8000); x = x/(np.abs(x).max()+1e-9)
    return gain * x * np.sin(np.pi * t / dur)
w = lambda s, word, nth=0: word_t(sc, s, word)
def sparkle(n=6, gain=0.04, base=1600):
    out = np.zeros(int((0.1*n+0.3)*SR))
    for k in range(n): place(out, plink(gain, base + rng.uniform(-300, 900)), 0.08*k)
    return out
place(sfx, sparkle(8, 0.045), 0.0); place(sfx, thump(0.2, 60, 0.15), 0.05)
place(sfx, chime(0.05, 880), w("hook", "saw")); place(sfx, sparkle(6, 0.04, 2000), w("hook", "saw"))
place(sfx, whoosh(0.7, 0.05, 2500), w("gap", "rub") - 0.3)
for k in range(3): place(sfx, chime(0.03, 523 + 131*k), w("gap", "colors") + k*0.25)
place(sfx, beep(0.1, 660, 0.04), w("gap", "where"))
place(sfx, whoosh(1.0, 0.06, 1800), w("retina", "back") - 0.2)
place(sfx, chime(0.04, 784), w("retina", "retina"))
place(sfx, whoosh(0.6, 0.05, 3500), w("retina", "light-sensing") - 0.1)
place(sfx, sparkle(5, 0.04, 1300), w("normal", "fire"))
for k in range(4): place(sfx, beep(0.06, 900 + 120*k, 0.03), w("normal", "nerve") + k*0.15)
place(sfx, thump(0.22, 55, 0.2), w("reveal", "pressing")); place(sfx, thump(0.22, 50, 0.18), w("reveal", "deforms"))
place(sfx, sparkle(9, 0.05, 1500), w("reveal", "fire")); place(sfx, chime(0.05, 990), w("reveal", "fire"))
for k in range(3): place(sfx, beep(0.07, 700 + 250*k, 0.03), w("brain", "tell") + k*0.2)
place(sfx, chime(0.055, 1046), w("brain", "light"))
place(sfx, sparkle(6, 0.035, 1800), w("name", "phosphenes"))
place(sfx, whoosh(0.6, 0.05, 2000), w("why", "why") - 0.2)
place(sfx, clink(0.06), w("why", "flash"))
place(sfx, whoosh(0.8, 0.05, 1400), w("tug", "tugged") - 0.1); place(sfx, clink(0.05), w("tug", "same"))
place(sfx, sparkle(6, 0.04, 1500), w("loop", "said")); place(sfx, chime(0.05, 880), w("loop", "said"))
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

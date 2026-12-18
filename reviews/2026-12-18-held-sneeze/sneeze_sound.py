import sys, json
sys.path.insert(0, '/home/claude/studio/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderSneeze'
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
def crack(gain=0.12):
    t = t_arr(0.25); x = bp_fast(rng.uniform(-1, 1, len(t)), 1500, 7000); x = x/(np.abs(x).max()+1e-9)
    return gain * x * np.exp(-t * 28)
def breath_in(dur=0.9, gain=0.05):
    t = t_arr(dur); x = bp_fast(rng.uniform(-1, 1, len(t)), 700, 3500); x = x/(np.abs(x).max()+1e-9)
    return gain * x * (t / dur) ** 1.5 * np.minimum(1, (dur - t) / 0.08)
def blast(dur=1.3, gain=0.12):
    t = t_arr(dur); x = bp_fast(rng.uniform(-1, 1, len(t)), 400, 5000); x = x/(np.abs(x).max()+1e-9)
    return gain * x * np.minimum(1, t / 0.01) * np.exp(-t * 3.2)
def strain(dur=2.2, gain=0.04):
    t = t_arr(dur); x = bp_fast(rng.uniform(-1, 1, len(t)), 80, 400); x = x/(np.abs(x).max()+1e-9)
    return gain * x * (0.6 + 0.4 * np.sin(2*np.pi*7*t)) * np.minimum(1, t / 0.02) * np.minimum(1, (dur - t) / 0.2)
w = lambda s, word: word_t(sc, s, word)
place(sfx, thump(0.2, 60, 0.18), 0.0); place(sfx, strain(2.2, 0.05), 0.0)
place(sfx, crack(0.14), w("hook", "tore")); place(sfx, thump(0.25, 50, 0.3), w("hook", "tore")); place(sfx, boom(1.0, 0.1), w("hook", "tore"))
place(sfx, thump(0.2, 70, 0.2), w("gap", "hard"))
place(sfx, plink(0.06, 1800), w("trigger", "tickle"))
for k in range(4): place(sfx, beep(0.06, 700 + 140*k, 0.03), w("trigger", "nerve") + k*0.35)
place(sfx, chime(0.045, 660), w("trigger", "brainstem"))
place(sfx, breath_in(0.9, 0.06), w("load", "deep"))
place(sfx, thump(0.2, 65, 0.18), w("load", "diaphragm"))
place(sfx, strain(1.0, 0.05), w("load", "squeeze"))
place(sfx, blast(1.3, 0.13), w("blast", "bursts")); place(sfx, boom(1.2, 0.12), w("blast", "bursts"))
place(sfx, whoosh(0.8, 0.05, 2200), w("blast", "irritant"))
place(sfx, plink(0.05, 1100), w("blocked", "pinched")); place(sfx, thump(0.18, 80, 0.16), w("blocked", "clamped"))
place(sfx, strain(1.2, 0.06), w("rupture", "nowhere"))
place(sfx, crack(0.15), w("rupture", "tore")); place(sfx, boom(1.2, 0.12), w("rupture", "tore"))
place(sfx, chime(0.045, 784), w("rare", "rare"))
for k in range(7): place(sfx, plink(0.035, 1300 + 60*k), w("rare", "recovered") + k*0.1)
place(sfx, chime(0.05, 988), w("rare", "week"))
place(sfx, blast(1.0, 0.09), w("loop", "blast") - 0.07)
place(sfx, chime(0.05, 880), w("loop", "out"))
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

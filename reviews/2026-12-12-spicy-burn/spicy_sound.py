import sys, json
sys.path.insert(0, '/home/claude/studio/kitv3/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderSpicy'
MG = float(sys.argv[1]) if len(sys.argv) > 1 else 0.10
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.3
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
mus = music("px_ambient-electronic-background-explainer.mp3", 3.0, d, MG)[:n]
sfx = np.zeros(n)
def sizzle(dur=1.2, gain=0.05):
    t = t_arr(dur); x = bp_fast(rng.uniform(-1, 1, len(t)), 2500, 9000)
    crack = (rng.uniform(0, 1, len(t)) > 0.9993) * rng.uniform(0.5, 1, len(t))
    x = x / (np.abs(x).max() + 1e-9) + crack
    return gain * x * np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.3)
def click(gain=0.08, f0=2200):
    t = t_arr(0.05); return gain * np.sin(2*np.pi*f0*t) * np.exp(-t * 90)
def chime(gain=0.06, f0=880):
    t = t_arr(1.4); return gain * (np.sin(2*np.pi*f0*t) + 0.5*np.sin(2*np.pi*f0*1.5*t)) * np.exp(-t * 3) * np.minimum(1, t/0.005)
def plink(gain=0.07, f0=1400):
    t = t_arr(0.18); fr = f0 * (0.55 ** (t / 0.18)); ph = 2*np.pi*np.cumsum(fr)/SR
    return gain * np.sin(ph) * np.exp(-t * 22) * np.minimum(1, t / 0.003)
w = lambda s, word, nth=0: word_t(sc, s, word)
place(sfx, sizzle(1.6, 0.05), 0.0)
place(sfx, thump(0.2, 70, 0.25), w("hook", "fire"))
place(sfx, plink(0.07, 1500), w("hook", "hot"))
place(sfx, whoosh(0.9, 0.07, 3000), w("gap", "taste") - 0.6)
place(sfx, beep(0.12, 420, 0.05), w("gap", "can't"))
place(sfx, plink(0.06, 1200), w("nerve", "Pain"))
place(sfx, beep(0.07, 1400, 0.04), w("nerve", "TRPV1"))
place(sfx, sizzle(1.4, 0.035), w("heat", "opens") - 0.5)
place(sfx, click(0.09), w("heat", "opens") + 0.1)
place(sfx, thump(0.22, 65, 0.3), w("heat", "burn"))
place(sfx, plink(0.07, 1600), w("reveal", "Capsaicin"))
place(sfx, click(0.1, 2000), w("reveal", "open"))
for k in range(3): place(sfx, beep(0.1, 1250, 0.045), w("alarm", "alarm") + k * 0.22)
place(sfx, whoosh(0.5, 0.05, 2500), w("alarm", "no") - 0.2)
place(sfx, plink(0.06, 1100), w("react", "nose") + 0.2)
place(sfx, whoosh(0.6, 0.06, 4000), w("eyes", "fingers") - 0.3)
place(sfx, thump(0.2, 70, 0.22), w("eyes", "burn"))
place(sfx, chime(0.06, 880), w("payoff", "Nobel") - 0.05)
place(sfx, plink(0.07, 1400), w("loop", "fooled"))
for s_ in [s_["start"] for s_ in sc["scenes"]][1:]: place(sfx, whoosh(0.6, 0.035), s_ - 0.35)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
musd = mus * duck
speech = env > env.max() * 0.15
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x[speech] ** 2)) + 1e-12)
print("voice-music dB in speech:", round(r(vo) - r(musd), 1))
mix = vo + musd + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)

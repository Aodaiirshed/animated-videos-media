import sys, json
sys.path.insert(0, '/home/claude/studio/kitv3/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderTears'
MG = float(sys.argv[1]) if len(sys.argv) > 1 else 0.10
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.3
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
mus = music("px_ambient-electronic-background-explainer.mp3", 3.0, d, MG)[:n]
sfx = np.zeros(n)
def plink(gain=0.08, f0=1400):
    t = t_arr(0.18); fr = f0 * (0.55 ** (t / 0.18)); ph = 2*np.pi*np.cumsum(fr)/SR
    return gain * np.sin(ph) * np.exp(-t * 22) * np.minimum(1, t / 0.003)
def hum(dur=1.0, gain=0.06, f0=110):
    t = t_arr(dur); return gain * np.sin(2*np.pi*f0*t) * np.minimum(1, t/0.05) * np.minimum(1, (dur-t)/0.3)
def swell(dur=1.6, gain=0.07):
    t = t_arr(dur); x = bp_fast(rng.uniform(-1, 1, len(t)), 200, 1800)
    return gain * x / (np.abs(x).max() + 1e-9) * (t / dur) ** 1.5 * np.minimum(1, (dur - t) / 0.15)
w = lambda s, word, nth=0: word_t(sc, s, word)
place(sfx, plink(0.07, 1500), 0.05); place(sfx, plink(0.06, 1300), 1.2)
place(sfx, thump(0.2, 70, 0.25), w("hook", "crying"))
place(sfx, swell(1.0, 0.06), w("gap", "floods") - 0.6)
place(sfx, beep(0.1, 900, 0.04), w("gap", "where's"))
place(sfx, hum(1.4, 0.06, 120), w("gland", "gland"))
place(sfx, whoosh(0.35, 0.06, 5000), w("blink", "blink"))
for k in range(2): place(sfx, beep(0.06, 1500 + 200*k, 0.04), w("puncta", "two") + k*0.15)
for word, fq in [("tubes", 1300), ("sac", 1500), ("duct", 1700)]: place(sfx, beep(0.07, fq, 0.04), w("reveal", word))
place(sfx, whoosh(0.8, 0.08, 2500), w("reveal", "nose") - 0.5)
place(sfx, plink(0.07, 1400), w("allday", "blink"))
place(sfx, plink(0.05, 1200), w("allday", "never"))
place(sfx, swell(1.6, 0.08), w("flood", "floods") - 0.4)
place(sfx, thump(0.25, 65, 0.32), w("flood", "keep"))
place(sfx, whoosh(0.6, 0.07, 3500), w("payoff", "cheeks") - 0.2)
place(sfx, whoosh(0.7, 0.07, 2000), w("payoff", "duct") - 0.2)
place(sfx, plink(0.08, 1500), w("answer", "tears"))
place(sfx, plink(0.07, 1300), w("loop", "crying"))
for s_ in [s_["start"] for s_ in sc["scenes"]][1:]: place(sfx, whoosh(0.6, 0.04), s_ - 0.35)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
musd = mus * duck
speech = env > env.max() * 0.15
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x[speech] ** 2)) + 1e-12)
print("voice-music dB in speech:", round(r(vo) - r(musd), 1))
mix = vo + musd + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)

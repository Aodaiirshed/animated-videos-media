import sys, json
sys.path.insert(0, '/home/claude/studio/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderBruise'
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
def knock(gain=0.16):
    t, x = noise(0.09, 600, 4000); return gain * x * np.exp(-t * 55)
def plink(gain=0.06, f0=1400):
    t = t_arr(0.18); fr = f0 * (0.55 ** (t / 0.18)); ph = 2*np.pi*np.cumsum(fr)/SR
    return gain * np.sin(ph) * np.exp(-t * 22) * np.minimum(1, t / 0.003)
def chime(gain=0.05, f0=880):
    t = t_arr(1.4); return gain * (np.sin(2*np.pi*f0*t) + 0.5*np.sin(2*np.pi*f0*1.5*t)) * np.exp(-t * 3) * np.minimum(1, t/0.005)
def squish(gain=0.06):
    t, x = noise(0.35, 150, 1200); return gain * x * np.minimum(1, t / 0.02) * np.exp(-t * 9)
def snip(gain=0.07):
    t, x = noise(0.06, 3000, 9000); return gain * x * np.exp(-t * 70)
def bubble(gain=0.04):
    t = t_arr(0.12); fr = 500 * (2.5 ** (t / 0.12)); ph = 2*np.pi*np.cumsum(fr)/SR
    return gain * np.sin(ph) * np.exp(-t * 25)
w = lambda s, word: word_t(sc, s, word)
place(sfx, thump(0.2, 60, 0.22), 0.0); place(sfx, knock(0.16), 0.0)
place(sfx, whoosh(1.0, 0.04, 2400), w("hook", "Days") - 0.1)
place(sfx, chime(0.04, 784), w("hook", "green"))
place(sfx, thump(0.2, 55, 0.2), w("crush", "crushes")); place(sfx, knock(0.12), w("crush", "crushes"))
place(sfx, squish(0.07), w("crush", "leaks"))
for k in range(5): place(sfx, bubble(0.035), w("trapped", "oxygen") + k * 0.15)
place(sfx, beep(0.05, 330, 0.2), w("trapped", "purple"))
place(sfx, chime(0.04, 660), w("question", "green"))
for k in range(3): place(sfx, squish(0.045), w("cleanup", "swallow") + k * 0.3)
place(sfx, snip(0.08), w("reveal", "splits")); place(sfx, thump(0.16, 80, 0.16), w("reveal", "splits"))
place(sfx, boom(1.0, 0.07), w("reveal", "biliverdin")); place(sfx, chime(0.045, 880), w("reveal", "biliverdin"))
place(sfx, snip(0.06), w("yellow", "converted"))
place(sfx, chime(0.045, 988), w("yellow", "bilirubin"))
for k in range(4): place(sfx, plink(0.035, 1300 - 150*k), w("brown", "cleared") + k * 0.12)
place(sfx, thump(0.16, 80, 0.16), w("payoff", "worse"))
place(sfx, chime(0.05, 880), w("payoff", "breaking"))
place(sfx, chime(0.045, 660), w("loop", "cleanup"))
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

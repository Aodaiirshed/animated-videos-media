import sys, json
sys.path.insert(0, '/home/claude/studio/kitv3/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderHeartburn'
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
def sizzle(dur=0.7, gain=0.035):
    t, x = noise(dur, 2500, 9000); return gain * x * np.minimum(1, t / 0.05) * np.exp(-t * 3) * (0.6 + 0.4*np.sin(2*np.pi*23*t))
def chime(gain=0.05, f0=880):
    t = t_arr(1.4); return gain * (np.sin(2*np.pi*f0*t) + 0.5*np.sin(2*np.pi*f0*1.5*t)) * np.exp(-t * 3) * np.minimum(1, t/0.005)
def squish(gain=0.06):
    t, x = noise(0.35, 150, 1200); return gain * x * np.minimum(1, t / 0.02) * np.exp(-t * 9)
def bubble(gain=0.04):
    t = t_arr(0.12); fr = 500 * (2.5 ** (t / 0.12)); ph = 2*np.pi*np.cumsum(fr)/SR
    return gain * np.sin(ph) * np.exp(-t * 25)
def heartbeat(at, gain=0.14):
    place(sfx, thump(0.16, 55, gain), at); place(sfx, thump(0.14, 50, gain * 0.7), at + 0.22)
w = lambda s, word: word_t(sc, s, word)
# hook: hit + sizzle on frame 0, heartbeat, cross-out beep on "heart"
place(sfx, thump(0.22, 60, 0.22), 0.0); place(sfx, sizzle(1.4, 0.04), 0.0)
heartbeat(0.55); heartbeat(1.35)
place(sfx, beep(0.12, 330, 0.05), w("hook", "heart."))
for k in range(4): place(sfx, bubble(0.035), w("escape", "splashing") + k * 0.13)
place(sfx, sizzle(0.8, 0.03), w("escape", "splashing"))
place(sfx, chime(0.035, 660), w("neighbour", "breastbone."))
for k in range(3): place(sfx, squish(0.035), w("question", "holds") + k * 0.35)
place(sfx, chime(0.045, 784), w("shield", "mucus."))
place(sfx, sizzle(0.9, 0.035), w("reveal", "seeps"))
for k in range(5): place(sfx, beep(0.05, 1200 + 120 * k, 0.04), w("reveal", "fires") + k * 0.09)
place(sfx, thump(0.16, 80, 0.16), w("reveal", "fires"))
place(sfx, beep(0.1, 520, 0.04), w("valve", "ring"))
place(sfx, squish(0.05), w("valve", "swallow.") - 0.25); place(sfx, thump(0.14, 90, 0.14), w("valve", "close"))
for k in range(4): place(sfx, squish(0.04), w("bigmeal", "meal") + k * 0.2)
place(sfx, sizzle(0.8, 0.035), w("bigmeal", "loosens."))
place(sfx, whoosh(0.8, 0.04, 2000), w("lie", "Lie") - 0.05)
for k in range(3): place(sfx, bubble(0.03), w("lie", "gravity") + k * 0.15)
place(sfx, boom(1.0, 0.06), w("payoff", "never"))
heartbeat(w("loop", "heart") - 0.05, 0.12); heartbeat(w("loop", "neighbour.") + 0.1, 0.1)
place(sfx, chime(0.04, 660), w("loop", "neighbour."))
for s_ in [s_["start"] for s_ in sc["scenes"]][1:]: place(sfx, whoosh(0.6, 0.02), s_ - 0.35)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
musd = mus * duck
speech = env > env.max() * 0.15
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x[speech] ** 2)) + 1e-12)
print("voice-music dB in speech:", round(r(vo) - r(musd), 1))
mix = vo + musd + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)

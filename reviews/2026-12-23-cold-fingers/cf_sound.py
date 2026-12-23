import sys, json
sys.path.insert(0, '/home/claude/studio/kitv3/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderColdFingers'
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
def wind(dur=2.0, gain=0.03):
    t, x = noise(dur, 300, 1800); return gain * x * np.minimum(1, t / 0.3) * np.minimum(1, (dur - t) / 0.4) * (0.7 + 0.3*np.sin(2*np.pi*0.7*t))
def clink(gain=0.07, f0=2400):
    t = t_arr(0.6); return gain * (np.sin(2*np.pi*f0*t) + 0.6*np.sin(2*np.pi*f0*2.7*t) + 0.3*np.sin(2*np.pi*f0*4.1*t)) * np.exp(-t * 9) * np.minimum(1, t/0.002)
def chime(gain=0.05, f0=880):
    t = t_arr(1.4); return gain * (np.sin(2*np.pi*f0*t) + 0.5*np.sin(2*np.pi*f0*1.5*t)) * np.exp(-t * 3) * np.minimum(1, t/0.005)
def frost(gain=0.03, dur=0.8):
    t, x = noise(dur, 4000, 10000); return gain * x * np.minimum(1, t / 0.05) * np.exp(-t * 4)
def heartbeat(at, gain=0.14):
    place(sfx, thump(0.16, 55, gain), at); place(sfx, thump(0.14, 50, gain * 0.7), at + 0.22)
w = lambda s, word: word_t(sc, s, word)
# hook: hit + wind on frame 0, key clink as it slips and lands
place(sfx, thump(0.22, 60, 0.2), 0.0); place(sfx, wind(3.0, 0.03), 0.0)
place(sfx, clink(0.06, 2600), 0.25); place(sfx, clink(0.07, 2100), 1.0); place(sfx, thump(0.1, 120, 0.05), 1.02)
place(sfx, beep(0.1, 440, 0.04), w("hook", "purpose."))
place(sfx, frost(0.03), w("squeeze", "vessels"))
for k in range(3): place(sfx, beep(0.06, 700 - 80 * k, 0.035), w("squeeze", "squeeze") + k * 0.12)
heartbeat(w("core", "deep") - 0.1, 0.1)
place(sfx, beep(0.12, 520, 0.035), w("question", "give"))
heartbeat(w("reveal", "protect"), 0.14); heartbeat(w("reveal", "heart"), 0.16)
place(sfx, boom(1.0, 0.05), w("reveal", "heart"))
place(sfx, frost(0.035, 1.0), w("cool", "cool"))
for k in range(4): place(sfx, beep(0.05, 1100 + 150 * k, 0.03 * (1 - 0.2 * k)), w("numb", "touch") - 0.3 + k * 0.22)
place(sfx, frost(0.04, 0.9), w("numb", "numb."))
place(sfx, thump(0.14, 90, 0.1), w("weak", "muscles")); place(sfx, thump(0.2, 70, 0.06), w("weak", "slower"))
place(sfx, clink(0.07, 2400), w("fumble", "slip") + 0.45); place(sfx, thump(0.1, 120, 0.06), w("fumble", "slip") + 0.5)
place(sfx, boom(1.0, 0.06), w("payoff", "price"))
heartbeat(w("loop", "heart") - 0.05, 0.12); heartbeat(w("loop", "hands.") + 0.1, 0.1)
place(sfx, chime(0.04, 660), w("loop", "hands."))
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

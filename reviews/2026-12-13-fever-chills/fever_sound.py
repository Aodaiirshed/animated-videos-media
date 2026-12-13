import sys, json
sys.path.insert(0, '/home/claude/studio/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderFever'
MG = float(sys.argv[1]) if len(sys.argv) > 1 else 0.10
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.3
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
mus = music("px_ambient-electronic-background-explainer.mp3", 3.0, d, MG)[:n]
sfx = np.zeros(n)
def wind(dur=2.0, gain=0.04):
    t = t_arr(dur); x = bp_fast(rng.uniform(-1, 1, len(t)), 400, 2500)
    x = x / (np.abs(x).max() + 1e-9) * (0.6 + 0.4 * np.sin(2*np.pi*0.7*t))
    return gain * x * np.minimum(1, t / 0.08) * np.minimum(1, (dur - t) / 0.5)
def chatter(dur=1.2, gain=0.05, rate=14):
    out = np.zeros(int(dur * SR)); tt = t_arr(0.02)
    c = np.sin(2*np.pi*2600*tt) * np.exp(-tt * 300)
    for k in range(int(dur * rate)):
        i = int(k / rate * SR); out[i:i+len(c)] += c[:len(out)-i] * (0.6 + 0.4 * rng.uniform())
    return gain * out
def plink(gain=0.07, f0=1400):
    t = t_arr(0.18); fr = f0 * (0.55 ** (t / 0.18)); ph = 2*np.pi*np.cumsum(fr)/SR
    return gain * np.sin(ph) * np.exp(-t * 22) * np.minimum(1, t / 0.003)
def chime(gain=0.06, f0=880):
    t = t_arr(1.4); return gain * (np.sin(2*np.pi*f0*t) + 0.5*np.sin(2*np.pi*f0*1.5*t)) * np.exp(-t * 3) * np.minimum(1, t/0.005)
w = lambda s, word, nth=0: word_t(sc, s, word)
place(sfx, wind(2.6, 0.045), 0.0)
place(sfx, chatter(1.4, 0.045), 0.05)
place(sfx, thump(0.2, 62, 0.22), w("gap", "climbing")); place(sfx, thump(0.2, 62, 0.16), w("gap", "climbing") + 0.28)
place(sfx, plink(0.07, 1300), w("thermo", "hypothalamus"))
place(sfx, beep(0.08, 1500, 0.04), w("thermo", "thermostat"))
place(sfx, whoosh(0.7, 0.05, 2500), w("immune", "blood") - 0.4)
place(sfx, plink(0.07, 1700), w("reveal", "prostaglandin"))
place(sfx, beep(0.1, 900, 0.045), w("reveal", "up")); place(sfx, beep(0.1, 1350, 0.045), w("reveal", "up") + 0.14)
place(sfx, thump(0.22, 65, 0.25), w("cold", "orders"))
place(sfx, whoosh(0.6, 0.05, 3000), w("vessels", "squeeze") - 0.3)
place(sfx, chatter(2.2, 0.04, 16), w("shiver", "shaking") - 0.1)
place(sfx, chime(0.055, 880), w("climb", "reach"))
place(sfx, whoosh(0.6, 0.05, 2000), w("break", "drops") - 0.3)
for k in range(3): place(sfx, plink(0.05, 1100 + k * 150), w("break", "sweat") + k * 0.18)
place(sfx, wind(1.6, 0.03), w("loop", "shivering") - 0.2)
place(sfx, thump(0.2, 70, 0.22), w("loop", "up"))
for s_ in [s_["start"] for s_ in sc["scenes"]][1:]: place(sfx, whoosh(0.6, 0.03), s_ - 0.35)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
musd = mus * duck
speech = env > env.max() * 0.15
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x[speech] ** 2)) + 1e-12)
print("voice-music dB in speech:", round(r(vo) - r(musd), 1))
mix = vo + musd + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)

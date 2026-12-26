import sys, json
sys.path.insert(0, '/home/claude/studio/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderNose'
MG = float(sys.argv[1]) if len(sys.argv) > 1 else 0.10
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.9
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
mus = music("px_ambient-electronic-background-explainer.mp3", 3.0, d, MG)[:n]
sfx = np.zeros(n)
w = lambda s, word: word_t(sc, s, word)
st = {s["id"]: (s["start"], s["end"]) for s in sc["scenes"]}
rng2 = np.random.default_rng(11)
def wind(dur, gain=0.03):
    t = t_arr(dur); x = bp_fast(rng2.uniform(-1, 1, len(t)), 300, 2200); x /= np.abs(x).max() + 1e-9
    return gain * x * np.minimum(1, t / 0.15) * np.minimum(1, (dur - t) / 0.4) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.7 * t))
def sniff(gain=0.05):
    t = t_arr(0.32); x = bp_fast(rng2.uniform(-1, 1, len(t)), 1500, 6000); x /= np.abs(x).max() + 1e-9
    return gain * x * np.sin(np.pi * t / 0.32) ** 2
def plip(gain=0.06, f0=900):
    t = t_arr(0.18); f = f0 * (1 + 1.5 * np.exp(-t * 40))
    return gain * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 26)
def chime(gain=0.03, f0=660):
    t = t_arr(1.4); return gain * (np.sin(2*np.pi*f0*t) + 0.5*np.sin(2*np.pi*f0*1.5*t)) * np.exp(-t * 3) * np.minimum(1, t/0.005)
def spark(gain=0.02, f0=1500):
    t = t_arr(0.12); return gain * np.sin(2*np.pi*f0*t) * np.exp(-t*30)
def drips(t0, t1, gap, g=0.04, f0=820):
    t = t0
    while t < t1: place(sfx, plip(g, f0 + rng2.uniform(-80, 80)), t); t += gap
# hook: wind + sniff on frame 0, drop falls ~1.5-2.3 s
place(sfx, wind(2.8, 0.03), 0.0); place(sfx, sniff(0.06), 0.0)
place(sfx, plip(0.07, 760), 2.2)
# warm: soft whoosh as air flows; mist sparkle on "wets"
place(sfx, whoosh(1.0, 0.03, 3000), st["warm"][0] - 0.2)
for k in range(5): place(sfx, spark(0.012, 1800 + 160 * k), w("warm", "wets") + k * 0.05)
place(sfx, whoosh(0.8, 0.03, 2500), w("warm", "lungs.") - 0.4)
# cold: icy gust + crystal tinkles
place(sfx, wind(3.0, 0.045), w("cold", "freezing,") - 0.2)
for k in range(7): place(sfx, spark(0.014, 2600 + 200 * (k % 3)), w("cold", "freezing,") + k * 0.09)
# nerves: zap up and back, switch click
place(sfx, beep(0.1, 660, 0.03), w("nerves", "sense"))
place(sfx, beep(0.1, 990, 0.03), w("nerves", "sense") + 0.35)
place(sfx, thump(0.08, 1800, 0.08), w("nerves", "switch."))
place(sfx, beep(0.06, 1400, 0.03), w("nerves", "switch.") + 0.04)
# flood: pulse swell + gurgle drips
place(sfx, thump(0.2, 60, 0.18), w("flood", "swell")); place(sfx, thump(0.18, 55, 0.12), w("flood", "swell") + 0.5)
drips(w("flood", "pours"), st["question"][1], 0.28, 0.03)
# reveal: drips speed up, overflow plop
drips(st["reveal"][0], w("reveal", "extra"), 0.2, 0.035)
place(sfx, thump(0.15, 90, 0.12), w("reveal", "extra")); place(sfx, plip(0.08, 600), w("reveal", "runs") + 0.2)
# second: reverse whoosh
place(sfx, whoosh(0.7, 0.035, 5000), w("second", "second") - 0.25)
# breath: warm exhale, tiny bead tinks, window whoosh
place(sfx, wind(1.6, 0.03), w("breath", "out") - 0.2)
for k in range(5): place(sfx, plip(0.02, 1400 + 120 * k), w("breath", "droplets,") + k * 0.08)
place(sfx, whoosh(0.5, 0.03, 6000), w("breath", "window.") - 0.35)
# payoff: calm chime on "lungs"
place(sfx, chime(0.03, 784), w("payoff", "lungs"))
# loop: wind, the drop falls
place(sfx, wind(2.5, 0.025), st["loop"][0])
place(sfx, plip(0.07, 760), w("loop", "overtime.") + 0.2)
for s_ in [s_["start"] for s_ in sc["scenes"]][1:]: place(sfx, whoosh(0.6, 0.014), s_ - 0.35)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
tt = np.arange(n) / SR
q0 = st["payoff"][0] - 0.45
gate = 1 - np.clip(np.minimum((tt - q0) / 0.1, (st["payoff"][0] + 0.2 - tt) / 0.2), 0, 1) * 0.85
musd = mus * duck * gate
speech = env > env.max() * 0.15
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x[speech] ** 2)) + 1e-12)
print("voice-music dB in speech:", round(r(vo) - r(musd), 1))
mix = vo + musd + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)

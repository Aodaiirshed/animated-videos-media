import sys, json
sys.path.insert(0, '/home/claude/studio/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderSore'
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
rng2 = np.random.default_rng(27)
def noise(dur, lo, hi, gain, att=0.01, rel=0.2):
    t = t_arr(dur); x = bp_fast(rng2.uniform(-1, 1, len(t)), lo, hi); x /= np.abs(x).max() + 1e-9
    return gain * x * np.minimum(1, t / att) * np.minimum(1, (dur - t) / rel)
def step(gain=0.16):  # footstep on a wooden stair
    a = thump(0.16, 110, gain); b = noise(0.08, 800, 3000, gain * 0.25, 0.002, 0.06); a[:len(b)] += b; return a
def zing(gain=0.03, f0=1200):  # pain sting
    t = t_arr(0.35); f = f0 * (1 + 0.6 * t)
    return gain * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9)
def chime(gain=0.03, f0=660):
    t = t_arr(1.4); return gain * (np.sin(2*np.pi*f0*t) + 0.5*np.sin(2*np.pi*f0*1.5*t)) * np.exp(-t * 3) * np.minimum(1, t/0.005)
def tick(gain=0.025):
    t = t_arr(0.04); return gain * np.sin(2*np.pi*2400*t) * np.exp(-t*120)
def plip(gain=0.03, f0=700):
    t = t_arr(0.16); f = f0 * (1 + 1.2 * np.exp(-t * 40))
    return gain * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 24)
def creak(dur=0.9, gain=0.03):
    t = t_arr(dur); x = noise(dur, 200, 900, 1, 0.1, 0.3)
    return gain * x * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * t))
# hook: step + sting on frame 0, second step ~1.2 s
place(sfx, step(0.17), 0.0); place(sfx, zing(0.035), 0.02)
place(sfx, step(0.12), 1.2); place(sfx, zing(0.02, 1000), 1.22)
place(sfx, beep(0.08, 520, 0.02), w("hook", "lactic"))
# acid: whip whoosh, flush, clock ticks
place(sfx, whoosh(0.6, 0.035, 4000), st["acid"][0] - 0.3)
place(sfx, noise(2.0, 300, 1500, 0.02, 0.3, 0.6), w("acid", "washes"))
for k in range(8): place(sfx, tick(0.02), w("acid", "washes") + k * 0.3)
place(sfx, chime(0.025, 880), w("acid", "hour."))
# delay: night hush, dawn chime, step + sting on "next"
place(sfx, whoosh(0.6, 0.03, 2500), st["delay"][0] - 0.3)
place(sfx, chime(0.02, 523), w("delay", "next") - 0.5)
place(sfx, step(0.15), w("delay", "next")); place(sfx, zing(0.03), w("delay", "next") + 0.02)
# question: riser
place(sfx, noise(1.0, 2000, 7000, 0.02, 0.8, 0.1), st["question"][0])
# strain: whip in, stretch creaks
place(sfx, whoosh(0.6, 0.035, 4000), st["strain"][0] - 0.3)
for k in range(3): place(sfx, creak(0.8, 0.03), w("strain", "work") + k * 0.87)
# reveal: crack + thump on "tiny", sparks
place(sfx, thump(0.12, 90, 0.12), w("reveal", "tiny"))
for k in range(5): place(sfx, beep(0.05, 1500 + 200 * k, 0.012), w("reveal", "tiny") + 0.05 + k * 0.12)
# repair: bubbly arrival, swell thump
for k in range(6): place(sfx, plip(0.025, 600 + 60 * k), w("repair", "repair") + k * 0.16)
place(sfx, thump(0.25, 55, 0.14), w("repair", "swells."))
# nerves: zaps, hurt hit
place(sfx, beep(0.08, 660, 0.025), w("nerves", "sensitive,"))
place(sfx, beep(0.08, 990, 0.025), w("nerves", "sensitive,") + 0.2)
place(sfx, creak(0.5, 0.03), w("nerves", "stretch"))
place(sfx, thump(0.15, 80, 0.13), w("nerves", "hurts.") - 0.05); place(sfx, zing(0.035), w("nerves", "hurts."))
# peak: three day chimes
for i, wd in enumerate(["one", "to", "three"]): place(sfx, chime(0.02, 523 * (1.12 ** i)), w("peak", wd))
# payoff: calm chime on "pays", light steps
place(sfx, chime(0.03, 784), w("payoff", "pays"))
for k in range(4): place(sfx, step(0.07), w("payoff", "Next") + 0.1 + k * 0.8)
# loop: step + sting, resolve chime on "repair."
place(sfx, step(0.15), st["loop"][0] - 0.1); place(sfx, zing(0.025), st["loop"][0] - 0.08)
place(sfx, chime(0.028, 660), w("loop", "repair."))
for s_ in [s_["start"] for s_ in sc["scenes"]][1:]: place(sfx, whoosh(0.6, 0.012), s_ - 0.35)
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

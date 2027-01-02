import sys, json
sys.path.insert(0, '/home/claude/studio/kitv3/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderCarSick'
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
sf0 = lambda i: 0 if i == "hook" else max(0, st[i][0] - 0.12)
rng2 = np.random.default_rng(202)
def noise(dur, lo, hi, gain, att=0.01, rel=0.2):
    t = t_arr(dur); x = bp_fast(rng2.uniform(-1, 1, len(t)), lo, hi); x /= np.abs(x).max() + 1e-9
    return gain * x * np.minimum(1, t / att) * np.minimum(1, (dur - t) / rel)
def chime(gain=0.03, f0=660):
    t = t_arr(1.4); return gain * (np.sin(2*np.pi*f0*t) + 0.5*np.sin(2*np.pi*f0*1.5*t)) * np.exp(-t * 3) * np.minimum(1, t/0.005)
def slosh(gain=0.03):  # liquid swish
    t = t_arr(0.6); x = bp_fast(rng2.uniform(-1, 1, len(t)), 300, 1800); x /= np.abs(x).max() + 1e-9
    return gain * x * np.sin(np.pi * t / 0.6) * (0.6 + 0.4 * np.sin(2 * np.pi * 7 * t))
def wobble(dur, gain=0.03):
    t = t_arr(dur); return gain * np.sin(2*np.pi*(70 + 12*np.sin(2*np.pi*1.5*t))*t) * np.minimum(1, t/0.3) * np.minimum(1, (dur - t)/0.3)
# road rumble under the car scenes (hook → sick, payoff → loop), quieter in the head cutaway
rum = noise(d, 40, 260, 0.02, 0.01, 0.5)
env = np.ones(n); tt = np.arange(n) / SR
env[(tt > st["sense"][0]) & (tt < st["sick"][0] - 0.1)] = 0.35
env[(tt > st["driver"][0] - 0.1) & (tt < st["payoff"][0] - 0.1)] = 0.7
sfx += rum * env
# hook: hit + whoosh on frame 0, slosh with the sway, pulse on "ears"
place(sfx, thump(0.25, 60, 0.13), 0.0); place(sfx, whoosh(0.6, 0.03, 5000), 0.0)
place(sfx, slosh(0.03), 0.4); place(sfx, slosh(0.035), w("hook", "ears") - 0.1)
place(sfx, beep(0.05, 1500, 0.012), w("hook", "still."))
# sense: lens whoosh, slosh on turn, click on brake, thump on bump, chime on "ears"
place(sfx, whoosh(0.5, 0.03, 6000), sf0("sense"))
place(sfx, slosh(0.045), w("sense", "turn,") - 0.1)
place(sfx, noise(0.25, 2500, 6000, 0.012, 0.01, 0.2), w("sense", "brake"))
place(sfx, thump(0.2, 70, 0.12), w("sense", "bump"))
for i in range(4): place(sfx, beep(0.03, 2400 + 300 * i, 0.007), w("sense", "crystals") + i * 0.08)
place(sfx, chime(0.022, 784), w("sense", "ears."))
# eyes: hard-cut tick, calm screen tone on "still"
place(sfx, thump(0.12, 90, 0.06), sf0("eyes"))
place(sfx, beep(0.2, 880, 0.01), w("eyes", "moving"))
# clash: two rising signals, impact on "can't", sting on "true"
place(sfx, noise(1.2, 1500, 6000, 0.016, 1.0, 0.1), w("clash", "two") - 0.6)
place(sfx, thump(0.3, 55, 0.14), w("clash", "can't")); place(sfx, buzz(0.25, 0.012), w("clash", "can't"))
place(sfx, chime(0.02, 1109), w("clash", "true."))
# reveal: alarm pulses, hit on "carsick"
for i in range(3): place(sfx, beep(0.08, 660, 0.01), w("reveal", "clash") + i * 0.3)
place(sfx, thump(0.3, 50, 0.13), w("reveal", "carsick."))
# sick: low wobble under the nausea wave, drip on "sweat"
place(sfx, beep(0.06, 1900, 0.01), w("sick", "sweat,"))
place(sfx, wobble(2.6, 0.03), w("sick", "rising") - 0.2)
# driver: whip whoosh, question tick
place(sfx, whoosh(0.5, 0.04, 5000), sf0("driver"))
place(sfx, chime(0.018, 988), w("driver", "driver"))
# answer: steering creak, resolve chord on "coming"
place(sfx, noise(0.5, 200, 900, 0.015, 0.1, 0.3), w("answer", "steer"))
place(sfx, chime(0.024, 659), w("answer", "coming.")); place(sfx, chime(0.016, 988), w("answer", "coming.") + 0.05)
# payoff: calm chord on horizon, soft agree chime on feel
place(sfx, chime(0.026, 523), w("payoff", "horizon.")); place(sfx, chime(0.018, 784), w("payoff", "horizon.") + 0.05)
place(sfx, chime(0.02, 1047), w("payoff", "feel."))
# loop: frame-0 hit again (softer)
place(sfx, thump(0.2, 60, 0.08), sf0("loop")); place(sfx, slosh(0.03), sf0("loop") + 0.3)
envv = np.abs(vo); k = int(0.25 * SR)
envv = np.convolve(envv, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(envv / (envv.max() * 0.15 + 1e-9), 0, 1)
q0 = st["payoff"][0] - 0.45
gate = 1 - np.clip(np.minimum((tt - q0) / 0.1, (st["payoff"][0] + 0.2 - tt) / 0.2), 0, 1) * 0.85
musd = mus * duck * gate
sfx = sfx * (1 - 0.85 * np.clip(np.minimum((tt - q0) / 0.1, (st["payoff"][0] + 0.05 - tt) / 0.1), 0, 1))
speech = envv > envv.max() * 0.15
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x[speech] ** 2)) + 1e-12)
print("voice-music dB in speech:", round(r(vo) - r(musd), 1))
mix = vo + musd + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)

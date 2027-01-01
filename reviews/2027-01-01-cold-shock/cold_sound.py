import sys, json
sys.path.insert(0, '/home/claude/studio/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderColdShock'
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
rng2 = np.random.default_rng(101)
def noise(dur, lo, hi, gain, att=0.01, rel=0.2):
    t = t_arr(dur); x = bp_fast(rng2.uniform(-1, 1, len(t)), lo, hi); x /= np.abs(x).max() + 1e-9
    return gain * x * np.minimum(1, t / att) * np.minimum(1, (dur - t) / rel)
def splash(gain=0.16):
    a = noise(0.9, 400, 7000, gain, 0.004, 0.7); b = thump(0.2, 80, gain * 0.8); out = np.zeros(len(a)); out[:len(b)] += b; return out + a
def gasp(gain=0.05): return noise(0.45, 900, 5000, gain, 0.25, 0.12)   # sharp rising in-breath
def pant(gain=0.025): return noise(0.18, 600, 3500, gain, 0.03, 0.1)
def chime(gain=0.03, f0=660):
    t = t_arr(1.4); return gain * (np.sin(2*np.pi*f0*t) + 0.5*np.sin(2*np.pi*f0*1.5*t)) * np.exp(-t * 3) * np.minimum(1, t/0.005)
def beat(gain=0.12):
    out = np.zeros(int(0.5 * SR)); place(out, thump(0.12, 55, gain), 0); place(out, thump(0.1, 48, gain * 0.7), 0.16); return out
def bubbles(dur, gain=0.02):
    out = np.zeros(int(dur * SR)); t = 0
    while t < dur - 0.1:
        tt = t_arr(0.06); f = 500 + 900 * rng2.random(); place(out, gain * np.sin(2*np.pi*(f + 3000*tt)*tt) * np.exp(-tt * 40), t); t += 0.05 + 0.1 * rng2.random()
    return out
# hook: splash on frame 0, water lap, gasp on "gasp", then panting
place(sfx, splash(0.17), 0.0)
place(sfx, noise(d, 150, 900, 0.006, 1.0, 1.0), 0.0)   # ambient water lap across the whole video
place(sfx, gasp(0.06), w("hook", "gasp.") - 0.2)
for i in range(6): place(sfx, pant(0.02), w("hook", "gasp.") + 0.55 + i * 0.28)
# skin: lens whoosh, icy tinkles, flash chord on "same instant"
place(sfx, whoosh(0.5, 0.025, 6000), w("skin", "Cold") - 0.25)
for i in range(5): place(sfx, beep(0.04, 2600 + 260 * i, 0.008), w("skin", "sensors") + i * 0.12)
place(sfx, chime(0.028, 988), w("skin", "same")); place(sfx, chime(0.02, 1319), w("skin", "same") + 0.04)
# brain: riser along the nerves, chime on brain, gasp hit on "huge breath"
place(sfx, noise(1.0, 1500, 7000, 0.018, 0.8, 0.1), w("brain", "races") - 0.4)
place(sfx, chime(0.024, 784), w("brain", "brain,"))
place(sfx, gasp(0.05), w("brain", "huge") - 0.25); place(sfx, thump(0.25, 60, 0.11), w("brain", "huge"))
# pant: rapid breaths
t = st["pant"][0]
while t < st["heart"][0] - 0.3: place(sfx, pant(0.022), t); t += 0.3
place(sfx, buzz(0.2, 0.015), w("pant", "can't"))
# heart: fast heartbeat, pressure swell
t = st["heart"][0] - 0.1
while t < st["danger"][0] - 0.2: place(sfx, beat(0.12), t); t += 0.45
place(sfx, noise(0.8, 80, 400, 0.03, 0.4, 0.3), w("heart", "pressure"))
# danger: wave whoosh, go under (muffled), bubbles, thud on "gasp"
place(sfx, whoosh(0.9, 0.035, 3000), w("danger", "underwater,") - 0.5)
place(sfx, noise(0.7, 100, 600, 0.05, 0.05, 0.5), w("danger", "underwater,"))
place(sfx, bubbles(2.4, 0.02), w("danger", "underwater,") + 0.2)
place(sfx, thump(0.3, 50, 0.13), w("danger", "gasp"))
# reveal: ticking stopwatch, impact on "kill", icy chime on "freeze"
for i in range(8): place(sfx, beep(0.03, 1800, 0.012), w("reveal", "That's") + i * 0.25)
place(sfx, thump(0.3, 55, 0.12), w("reveal", "kill"))
place(sfx, chime(0.02, 1568), w("reveal", "freeze."))
# passes: breaths slowing down, resolve chime
place(sfx, whoosh(0.4, 0.02, 4000), st["passes"][0] - 0.3)
t = st["passes"][0]; gap = 0.35
while t < st["payoff"][0] - 0.3: place(sfx, pant(0.016), t); t += gap; gap *= 1.35
place(sfx, chime(0.022, 659), w("passes", "passes"))
# payoff: water lap, calm chord on Float
place(sfx, noise(2.0, 200, 1200, 0.012, 0.8, 0.8), st["payoff"][0])
place(sfx, chime(0.026, 523), w("payoff", "Float,")); place(sfx, chime(0.018, 784), w("payoff", "Float,") + 0.05)
# loop: splash again (softer), chime on trigger
place(sfx, splash(0.1), sf0("loop"))
place(sfx, chime(0.028, 988), w("loop", "trigger."))
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
tt = np.arange(n) / SR
q0 = st["payoff"][0] - 0.45  # near-silence before the payoff line
gate = 1 - np.clip(np.minimum((tt - q0) / 0.1, (st["payoff"][0] + 0.2 - tt) / 0.2), 0, 1) * 0.85
musd = mus * duck * gate
speech = env > env.max() * 0.15
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x[speech] ** 2)) + 1e-12)
print("voice-music dB in speech:", round(r(vo) - r(musd), 1))
mix = vo + musd + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)

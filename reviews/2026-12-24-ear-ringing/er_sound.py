import sys, json
sys.path.insert(0, '/home/claude/studio/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderEarRinging'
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
def noise(dur, lo, hi):
    t = t_arr(dur); x = bp_fast(rng.uniform(-1, 1, len(t)), lo, hi); return t, x/(np.abs(x).max()+1e-9)
def crowd(dur, gain=0.03):
    t, x = noise(dur, 250, 2500); return gain * x * np.minimum(1, t / 0.05) * np.minimum(1, (dur - t) / 0.5)
def tone(dur, gain=0.012, f0=3800, att=0.4, rel=0.6):
    t = t_arr(dur); return gain * np.sin(2*np.pi*f0*t) * (0.85 + 0.15*np.sin(2*np.pi*5*t)) * np.minimum(1, t/att) * np.minimum(1, (dur - t)/rel)
def spark(gain=0.03, f0=1500):
    t = t_arr(0.12); return gain * np.sin(2*np.pi*f0*t) * np.exp(-t*30)
def chime(gain=0.04, f0=660):
    t = t_arr(1.4); return gain * (np.sin(2*np.pi*f0*t) + 0.5*np.sin(2*np.pi*f0*1.5*t)) * np.exp(-t * 3) * np.minimum(1, t/0.005)
# hook: concert thump + crowd on frame 0, the big hit at 0.87 s, then the ringing tone
for k in range(3): place(sfx, thump(0.2, 58, 0.22), k * 0.43)
place(sfx, crowd(2.6, 0.03), 0.0)
place(sfx, boom(1.2, 0.09), 26/30); place(sfx, thump(0.25, 50, 0.25), 26/30)
place(sfx, tone(1.6, 0.010), 1.25)
# sway: soft fluid whoosh; signal: sparks with each pulse
place(sfx, whoosh(1.0, 0.03, 3000), st["sway"][0] - 0.2)
for k in range(5): place(sfx, spark(0.025, 1400 + 120*k), w("signal", "sway") + k * 0.45)
# blast
place(sfx, boom(1.4, 0.11), w("blast", "blast")); place(sfx, thump(0.25, 45, 0.3), w("blast", "blast"))
place(sfx, beep(0.1, 300, 0.04), w("blast", "damaged."))
place(sfx, spark(0.015, 1100), w("less", "less") + 0.2)
# question: music drops (useful silence), only the faint ring
place(sfx, tone(st["question"][1] - st["question"][0] + 0.4, 0.012, 3800, 0.3, 0.4), st["question"][0] - 0.1)
# reveal / static: the ring rises
place(sfx, whoosh(0.8, 0.03), w("reveal", "volume") - 0.3)
place(sfx, tone(3.2, 0.016, 3800, 1.2, 0.4), w("static", "boosts") - 0.2)
place(sfx, thump(0.18, 70, 0.1), w("static", "ring."))
place(sfx, chime(0.035, 784), w("recover", "recovers"))
for word in ["loud", "often,"]:
    place(sfx, boom(0.9, 0.07), w("stakes", word)); place(sfx, thump(0.2, 50, 0.2), w("stakes", word))
place(sfx, beep(0.14, 260, 0.04), w("stakes", "permanent."))
# loop: crowd, ring, then earplugs = muffled thump and silence of the ring
place(sfx, crowd(1.6, 0.025), st["loop"][0] - 0.1); place(sfx, tone(1.6, 0.01), st["loop"][0])
place(sfx, thump(0.12, 140, 0.06), w("loop", "warning.") + 0.1)
place(sfx, chime(0.03, 660), w("loop", "warning.") + 0.3)
for s_ in [s_["start"] for s_ in sc["scenes"]][1:]: place(sfx, whoosh(0.6, 0.018), s_ - 0.35)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
# music dips out for the silence beat
tt = np.arange(n) / SR
q0, q1 = st["question"][0] - 0.3, st["question"][1] + 0.1
gate = 1 - np.clip(np.minimum((tt - q0) / 0.3, (q1 + 0.4 - tt) / 0.4), 0, 1) * 0.92
musd = mus * duck * gate
speech = env > env.max() * 0.15
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x[speech] ** 2)) + 1e-12)
print("voice-music dB in speech:", round(r(vo) - r(musd), 1))
mix = vo + musd + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)

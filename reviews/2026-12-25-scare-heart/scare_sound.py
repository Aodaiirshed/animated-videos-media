import sys, json
sys.path.insert(0, '/home/claude/studio/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderScare'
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
rng2 = np.random.default_rng(7)
def crack(gain=0.12):
    t = t_arr(0.35); x = bp_fast(rng2.uniform(-1, 1, len(t)), 900, 7000); x /= np.abs(x).max() + 1e-9
    return gain * x * np.exp(-t * 22)
def bang(at, g=1.0):
    place(sfx, crack(0.13 * g), at); place(sfx, boom(1.1, 0.09 * g), at); place(sfx, thump(0.22, 55, 0.25 * g), at)
def heart(t0, t1, r0, r1, g=0.22):
    t = t0
    while t < t1:
        place(sfx, thump(0.14, 52, g), t); place(sfx, thump(0.11, 46, g * 0.65), t + 0.17)
        u = (t - t0) / max(1e-6, t1 - t0); t += 1.0 / (r0 + (r1 - r0) * u)
def chime(gain=0.035, f0=660):
    t = t_arr(1.4); return gain * (np.sin(2*np.pi*f0*t) + 0.5*np.sin(2*np.pi*f0*1.5*t)) * np.exp(-t * 3) * np.minimum(1, t/0.005)
def spark(gain=0.02, f0=1500):
    t = t_arr(0.12); return gain * np.sin(2*np.pi*f0*t) * np.exp(-t*30)
# hook: bang on frame 0, heartbeat racing
bang(0.0)
heart(0.35, st["alarm"][0] + 0.3, 2.3, 2.6, 0.2)
# alarm: two-tone alarm blip when it fires
a = w("alarm", "alarm")
for k in range(3): place(sfx, beep(0.11, 880 if k % 2 == 0 else 660, 0.035), a + k * 0.14)
place(sfx, whoosh(0.9, 0.03, 4000), w("spine", "shoots") - 0.15)
place(sfx, beep(0.12, 520, 0.03), w("spine", "glands"))
# flood: sparkle burst of adrenaline
for k in range(8): place(sfx, spark(0.018, 1300 + 140 * k), w("flood", "flood") + k * 0.06)
heart(st["flood"][0], st["question"][1], 2.7, 2.9, 0.12)
# reveal: heartbeat speeds up and hits harder
heart(st["reveal"][0], st["ready"][1], 2.6, 3.3, 0.26)
place(sfx, whoosh(0.7, 0.03), w("reveal", "muscles.") - 0.25)
place(sfx, whoosh(0.5, 0.035, 6000), w("ready", "run") - 0.2)
place(sfx, thump(0.2, 70, 0.15), w("ready", "fight."))
# catch: relief chime; linger: slower but still pounding
place(sfx, chime(0.03, 784), w("catch", "cracker."))
heart(st["catch"][1] - 0.3, st["linger"][1] + 0.2, 2.5, 2.1, 0.18)
place(sfx, beep(0.1, 300, 0.03), w("payoff", "danger."))
# loop: the bang again
bang(w("loop", "bang,"), 0.9)
heart(w("loop", "bang,") + 0.3, d - 0.2, 2.5, 2.7, 0.2)
for s_ in [s_["start"] for s_ in sc["scenes"]][1:]: place(sfx, whoosh(0.6, 0.016), s_ - 0.35)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
tt = np.arange(n) / SR
q0 = st["payoff"][0] - 0.45   # 0.3 s of near-silence before the payoff line
gate = 1 - np.clip(np.minimum((tt - q0) / 0.1, (st["payoff"][0] + 0.2 - tt) / 0.2), 0, 1) * 0.85
musd = mus * duck * gate
speech = env > env.max() * 0.15
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x[speech] ** 2)) + 1e-12)
print("voice-music dB in speech:", round(r(vo) - r(musd), 1))
mix = vo + musd + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)

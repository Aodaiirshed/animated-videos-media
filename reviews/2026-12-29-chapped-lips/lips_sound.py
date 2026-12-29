import sys, json
sys.path.insert(0, '/home/claude/studio/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderLips'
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
sf0 = lambda i: 0 if i == "hook" else max(0, st[i][0] - 0.12)   # scene-local frame 0 (lib sceneFrom)
nxt = {s["id"]: (sc["scenes"][k + 1]["start"] - 0.12 if k + 1 < len(sc["scenes"]) else d) for k, s in enumerate(sc["scenes"])}
rng2 = np.random.default_rng(29)
def noise(dur, lo, hi, gain, att=0.01, rel=0.2):
    t = t_arr(dur); x = bp_fast(rng2.uniform(-1, 1, len(t)), lo, hi); x /= np.abs(x).max() + 1e-9
    return gain * x * np.minimum(1, t / att) * np.minimum(1, (dur - t) / rel)
def slap(gain=0.12):  # fleshy clap of the folds
    a = thump(0.12, 95, gain); b = noise(0.05, 600, 2500, gain * 0.35, 0.002, 0.04); a[:len(b)] += b; return a
def chime(gain=0.03, f0=660):
    t = t_arr(1.4); return gain * (np.sin(2*np.pi*f0*t) + 0.5*np.sin(2*np.pi*f0*1.5*t)) * np.exp(-t * 3) * np.minimum(1, t/0.005)
def tick(gain=0.02):
    t = t_arr(0.04); return gain * np.sin(2*np.pi*2400*t) * np.exp(-t*120)
def buzz(dur, gain=0.012, f0=118):  # slow-motion vibration hum
    t = t_arr(dur); x = np.sign(np.sin(2*np.pi*f0*t)) * 0.3 + np.sin(2*np.pi*f0*t)
    return gain * bp_fast(x, 80, 900) * np.minimum(1, t / 0.2) * np.minimum(1, (dur - t) / 0.3)
def crackle(dur, gain=0.03):
    t = t_arr(dur); x = noise(dur, 300, 2000, 1, 0.01, 0.1); g = (rng2.uniform(0, 1, len(t)) < 0.002).astype(float)
    g = np.convolve(g, np.ones(400) / 40, mode="same")
    return gain * x * np.clip(g, 0, 1)
def crack_snd(gain=0.08):  # dry skin split: short crackle + tiny thump
    a = crackle(0.25, gain); b = thump(0.08, 140, gain * 0.8); a[:len(b)] += b; return a
def wind(dur, gain=0.02):
    return noise(dur, 300, 2500, gain, 0.4, 0.6)
# hook: hit + crack on frame 0, second crack on "crack.", wind bed
place(sfx, thump(0.2, 70, 0.16), 0.0)
place(sfx, crack_snd(0.11), 0.0)
place(sfx, crack_snd(0.08), w("hook", "crack."))
place(sfx, wind(nxt["hook"] + 0.3, 0.016), 0.0)
place(sfx, beep(0.08, 880, 0.018), w("hook", "cheeks"))
# wind: gust on "freezing", question tick
place(sfx, wind(2.2, 0.03), w("wind", "freezing") - 0.4)
place(sfx, tick(0.02), w("wind", "why"))
# cheek: zoom riser + iris whoosh, oil plops
place(sfx, noise(0.9, 2000, 7000, 0.02, 0.7, 0.1), w("cheek", "Zoom") - 0.2)
place(sfx, whoosh(0.6, 0.035, 4000), w("cheek", "Zoom") + 0.3)
for k in range(4): place(sfx, beep(0.05, 420 + 60 * k, 0.012), w("cheek", "glands") + 0.35 * k)
place(sfx, chime(0.02, 784), w("cheek", "sealing"))
# lips: pan whoosh, stings on "no" and "thinner"
place(sfx, whoosh(0.5, 0.02, 3000), st["lips"][0])
place(sfx, beep(0.08, 520, 0.02), w("lips", "no"))
place(sfx, beep(0.08, 620, 0.02), w("lips", "thinner"))
# reveal: cold air rush, water drops leaving
place(sfx, wind(2.6, 0.03), w("reveal", "cold,") - 0.2)
for k in range(6): place(sfx, beep(0.04, 1200 + 90 * k, 0.01), w("reveal", "pulls") + 0.25 * k)
# crack: peel rustle, crack hit, whip to face
place(sfx, noise(0.3, 2000, 6000, 0.02, 0.02, 0.2), w("crack", "peel,"))
place(sfx, crack_snd(0.12), w("crack", "crack"))
place(sfx, whoosh(0.5, 0.03, 4000), w("crack", "crack") + 0.1)
# lick: wet sweep, mistake sting
place(sfx, noise(0.45, 600, 2500, 0.018, 0.08, 0.25), w("lick", "lick"))
place(sfx, thump(0.25, 60, 0.12), w("lick", "Big"))
place(sfx, beep(0.12, 330, 0.02), w("lick", "mistake."))
# saliva: whoosh in, evaporation hiss
place(sfx, whoosh(0.5, 0.03, 4000), st["saliva"][0] - 0.3)
place(sfx, noise(1.6, 3000, 8000, 0.012, 0.3, 0.6), w("saliva", "evaporates"))
place(sfx, beep(0.1, 440, 0.02), w("saliva", "drier"))
# enzyme: fizz + irritation sting
place(sfx, crackle(1.2, 0.03), w("enzyme", "enzymes"))
place(sfx, beep(0.12, 990, 0.02), w("enzyme", "irritate"))
# payoff: wind steals, chime
place(sfx, wind(1.5, 0.025), w("payoff", "Winter") - 0.2)
place(sfx, chime(0.028, 660), w("payoff", "water."))
# loop: crack again + resolve chime
place(sfx, crack_snd(0.07), w("loop", "crack,"))
place(sfx, chime(0.028, 784), w("loop", "cheeks"))
place(sfx, wind(nxt["loop"] - st["loop"][0], 0.012), st["loop"][0])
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

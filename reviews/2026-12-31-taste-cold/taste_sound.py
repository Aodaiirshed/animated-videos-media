import sys, json
sys.path.insert(0, '/home/claude/studio/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderTaste'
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
nxt = {s["id"]: (sc["scenes"][k + 1]["start"] - 0.12 if k + 1 < len(sc["scenes"]) else d) for k, s in enumerate(sc["scenes"])}
rng2 = np.random.default_rng(31)
def noise(dur, lo, hi, gain, att=0.01, rel=0.2):
    t = t_arr(dur); x = bp_fast(rng2.uniform(-1, 1, len(t)), lo, hi); x /= np.abs(x).max() + 1e-9
    return gain * x * np.minimum(1, t / att) * np.minimum(1, (dur - t) / rel)
def crunch(gain=0.1):  # bite: crisp noise burst + low thump
    a = noise(0.12, 1500, 7000, gain, 0.002, 0.08); b = thump(0.1, 120, gain * 0.6); out = np.zeros(max(len(a), len(b))); out[:len(a)] += a; out[:len(b)] += b; return out
def chew(gain=0.03): return noise(0.09, 300, 1800, gain, 0.01, 0.06)
def sniff(gain=0.05): return noise(0.35, 800, 5000, gain, 0.08, 0.15)
def chime(gain=0.03, f0=660):
    t = t_arr(1.4); return gain * (np.sin(2*np.pi*f0*t) + 0.5*np.sin(2*np.pi*f0*1.5*t)) * np.exp(-t * 3) * np.minimum(1, t/0.005)
def sparkle(gain=0.02):
    out = np.zeros(int(0.9 * SR))
    for i, f0 in enumerate([1320, 1760, 2093, 2637]): place(out, chime(gain, f0)[:int(0.5 * SR)], i * 0.07)
    return out
def squelch(gain=0.05):
    t = t_arr(0.3); f = 180 + 120 * np.sin(t * 30); return gain * np.sin(2*np.pi*np.cumsum(f)/SR) * np.exp(-t * 8) + noise(0.3, 200, 900, gain * 0.4, 0.01, 0.2)
def chewloop(t0, t1, period=0.21, gain=0.028):
    t = t0
    while t < t1: place(sfx, chew(gain), t); t += period
# hook: bite crunch on frame 0, chewing, blocked-nose sniff + soft buzz
place(sfx, crunch(0.14), 0.0); place(sfx, thump(0.14, 70, 0.1), 0.0)
chewloop(0.25, nxt["hook"] + 3.6)
place(sfx, sniff(0.06), 0.55); place(sfx, beep(0.1, 520, 0.014), 0.6)
# tongue: lens whoosh, sugar tinkles, mint chime on sweet
place(sfx, whoosh(0.5, 0.025, 5000), w("tongue", "tongue") - 0.25)
for i in range(6): place(sfx, beep(0.04, 2400 + 300 * i, 0.008), w("tongue", "Sugar") + i * 0.05)
place(sfx, chime(0.024, 784), w("tongue", "sweet."))
# pinch: cut whoosh, squeeze click, bean pop, chewing, flat tone on "Just sweet"
place(sfx, whoosh(0.5, 0.03, 4000), st["pinch"][0] - 0.3)
place(sfx, beep(0.05, 1400, 0.02), w("pinch", "pinch") + 0.1)
place(sfx, beep(0.06, 900, 0.025), w("pinch", "chew") + 0.2)
chewloop(w("pinch", "chew") + 0.35, st["release"][0] - 0.2)
place(sfx, chime(0.016, 523), w("pinch", "Just"))
# release: whoosh as the hand drops, rising sparkle as the flavor floods in
place(sfx, whoosh(0.4, 0.03, 6000), w("release", "Let"))
place(sfx, noise(0.8, 2000, 8000, 0.015, 0.6, 0.1), w("release", "floods") - 0.7)
place(sfx, sparkle(0.03), w("release", "floods"))
# route: riser into the lens, airy exhale
place(sfx, noise(1.0, 2000, 7000, 0.02, 0.8, 0.1), st["route"][0] - 0.2)
place(sfx, noise(1.6, 400, 2500, 0.016, 0.4, 0.6), w("route", "breathe"))
# sensors: chimes on sensors / read, warm chord on blends
place(sfx, chime(0.02, 880), w("sensors", "sensors")); place(sfx, chime(0.016, 1175), w("sensors", "read"))
place(sfx, chime(0.026, 659), w("sensors", "blends")); place(sfx, chime(0.018, 988), w("sensors", "blends") + 0.05)
# reveal: whoosh as FLAVOR flies, impact on smell
place(sfx, whoosh(0.9, 0.03, 6000), w("reveal", "taste") + 0.05)
place(sfx, thump(0.25, 60, 0.12), w("reveal", "smell.")); place(sfx, sparkle(0.022), w("reveal", "smell."))
# cold: swelling groan, mucus squelches, sniffle
place(sfx, noise(1.0, 120, 500, 0.025, 0.3, 0.4), w("cold", "swells"))
for i in range(3): place(sfx, squelch(0.05), w("cold", "floods") + i * 0.22)
place(sfx, sniff(0.05), w("cold", "mucus.") + 0.1)
# block: thud + low buzz at the plug, soft beep on plain
place(sfx, thump(0.3, 55, 0.15), w("block", "reach")); place(sfx, buzz(0.25, 0.02), w("block", "reach") + 0.05)
place(sfx, chime(0.014, 523), w("block", "plain"))
# payoff: cut, chewing, gentle resolve
place(sfx, whoosh(0.4, 0.02, 4000), st["payoff"][0] - 0.3)
chewloop(st["payoff"][0] + 0.1, nxt["payoff"] - 0.1, gain=0.022)
place(sfx, sniff(0.045), w("payoff", "catch") + 0.3)
# loop: bite crunch again, resolve chime
place(sfx, crunch(0.1), sf0("loop"))
chewloop(sf0("loop") + 0.25, d - 0.4, gain=0.02)
place(sfx, chime(0.026, 660), w("loop", "nothing."))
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

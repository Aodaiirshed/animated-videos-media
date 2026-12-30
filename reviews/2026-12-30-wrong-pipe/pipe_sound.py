import sys, json
sys.path.insert(0, '/home/claude/studio/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderPipe'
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
rng2 = np.random.default_rng(30)
def noise(dur, lo, hi, gain, att=0.01, rel=0.2):
    t = t_arr(dur); x = bp_fast(rng2.uniform(-1, 1, len(t)), lo, hi); x /= np.abs(x).max() + 1e-9
    return gain * x * np.minimum(1, t / att) * np.minimum(1, (dur - t) / rel)
def cough(gain=0.1):  # short throaty burst: low thump + breathy noise
    a = thump(0.14, 110, gain * 0.8); b = noise(0.22, 250, 2200, gain, 0.004, 0.16); m = max(len(a), len(b))
    out = np.zeros(m); out[:len(a)] += a; out[:len(b)] += b; return out
def gulp(gain=0.08):  # watery gulp: falling sine blip + bubble noise
    t = t_arr(0.18); f = 420 * np.exp(-t * 8) + 140
    s = gain * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14)
    b = noise(0.12, 600, 2400, gain * 0.25, 0.004, 0.08); s[:len(b)] += b; return s
def chime(gain=0.03, f0=660):
    t = t_arr(1.4); return gain * (np.sin(2*np.pi*f0*t) + 0.5*np.sin(2*np.pi*f0*1.5*t)) * np.exp(-t * 3) * np.minimum(1, t/0.005)
def click(gain=0.04):
    t = t_arr(0.05); return gain * np.sin(2*np.pi*1500*t) * np.exp(-t*90)
def rise_tone(dur=0.5, gain=0.02):
    t = t_arr(dur); f = 300 + 500 * t / dur; return gain * np.sin(2*np.pi*np.cumsum(f)/SR) * np.minimum(1, t/0.05) * np.minimum(1, (dur-t)/0.1)
# hook: splash + gulp on frame 0, coughs every 10 frames from frame 30
place(sfx, gulp(0.16), 0.0); place(sfx, thump(0.16, 70, 0.14), 0.0)
place(sfx, beep(0.12, 880, 0.02), 0.3)
for k in range(10):
    tt = (30 + k * 10) / 30
    if tt < nxt["hook"]: place(sfx, cough(0.09), tt)
# laugh: whoosh, coughing fit from "Now"
place(sfx, whoosh(0.6, 0.035, 4000), st["laugh"][0] - 0.3)
c0 = w("laugh", "Now") - 4 / 30
for k in range(12):
    tt = c0 + k * 9 / 30
    if tt < nxt["laugh"]: place(sfx, cough(0.1), tt)
# question: riser into the throat
place(sfx, noise(1.4, 2000, 7000, 0.02, 1.1, 0.1), st["question"][0])
# pipes: inhale rush, gulp down the food pipe, chime on food
place(sfx, noise(1.0, 400, 2500, 0.016, 0.3, 0.5), st["pipes"][0])
place(sfx, gulp(0.06), st["pipes"][0] + 0.4)
place(sfx, chime(0.016, 880), w("pipes", "windpipe")); place(sfx, chime(0.016, 660), w("pipes", "food"))
# seal: gulp at swallow, rising tone on rises, click as the flap folds, mint chime on cap
place(sfx, gulp(0.09), w("seal", "swallow,"))
place(sfx, rise_tone(0.5, 0.02), w("seal", "rises,") - 0.25)
place(sfx, click(0.05), w("seal", "folds") + 0.1)
place(sfx, chime(0.026, 784), w("seal", "cap"))
# reveal: inhale on laugh, alarm beep + thump on late
place(sfx, noise(0.8, 500, 3000, 0.02, 0.2, 0.4), w("reveal", "laugh"))
place(sfx, beep(0.1, 990, 0.022), w("reveal", "late.")); place(sfx, thump(0.25, 60, 0.12), w("reveal", "late."))
# slip: slow-motion low whoosh, impact + alarm on windpipe
place(sfx, noise(2.2, 150, 700, 0.02, 0.6, 0.6), st["slip"][0])
place(sfx, thump(0.3, 55, 0.15), w("slip", "windpipe.")); place(sfx, beep(0.12, 880, 0.025), w("slip", "windpipe.") + 0.05)
# cough: bursts every 11 frames from "fires", blast whoosh
t0 = sf0("cough") + (localt := 0)
c0 = w("cough", "fires") - 2 / 30
for k in range(14):
    tt = c0 + k * 11 / 30
    if tt < nxt["cough"]: place(sfx, cough(0.11), tt)
place(sfx, whoosh(0.7, 0.05, 6000), w("cough", "blast") - 0.1)
# twist: fading coughs, relief chime on rescue
t0 = sf0("twist")
for k in range(4):
    place(sfx, cough(0.07 - k * 0.015), t0 + k * 10 / 30)
place(sfx, chime(0.03, 784), w("twist", "rescue."))
# loop: gulp, coughs every 10 frames from the loop's frame 30, resolve chime
t0 = sf0("loop"); place(sfx, gulp(0.08), t0)
for k in range(10):
    tt = t0 + (30 + k * 10) / 30
    if tt < d - 0.3: place(sfx, cough(0.06), tt)
place(sfx, chime(0.028, 660), w("loop", "windpipe."))
for s_ in [s_["start"] for s_ in sc["scenes"]][1:]: place(sfx, whoosh(0.6, 0.012), s_ - 0.35)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
tt = np.arange(n) / SR
q0 = st["twist"][0] - 0.45
gate = 1 - np.clip(np.minimum((tt - q0) / 0.1, (st["twist"][0] + 0.2 - tt) / 0.2), 0, 1) * 0.85
musd = mus * duck * gate
speech = env > env.max() * 0.15
r = lambda x: 20 * np.log10(np.sqrt(np.mean(x[speech] ** 2)) + 1e-12)
print("voice-music dB in speech:", round(r(vo) - r(musd), 1))
mix = vo + musd + sfx
sf.write(f"/home/claude/work/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)

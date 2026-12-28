import sys, json
sys.path.insert(0, '/home/claude/studio/scripts')
from sound import *
import numpy as np, soundfile as sf
key = 'WonderVoice'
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
rng2 = np.random.default_rng(28)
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
# hook: slam every 13 frames (first on frame 0), crowd-ish noise bed
for k in range(int((nxt["hook"]) * 30 / 13) + 1):
    place(sfx, slap(0.17 if k == 0 else 0.07), k * 13 / 30)
place(sfx, noise(nxt["hook"], 400, 3000, 0.012, 0.05, 0.4), 0.0)
# morning: whoosh, croak
place(sfx, whoosh(0.6, 0.035, 4000), st["morning"][0] - 0.3)
place(sfx, crackle(0.6, 0.05), w("morning", "croak."))
# question: riser into the throat
place(sfx, noise(1.4, 2000, 7000, 0.02, 1.1, 0.1), st["question"][0])
# vibrate: air rush + slow buzz
place(sfx, noise(1.2, 300, 1500, 0.018, 0.3, 0.5), w("vibrate", "Air") + 0.2)
place(sfx, buzz(nxt["vibrate"] - w("vibrate", "vibrate,") + 0.2), w("vibrate", "vibrate,") - 0.2)
place(sfx, chime(0.018, 880), w("vibrate", "hundred"))
# meet: soft tick at each closure (period 18 frames, open 55 %)
t0 = sf0("meet")
for k in range(10):
    tt = t0 + (k * 18 + 0.55 * 18) / 30
    if tt < nxt["meet"]: place(sfx, tick(0.018), tt)
# shout: whip + hard slaps every 11 frames
place(sfx, whoosh(0.6, 0.035, 4000), st["shout"][0] - 0.3)
t0 = sf0("shout")
for k in range(20):
    tt = t0 + k * 11 / 30
    if tt < nxt["shout"]: place(sfx, slap(0.11 if tt > w("shout", "hard.") - 0.2 else 0.08), tt)
# reveal: swell thump
place(sfx, beep(0.08, 520, 0.02), w("reveal", "irritated,"))
place(sfx, thump(0.3, 55, 0.14), w("reveal", "swell."))
# uneven: wobbly buzz, crackle on "cracks", drop-out on "disappears"
place(sfx, buzz(1.6, 0.012, 104), st["uneven"][0])
place(sfx, whoosh(0.6, 0.03, 3000), w("uneven", "voice") - 0.2)
place(sfx, crackle(0.5, 0.05), w("uneven", "cracks,"))
place(sfx, noise(0.5, 200, 800, 0.02, 0.01, 0.45), w("uneven", "disappears."))
# twist: breathy whisper hiss, strain sting
place(sfx, noise(1.0, 3000, 8000, 0.012, 0.2, 0.4), w("twist", "whisper") - 0.1)
place(sfx, beep(0.1, 990, 0.02), w("twist", "strains"))
# payoff: calm chime
place(sfx, chime(0.03, 784), w("payoff", "week"))
# loop: slams again (every 13 frames from the loop's frame 0), resolve chime
t0 = sf0("loop")
for k in range(12):
    tt = t0 + k * 13 / 30
    if tt < d - 0.3: place(sfx, slap(0.06), tt)
place(sfx, chime(0.028, 660), w("loop", "swollen."))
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

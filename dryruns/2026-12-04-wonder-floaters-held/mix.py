import sys, json, subprocess, numpy as np, soundfile as sf
sys.path.insert(0, '/home/claude/studio/kitv3/scripts')
import sound as S
key = 'wonderfloaters'; A = S.A; SR = S.SR
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.9
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
mus = S.music("px_ambient-electronic-background-explainer.mp3", 3.0, d, 0.19)[:n]
sfx = np.zeros(n)
starts = [s["start"] for s in sc["scenes"]][1:]
for s in starts: S.place(sfx, S.whoosh(0.8, 0.10), s - 0.45)
W = lambda sc_, w: S.word_t(sc, sc_, w)
S.place(sfx, S.boom(1.6, 0.3), 0.02)                     # frame-0 low hit
S.place(sfx, S.whoosh(0.6, 0.16, 5000), W('chase', 'darts') - 0.15)   # the dart
S.place(sfx, S.boom(1.8, 0.35), W('reveal', 'shadow'))   # signature reveal
S.place(sfx, S.whoosh(0.7, 0.12), W('dart', 'moves') - 0.2)          # eye flick
for k in range(3): S.place(sfx, S.bp_fast(S.rng.standard_normal(int(0.06 * SR)), 3000, 9000) * 0.07, W('warn', 'flashes') + 0.12 * k)
S.place(sfx, S.boom(1.4, 0.3), W('warn', 'tear'))
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
sf.write(f"/home/claude/out/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)
# voice vs music level (RMS during speech)
sp = env > env.max() * 0.15
print("voice-music dB under:", round(20*np.log10(np.sqrt(np.mean(vo[sp]**2))/np.sqrt(np.mean((mus*duck)[sp]**2))),1))

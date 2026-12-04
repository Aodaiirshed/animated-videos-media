import json, subprocess, numpy as np, soundfile as sf, sys
from sound import *
key = "Trautmann"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.35
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
mus = music("px_cvilni-violin-1.mp3", 0.0, d, MUS)[:n]; sfx = np.zeros(n)
starts = [s["start"] for s in sc["scenes"]][1:]
place(sfx, crowd(2.6, 0.22), 0.0)                       # cup-final crowd under the hook
place(sfx, boom(1.8, 0.4), 0.05)
place(sfx, thump(0.22, 60, 0.55), word_t(sc, "hook", "broken"))
place(sfx, thump(0.2, 70, 0.4), word_t(sc, "twist", "gone"))
place(sfx, thump(0.2, 80, 0.4), word_t(sc, "context", "stayed"))
place(sfx, thump(0.2, 75, 0.45), word_t(sc, "signing", "protest"))
place(sfx, boom(1.5, 0.3), word_t(sc, "rabbi", "one"))
place(sfx, crowd(3.5, 0.25), word_t(sc, "final", "final"))
place(sfx, thump(0.25, 55, 0.7), word_t(sc, "collision", "knee"))   # impact
place(sfx, boom(2.0, 0.45), word_t(sc, "collision", "knee"))
for w in ["saving"]:
    t0 = word_t(sc, "nosubs", w) - 26 / 30
    for k in range(3): place(sfx, thump(0.15, 90, 0.35), t0 + k * 13 / 30)
place(sfx, crowd(4.0, 0.3), word_t(sc, "payoff", "cup") - 0.1)
place(sfx, boom(2.0, 0.5), word_t(sc, "payoff", "broken"))
place(sfx, beep(0.12, 900, 0.06), word_t(sc, "payoff", "xray"))
place(sfx, boom(1.6, 0.35), word_t(sc, "legacy", "first"))
for s in starts: place(sfx, whoosh(0.7, 0.09), s - 0.4)
t = t_arr(d)[:n]
# music thins under the injury, swells for the payoff
cs, ps = scene_t(sc, "collision"), scene_t(sc, "payoff")
mus *= np.where((t > cs) & (t < ps), 0.6, 1.0)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
sf.write(f"/tmp/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"/tmp/{key}_mix.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", f"/home/claude/out/{key}_mix.m4a"], check=True)
sp = env > env.max() * 0.15
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print("VO-music gap during speech dB:", round(rms(vo[sp]) - rms((mus * duck)[sp]), 1))

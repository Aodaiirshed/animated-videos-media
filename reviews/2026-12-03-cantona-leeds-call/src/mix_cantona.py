import json, subprocess, numpy as np, soundfile as sf, sys
from sound import *
key = "Cantona"; MUS = float(sys.argv[1]) if len(sys.argv) > 1 else 0.16
sc = json.load(open(f"{A}/{key}_scenes.json"))
d = sc["duration"] + 0.8
vo, vsr = sf.read(f"{A}/{key}_vo_master.wav", dtype="float32")
if vo.ndim > 1: vo = vo.mean(1)
vo = np.interp(np.linspace(0, len(vo) - 1, int(len(vo) * SR / vsr)), np.arange(len(vo)), vo)
n = int(d * SR); vo = np.pad(vo, (0, max(0, n - len(vo))))[:n]
mus = music("px_suspense-cinematic.mp3", 2.5, d, MUS)[:n]; sfx = np.zeros(n)
starts = [s["start"] for s in sc["scenes"]][1:]
place(sfx, buzz(1.6, 0.16), 0.0)                       # phone ringing under the hook
place(sfx, boom(1.8, 0.4), 0.05)
place(sfx, thump(0.2, 70, 0.5), word_t(sc, "twist", "selling"))
place(sfx, boom(2.0, 0.45), word_t(sc, "twist", "eric"))
place(sfx, thump(0.2, 80, 0.45), word_t(sc, "context", "champions"))
place(sfx, beep(0.12, 900, 0.07), word_t(sc, "call", "phones"))
place(sfx, thump(0.25, 55, 0.7), word_t(sc, "no", "no"))   # stamp + receiver slam
place(sfx, boom(1.5, 0.3), word_t(sc, "idea", "ask"))
place(sfx, thump(0.2, 80, 0.4), word_t(sc, "deal", "done"))
place(sfx, crowd(4.0, 0.25), word_t(sc, "payoff", "were") - 0.1)
place(sfx, boom(2.0, 0.5), word_t(sc, "payoff", "were") - 0.1)
place(sfx, thump(0.25, 60, 0.5), word_t(sc, "leeds", "seventeenth"))
place(sfx, buzz(0.6, 0.08), word_t(sc, "loop", "all"))
for s in starts: place(sfx, whoosh(0.7, 0.09), s - 0.4)
# music thins out under the call/refusal, swells back on the idea
t = t_arr(d)[:n]
cs, ids = scene_t(sc, "call"), scene_t(sc, "idea")
mus *= np.where((t > cs) & (t < ids), 0.55, 1.0)
env = np.abs(vo); k = int(0.25 * SR)
env = np.convolve(env, np.ones(k) / k, mode="same")
duck = 1 - 0.6 * np.clip(env / (env.max() * 0.15 + 1e-9), 0, 1)
mix = vo + mus * duck + sfx
sf.write("/tmp/stem_vo.wav", vo.astype(np.float32), SR); sf.write("/tmp/stem_mus.wav", (mus * duck).astype(np.float32), SR)
sf.write(f"/tmp/{key}_mix.wav", (mix / max(1, np.abs(mix).max())).astype(np.float32), SR)
subprocess.run(["ffmpeg", "-loglevel", "error", "-y", "-i", f"/tmp/{key}_mix.wav", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "48000", "-c:a", "aac", "-b:a", "192k", f"/home/claude/out/{key}_mix.m4a"], check=True)
# voice vs music during speech
sp = env > env.max() * 0.15
rms = lambda x: 20 * np.log10(np.sqrt(np.mean(x ** 2)) + 1e-12)
print("VO-music gap during speech dB:", round(rms(vo[sp]) - rms((mus * duck)[sp]), 1))

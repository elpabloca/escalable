# Pista lo-fi original para el video "servilleta": 80 BPM, Fmaj7-Em7-Dm7-Cmaj7,
# piano eléctrico, bombo suave, crujido de vinilo y sonido de lápiz al dibujar.
import json, sys, wave
import numpy as np
SR = 48000
cfg = json.load(open(sys.argv[1]))
DUR = cfg["duration"]; N = int(DUR * SR)
rng = np.random.default_rng(11)
B = 60 / 80
t_ = lambda n: np.arange(n) / SR
def env(n, a, d): t = t_(n); return np.minimum(1, t / a) * np.exp(-t / d)
def ma(x, k): k = max(1, int(k)) | 1; return np.convolve(x, np.ones(k) / k, mode="same")
def lp(x, cut): return ma(x, SR / cut / 2)
def add(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf) or i < 0: return
    x = x[: len(buf) - i]; buf[i:i + len(x)] += g * x
note = lambda m: 440 * 2 ** ((m - 69) / 12)
mus = np.zeros(N); fx = np.zeros(N)
def epiano(m, d):
    n = int(d * SR); tt = t_(n); f = note(m)
    x = np.sin(2 * np.pi * f * tt + 0.8 * np.sin(2 * np.pi * f * 2 * tt) * np.exp(-tt / 0.4))
    x += 0.25 * np.sin(2 * np.pi * f * 3 * tt) * np.exp(-tt / 0.2)
    return x * env(n, 0.006, 1.1) * (1 + 0.06 * np.sin(2 * np.pi * 5 * tt))
def kick():
    n = int(0.4 * SR); tt = t_(n); f = 48 + 70 * np.exp(-tt / 0.04)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 0.18)
def rim():
    n = int(0.08 * SR); x = rng.standard_normal(n); x = x - lp(x, 1500)
    return (x * 0.5 + np.sin(2 * np.pi * 1700 * t_(n))) * env(n, 0.001, 0.015)
def shaker():
    n = int(0.07 * SR); x = rng.standard_normal(n); x = x - lp(x, 5000); return x * env(n, 0.01, 0.02)
chords = [[53, 57, 60, 64], [52, 55, 59, 62], [50, 53, 57, 60], [48, 52, 55, 59]]
bass = [41, 40, 38, 36]
end = cfg["music_end"]
for k in range(int(end / B)):
    t = k * B; bar = k // 4; ib = k % 4; ch = bar % 4
    swing = 0.06 * B
    if ib in (0, 2): add(mus, kick(), t, 0.7 if ib == 0 else 0.5)
    if ib in (1, 3): add(mus, rim(), t, 0.25)
    add(mus, shaker(), t + B / 2 + swing, 0.08)
    if ib == 0:
        for j, m in enumerate(chords[ch]):
            add(mus, epiano(m, 2.5), t + j * 0.012, 0.11)
        add(mus, epiano(bass[ch] - 12 + 12, 2.8) * 0.9, t, 0.16)
    if ib == 2:
        for j, m in enumerate(chords[ch][1:]):
            add(mus, epiano(m + 12, 0.9), t + swing + j * 0.02, 0.045)
# vinilo
crack = np.zeros(N)
idx = rng.integers(0, N, int(DUR * 9)); crack[idx] = rng.standard_normal(len(idx)) * 0.5
mus += lp(crack, 4000) * 0.6 + lp(rng.standard_normal(N), 900) * 0.006
# tope de música + salida suave
e = int(end * SR); mus[e:] = 0
fo = int(1.2 * SR); mus[e - fo:e] *= np.linspace(1, 0, fo)
# lápiz: ruido de banda media modulado por trazos
def pencil(d):
    n = int(d * SR); tt = t_(n); x = rng.standard_normal(n)
    x = lp(x, 5500) - lp(x, 1200)
    rate = 7 + 2 * np.sin(tt * 1.3)
    am = np.clip(np.sin(2 * np.pi * np.cumsum(rate) / SR), 0, 1) ** 1.5
    am *= 0.7 + 0.3 * rng.random(n).round(3) * 0  # estable
    fade = np.minimum(1, np.minimum(tt / 0.03, (d - tt) / 0.05))
    return x * am * fade
def whoosh(d=0.4):
    n = int(d * SR); tt = t_(n); x = rng.standard_normal(n); return lp(x, 1800) * np.sin(np.pi * tt / d) ** 2
def thump():
    n = int(0.6 * SR); tt = t_(n); f = 40 + 60 * np.exp(-tt / 0.05)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.25) + 0.3 * lp(rng.standard_normal(n), 3000) * env(n, 0.001, 0.04)
def ding():
    n = int(0.9 * SR); tt = t_(n); return (np.sin(2 * np.pi * note(88) * tt) + 0.4 * np.sin(2 * np.pi * note(95) * tt)) * env(n, 0.002, 0.3)
for a, b in cfg["pencil"]: add(fx, pencil(b - a), a, 0.22)
for ev in cfg["sfx"]:
    k, at, g = ev
    add(fx, {"whoosh": whoosh, "thump": thump, "ding": ding}[k](), at - (0.2 if k == "whoosh" else 0), g)
mix = np.tanh((0.9 * mus + 0.8 * fx) * 1.2)
st = np.stack([mix, mix], 1); st = (st / np.abs(st).max() * 0.89 * 32767).astype(np.int16)
w = wave.open(sys.argv[2], "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes()); w.close()
print("ok")

# Pista original "brillante": 118 BPM, Do mayor (C-G-Am-F), marimba, palmas en 2 y 4,
# bajo saltarín y campanitas. Mismos efectos de interfaz que techno.py.
import json, sys, wave
import numpy as np
SR = 48000
cfg = json.load(open(sys.argv[1])); DUR = cfg["duration"]; N = int(DUR * SR)
rng = np.random.default_rng(21); B = 60 / 118
t_ = lambda n: np.arange(n) / SR
def env(n, a, d): t = t_(n); return np.minimum(1, t / a) * np.exp(-t / d)
def ma(x, k): k = max(1, int(k)) | 1; return np.convolve(x, np.ones(k) / k, mode="same")
lp = lambda x, c: ma(x, SR / c / 2)
def add(buf, x, at, g=1.0):
    i = int(at * SR)
    if i < 0 or i >= len(buf): return
    x = x[: len(buf) - i]; buf[i:i + len(x)] += g * x
note = lambda m: 440 * 2 ** ((m - 69) / 12)
mus = np.zeros(N); fx = np.zeros(N)
prog = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]]
bass = [36, 31, 33, 29]
def marimba(m, d=0.35):
    n = int(d * SR); tt = t_(n); f = note(m)
    return (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * 4 * f * tt) * np.exp(-tt / 0.02)) * env(n, 0.001, 0.12)
def kick():
    n = int(0.35 * SR); tt = t_(n); f = 50 + 100 * np.exp(-tt / 0.025)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.12)
def clap():
    n = int(0.2 * SR); x = rng.standard_normal(n); x = x - lp(x, 1200); e = np.zeros(n)
    for d in (0, 0.01, 0.02): e += env(n, 0.001, 0.01) * (t_(n) >= d)
    return x * (e + 0.5 * env(n, 0.002, 0.06))
def bell(m):
    n = int(0.8 * SR); tt = t_(n); return (np.sin(2 * np.pi * note(m) * tt) + 0.3 * np.sin(2 * np.pi * note(m) * 2.76 * tt)) * env(n, 0.002, 0.3)
end = cfg["music_end"]
pat = [0, 2, 1, 2, 0, 1, 2, 1]
for k in range(int(end / B)):
    t = k * B; bar = k // 4; ib = k % 4; ch = bar % 4
    add(mus, kick(), t, 0.5)
    if ib in (1, 3): add(mus, clap(), t, 0.22)
    for q in range(2):
        add(mus, marimba(prog[ch][pat[(k * 2 + q) % 8]] + 12), t + q * B / 2, 0.16)
    bn = int(B / 2 * SR * 0.8); bt = t_(bn)
    for q, oct_ in ((0, 0), (0.5, 12)):
        add(mus, np.sin(2 * np.pi * note(bass[ch] + oct_) * bt) * env(bn, 0.004, 0.12), t + q * B, 0.3)
    if ib == 0 and bar % 2 == 1: add(mus, bell(prog[ch][2] + 24), t, 0.05)
e = int(end * SR); mus[e:] = 0; fo = int(1.0 * SR); mus[e - fo:e] *= np.linspace(1, 0, fo)
def blip():
    n = int(0.09 * SR); tt = t_(n); return np.sin(2 * np.pi * (1500 + 900 * tt / 0.09) * tt) * env(n, 0.001, 0.03)
def whoosh(d=0.6):
    n = int(d * SR); tt = t_(n); return lp(rng.standard_normal(n), 2500) * 0.7 * np.sin(np.pi * tt / d) ** 2
def glitch():
    n = int(0.4 * SR); x = rng.standard_normal(n); hold = np.repeat(x[::120], 120)[:n]
    return np.sign(hold) * (np.sin(2 * np.pi * 23 * t_(n)) > 0) * env(n, 0.002, 0.15) * 0.6
def boom():
    n = int(1.0 * SR); tt = t_(n); f = 38 + 60 * np.exp(-tt / 0.08); return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 0.4)
def chime():
    n = int(1.0 * SR); tt = t_(n); return sum(g * np.sin(2 * np.pi * note(m) * tt) for m, g in ((84, 1), (91, .6), (96, .4))) * env(n, 0.003, 0.35)
FX = {"blip": blip, "whoosh": whoosh, "glitch": glitch, "boom": boom, "chime": chime}
for k, at, g in cfg["sfx"]: add(fx, FX[k](), at - (0.35 if k == "whoosh" else 0), g)
mix = np.tanh((0.9 * mus + 0.7 * fx) * 1.3)
st = np.stack([mix, mix], 1); st = (st / np.abs(st).max() * 0.89 * 32767).astype(np.int16)
w = wave.open(sys.argv[2], "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes()); w.close(); print("ok")

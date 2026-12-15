# Diseño sonoro "tecnológico" original: 100 BPM, pad sintético, arpegio, bombo
# sub, sonido de trazo láser mientras se dibuja, blips de interfaz y glitch.
import json, sys, wave
import numpy as np
SR = 48000
cfg = json.load(open(sys.argv[1])); DUR = cfg["duration"]; N = int(DUR * SR)
rng = np.random.default_rng(5); B = 60 / 100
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
prog = [[57, 64, 67, 71], [53, 60, 64, 69], [48, 55, 59, 64], [55, 62, 65, 69]]  # Am9 Fmaj7 Cmaj7 G6
bass = [33, 29, 36, 31]
end = cfg["music_end"]
def kick():
    n = int(0.5 * SR); tt = t_(n); f = 42 + 90 * np.exp(-tt / 0.03)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.22)
def hat():
    n = int(0.04 * SR); x = rng.standard_normal(n); return (x - lp(x, 7000)) * env(n, 0.001, 0.01)
def pluck(m, d=0.25):
    n = int(d * SR); tt = t_(n); f = note(m)
    x = np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * 2 * f * tt) * np.exp(-tt / 0.05)
    return x * env(n, 0.002, 0.09)
for k in range(int(end / B)):
    t = k * B; bar = k // 4; ib = k % 4; ch = bar % 4
    if t >= cfg.get("beat_from", 0):
        add(mus, kick(), t, 0.55)
        add(mus, hat(), t + B / 2, 0.06)
        for q in range(4):
            add(mus, pluck(prog[ch][(k * 4 + q) % 4] + 12), t + q * B / 4, 0.09)
    if ib == 0:
        n = int(4 * B * SR); tt = t_(n); x = np.zeros(n)
        for m in prog[ch]:
            for det in (-0.1, 0.1):
                f = note(m) * 2 ** (det / 12); x += 2 * ((tt * f) % 1) - 1
        e = np.minimum(1, tt / 0.4) * np.minimum(1, (4 * B - tt) / 0.4)
        add(mus, lp(x, 900) * e, t, 0.035)
        n2 = int(4 * B * SR); tt2 = t_(n2)
        add(mus, np.sin(2 * np.pi * note(bass[ch]) * tt2) * np.minimum(1, tt2 / 0.05) * np.minimum(1, (4 * B - tt2) / 0.1), t, 0.22)
e = int(end * SR); mus[e:] = 0; fo = int(1.0 * SR); mus[e - fo:e] *= np.linspace(1, 0, fo)
def laser(d):  # trazo: zumbido suave que sube y baja + ruido fino
    n = int(d * SR); tt = t_(n)
    f = 900 + 300 * np.sin(2 * np.pi * 0.7 * tt)
    x = 0.8 * np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.12 * (lambda r: lp(r, 6000) - lp(r, 2500))(rng.standard_normal(n))
    return x * np.minimum(1, np.minimum(tt / 0.04, (d - tt) / 0.06))
def blip():
    n = int(0.09 * SR); tt = t_(n); return np.sin(2 * np.pi * (1500 + 900 * tt / 0.09) * tt) * env(n, 0.001, 0.03)
def whoosh(d=0.6):
    n = int(d * SR); tt = t_(n); x = rng.standard_normal(n)
    return (lp(x, 2500) * 0.7) * np.sin(np.pi * tt / d) ** 2 + 0.2 * np.sin(2 * np.pi * np.cumsum(200 + 600 * tt / d) / SR) * np.sin(np.pi * tt / d) ** 2
def glitch():
    n = int(0.5 * SR); x = rng.standard_normal(n)
    hold = np.repeat(x[::120], 120)[:n]
    gate = (np.sin(2 * np.pi * 23 * t_(n)) > 0).astype(float)
    return (np.sign(hold) * 0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 80 * t_(n)))) * gate * env(n, 0.002, 0.2)
def boom():
    n = int(1.2 * SR); tt = t_(n); f = 35 + 60 * np.exp(-tt / 0.08)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.003, 0.5)
def chime():
    n = int(1.0 * SR); tt = t_(n); x = sum(g * np.sin(2 * np.pi * note(m) * tt) for m, g in ((81, 1), (88, .6), (93, .4)))
    return x * env(n, 0.003, 0.35)
for a, b in cfg["draw"]: add(fx, laser(b - a), a, 0.03)
FX = {"blip": blip, "whoosh": whoosh, "glitch": glitch, "boom": boom, "chime": chime}
for k, at, g in cfg["sfx"]: add(fx, FX[k](), at - (0.35 if k == "whoosh" else 0), g)
mix = np.tanh((0.9 * mus + 0.8 * fx) * 1.3)
st = np.stack([mix, mix], 1); st = (st / np.abs(st).max() * 0.89 * 32767).astype(np.int16)
w = wave.open(sys.argv[2], "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes()); w.close(); print("ok")

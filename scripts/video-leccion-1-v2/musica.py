# Pista original sintetizada (sin samples ni licencias): 120 BPM, Am-F-C-G, con efectos.
import json, sys, wave
import numpy as np

SR = 48000
cfg = json.load(open(sys.argv[1]))
BPM = cfg.get('bpm', 120)
B = 60 / BPM
DUR = cfg["duration"]
N = int(DUR * SR)
rng = np.random.default_rng(7)

def t_(n): return np.arange(n) / SR
def env(n, a=0.005, d=0.2):
    t = t_(n); e = np.minimum(1, t / a) * np.exp(-t / d); return e
def lp(x, cut):
    a = np.exp(-2 * np.pi * cut / SR); y = np.empty_like(x); s = 0.0
    for i in range(len(x)): s = (1 - a) * x[i] + a * s; y[i] = s
    return y
def lp_fast(x, cut):  # filtro de un polo vectorizado por bloques (suficiente para pads)
    from numpy.lib.stride_tricks import sliding_window_view
    k = int(SR / cut / 2) | 1
    return np.convolve(x, np.ones(k) / k, mode="same")
def add(buf, x, at, g=1.0):
    i = int(at * SR)
    if i >= len(buf): return
    x = x[: len(buf) - i]; buf[i:i + len(x)] += g * x
def note(m): return 440 * 2 ** ((m - 69) / 12)

drums = np.zeros(N); bass = np.zeros(N); pad = np.zeros(N); sfx = np.zeros(N)

def kick():
    n = int(0.45 * SR); t = t_(n)
    f = 45 + 110 * np.exp(-t / 0.035)
    ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) * env(n, 0.002, 0.16) + 0.3 * rng.standard_normal(n) * env(n, 0.0005, 0.004)
def clap():
    n = int(0.3 * SR); x = rng.standard_normal(n)
    x = x - lp_fast(x, 900)
    e = np.zeros(n)
    for d in (0, 0.011, 0.022): e += env(n, 0.001, 0.012) * (t_(n) >= d)
    e += 0.6 * env(n, 0.002, 0.09)
    return x * e * 0.6
def hat(open_=False):
    n = int((0.18 if open_ else 0.05) * SR); x = rng.standard_normal(n)
    x = x - lp_fast(x, 6000)
    return x * env(n, 0.001, 0.06 if open_ else 0.014)

chords = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
roots = [45, 41, 36, 43]
if cfg.get('key') == 'dm':  # Dm Bb F C
    chords = [[62, 65, 69], [58, 62, 65], [53, 57, 60], [55, 60, 64]]
    roots = [38, 34, 41, 36]

mute = cfg.get("mute", [])  # intervalos sin música (pattern interrupt)
def muted(t): return any(a <= t < b for a, b in mute)

beats = int(DUR / B)
for k in range(beats):
    t = k * B
    if muted(t) or t >= cfg["music_end"]: continue
    bar = k // 4; ch = bar % 4; inbar = k % 4
    if t < cfg.get("drums_from", 0): pass
    else:
        add(drums, kick(), t, 0.95)
        if (inbar == 2 if cfg.get('halftime') else inbar in (1, 3)): add(drums, clap(), t, 0.34)
        add(drums, hat(), t + B / 2, 0.07)
        add(drums, hat(), t, 0.035)
        if inbar == 3: add(drums, hat(True), t + B * 0.75, 0.05)
    # bajo en corcheas, saw filtrada
    for h in (0, 0.5):
        tt = t + h * B
        if muted(tt): continue
        n = int(B / 2 * SR * 0.9); tn = t_(n); f = note(roots[ch])
        saw = 2 * ((tn * f) % 1) - 1
        add(bass, lp_fast(saw, 500) * env(n, 0.004, 0.18), tt, 0.5)
    # pad: acordes una vez por compás
    if inbar == 0:
        n = int(4 * B * SR); tn = t_(n); x = np.zeros(n)
        for m in chords[ch]:
            for det in (-0.08, 0.08):
                f = note(m + 12) * 2 ** (det / 12)
                x += 2 * ((tn * f) % 1) - 1
        e = np.minimum(1, tn / 0.08) * np.minimum(1, (4 * B - tn) / 0.3)
        x = lp_fast(x, 1400) * e
        # pluck arpegiado encima
        for j, m in enumerate([chords[ch][0], chords[ch][1], chords[ch][2], chords[ch][1]] * 2):
            pn = int(0.3 * SR); pt = t_(pn); f = note(m + 24)
            pl = np.sign(np.sin(2 * np.pi * f * pt)) * env(pn, 0.002, 0.07)
            add(pad, lp_fast(pl, 2500), t + j * B / 2, 0.09)
        # recorta lo que caiga en silencio
        add(pad, x, t, 0.05)

# sidechain: el pad y el bajo bajan con cada bombo
side = np.ones(N)
for k in range(beats):
    t = k * B
    if muted(t) or t >= cfg["music_end"] or t < cfg.get("drums_from", 0): continue
    i = int(t * SR); n = int(0.25 * SR); tn = t_(n)
    seg = 1 - 0.6 * np.exp(-tn / 0.07)
    side[i:i + n] = np.minimum(side[i:i + n], seg[: len(side[i:i + n])])
music = drums + (bass + pad) * side
for a, b in mute:
    i, j = int(a * SR), int(b * SR); music[i:j] = 0
# salida: el final se apaga suave
e0 = int(cfg["music_end"] * SR); music[e0:] *= 0
fade = int(0.04 * SR)

# ---------- efectos ----------
def whoosh(d=0.45):
    n = int(d * SR); x = rng.standard_normal(n); tn = t_(n)
    sh = np.sin(np.pi * tn / d) ** 2
    lo = lp_fast(x, 2500); hi = x - lp_fast(x, 600)
    return (0.6 * lo + 0.4 * hi) * sh * 0.5
def impact():
    n = int(1.2 * SR); tn = t_(n)
    f = 38 + 80 * np.exp(-tn / 0.05)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.45) + 0.4 * rng.standard_normal(n) * env(n, 0.001, 0.05)
def pop():
    n = int(0.08 * SR); tn = t_(n); f = 900 + 1400 * np.exp(-tn / 0.01)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.001, 0.025)
def tapclick():
    n = int(0.04 * SR); x = rng.standard_normal(n); return (x - lp_fast(x, 2000)) * env(n, 0.0005, 0.006)
def scratch():  # "stop" de disco: tono que cae
    n = int(0.45 * SR); tn = t_(n); f = 220 * np.exp(-tn / 0.12) + 30
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * rng.standard_normal(n)
    return lp_fast(x, 2500) * env(n, 0.002, 0.2) * 0.7
def riser(d):
    n = int(d * SR); tn = t_(n); x = rng.standard_normal(n)
    k = (tn / d) ** 2
    return (x - lp_fast(x, 400)) * k * 0.25 + np.sin(2 * np.pi * np.cumsum(200 + 900 * tn / d) / SR) * k * 0.08
def ding():
    n = int(0.9 * SR); tn = t_(n); x = np.zeros(n)
    for m, g in ((84, 1), (91, 0.5), (96, 0.3)): x += g * np.sin(2 * np.pi * note(m) * tn)
    return x * env(n, 0.002, 0.25) * 0.25
def buzz():
    n = int(0.35 * SR); tn = t_(n); x = np.sign(np.sin(2 * np.pi * 110 * tn)) + np.sign(np.sin(2 * np.pi * 116 * tn))
    return lp_fast(x, 1800) * env(n, 0.004, 0.2) * 0.22

def tick():
    n = int(0.06 * SR); tn = t_(n); return np.sin(2 * np.pi * 1800 * tn) * env(n, 0.001, 0.012)
FX = {"tick": tick, "whoosh": whoosh, "impact": impact, "pop": pop, "tap": tapclick, "scratch": scratch, "ding": ding, "buzz": buzz}
for ev in cfg["sfx"]:
    kind, at = ev[0], ev[1]; g = ev[2] if len(ev) > 2 else 1.0
    if kind == "riser": add(sfx, riser(ev[3]), at, g)
    elif kind == "whoosh": add(sfx, whoosh(), at - 0.3, g)  # el pico cae en el corte
    else: add(sfx, FX[kind](), at, g)

mix = 0.8 * music + 0.7 * sfx
mix = np.tanh(mix * 1.4) / np.tanh(1.4)
st = np.stack([mix, mix], 1)
st = (st / max(1e-9, np.abs(st).max()) * 0.89 * 32767).astype(np.int16)
w = wave.open(sys.argv[2], "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(st.tobytes()); w.close()
print("ok", DUR)

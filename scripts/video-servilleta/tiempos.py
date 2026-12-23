# Misma regla de lectura que Explicado.tsx, para que la música y los efectos caigan en su sitio.
import json, re, sys
FPS = 30
def words(t): return len([w for w in t.split() if re.search(r"[\w$]", w)])
CPS = 15  # caracteres por segundo: un poco más lento que el estándar de subtítulos (17), por ser tema técnico
def read(t): return round(max(1.3, 0.4 + len(t) / CPS) * FPS)
def timeline(path):
    g = json.load(open(path)); S = {}; T = {}; t = 0
    for name, beats in g["escenas"]:
        S[name] = t; u = t + 12
        for b in beats:
            if isinstance(b, int): u += b
            elif isinstance(b, str): S[b] = u
            else: T[b[0]] = u; u += read(b[1])
        t = u + 15
    S["dur"] = t
    return S, T
if __name__ == "__main__":
    S, T = timeline(sys.argv[1]); print(json.dumps(S)); print(S["dur"] / FPS, "s")

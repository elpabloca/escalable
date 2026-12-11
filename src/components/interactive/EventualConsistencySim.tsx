"use client";

// Consistencia eventual con tres copias de un contador de likes.
// Los likes se escriben en Bogotá y viajan a Virginia y Fráncfort con retraso.
// Mientras viajan, cada ciudad puede ver un número distinto; cuando dejan de
// llegar likes, las tres copias terminan iguales.

import { useEffect, useRef, useState } from "react";

const COLORS = { request: "#3b82f6", reply: "#22c55e", error: "#ef4444" };
const CITIES = ["Bogotá", "Virginia", "Fráncfort"] as const;
const X = [70, 200, 330];
const DB_Y = 104;
/** Fráncfort está más lejos que Virginia: su copia tarda más en llegar. */
const DISTANCE = [0, 1, 1.8];

type Msg = { id: number; to: 1 | 2; value: number; start: number | null; dur: number };
type Sim = {
  values: [number, number, number];
  msgs: Msg[];
  nextId: number;
  cut: boolean;
  divergedAt: number | null;
  lastWindow: number | null;
};
type Snapshot = {
  values: [number, number, number];
  packets: { id: number; to: 1 | 2; p: number }[];
  waiting: number;
  divergedFor: number | null;
  lastWindow: number | null;
};

const INITIAL = 41;

function fresh(): Sim {
  return { values: [INITIAL, INITIAL, INITIAL], msgs: [], nextId: 0, cut: false, divergedAt: null, lastWindow: null };
}

function snapshotOf(s: Sim, now: number): Snapshot {
  return {
    values: [...s.values],
    packets: s.msgs.filter((m) => m.start !== null).map((m) => ({ id: m.id, to: m.to, p: Math.min(1, (now - (m.start ?? now)) / m.dur) })),
    waiting: s.msgs.filter((m) => m.start === null).length,
    divergedFor: s.divergedAt === null ? null : now - s.divergedAt,
    lastWindow: s.lastWindow,
  };
}

/** Posición de un paquete de réplica: recto hacia Virginia, en arco hacia Fráncfort. */
function packetPos(to: 1 | 2, p: number) {
  if (to === 1) return { x: X[0] + 30 + (X[1] - 30 - (X[0] + 30)) * p, y: DB_Y };
  const [x0, y0, cx, cy, x1, y1] = [X[0], DB_Y - 32, 200, -14, X[2], DB_Y - 32];
  const q = 1 - p;
  return { x: q * q * x0 + 2 * q * p * cx + p * p * x1, y: q * q * y0 + 2 * q * p * cy + p * p * y1 };
}

export default function EventualConsistencySim() {
  const sim = useRef<Sim>(fresh());
  const delayRef = useRef(1.5);
  const [delay, setDelay] = useState(1.5);
  const [cut, setCut] = useState(false);
  const [snap, setSnap] = useState<Snapshot>(() => snapshotOf(fresh(), 0));

  useEffect(() => {
    let raf = 0;
    let idle = false;
    const tick = () => {
      const s = sim.current;
      const now = performance.now();
      // Entregar los mensajes que ya llegaron.
      s.msgs = s.msgs.filter((m) => {
        if (m.start === null || now - m.start < m.dur) return true;
        s.values[m.to] = Math.max(s.values[m.to], m.value);
        return false;
      });
      // Medir cuánto dura la ventana en que las copias no coinciden.
      const equal = s.values[0] === s.values[1] && s.values[1] === s.values[2];
      if (!equal && s.divergedAt === null) s.divergedAt = now;
      if (equal && s.divergedAt !== null) {
        s.lastWindow = now - s.divergedAt;
        s.divergedAt = null;
      }
      // Solo re-renderizar mientras pasa algo.
      const busy = s.msgs.length > 0 || s.divergedAt !== null;
      if (busy || !idle) setSnap(snapshotOf(s, now));
      idle = !busy;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const like = () => {
    const s = sim.current;
    const now = performance.now();
    s.values[0] += 1;
    for (const to of [1, 2] as const) {
      s.msgs.push({ id: s.nextId++, to, value: s.values[0], start: s.cut ? null : now, dur: delayRef.current * 1000 * DISTANCE[to] });
    }
  };

  const toggleCut = () => {
    const s = sim.current;
    s.cut = !s.cut;
    const now = performance.now();
    // Al cortar, lo que iba por el cable se queda esperando; al volver la red, se reenvía.
    s.msgs = s.msgs.map((m) => ({ ...m, start: s.cut ? null : now }));
    setCut(s.cut);
  };

  const reset = () => {
    sim.current = fresh();
    setCut(false);
    setSnap(snapshotOf(sim.current, performance.now()));
  };

  const [b, v, f] = snap.values;
  const equal = b === v && v === f;
  const latest = b;
  const status = equal
    ? `Consistente: las tres copias muestran ${b}.`
    : cut
      ? `Red cortada: Bogotá sigue aceptando likes (${b}), pero Virginia (${v}) y Fráncfort (${f}) se quedan atrás hasta que vuelva la red.`
      : `Inconsistente por ahora: Bogotá ve ${b}, Virginia ${v} y Fráncfort ${f}. Las copias se van a poner al día solas.`;

  return (
    <div className="not-prose my-10 rounded-3xl border border-line bg-panel p-5 sm:p-7">
      <svg viewBox="0 0 400 262" className="w-full" role="img" aria-label={`Likes en Bogotá ${b}, Virginia ${v}, Fráncfort ${f}`}>
        {/* Enlaces de réplica */}
        <line x1={X[0] + 30} y1={DB_Y} x2={X[1] - 30} y2={DB_Y} stroke={cut ? COLORS.error : "var(--line)"} strokeWidth={2} strokeDasharray={cut ? "5 5" : undefined} />
        <path d={`M${X[0]} ${DB_Y - 32} Q 200 -14 ${X[2]} ${DB_Y - 32}`} fill="none" stroke={cut ? COLORS.error : "var(--line)"} strokeWidth={2} strokeDasharray={cut ? "5 5" : undefined} />
        {cut &&
          [
            { x: 135, y: DB_Y },
            { x: 200, y: 22 },
          ].map((c) => (
            <g key={c.x}>
              <circle cx={c.x} cy={c.y} r={9} fill="var(--panel)" stroke={COLORS.error} strokeWidth={1.5} />
              <path d={`M${c.x - 4} ${c.y - 4}l8 8m0-8-8 8`} stroke={COLORS.error} strokeWidth={2} strokeLinecap="round" />
            </g>
          ))}

        {CITIES.map((city, i) => {
          const value = snap.values[i];
          const upToDate = value === latest;
          return (
            <g key={city}>
              <text x={X[i]} y={DB_Y + 50} textAnchor="middle" fontSize={14} fontWeight={600} fill="var(--ink)">
                {city}
              </text>
              <text x={X[i]} y={DB_Y + 65} textAnchor="middle" fontSize={11} fill="var(--muted)">
                {i === 0 ? "aquí se escribe" : "copia"}
              </text>
              {/* Copia de la base de datos */}
              <ellipse cx={X[i]} cy={DB_Y + 22} rx={30} ry={8} fill="#3dbb98" stroke="#1b6e58" />
              <rect x={X[i] - 30} y={DB_Y - 22} width={60} height={44} fill="#3dbb98" />
              <line x1={X[i] - 30} y1={DB_Y - 22} x2={X[i] - 30} y2={DB_Y + 22} stroke="#1b6e58" />
              <line x1={X[i] + 30} y1={DB_Y - 22} x2={X[i] + 30} y2={DB_Y + 22} stroke="#1b6e58" />
              <ellipse cx={X[i]} cy={DB_Y - 22} rx={30} ry={8} fill="#8ee6cc" stroke="#1b6e58" />
              <text x={X[i]} y={DB_Y + 13} textAnchor="middle" fontSize={20} fontWeight={700} fill="white">
                {value}
              </text>
              {/* Lo que ve quien lee en esa ciudad */}
              <g transform={`translate(${X[i]} 212)`}>
                <circle cx={-34} cy={-6} r={5} fill="var(--iso-person)" />
                <path d="M-42 8c0-8 16-8 16 0Z" fill="var(--iso-person)" />
                <rect x={-22} y={-14} width={64} height={24} rx={12} fill={upToDate ? "color-mix(in oklab, #22c55e 18%, var(--panel))" : "var(--line)"} />
                <text x={10} y={3} textAnchor="middle" fontSize={13} fontWeight={600} className={upToDate ? "fill-emerald-700 dark:fill-emerald-400" : "fill-muted"}>
                  ve {value}
                </text>
                <text x={0} y={30} textAnchor="middle" fontSize={11} fill="var(--muted)">
                  {upToDate ? "al día" : "dato viejo"}
                </text>
              </g>
            </g>
          );
        })}

        {snap.packets.map((pk) => {
          const { x, y } = packetPos(pk.to, pk.p);
          return <circle key={pk.id} cx={x} cy={y} r={6} fill={COLORS.request} stroke="var(--panel)" strokeWidth={1.5} />;
        })}
      </svg>

      <p className={`min-h-[3rem] text-sm leading-snug ${equal ? "text-emerald-700 dark:text-emerald-400" : "text-muted"}`} aria-live="polite">
        {status}
        {snap.waiting > 0 && ` ${snap.waiting} actualizaciones esperando.`}
      </p>
      <p className="mt-1 text-xs text-muted tabular-nums">
        {snap.divergedFor !== null
          ? `Ventana de inconsistencia: ${(snap.divergedFor / 1000).toFixed(1)} s y contando`
          : snap.lastWindow !== null
            ? `La última ventana de inconsistencia duró ${(snap.lastWindow / 1000).toFixed(1)} s`
            : "Ventana de inconsistencia: el tiempo en que las copias no coinciden."}
      </p>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" onClick={like} className="h-11 rounded-full bg-ink px-5 text-sm font-medium text-paper transition-opacity hover:opacity-90">
          ♥ Dar like en Bogotá
        </button>
        <button
          type="button"
          onClick={toggleCut}
          aria-pressed={cut}
          className={`h-11 rounded-full border px-5 text-sm font-medium transition-colors ${cut ? "border-red-500/60 bg-red-500/10 text-red-700 dark:text-red-400" : "border-line hover:bg-line/50"}`}
        >
          {cut ? "Reconectar la red" : "Cortar la red"}
        </button>
        <button type="button" onClick={reset} className="h-11 rounded-full px-4 text-sm text-muted transition-colors hover:text-ink">
          Reiniciar
        </button>
      </div>
      <label className="mt-4 block">
        <span className="flex justify-between text-sm">
          <span className="text-muted">Retraso de la réplica</span>
          <span className="font-mono font-medium tabular-nums">{delay.toFixed(1)} s</span>
        </span>
        <input
          type="range"
          min={0.3}
          max={5}
          step={0.1}
          value={delay}
          onChange={(e) => {
            delayRef.current = Number(e.target.value);
            setDelay(delayRef.current);
          }}
          className="mt-1 w-full accent-[var(--accent)]"
        />
      </label>
    </div>
  );
}

"use client";

// Agrupar en lotes: llegan mensajes a ritmo constante y se guardan en la base
// de datos en lotes de N. Cada viaje a la base de datos cuesta lo mismo sin
// importar cuántos mensajes lleve (exagerado aquí a 0,3 s para que se vea).
// Lotes grandes: pocos viajes y mucho throughput, pero el primer mensaje de
// cada lote espera a los demás. Lotes de 1: cero espera para llenar el lote,
// pero la base de datos no alcanza y se forma una fila que crece sin fin.

import { useEffect, useRef, useState } from "react";

const RATE = 20; // mensajes por segundo
const TRIP = 0.3; // segundos por viaje a la base de datos
const FLY = 0.25; // segundos que tarda un mensaje en llegar al lote
const SIZES = [1, 10, 100] as const;
type Size = (typeof SIZES)[number];

const C = { request: "#3b82f6", heavy: "#f59e0b", reply: "#22c55e", error: "#ef4444" };

type Sim = {
  t: number;
  nextArrival: number;
  flying: { id: number; start: number }[];
  current: number[]; // instante de llegada de cada mensaje del lote abierto
  ready: number[][]; // lotes llenos esperando su viaje
  inflight: { start: number; batch: number[] } | null;
  saved: number;
  trips: number;
  savedLog: { t: number; n: number }[];
  lastTotal: number | null;
  nextId: number;
};

type Snapshot = {
  flying: { id: number; p: number }[];
  filled: number;
  firstWait: number | null;
  ready: number;
  inflight: number | null; // progreso 0–1
  saved: number;
  trips: number;
  perSec: number;
  lastTotal: number | null;
};

function fresh(): Sim {
  return { t: 0, nextArrival: 0, flying: [], current: [], ready: [], inflight: null, saved: 0, trips: 0, savedLog: [], lastTotal: null, nextId: 0 };
}

function step(s: Sim, dt: number, size: Size) {
  s.t += dt;
  // Llegan mensajes nuevos.
  while (s.nextArrival <= s.t) {
    s.flying.push({ id: s.nextId++, start: s.nextArrival });
    s.nextArrival += 1 / RATE;
  }
  // Los que terminaron de volar entran al lote.
  s.flying = s.flying.filter((f) => {
    if (s.t - f.start < FLY) return true;
    s.current.push(f.start + FLY);
    if (s.current.length >= size) {
      s.ready.push(s.current);
      s.current = [];
    }
    return false;
  });
  // La base de datos termina un viaje y empieza el siguiente.
  if (s.inflight && s.t - s.inflight.start >= TRIP) {
    const b = s.inflight.batch;
    s.saved += b.length;
    s.trips += 1;
    s.savedLog.push({ t: s.t, n: b.length });
    s.lastTotal = s.t - b[0];
    s.inflight = null;
  }
  if (!s.inflight && s.ready.length) {
    s.inflight = { start: s.t, batch: s.ready.shift()! };
  }
  s.savedLog = s.savedLog.filter((e) => s.t - e.t < 5);
}

function snapshotOf(s: Sim): Snapshot {
  const window = Math.min(5, s.t);
  return {
    flying: s.flying.map((f) => ({ id: f.id, p: Math.min(1, (s.t - f.start) / FLY) })),
    filled: s.current.length,
    firstWait: s.current.length ? s.t - s.current[0] : null,
    ready: s.ready.length,
    inflight: s.inflight ? Math.min(1, (s.t - s.inflight.start) / TRIP) : null,
    saved: s.saved,
    trips: s.trips,
    perSec: window > 0.5 ? s.savedLog.reduce((a, e) => a + e.n, 0) / window : 0,
    lastTotal: s.lastTotal,
  };
}

const secs = (v: number) => `${v.toFixed(1).replace(".", ",")} s`;

// Geometría del lote en el SVG.
const BOX = { x: 132, y: 44, w: 104, h: 104 };
function slots(size: Size) {
  const cols = size === 1 ? 1 : size === 10 ? 5 : 10;
  const rows = Math.ceil(size / cols);
  const cell = size === 1 ? 44 : size === 10 ? 18 : 9;
  const gap = 1;
  const gw = cols * cell + (cols - 1) * gap;
  const gh = rows * cell + (rows - 1) * gap;
  const x0 = BOX.x + (BOX.w - gw) / 2;
  const y0 = BOX.y + (BOX.h - gh) / 2;
  return Array.from({ length: size }, (_, i) => ({ x: x0 + (i % cols) * (cell + gap), y: y0 + Math.floor(i / cols) * (cell + gap), cell }));
}

export default function BatchSim() {
  const sim = useRef<Sim>(fresh());
  const sizeRef = useRef<Size>(10);
  const speedRef = useRef(1);
  const pausedRef = useRef(false);
  const [size, setSize] = useState<Size>(10);
  const [speed, setSpeed] = useState(1);
  const [paused, setPaused] = useState(false);
  const [snap, setSnap] = useState<Snapshot>(() => snapshotOf(fresh()));

  useEffect(() => {
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!pausedRef.current) {
        step(sim.current, dt * speedRef.current, sizeRef.current);
        setSnap(snapshotOf(sim.current));
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const reset = (next: Size = sizeRef.current) => {
    sizeRef.current = next;
    setSize(next);
    sim.current = fresh();
    setSnap(snapshotOf(sim.current));
  };

  const cells = slots(size);
  const backlog = snap.ready;
  const overloaded = backlog > 3;

  return (
    <div className="not-prose my-10 rounded-3xl border border-line bg-panel p-5 sm:p-7">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-muted">Tamaño del lote</span>
        <div className="flex rounded-full border border-line p-1 text-sm" role="group" aria-label="Tamaño del lote">
          {SIZES.map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => reset(n)}
              aria-pressed={size === n}
              className={`h-9 min-w-12 rounded-full px-3 font-mono transition ${size === n ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}
            >
              {n}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 400 200" className="mt-4 w-full" role="img" aria-label={`Lotes de ${size}: ${snap.filled} mensajes en el lote abierto, ${backlog} lotes esperando la base de datos`}>
        {/* Origen */}
        <g transform="translate(36 96)">
          <rect x={-24} y={-30} width={48} height={60} rx={8} fill="var(--panel)" stroke="var(--ink)" strokeOpacity={0.5} strokeWidth={1.5} />
          {[0, 1, 2].map((i) => (
            <rect key={i} x={-17} y={-22 + i * 16} width={34} height={10} rx={3} fill="var(--line)" />
          ))}
          <text x={0} y={46} textAnchor="middle" fontSize={13} fill="var(--muted)">
            llegan {RATE}/s
          </text>
        </g>
        {snap.flying.map((f) => (
          <circle key={f.id} cx={62 + f.p * (BOX.x - 70)} cy={96} r={4} fill={C.request} />
        ))}

        {/* Lote abierto */}
        <rect x={BOX.x - 6} y={BOX.y - 6} width={BOX.w + 12} height={BOX.h + 12} rx={12} fill="var(--paper)" stroke="var(--ink)" strokeOpacity={0.35} strokeDasharray="4 4" />
        <text x={BOX.x + BOX.w / 2} y={BOX.y - 14} textAnchor="middle" fontSize={14} fontWeight={600} fill="var(--ink)">
          lote de {size}
        </text>
        {cells.map((c, i) => (
          <rect key={i} x={c.x} y={c.y} width={c.cell} height={c.cell} rx={size === 1 ? 8 : 1.5} fill={i < snap.filled ? C.request : "var(--line)"} stroke={i === 0 && snap.filled > 0 && size > 1 ? C.heavy : undefined} strokeWidth={1.5} />
        ))}
        {snap.firstWait !== null && size > 1 && (
          <g>
            <text x={BOX.x + BOX.w / 2} y={BOX.y + BOX.h + 24} textAnchor="middle" fontSize={13} fontWeight={600} className="fill-amber-700 dark:fill-amber-400">
              el primero espera {secs(snap.firstWait)}
            </text>
          </g>
        )}

        {/* Lotes llenos esperando la base de datos */}
        {Array.from({ length: Math.min(backlog, 6) }, (_, i) => (
          <rect key={i} x={262} y={150 - i * 11} width={26} height={8} rx={2} fill={overloaded ? C.error : C.heavy} />
        ))}
        {backlog > 0 && (
          <text x={275} y={190} textAnchor="middle" fontSize={12} fontWeight={600} fill={overloaded ? C.error : "var(--muted)"}>
            {backlog} en fila
          </text>
        )}

        {/* Viaje a la base de datos */}
        <line x1={250} y1={96} x2={334} y2={96} stroke="var(--line)" strokeWidth={2} />
        {snap.inflight !== null && <rect x={250 + snap.inflight * 72} y={88} width={18} height={16} rx={3} fill={C.heavy} stroke="var(--panel)" />}

        {/* Base de datos */}
        <g transform="translate(362 96)">
          <ellipse cx={0} cy={22} rx={26} ry={7} fill="#3dbb98" stroke="#1b6e58" />
          <rect x={-26} y={-22} width={52} height={44} fill="#3dbb98" />
          <line x1={-26} y1={-22} x2={-26} y2={22} stroke="#1b6e58" />
          <line x1={26} y1={-22} x2={26} y2={22} stroke="#1b6e58" />
          <ellipse cx={0} cy={-22} rx={26} ry={7} fill="#8ee6cc" stroke="#1b6e58" />
          <text x={0} y={8} textAnchor="middle" fontSize={14} fontWeight={700} fill="white">
            {snap.saved}
          </text>
          <text x={0} y={46} textAnchor="middle" fontSize={13} fill="var(--muted)">
            guardados
          </text>
          <text x={0} y={-38} textAnchor="middle" fontSize={12} fill="var(--muted)">
            {TRIP.toString().replace(".", ",")} s por viaje
          </text>
        </g>
      </svg>

      <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
        {[
          { k: "Guardados por segundo", v: snap.perSec.toFixed(1).replace(".", ","), sub: "throughput", color: C.reply },
          { k: "Viajes a la BD", v: String(snap.trips), sub: `${snap.saved} mensajes` },
          { k: "Lotes en fila", v: String(backlog), sub: overloaded ? "¡crece sin parar!" : "esperando la BD", color: overloaded ? C.error : undefined },
          {
            k: "Del mensaje a la BD",
            v: snap.lastTotal === null ? "—" : secs(snap.lastTotal),
            sub: "el primero del último lote",
            color: snap.lastTotal !== null && snap.lastTotal > 2 ? C.heavy : undefined,
          },
        ].map((s) => (
          <div key={s.k} className="rounded-xl bg-paper/60 px-3 py-2">
            <p className="text-xs text-muted">{s.k}</p>
            <p className="mt-0.5 font-mono text-lg font-semibold tabular-nums" style={s.color ? { color: s.color } : undefined}>
              {s.v}
            </p>
            <p className="text-xs text-muted">{s.sub}</p>
          </div>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => {
            pausedRef.current = !pausedRef.current;
            setPaused(pausedRef.current);
          }}
          className="h-11 rounded-full bg-ink px-5 text-sm font-medium text-paper transition-opacity hover:opacity-90"
        >
          {paused ? "Continuar" : "Pausar"}
        </button>
        <button type="button" onClick={() => reset()} className="h-11 rounded-full border border-line px-5 text-sm font-medium transition-colors hover:bg-line/50">
          Reiniciar
        </button>
        <label className="ml-auto flex min-w-48 flex-1 items-center gap-3 sm:flex-none">
          <span className="text-sm text-muted">Velocidad</span>
          <input
            type="range"
            min={0.25}
            max={2}
            step={0.25}
            value={speed}
            onChange={(e) => {
              speedRef.current = Number(e.target.value);
              setSpeed(speedRef.current);
            }}
            className="w-full accent-[var(--accent)]"
          />
          <span className="w-10 font-mono text-sm tabular-nums">{speed}×</span>
        </label>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: C.request }} />
          mensaje
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: C.heavy }} />
          lote lleno (un viaje a la BD)
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: C.error }} />
          la fila crece sin parar
        </span>
      </div>
    </div>
  );
}

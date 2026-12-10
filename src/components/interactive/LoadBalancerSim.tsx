"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { motion } from "motion/react";

type Algorithm = "round-robin" | "least-connections" | "random";
type Phase = "toLB" | "toServer" | "processing" | "back" | "failed";

type Request = {
  id: number;
  phase: Phase;
  phaseStart: number;
  server: number;
  work: number; // ms de procesamiento
  heavy: boolean;
};

type Server = {
  up: boolean; // estado real
  healthy: boolean; // lo que el load balancer cree
  active: number; // conexiones asignadas y abiertas
  handled: number;
};

type Sim = {
  t: number;
  nextSpawn: number;
  nextHealthCheck: number;
  lastHealthCheck: number;
  rrIndex: number;
  nextId: number;
  requests: Request[];
  servers: Server[];
  ok: number;
  failed: number;
  dropped: number;
};

const ALGORITHMS: { id: Algorithm; label: string; hint: string }[] = [
  {
    id: "round-robin",
    label: "Round robin",
    hint: "Turnos fijos: 1, 2, 3, 4, 1, 2… sin mirar cuánto trabajo tiene cada uno.",
  },
  {
    id: "least-connections",
    label: "Least connections",
    hint: "Envía al servidor con menos conexiones abiertas en este momento.",
  },
  {
    id: "random",
    label: "Aleatorio",
    hint: "Elige un servidor al azar. Simple, y con mucho tráfico se reparte bastante bien.",
  },
];

// Colores de la convención del sitio: azul = petición, naranja = pesada,
// verde = respuesta, rojo = error.
const COLORS = {
  request: "#3b82f6",
  heavy: "#f97316",
  reply: "#22c55e",
  error: "#ef4444",
  check: "#06b6d4",
};

const SERVER_COUNT = 4;
const TRAVEL_TO_LB = 550;
const TRAVEL_TO_SERVER = 650;
const TRAVEL_BACK = 1000;
const FAIL_FADE = 900;
const HEALTH_INTERVAL = 2000;
const MAX_HEALTHY_LOAD = 5;

// ---------- Geometría ----------
// Dos distribuciones del mismo diagrama: horizontal en pantallas anchas y en
// cuadrícula 2 x 2 en móvil, para que el texto se lea y los servidores se
// puedan tocar.

type Pt = { x: number; y: number };
type Size = { w: number; h: number };

type Layout = {
  view: Size;
  client: Pt;
  clientR: number;
  lb: Pt;
  lbSize: Size;
  servers: Pt[];
  box: Size;
  /** escala de la tipografía dentro del diagrama */
  fs: number;
  /** pie del servidor en dos líneas (móvil) o en una */
  twoLines: boolean;
  /** dónde giran las peticiones mientras un servidor las procesa */
  orbit: (s: Pt) => Pt;
  /** dónde aparece una petición rechazada porque no hay servidores sanos */
  drop: Pt;
};

const WIDE: Layout = {
  view: { w: 800, h: 380 },
  client: { x: 70, y: 190 },
  clientR: 40,
  lb: { x: 320, y: 190 },
  lbSize: { w: 136, h: 72 },
  servers: [55, 145, 235, 325].map((y) => ({ x: 630, y })),
  box: { w: 172, h: 70 },
  fs: 1,
  twoLines: false,
  orbit: (s) => ({ x: s.x + 86 + 30, y: s.y }),
  drop: { x: 320 + 68 + 18, y: 190 },
};

const NARROW: Layout = {
  view: { w: 400, h: 470 },
  client: { x: 200, y: 46 },
  clientR: 36,
  lb: { x: 200, y: 290 },
  lbSize: { w: 136, h: 64 },
  servers: [
    { x: 96, y: 180 },
    { x: 304, y: 180 },
    { x: 96, y: 400 },
    { x: 304, y: 400 },
  ],
  box: { w: 176, h: 104 },
  fs: 1.2,
  twoLines: true,
  orbit: (s) => ({ x: s.x + 88 - 28, y: s.y + 22 }),
  drop: { x: 200, y: 290 + 32 + 16 },
};

/** Punto donde la recta del centro de un rectángulo hacia `to` cruza su borde. */
function rectEdge(c: Pt, size: Size, to: Pt): Pt {
  const dx = to.x - c.x;
  const dy = to.y - c.y;
  const k = Math.min(size.w / 2 / Math.abs(dx), size.h / 2 / Math.abs(dy));
  return Number.isFinite(k) ? { x: c.x + dx * k, y: c.y + dy * k } : c;
}

function circleEdge(c: Pt, r: number, to: Pt): Pt {
  const d = Math.hypot(to.x - c.x, to.y - c.y) || 1;
  return { x: c.x + ((to.x - c.x) / d) * r, y: c.y + ((to.y - c.y) / d) * r };
}

/** Rutas que recorren las peticiones: usuarios → LB → servidor, y la respuesta de vuelta por el LB. */
function routes(L: Layout) {
  const lbIn = rectEdge(L.lb, L.lbSize, L.client);
  const clientOut = circleEdge(L.client, L.clientR, L.lb);
  const toServer = L.servers.map((s) => [rectEdge(L.lb, L.lbSize, s), rectEdge(s, L.box, L.lb)]);
  return {
    toLB: [clientOut, lbIn],
    toServer,
    back: toServer.map(([lbOut, serverIn]) => [serverIn, lbOut, lbIn, clientOut]),
  };
}

const GEOMETRY = {
  wide: { L: WIDE, R: routes(WIDE) },
  narrow: { L: NARROW, R: routes(NARROW) },
};
type Geometry = (typeof GEOMETRY)["wide"];

/** Posición a una fracción k (0..1) del recorrido de una polilínea. */
function along(pts: Pt[], k: number): Pt {
  const lengths = pts.slice(1).map((p, i) => Math.hypot(p.x - pts[i].x, p.y - pts[i].y));
  let left = k * lengths.reduce((a, b) => a + b, 0);
  for (let i = 0; i < lengths.length; i++) {
    if (left <= lengths[i] || i === lengths.length - 1) {
      const f = lengths[i] === 0 ? 1 : Math.min(1, left / lengths[i]);
      return { x: lerp(pts[i].x, pts[i + 1].x, f), y: lerp(pts[i].y, pts[i + 1].y, f) };
    }
    left -= lengths[i];
  }
  return pts[pts.length - 1];
}

const NARROW_QUERY = "(max-width: 639px)";
function subscribeNarrow(onChange: () => void) {
  const mq = window.matchMedia(NARROW_QUERY);
  mq.addEventListener("change", onChange);
  return () => mq.removeEventListener("change", onChange);
}

function newServers(): Server[] {
  return Array.from({ length: SERVER_COUNT }, () => ({ up: true, healthy: true, active: 0, handled: 0 }));
}

function newSim(): Sim {
  return {
    t: 0,
    nextSpawn: 0,
    nextHealthCheck: HEALTH_INTERVAL,
    lastHealthCheck: -10_000,
    rrIndex: 0,
    nextId: 1,
    requests: [],
    servers: newServers(),
    ok: 0,
    failed: 0,
    dropped: 0,
  };
}

function snapshot(sim: Sim): Sim {
  return {
    ...sim,
    servers: sim.servers.map((s) => ({ ...s })),
    requests: sim.requests.map((r) => ({ ...r })),
  };
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;
const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);

export default function LoadBalancerSim() {
  const [algorithm, setAlgorithm] = useState<Algorithm>("round-robin");
  const [rate, setRate] = useState(3); // peticiones por segundo
  const [heavyPct, setHeavyPct] = useState(25);
  const [speed, setSpeed] = useState(1);
  const [healthChecks, setHealthChecks] = useState(false);
  const [running, setRunning] = useState(true);
  const narrow = useSyncExternalStore(subscribeNarrow, () => window.matchMedia(NARROW_QUERY).matches, () => false);
  const geo = narrow ? GEOMETRY.narrow : GEOMETRY.wide;
  const { L } = geo;

  // La simulación vive en un ref (se muta 60 veces por segundo) y en cada
  // frame copiamos una "foto" a estado para renderizarla.
  const simRef = useRef<Sim | null>(null);
  const [sim, setSim] = useState<Sim>(() => snapshot(newSim()));
  const settings = useRef({ algorithm, rate, heavyPct, healthChecks });
  useEffect(() => {
    settings.current = { algorithm, rate, heavyPct, healthChecks };
  }, [algorithm, rate, heavyPct, healthChecks]);

  useEffect(() => {
    if (!running) return;
    let raf = 0;
    let last = performance.now();

    const loop = (now: number) => {
      const dt = Math.min(now - last, 50) * speed;
      last = now;
      simRef.current ??= newSim();
      step(simRef.current, dt, settings.current);
      setSim(snapshot(simRef.current));
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [running, speed]);

  const toggleServer = (i: number) => {
    simRef.current ??= newSim();
    simRef.current.servers[i].up = !simRef.current.servers[i].up;
    setSim(snapshot(simRef.current));
  };

  const reset = () => {
    simRef.current = newSim();
    setSim(snapshot(simRef.current));
  };

  const total = sim.ok + sim.failed;
  const successRate = total === 0 ? 100 : Math.round((sim.ok / total) * 100);
  const pulse = healthChecks ? Math.max(0, 1 - (sim.t - sim.lastHealthCheck) / 700) : 0;
  const algo = ALGORITHMS.find((a) => a.id === algorithm)!;
  const fs = L.fs;

  return (
    <div className="not-prose my-10 overflow-hidden rounded-3xl border border-line bg-panel shadow-[0_24px_60px_-34px_rgba(15,23,42,0.45)]">
      {/* Diagrama */}
      <div className="relative bg-[var(--iso-floor)]">
        <svg
          viewBox={`0 0 ${L.view.w} ${L.view.h}`}
          className="block h-auto w-full"
          role="group"
          aria-label="Simulación de un load balancer repartiendo peticiones entre cuatro servidores. Toca un servidor para tumbarlo o levantarlo."
        >
          {/* Conexiones */}
          <Wire pts={geo.R.toLB} stroke="var(--iso-wire)" />
          {geo.R.toServer.map(([a, b], i) => {
            const cut = healthChecks && !sim.servers[i].healthy;
            return (
              <line
                key={i}
                x1={a.x}
                y1={a.y}
                x2={b.x}
                y2={b.y}
                stroke={cut ? COLORS.error : "var(--iso-wire)"}
                strokeOpacity={cut ? 0.6 : 1}
                strokeDasharray={cut ? "6 6" : undefined}
                strokeWidth={2}
              />
            );
          })}

          {/* Pulso de health check */}
          {pulse > 0 &&
            geo.R.toServer.map(([a, b], i) => (
              <line key={`hc-${i}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={COLORS.check} strokeOpacity={pulse * 0.7} strokeWidth={5} />
            ))}

          {/* Usuarios */}
          <g>
            <circle cx={L.client.x} cy={L.client.y} r={L.clientR} fill="var(--panel)" stroke="var(--line)" strokeWidth={2} />
            <People c={L.client} r={L.clientR} />
            <text x={L.client.x} y={L.client.y + L.clientR * 0.62} textAnchor="middle" fontSize={10 * fs} fill="var(--muted)">
              Usuarios
            </text>
          </g>

          {/* Load balancer */}
          <g>
            <rect
              x={L.lb.x - L.lbSize.w / 2}
              y={L.lb.y - L.lbSize.h / 2}
              width={L.lbSize.w}
              height={L.lbSize.h}
              rx={14}
              fill="var(--panel)"
              stroke="var(--accent)"
              strokeWidth={2}
            />
            <rect
              x={L.lb.x - L.lbSize.w / 2}
              y={L.lb.y - L.lbSize.h / 2}
              width={L.lbSize.w}
              height={L.lbSize.h}
              rx={14}
              fill="var(--accent)"
              fillOpacity={0.08}
            />
            <text x={L.lb.x} y={L.lb.y - 2 * fs} textAnchor="middle" fontSize={13 * fs} fontWeight={600} fill="var(--ink)">
              Load balancer
            </text>
            <text x={L.lb.x} y={L.lb.y + 16 * fs} textAnchor="middle" fontSize={10.5 * fs} fill="var(--accent)">
              {algo.label}
            </text>
          </g>

          {/* Servidores */}
          {sim.servers.map((s, i) => (
            <ServerNode key={i} index={i} server={s} center={L.servers[i]} L={L} onToggle={() => toggleServer(i)} />
          ))}

          {/* Peticiones */}
          {sim.requests.map((r) => {
            const p = requestPosition(r, sim.t, geo);
            const color = r.phase === "failed" ? COLORS.error : r.phase === "back" ? COLORS.reply : r.heavy ? COLORS.heavy : COLORS.request;
            return (
              <g key={r.id} opacity={p.opacity} pointerEvents="none">
                <circle cx={p.x} cy={p.y} r={(r.heavy ? 7 : 5) * Math.min(fs, 1.1)} fill={color} />
                {r.phase === "failed" && (
                  <text x={p.x + 9} y={p.y + 4} fontSize={12 * fs} fontWeight={700} fill={COLORS.error}>
                    ✕
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>

      {/* Métricas */}
      <div className="grid grid-cols-2 gap-px border-t border-line bg-line sm:grid-cols-4">
        <Stat label="Respondidas" value={sim.ok} tone="text-emerald-600 dark:text-emerald-400" />
        <Stat label="Fallidas" value={sim.failed} tone="text-red-600 dark:text-red-400" />
        <Stat
          label="Éxito"
          value={`${successRate}%`}
          tone={
            successRate >= 99
              ? "text-emerald-600 dark:text-emerald-400"
              : successRate >= 90
                ? "text-amber-600 dark:text-amber-400"
                : "text-red-600 dark:text-red-400"
          }
        />
        <Stat label="En vuelo" value={sim.requests.length} tone="text-accent" />
      </div>

      {/* Controles */}
      <div className="space-y-6 border-t border-line p-5 sm:p-6">
        <div>
          <p className="mb-2 font-mono text-xs text-muted">Algoritmo</p>
          <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Algoritmo de reparto">
            {ALGORITHMS.map((a) => (
              <button
                key={a.id}
                role="radio"
                aria-checked={algorithm === a.id}
                onClick={() => setAlgorithm(a.id)}
                className={`h-11 rounded-full px-4 text-sm font-medium transition ${
                  algorithm === a.id ? "bg-ink text-paper" : "border border-line hover:bg-line/50"
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted">{algo.hint}</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <Slider label="Tráfico" value={rate} min={1} max={12} step={1} unit=" pet/s" onChange={setRate} />
          <Slider label="Peticiones pesadas" value={heavyPct} min={0} max={60} step={5} unit=" %" onChange={setHeavyPct} />
          <Slider label="Velocidad" value={speed} min={0.25} max={2} step={0.25} unit="x" onChange={setSpeed} />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <label className="flex h-11 cursor-pointer items-center gap-2.5 rounded-full border border-line px-4 text-sm transition hover:bg-line/50">
            <input type="checkbox" checked={healthChecks} onChange={(e) => setHealthChecks(e.target.checked)} className="h-4 w-4 accent-accent" />
            Health checks (cada 2 s)
          </label>
          <button onClick={() => setRunning((r) => !r)} className="h-11 rounded-full border border-line px-4 text-sm transition hover:bg-line/50">
            {running ? "⏸ Pausar" : "▶ Continuar"}
          </button>
          <button onClick={reset} className="h-11 rounded-full border border-line px-4 text-sm transition hover:bg-line/50">
            ↺ Reiniciar
          </button>
        </div>

        <p className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          <Legend color={COLORS.request}>petición</Legend>
          <Legend color={COLORS.heavy}>pesada</Legend>
          <Legend color={COLORS.reply}>respuesta</Legend>
          <Legend color={COLORS.error}>error</Legend>
          <span>· {narrow ? "toca" : "haz clic en"} un servidor para tumbarlo</span>
        </p>
      </div>
    </div>
  );
}

function ServerNode({ index, server: s, center, L, onToggle }: { index: number; server: Server; center: Pt; L: Layout; onToggle: () => void }) {
  const { w, h } = L.box;
  const fs = L.fs;
  const x0 = center.x - w / 2;
  const y0 = center.y - h / 2;
  const barW = w - 28;
  const load = !s.up ? COLORS.error : s.active > MAX_HEALTHY_LOAD ? COLORS.error : s.active > 3 ? COLORS.heavy : COLORS.reply;
  const lines = !s.up
    ? ["caído", `${L.twoLines ? "toca" : "clic"} para levantar`]
    : [plural(s.active, "activa"), plural(s.handled, "atendida")];

  return (
    <motion.g
      role="button"
      tabIndex={0}
      aria-pressed={!s.up}
      aria-label={`Servidor ${index + 1}, ${s.up ? `activo con ${s.active} ${s.active === 1 ? "petición" : "peticiones"} en curso` : "caído"}. ${s.up ? "Tumbar" : "Levantar"}.`}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onToggle();
        }
      }}
      animate={{ opacity: s.up ? 1 : 0.7 }}
      className="cursor-pointer outline-none [&:focus-visible>rect:first-child]:stroke-[var(--accent)] [&:hover>rect:first-child]:stroke-[var(--muted)]"
    >
      <rect
        x={x0}
        y={y0}
        width={w}
        height={h}
        rx={12}
        fill="var(--panel)"
        stroke={s.up ? "var(--line)" : COLORS.error}
        strokeWidth={2}
        strokeDasharray={s.up ? undefined : "5 4"}
      />
      <text x={x0 + 14} y={y0 + 22 * fs} fontSize={13 * fs} fontWeight={600} fill="var(--ink)">
        Servidor {index + 1}
      </text>
      <circle cx={x0 + w - 16} cy={y0 + 17 * fs} r={5 * fs} fill={s.up ? COLORS.reply : COLORS.error} />

      {/* barra de carga */}
      <rect x={x0 + 14} y={y0 + 32 * fs} width={barW} height={7 * fs} rx={3.5 * fs} fill="var(--line)" />
      <motion.rect
        x={x0 + 14}
        y={y0 + 32 * fs}
        height={7 * fs}
        rx={3.5 * fs}
        fill={load}
        animate={{ width: s.up ? Math.min(barW, (s.active / 8) * barW) : 0 }}
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
      />

      {L.twoLines ? (
        lines.map((t, k) => (
          <text key={k} x={x0 + 14} y={y0 + h - 30 + k * 18} fontSize={11 * fs} fill={!s.up && k === 0 ? COLORS.error : "var(--muted)"}>
            {t}
          </text>
        ))
      ) : (
        <text x={x0 + 14} y={y0 + h - 12} fontSize={10.5} fill={s.up ? "var(--muted)" : COLORS.error}>
          {lines.join(" · ")}
        </text>
      )}
    </motion.g>
  );
}

/** Dos personitas dentro del círculo de usuarios. */
function People({ c, r }: { c: Pt; r: number }) {
  const person = (dx: number, s: number, opacity: number) => {
    const x = c.x + dx * r;
    const top = c.y - r * 0.42 * s;
    return (
      <g key={dx} fill="var(--iso-person)" opacity={opacity}>
        <circle cx={x} cy={top} r={r * 0.15 * s} />
        <path d={`M ${x - r * 0.26 * s} ${c.y + r * 0.2} a ${r * 0.26 * s} ${r * 0.3 * s} 0 0 1 ${r * 0.52 * s} 0 Z`} />
      </g>
    );
  };
  return (
    <>
      {person(0.2, 0.85, 0.45)}
      {person(-0.12, 1, 0.9)}
    </>
  );
}

function Wire({ pts: [a, b], stroke }: { pts: Pt[]; stroke: string }) {
  return <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={stroke} strokeWidth={2} />;
}

function Legend({ color, children }: { color: string; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="h-2 w-2 rounded-full" style={{ background: color }} />
      {children}
    </span>
  );
}

function Stat({ label, value, tone }: { label: string; value: number | string; tone: string }) {
  return (
    <div className="bg-panel px-4 py-3">
      <p className="font-mono text-xs text-muted">{label}</p>
      <p className={`font-display text-2xl font-semibold tabular-nums ${tone}`}>{value}</p>
    </div>
  );
}

function Slider(props: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  unit: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="flex justify-between text-sm text-muted">
        {props.label}
        <span className="font-mono text-ink tabular-nums">
          {props.value}
          {props.unit}
        </span>
      </span>
      <input
        type="range"
        min={props.min}
        max={props.max}
        step={props.step}
        value={props.value}
        onChange={(e) => props.onChange(Number(e.target.value))}
        className="mt-1 h-8 w-full cursor-pointer accent-accent"
      />
    </label>
  );
}

// ---------- Simulación ----------

function pickServer(sim: Sim, algorithm: Algorithm, healthChecks: boolean): number {
  const candidates = sim.servers
    .map((s, i) => ({ s, i }))
    .filter(({ s }) => (healthChecks ? s.healthy : true));
  if (candidates.length === 0) return -1;

  if (algorithm === "random") {
    return candidates[Math.floor(Math.random() * candidates.length)].i;
  }
  if (algorithm === "least-connections") {
    const min = Math.min(...candidates.map(({ s }) => s.active));
    const best = candidates.filter(({ s }) => s.active === min);
    return best[Math.floor(Math.random() * best.length)].i;
  }
  // round robin: siguiente servidor en orden, saltando los marcados como no sanos
  for (let k = 0; k < sim.servers.length; k++) {
    const i = (sim.rrIndex + k) % sim.servers.length;
    if (candidates.some((c) => c.i === i)) {
      sim.rrIndex = i + 1;
      return i;
    }
  }
  return -1;
}

function step(
  sim: Sim,
  dt: number,
  cfg: { algorithm: Algorithm; rate: number; heavyPct: number; healthChecks: boolean },
) {
  sim.t += dt;

  // Health checks: el LB pregunta a cada servidor si está vivo
  if (cfg.healthChecks && sim.t >= sim.nextHealthCheck) {
    sim.servers.forEach((s) => (s.healthy = s.up));
    sim.lastHealthCheck = sim.t;
    sim.nextHealthCheck = sim.t + HEALTH_INTERVAL;
  }
  if (!cfg.healthChecks) sim.servers.forEach((s) => (s.healthy = true));

  // Nuevas peticiones
  while (sim.t >= sim.nextSpawn) {
    const heavy = Math.random() * 100 < cfg.heavyPct;
    sim.requests.push({
      id: sim.nextId++,
      phase: "toLB",
      phaseStart: sim.nextSpawn,
      server: -1,
      heavy,
      work: heavy ? 3500 + Math.random() * 1500 : 350 + Math.random() * 300,
    });
    sim.nextSpawn += 1000 / cfg.rate;
  }

  const keep: Request[] = [];
  for (const r of sim.requests) {
    const elapsed = sim.t - r.phaseStart;
    let alive = true;

    if (r.phase === "toLB" && elapsed >= TRAVEL_TO_LB) {
      const target = pickServer(sim, cfg.algorithm, cfg.healthChecks);
      if (target === -1) {
        r.phase = "failed";
        r.server = -1;
        sim.failed++;
        sim.dropped++;
      } else {
        r.server = target;
        r.phase = "toServer";
        sim.servers[target].active++;
      }
      r.phaseStart = sim.t;
    } else if (r.phase === "toServer" && elapsed >= TRAVEL_TO_SERVER) {
      const s = sim.servers[r.server];
      if (!s.up) {
        s.active--;
        r.phase = "failed";
        sim.failed++;
      } else {
        r.phase = "processing";
      }
      r.phaseStart = sim.t;
    } else if (r.phase === "processing") {
      const s = sim.servers[r.server];
      if (!s.up) {
        // el servidor se cayó a mitad de la petición
        s.active--;
        r.phase = "failed";
        r.phaseStart = sim.t;
        sim.failed++;
      } else {
        // un servidor saturado procesa más lento
        const slowdown = Math.max(1, s.active / MAX_HEALTHY_LOAD);
        if (elapsed >= r.work * slowdown) {
          s.active--;
          s.handled++;
          r.phase = "back";
          r.phaseStart = sim.t;
        }
      }
    } else if (r.phase === "back" && elapsed >= TRAVEL_BACK) {
      sim.ok++;
      alive = false;
    } else if (r.phase === "failed" && elapsed >= FAIL_FADE) {
      alive = false;
    }

    if (alive) keep.push(r);
  }
  sim.requests = keep;
}


function requestPosition(r: Request, t: number, { L, R }: Geometry): { x: number; y: number; opacity: number } {
  const elapsed = t - r.phaseStart;
  switch (r.phase) {
    case "toLB":
      return { ...along(R.toLB, ease(Math.min(1, elapsed / TRAVEL_TO_LB))), opacity: 1 };
    case "toServer":
      return { ...along(R.toServer[r.server], ease(Math.min(1, elapsed / TRAVEL_TO_SERVER))), opacity: 1 };
    case "processing": {
      // giran junto al servidor como "trabajo en curso"
      const o = L.orbit(L.servers[r.server]);
      const angle = (t / 350 + r.id * 1.7) % (Math.PI * 2);
      return { x: o.x + Math.cos(angle) * 10, y: o.y + Math.sin(angle) * 13, opacity: 0.9 };
    }
    case "back": {
      const p = along(R.back[r.server], ease(Math.min(1, elapsed / TRAVEL_BACK)));
      const insideLB = Math.abs(p.x - L.lb.x) < L.lbSize.w / 2 - 2 && Math.abs(p.y - L.lb.y) < L.lbSize.h / 2 - 2;
      return { ...p, opacity: insideLB ? 0 : 0.9 };
    }
    case "failed": {
      const where = r.server === -1 ? L.drop : R.toServer[r.server][1];
      return { ...where, opacity: Math.max(0, 1 - elapsed / FAIL_FADE) };
    }
  }
}

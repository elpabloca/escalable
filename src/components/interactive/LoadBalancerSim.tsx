"use client";

import { useEffect, useRef, useState } from "react";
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

// Geometría del diagrama (viewBox 800 x 380)
const CLIENT = { x: 70, y: 190 };
const LB = { x: 330, y: 190 };
const SERVER_X = 650;
const SERVER_YS = [55, 145, 235, 325];

const TRAVEL_TO_LB = 550;
const TRAVEL_TO_SERVER = 650;
const TRAVEL_BACK = 800;
const FAIL_FADE = 900;
const HEALTH_INTERVAL = 2000;
const MAX_HEALTHY_LOAD = 5;

function newServers(): Server[] {
  return SERVER_YS.map(() => ({ up: true, healthy: true, active: 0, handled: 0 }));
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

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2);

export default function LoadBalancerSim() {
  const [algorithm, setAlgorithm] = useState<Algorithm>("round-robin");
  const [rate, setRate] = useState(3); // peticiones por segundo
  const [heavyPct, setHeavyPct] = useState(25);
  const [speed, setSpeed] = useState(1);
  const [healthChecks, setHealthChecks] = useState(false);
  const [running, setRunning] = useState(true);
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

  return (
    <div className="not-prose my-10 overflow-hidden rounded-3xl border border-line bg-[#0c0e13] text-slate-100 shadow-[0_24px_60px_-30px_rgba(15,23,42,0.5)]">
      {/* Diagrama */}
      <svg viewBox="0 0 800 380" className="block w-full" role="img" aria-label="Simulación de un load balancer repartiendo peticiones entre cuatro servidores">
        {/* Conexiones */}
        <line x1={CLIENT.x} y1={CLIENT.y} x2={LB.x} y2={LB.y} stroke="#334155" strokeWidth={2} />
        {SERVER_YS.map((y, i) => (
          <line
            key={i}
            x1={LB.x}
            y1={LB.y}
            x2={SERVER_X - 60}
            y2={y}
            stroke={sim.servers[i].healthy || !healthChecks ? "#334155" : "#7f1d1d"}
            strokeDasharray={sim.servers[i].healthy || !healthChecks ? undefined : "6 6"}
            strokeWidth={2}
          />
        ))}

        {/* Pulso de health check */}
        {pulse > 0 &&
          SERVER_YS.map((y, i) => (
            <line
              key={`hc-${i}`}
              x1={LB.x}
              y1={LB.y}
              x2={SERVER_X - 60}
              y2={y}
              stroke="#22d3ee"
              strokeOpacity={pulse * 0.8}
              strokeWidth={4}
            />
          ))}

        {/* Cliente */}
        <g>
          <circle cx={CLIENT.x} cy={CLIENT.y} r={38} fill="#1e293b" stroke="#64748b" strokeWidth={2} />
          <text x={CLIENT.x} y={CLIENT.y - 4} textAnchor="middle" fontSize={22}>👥</text>
          <text x={CLIENT.x} y={CLIENT.y + 20} textAnchor="middle" fontSize={11} fill="#cbd5e1">Usuarios</text>
        </g>

        {/* Load balancer */}
        <g>
          <rect x={LB.x - 55} y={LB.y - 38} width={110} height={76} rx={14} fill="#0c4a6e" stroke="#38bdf8" strokeWidth={2} />
          <text x={LB.x} y={LB.y - 6} textAnchor="middle" fontSize={13} fontWeight={600} fill="#e0f2fe">Load</text>
          <text x={LB.x} y={LB.y + 10} textAnchor="middle" fontSize={13} fontWeight={600} fill="#e0f2fe">balancer</text>
          <text x={LB.x} y={LB.y + 27} textAnchor="middle" fontSize={10} fill="#7dd3fc">
            {ALGORITHMS.find((a) => a.id === algorithm)?.label}
          </text>
        </g>

        {/* Servidores */}
        {sim.servers.map((s, i) => {
          const y = SERVER_YS[i];
          const loadColor = !s.up ? "#7f1d1d" : s.active > MAX_HEALTHY_LOAD ? "#b91c1c" : s.active > 3 ? "#b45309" : "#15803d";
          return (
            <motion.g
              key={i}
              onClick={() => toggleServer(i)}
              style={{ cursor: "pointer" }}
              animate={{ opacity: s.up ? 1 : 0.55 }}
              whileHover={{ scale: 1.03 }}
            >
              <rect x={SERVER_X - 60} y={y - 32} width={150} height={64} rx={12} fill="#1e293b" stroke={s.up ? "#64748b" : "#ef4444"} strokeWidth={2} />
              <text x={SERVER_X - 44} y={y - 10} fontSize={13} fontWeight={600} fill="#f1f5f9">
                Servidor {i + 1}
              </text>
              <text x={SERVER_X + 78} y={y - 10} textAnchor="end" fontSize={14}>
                {s.up ? "🟢" : "💥"}
              </text>
              {/* barra de carga */}
              <rect x={SERVER_X - 44} y={y + 2} width={118} height={8} rx={4} fill="#334155" />
              <motion.rect
                x={SERVER_X - 44}
                y={y + 2}
                height={8}
                rx={4}
                fill={loadColor}
                animate={{ width: Math.min(118, (s.active / 8) * 118) }}
                transition={{ type: "spring", stiffness: 200, damping: 25 }}
              />
              <text x={SERVER_X - 44} y={y + 25} fontSize={10} fill="#94a3b8">
                {s.up ? `${s.active} activas · ${s.handled} atendidas` : "caído (clic para levantar)"}
              </text>
            </motion.g>
          );
        })}

        {/* Peticiones */}
        {sim.requests.map((r) => {
          const p = requestPosition(r, sim.t);
          if (!p) return null;
          const color = r.phase === "failed" ? "#ef4444" : r.phase === "back" ? "#4ade80" : r.heavy ? "#f59e0b" : "#38bdf8";
          return (
            <g key={r.id} opacity={p.opacity}>
              <circle cx={p.x} cy={p.y} r={r.heavy ? 7 : 5} fill={color} />
              {r.phase === "failed" && (
                <text x={p.x + 9} y={p.y + 4} fontSize={12} fill="#fca5a5">✕</text>
              )}
            </g>
          );
        })}
      </svg>

      {/* Métricas */}
      <div className="grid grid-cols-2 gap-px border-t border-slate-800 bg-slate-800 sm:grid-cols-4">
        <Stat label="Respondidas" value={sim.ok} tone="text-emerald-400" />
        <Stat label="Fallidas" value={sim.failed} tone="text-red-400" />
        <Stat label="Éxito" value={`${successRate}%`} tone={successRate >= 99 ? "text-emerald-400" : successRate >= 90 ? "text-amber-400" : "text-red-400"} />
        <Stat label="En vuelo" value={sim.requests.length} tone="text-sky-400" />
      </div>

      {/* Controles */}
      <div className="space-y-5 border-t border-slate-800 p-5">
        <div>
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">Algoritmo</p>
          <div className="flex flex-wrap gap-2">
            {ALGORITHMS.map((a) => (
              <button
                key={a.id}
                onClick={() => setAlgorithm(a.id)}
                className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
                  algorithm === a.id ? "bg-sky-500 text-slate-950" : "bg-slate-800 text-slate-300 hover:bg-slate-700"
                }`}
              >
                {a.label}
              </button>
            ))}
          </div>
          <p className="mt-2 text-sm text-slate-400">{ALGORITHMS.find((a) => a.id === algorithm)?.hint}</p>
        </div>

        <div className="grid gap-5 sm:grid-cols-3">
          <Slider label="Tráfico" value={rate} min={1} max={12} step={1} unit=" pet/s" onChange={setRate} />
          <Slider label="Peticiones pesadas" value={heavyPct} min={0} max={60} step={5} unit="%" onChange={setHeavyPct} />
          <Slider label="Velocidad" value={speed} min={0.25} max={2} step={0.25} unit="x" onChange={setSpeed} />
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="flex cursor-pointer items-center gap-2 rounded-full bg-slate-800 px-4 py-1.5 text-sm">
            <input type="checkbox" checked={healthChecks} onChange={(e) => setHealthChecks(e.target.checked)} className="accent-cyan-400" />
            Health checks (cada 2 s)
          </label>
          <button onClick={() => setRunning((r) => !r)} className="rounded-full bg-slate-800 px-4 py-1.5 text-sm hover:bg-slate-700">
            {running ? "⏸ Pausar" : "▶ Continuar"}
          </button>
          <button onClick={reset} className="rounded-full bg-slate-800 px-4 py-1.5 text-sm hover:bg-slate-700">
            ↺ Reiniciar
          </button>
          <span className="text-xs text-slate-500">
            <span className="text-sky-400">●</span> normal <span className="ml-2 text-amber-400">●</span> pesada{" "}
            <span className="ml-2 text-emerald-400">●</span> respuesta <span className="ml-2 text-red-400">●</span> error · clic en un
            servidor para tumbarlo
          </span>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value, tone }: { label: string; value: number | string; tone: string }) {
  return (
    <div className="bg-slate-950 px-4 py-3">
      <p className="text-xs text-slate-500">{label}</p>
      <p className={`text-2xl font-semibold tabular-nums ${tone}`}>{value}</p>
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
      <span className="flex justify-between text-xs font-semibold uppercase tracking-wide text-slate-400">
        {props.label}
        <span className="tabular-nums text-slate-200">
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
        className="mt-2 w-full accent-sky-400"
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

function requestPosition(r: Request, t: number): { x: number; y: number; opacity: number } | null {
  const elapsed = t - r.phaseStart;
  const serverPoint = (i: number, dx = 0) => ({ x: SERVER_X - 60 + dx, y: SERVER_YS[i] });

  switch (r.phase) {
    case "toLB": {
      const k = ease(Math.min(1, elapsed / TRAVEL_TO_LB));
      return { x: lerp(CLIENT.x + 38, LB.x - 55, k), y: lerp(CLIENT.y, LB.y, k), opacity: 1 };
    }
    case "toServer": {
      const k = ease(Math.min(1, elapsed / TRAVEL_TO_SERVER));
      const to = serverPoint(r.server);
      return { x: lerp(LB.x + 55, to.x, k), y: lerp(LB.y, to.y, k), opacity: 1 };
    }
    case "processing": {
      // orbitan dentro del servidor mientras se procesan
      // a la derecha de la caja del servidor, girando como "trabajo en curso"
      const base = serverPoint(r.server, 172);
      const angle = (t / 350 + r.id * 1.7) % (Math.PI * 2);
      return { x: base.x + Math.cos(angle) * 12, y: base.y + Math.sin(angle) * 18, opacity: 0.9 };
    }
    case "back": {
      const k = ease(Math.min(1, elapsed / TRAVEL_BACK));
      const from = serverPoint(r.server);
      return { x: lerp(from.x, CLIENT.x + 38, k), y: lerp(from.y + 18, CLIENT.y + 18, k), opacity: 0.85 };
    }
    case "failed": {
      const where = r.server === -1 ? { x: LB.x + 60, y: LB.y } : serverPoint(r.server, -8);
      return { x: where.x, y: where.y, opacity: Math.max(0, 1 - elapsed / FAIL_FADE) };
    }
  }
}

"use client";

// Curva de carga contra latencia. Cada servidor atiende hasta CAP peticiones
// por segundo y tarda BASE ms en una petición cuando está libre. Con el modelo
// de colas más simple (M/M/1), la latencia es BASE / (1 - uso): casi plana
// con poca carga y se dispara al acercarse al límite. No es exacto para un
// sistema real, pero la forma de la curva sí lo es.

import { useState } from "react";
import { motion } from "motion/react";

const BASE = 50; // ms con el sistema vacío
const CAP = 1000; // peticiones por segundo por servidor
const MAX_LOAD = 5000;
const MAX_MS = 1000;

const C = { request: "#3b82f6", heavy: "#f59e0b", error: "#ef4444" };

function latencyAt(load: number, capacity: number) {
  const use = load / capacity;
  return use >= 1 ? Infinity : BASE / (1 - use);
}

// Área del gráfico dentro del viewBox.
const L = 56;
const R = 380;
const T = 24;
const B = 214;
const sx = (load: number) => L + (load / MAX_LOAD) * (R - L);
const sy = (ms: number) => B - (Math.min(ms, MAX_MS) / MAX_MS) * (B - T);

function curvePath(capacity: number) {
  const pts: string[] = [];
  for (let load = 0; load < capacity; load += capacity / 200) {
    const ms = latencyAt(load, capacity);
    pts.push(`${sx(load).toFixed(1)} ${sy(ms).toFixed(1)}`);
    if (ms > MAX_MS) break;
  }
  return `M${pts.join(" L")}`;
}

export default function LoadLatencyCurve() {
  const [load, setLoad] = useState(800);
  const [servers, setServers] = useState(2);
  const capacity = servers * CAP;
  const use = load / capacity;
  const ms = latencyAt(load, capacity);
  const saturated = !Number.isFinite(ms);
  const tone = saturated ? C.error : use > 0.8 ? C.heavy : C.request;

  const status = saturated
    ? "Saturado: llegan más peticiones de las que puede atender. La fila crece sin fin y empiezan los timeouts."
    : use > 0.8
      ? "Cerca del límite: casi todo el tiempo de cada petición es espera en la fila, y la latencia sube muy rápido."
      : use > 0.5
        ? "Se empieza a formar fila: la latencia ya es más alta que con el sistema vacío."
        : "Con holgura: casi no hay fila, cada petición tarda casi lo mismo que con el sistema vacío.";

  return (
    <div className="not-prose my-10 rounded-3xl border border-line bg-panel p-5 sm:p-7">
      <svg viewBox="0 0 400 260" className="w-full" role="img" aria-label={`Latencia contra carga. Con ${servers} servidores y ${load} peticiones por segundo la latencia es ${saturated ? "infinita" : `${Math.round(ms)} ms`}`}>
        {/* Rejilla y ejes */}
        {[0, 250, 500, 750, 1000].map((v) => (
          <g key={v}>
            <line x1={L} y1={sy(v)} x2={R} y2={sy(v)} stroke="var(--line)" />
            <text x={L - 6} y={sy(v) + 4} textAnchor="end" fontSize={12} fill="var(--muted)">
              {v}
            </text>
          </g>
        ))}
        {[0, 1000, 2000, 3000, 4000, 5000].map((v) => (
          <text key={v} x={sx(v)} y={B + 15} textAnchor="middle" fontSize={12} fill="var(--muted)">
            {v === 0 ? "0" : `${v / 1000} K`}
          </text>
        ))}
        <line x1={L} y1={B} x2={R} y2={B} stroke="var(--muted)" />
        <line x1={L} y1={T} x2={L} y2={B} stroke="var(--muted)" />
        <text x={(L + R) / 2} y={B + 36} textAnchor="middle" fontSize={13} fill="var(--muted)">
          peticiones por segundo (carga)
        </text>
        <text x={14} y={(T + B) / 2} textAnchor="middle" fontSize={13} fill="var(--muted)" transform={`rotate(-90 14 ${(T + B) / 2})`}>
          latencia (ms)
        </text>

        {/* Límite del sistema */}
        <motion.g animate={{ x: sx(capacity) - sx(0) }} initial={false} transition={{ type: "spring", stiffness: 160, damping: 22 }}>
          <line x1={sx(0)} y1={T - 6} x2={sx(0)} y2={B} stroke={C.error} strokeWidth={1.5} strokeDasharray="5 5" />
          <text
            x={sx(0) + 12}
            y={(T + B) / 2}
            textAnchor="middle"
            fontSize={12.5}
            fontWeight={600}
            fill={C.error}
            transform={`rotate(-90 ${sx(0) + 12} ${(T + B) / 2})`}
          >
            límite del sistema: {capacity / 1000} K pet/s
          </text>
        </motion.g>

        {/* Curva */}
        <path d={curvePath(capacity)} fill="none" stroke="var(--ink)" strokeWidth={2.5} strokeLinejoin="round" />

        {/* Punto actual */}
        {!saturated && ms <= MAX_MS && (
          <g>
            <line x1={sx(load)} y1={sy(ms)} x2={sx(load)} y2={B} stroke={tone} strokeDasharray="2 3" />
            <circle cx={sx(load)} cy={sy(ms)} r={7} fill={tone} stroke="var(--panel)" strokeWidth={2} />
          </g>
        )}
        {(saturated || ms > MAX_MS) && (
          <g>
            <line x1={sx(load)} y1={T} x2={sx(load)} y2={B} stroke={C.error} strokeDasharray="2 3" />
            <circle cx={sx(load)} cy={T} r={7} fill={C.error} stroke="var(--panel)" strokeWidth={2} />
            <text x={sx(load)} y={T - 9} textAnchor="middle" fontSize={11} fontWeight={700} fill={C.error}>
              ↑
            </text>
          </g>
        )}
      </svg>

      <div className="mt-3 grid grid-cols-3 gap-2 text-center">
        {[
          { k: "Carga", v: `${load.toLocaleString("es-CO").replace(/\./g, " ")} pet/s` },
          { k: "Uso de la capacidad", v: `${Math.round(use * 100)} %` },
          { k: "Latencia", v: saturated ? "∞" : `${Math.round(ms)} ms` },
        ].map((s) => (
          <div key={s.k} className="rounded-xl bg-paper/60 px-2 py-2">
            <p className="text-xs text-muted">{s.k}</p>
            <p className="mt-0.5 font-mono text-base font-semibold tabular-nums" style={s.k === "Latencia" ? { color: tone } : undefined}>
              {s.v}
            </p>
          </div>
        ))}
      </div>
      <p className="mt-3 min-h-12 text-sm" style={{ color: saturated ? C.error : undefined }}>
        {status}
      </p>

      <label className="mt-2 block">
        <span className="flex justify-between text-sm">
          <span className="text-muted">Carga: peticiones por segundo</span>
          <span className="font-mono font-medium tabular-nums">{load}</span>
        </span>
        <input type="range" min={0} max={MAX_LOAD} step={50} value={load} onChange={(e) => setLoad(Number(e.target.value))} className="mt-1 w-full accent-[var(--accent)]" />
      </label>

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <span className="text-sm text-muted">Servidores (carriles)</span>
        <div className="flex items-center rounded-full border border-line p-1">
          <button
            type="button"
            onClick={() => setServers((n) => Math.max(1, n - 1))}
            disabled={servers === 1}
            className="h-9 w-9 rounded-full text-lg transition hover:bg-line/60 disabled:opacity-30"
            aria-label="Quitar un servidor"
          >
            −
          </button>
          <span className="w-8 text-center font-mono font-semibold tabular-nums">{servers}</span>
          <button
            type="button"
            onClick={() => setServers((n) => Math.min(5, n + 1))}
            disabled={servers === 5}
            className="h-9 w-9 rounded-full text-lg transition hover:bg-line/60 disabled:opacity-30"
            aria-label="Agregar un servidor"
          >
            +
          </button>
        </div>
        <span className="text-xs text-muted">cada uno atiende hasta 1 000 pet/s y tarda 50 ms sin carga</span>
        <button
          type="button"
          onClick={() => {
            setLoad(800);
            setServers(2);
          }}
          className="ml-auto h-9 rounded-full px-3 text-sm text-muted transition-colors hover:text-ink"
        >
          Reiniciar
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: C.request }} />
          con holgura
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: C.heavy }} />
          más del 80 % de uso
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: C.error }} />
          saturado
        </span>
      </div>
    </div>
  );
}

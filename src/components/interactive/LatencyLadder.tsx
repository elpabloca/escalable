"use client";

import { useState } from "react";
import { motion } from "motion/react";

type Kind = "cpu" | "disco" | "red";

// Valores aproximados y redondeados, basados en "Latency numbers every
// programmer should know" (Jeff Dean, actualizados por Colin Scott, 2020).
// Lo importante son los órdenes de magnitud, no el número exacto.
const ROWS: { label: string; ns: number; kind: Kind; note: string }[] = [
  { label: "Leer de la caché L1 del CPU", ns: 1, kind: "cpu", note: "Lo más rápido que existe para un programa." },
  { label: "Leer de la caché L2", ns: 4, kind: "cpu", note: "Cuatro veces más lento que L1, todavía instantáneo." },
  { label: "Leer de la memoria RAM", ns: 100, kind: "cpu", note: "Por eso Redis y las cachés en memoria son tan rápidos." },
  { label: "Comprimir 1 KB (Snappy)", ns: 2_000, kind: "cpu", note: "Comprimir suele valer la pena antes de enviar por red." },
  { label: "Leer 1 MB secuencial de RAM", ns: 3_000, kind: "cpu", note: "Leer en bloque es muchísimo más eficiente que saltar." },
  { label: "Enviar 1 KB por una red de 1 Gbps", ns: 10_000, kind: "red", note: "Solo el tiempo de poner los bytes en el cable." },
  { label: "Leer 4 KB al azar de un SSD", ns: 20_000, kind: "disco", note: "Unas 200 veces más lento que la RAM." },
  { label: "Leer 1 MB secuencial de un SSD", ns: 50_000, kind: "disco", note: "Por eso las bases de datos intentan leer secuencialmente." },
  { label: "Ida y vuelta dentro del mismo datacenter", ns: 500_000, kind: "red", note: "Cada llamada entre microservicios paga esto, como mínimo." },
  { label: "Leer 1 MB secuencial de un disco duro (HDD)", ns: 1_000_000, kind: "disco", note: "20 veces más lento que el SSD para lo mismo." },
  { label: "Búsqueda (seek) en un disco duro", ns: 2_000_000, kind: "disco", note: "La aguja física tiene que moverse." },
  { label: "Ida y vuelta Bogotá ↔ Virginia (us-east-1)", ns: 70_000_000, kind: "red", note: "Aproximado. La luz por fibra no va más rápido: por eso existen las CDN y las regiones." },
  { label: "Ida y vuelta California ↔ Países Bajos", ns: 150_000_000, kind: "red", note: "Cruzar el océano cuesta lo mismo que millones de lecturas de RAM." },
];

const KIND_COLOR: Record<Kind, string> = { cpu: "#2f5bff", disco: "#f59e0b", red: "#12b886" };
const KIND_LABEL: Record<Kind, string> = { cpu: "CPU y memoria", disco: "Disco", red: "Red" };

function formatReal(ns: number) {
  if (ns < 1_000) return `${ns} ns`;
  if (ns < 1_000_000) return `${+(ns / 1_000).toFixed(1)} µs`;
  return `${+(ns / 1_000_000).toFixed(1)} ms`;
}

/** Si 1 ns durara 1 segundo… */
function formatHuman(ns: number) {
  const s = ns;
  if (s < 60) return `${s} s`;
  if (s < 3_600) return `${+(s / 60).toFixed(1)} min`;
  if (s < 86_400) return `${+(s / 3_600).toFixed(1)} h`;
  if (s < 86_400 * 365) return `${+(s / 86_400).toFixed(1)} días`;
  return `${+(s / (86_400 * 365)).toFixed(1)} años`;
}

const MAX_LOG = Math.log10(ROWS[ROWS.length - 1].ns);

export default function LatencyLadder() {
  const [human, setHuman] = useState(false);
  const [open, setOpen] = useState<number | null>(null);

  return (
    <div className="not-prose my-10 rounded-3xl border border-line bg-panel p-5 sm:p-7">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-3 text-xs text-muted">
          {(Object.keys(KIND_COLOR) as Kind[]).map((k) => (
            <span key={k} className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-sm" style={{ background: KIND_COLOR[k] }} />
              {KIND_LABEL[k]}
            </span>
          ))}
        </div>
        <div className="flex rounded-full border border-line p-1 text-sm" role="group" aria-label="Unidades">
          <button
            onClick={() => setHuman(false)}
            className={`h-9 rounded-full px-4 transition ${!human ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}
          >
            Tiempo real
          </button>
          <button
            onClick={() => setHuman(true)}
            className={`h-9 rounded-full px-4 transition ${human ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}
          >
            Si 1 ns fuera 1 s
          </button>
        </div>
      </div>

      <ul className="mt-6 space-y-1.5">
        {ROWS.map((r, i) => {
          const pct = 6 + (Math.log10(r.ns) / MAX_LOG) * 94;
          const isOpen = open === i;
          return (
            <li key={r.label}>
              <button onClick={() => setOpen(isOpen ? null : i)} className="group block w-full rounded-xl px-2 py-1.5 text-left transition hover:bg-line/40" aria-expanded={isOpen}>
                <div className="flex items-baseline justify-between gap-3 text-sm">
                  <span className="text-ink/85">{r.label}</span>
                  <motion.span
                    key={human ? "h" : "r"}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="shrink-0 font-mono text-[13px] font-medium whitespace-nowrap tabular-nums"
                    style={{ color: KIND_COLOR[r.kind] }}
                  >
                    {human ? formatHuman(r.ns) : formatReal(r.ns)}
                  </motion.span>
                </div>
                <div className="mt-1.5 h-2 rounded-full bg-line/60">
                  <motion.div
                    className="h-2 rounded-full"
                    style={{ background: KIND_COLOR[r.kind] }}
                    initial={{ width: 0 }}
                    whileInView={{ width: `${pct}%` }}
                    viewport={{ once: true }}
                    transition={{ duration: 0.7, delay: i * 0.05, ease: "easeOut" }}
                  />
                </div>
                {isOpen && <p className="mt-2 text-sm text-muted">{r.note}</p>}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-4 text-xs text-muted">
        Escala logarítmica: cada tramo es 10 veces más que el anterior. Valores aproximados; toca una fila para ver por qué importa.
      </p>
    </div>
  );
}

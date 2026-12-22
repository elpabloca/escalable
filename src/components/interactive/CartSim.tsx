"use client";

// El problema del estado al escalar horizontalmente. Un load balancer reparte
// las peticiones en round robin entre tres servidores. Si el carrito se guarda
// en la memoria de cada servidor, la siguiente petición cae en otro servidor y
// el carrito "desaparece". Si se guarda en un Redis compartido, cualquier
// servidor ve el mismo carrito.

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { C, Db, Node, Person, Phone, Server } from "@/components/illustrations/shared";

type Mode = "memoria" | "redis";
type Action = "add" | "view";
type Last = { id: number; server: number; action: Action; shown: number; ok: boolean };
type State = { carts: number[]; redis: number; added: number; next: number; last: Last | null; id: number };

const SERVERS_Y = [56, 140, 224];
const SX = 232;
const LBX = 124;
const RX = 352;
const UX = 40;
const UY = 140;

function fresh(): State {
  return { carts: [0, 0, 0], redis: 0, added: 0, next: 0, last: null, id: 0 };
}

function run(s: State, mode: Mode, action: Action): State {
  const server = s.next;
  const carts = [...s.carts];
  let redis = s.redis;
  const added = action === "add" ? s.added + 1 : s.added;
  if (action === "add") {
    if (mode === "memoria") carts[server] += 1;
    else redis += 1;
  }
  const shown = mode === "memoria" ? carts[server] : redis;
  return { carts, redis, added, next: (server + 1) % 3, id: s.id + 1, last: { id: s.id + 1, server, action, shown, ok: shown === added } };
}

const plural = (n: number) => `${n} producto${n === 1 ? "" : "s"}`;

export default function CartSim() {
  const reduce = useReducedMotion();
  const [mode, setMode] = useState<Mode>("memoria");
  const [s, setS] = useState<State>(fresh);
  const last = s.last;

  const switchMode = (m: Mode) => {
    setMode(m);
    setS(fresh());
  };

  // Recorrido del paquete: usuario → LB → servidor (→ Redis) → de vuelta.
  let path: { x: number[]; y: number[] } | null = null;
  if (last) {
    const sy = SERVERS_Y[last.server];
    const go = { x: [UX + 18, LBX - 36, LBX + 36, SX - 34], y: [UY, UY, UY, sy] };
    const mid = mode === "redis" ? { x: [SX + 34, RX - 26, SX + 34], y: [sy, UY, sy] } : { x: [SX - 34], y: [sy] };
    path = { x: [...go.x, ...mid.x, LBX + 36, LBX - 36, UX + 18], y: [...go.y, ...mid.y, UY, UY, UY] };
  }
  const replyColor = last && !last.ok ? C.error : C.reply;

  return (
    <div className="not-prose my-10 rounded-3xl border border-line bg-panel p-5 sm:p-7">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-muted">¿Dónde se guarda el carrito?</span>
        <div className="flex rounded-full border border-line p-1 text-sm" role="group" aria-label="Dónde se guarda el carrito">
          {[
            { v: "memoria" as const, t: "En cada servidor" },
            { v: "redis" as const, t: "En Redis" },
          ].map((o) => (
            <button
              key={o.v}
              type="button"
              onClick={() => switchMode(o.v)}
              aria-pressed={mode === o.v}
              className={`h-9 rounded-full px-4 transition ${mode === o.v ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}
            >
              {o.t}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 400 280" className="mt-4 w-full" role="img" aria-label={`Carrito guardado ${mode === "memoria" ? "en la memoria de cada servidor" : "en Redis"}`}>
        {/* Conexiones */}
        <line x1={UX + 18} y1={UY} x2={LBX - 36} y2={UY} stroke="var(--line)" strokeWidth={2} />
        {SERVERS_Y.map((y) => (
          <path key={y} d={`M${LBX + 36} ${UY} C ${LBX + 70} ${UY}, ${SX - 70} ${y}, ${SX - 34} ${y}`} fill="none" stroke="var(--line)" strokeWidth={2} />
        ))}
        {mode === "redis" &&
          SERVERS_Y.map((y) => <path key={`r${y}`} d={`M${SX + 34} ${y} C ${SX + 60} ${y}, ${RX - 50} ${UY}, ${RX - 26} ${UY}`} fill="none" stroke="var(--line)" strokeWidth={2} />)}

        {/* Usuario */}
        <Phone x={UX} y={UY} s={1.1} />
        <Person x={UX} y={UY + 44} s={0.9} />
        <text x={UX} y={UY + 70} textAnchor="middle" fontSize={14} fill="var(--muted)">
          tú
        </text>

        <Node x={LBX} y={UY} w={72} h={48} title="Load" sub="balancer" />
        <text x={LBX} y={UY + 44} textAnchor="middle" fontSize={13} fill="var(--muted)">
          siguiente: S{s.next + 1}
        </text>

        {/* Servidores con su memoria */}
        {SERVERS_Y.map((y, i) => {
          const active = last?.server === i;
          return (
            <g key={i}>
              <Server x={SX} y={y} w={68} h={52} tone={active ? C.request : undefined} />
              <text x={SX} y={y - 33} textAnchor="middle" fontSize={14} fontWeight={600} fill="var(--ink)">
                Servidor {i + 1}
              </text>
              {mode === "memoria" && (
                <g>
                  <rect x={SX + 40} y={y - 12} width={64} height={24} rx={6} fill="color-mix(in oklab, #f59e0b 14%, var(--panel))" stroke={C.heavy} strokeOpacity={0.6} />
                  <text x={SX + 72} y={y + 4} textAnchor="middle" fontSize={14} fontWeight={600} className="fill-amber-700 dark:fill-amber-400">
                    🛒 {s.carts[i]}
                  </text>
                </g>
              )}
            </g>
          );
        })}
        {mode === "memoria" && (
          <text x={SX + 72} y={272} textAnchor="middle" fontSize={13} fill="var(--muted)">
            carrito en memoria
          </text>
        )}

        {/* Redis compartido */}
        {mode === "redis" && (
          <g>
            <Db x={RX} y={UY} value={`🛒 ${s.redis}`} />
            <text x={RX} y={UY + 42} textAnchor="middle" fontSize={14} fontWeight={600} fill="var(--ink)">
              Redis
            </text>
            <text x={RX} y={UY + 58} textAnchor="middle" fontSize={12} fill="var(--muted)">
              compartido
            </text>
          </g>
        )}

        {/* Petición viajando */}
        {last && path && !reduce && (
          <motion.circle
            key={last.id}
            r={6}
            stroke="var(--panel)"
            strokeWidth={1.5}
            initial={{ cx: path.x[0], cy: path.y[0], fill: C.request, opacity: 1 }}
            animate={{
              cx: path.x,
              cy: path.y,
              fill: path.x.map((_, i) => (i < path.x.length - 3 ? C.request : replyColor)),
              opacity: [...path.x.map(() => 1).slice(0, -1), 0],
            }}
            transition={{ duration: 1.6, ease: "linear" }}
          />
        )}
      </svg>

      {/* Lo que ve el usuario */}
      <div
        className="mt-3 rounded-xl px-4 py-3 text-sm"
        style={{
          background: !last ? "var(--paper)" : `color-mix(in oklab, ${last.ok ? C.reply : C.error} 12%, var(--panel))`,
        }}
        aria-live="polite"
      >
        {!last ? (
          <span className="text-muted">Agrega un producto y después mira tu carrito. Cada petición la atiende el siguiente servidor.</span>
        ) : (
          <span>
            <span className="text-muted">Te atendió el Servidor {last.server + 1}. </span>
            {last.ok ? (
              <strong className="text-emerald-700 dark:text-emerald-400">Tu carrito: {plural(last.shown)}.</strong>
            ) : (
              <strong className="text-red-700 dark:text-red-400">
                Tu carrito dice {plural(last.shown)}, pero agregaste {plural(s.added)}. ¿Dónde quedó lo demás?
              </strong>
            )}
          </span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => setS((p) => run(p, mode, "add"))} className="h-11 rounded-full bg-ink px-5 text-sm font-medium text-paper transition-opacity hover:opacity-90">
          + Agregar un producto
        </button>
        <button type="button" onClick={() => setS((p) => run(p, mode, "view"))} className="h-11 rounded-full border border-line px-5 text-sm font-medium transition-colors hover:bg-line/50">
          Ver mi carrito
        </button>
        <button type="button" onClick={() => setS(fresh())} className="h-11 rounded-full px-4 text-sm text-muted transition-colors hover:text-ink">
          Reiniciar
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: C.request }} />
          petición
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: C.reply }} />
          respuesta correcta
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: C.error }} />
          carrito equivocado
        </span>
      </div>
    </div>
  );
}

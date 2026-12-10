"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { floorBounds, iso, pts, sceneViewBox } from "./geometry";
import { drawPiece, type NodeKind, type NodeStatus } from "./pieces";

export type IsoNode = {
  id: string;
  kind: NodeKind;
  x: number;
  y: number;
  label?: string;
  status?: NodeStatus;
  scale?: number;
  /** Etiqueta corta de estado, p. ej. "CPU 100 %" */
  note?: string;
};

export type IsoEdge = {
  from: string;
  to: string;
  /** flow: paquetes viajando · idle: conexión sin tráfico · broken: caída · check: health check */
  state?: "flow" | "idle" | "broken" | "check";
  /** Muestra también respuestas (verde) viajando de vuelta. */
  reply?: boolean;
  packets?: number;
  heavy?: boolean;
};

const COLORS = {
  request: "#3b82f6",
  heavy: "#f97316",
  reply: "#22c55e",
  error: "#ef4444",
  check: "#06b6d4",
};

export default function IsoScene({
  nodes,
  edges = [],
  viewBox,
  frame,
  className = "",
  ariaLabel = "Diagrama isométrico de arquitectura",
}: {
  nodes: IsoNode[];
  edges?: IsoEdge[];
  viewBox?: string;
  /** Puntos que definen el piso y el encuadre (útil para que no salte entre pasos). */
  frame?: { x: number; y: number }[];
  className?: string;
  ariaLabel?: string;
}) {
  const reduce = useReducedMotion();
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const vb = viewBox ?? sceneViewBox(frame ?? nodes);
  const sorted = [...nodes].sort((a, b) => a.x + a.y - (b.x + b.y));

  return (
    <svg viewBox={vb} className={`block h-auto w-full ${className}`} role="img" aria-label={ariaLabel}>
      <Floor nodes={frame ?? nodes} />

      {/* Conexiones */}
      {edges.map((e) => {
        const a = byId.get(e.from);
        const b = byId.get(e.to);
        if (!a || !b) return null;
        const p = iso(a.x, a.y, 3);
        const q = iso(b.x, b.y, 3);
        const key = `${e.from}-${e.to}`;
        const state = e.state ?? "flow";
        const stroke = state === "broken" ? COLORS.error : state === "check" ? COLORS.check : "var(--iso-wire)";
        const n = e.packets ?? 3;
        const dur = 1.8;
        return (
          <g key={key}>
            <motion.line
              x1={p.x}
              y1={p.y}
              x2={q.x}
              y2={q.y}
              stroke={stroke}
              strokeWidth={state === "flow" ? 3 : 2}
              strokeLinecap="round"
              strokeDasharray={state === "flow" ? undefined : "6 7"}
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.5 }}
            />
            {state === "broken" && (
              <text x={(p.x + q.x) / 2} y={(p.y + q.y) / 2 + 5} textAnchor="middle" fontSize={16} fontWeight={700} fill={COLORS.error}>
                ✕
              </text>
            )}
            {!reduce &&
              state === "flow" &&
              Array.from({ length: n }).map((_, i) => (
                <motion.circle
                  key={`req-${i}`}
                  r={e.heavy && i === 0 ? 6.5 : 4.5}
                  fill={e.heavy && i === 0 ? COLORS.heavy : COLORS.request}
                  initial={{ cx: p.x, cy: p.y - 2, opacity: 0 }}
                  animate={{ cx: [p.x, q.x], cy: [p.y - 2, q.y - 2], opacity: [0, 1, 1, 0] }}
                  transition={{ duration: dur, delay: (i * dur) / n, repeat: Infinity, ease: "linear", opacity: { times: [0, 0.1, 0.9, 1], duration: dur, delay: (i * dur) / n, repeat: Infinity } }}
                />
              ))}
            {!reduce &&
              state === "flow" &&
              e.reply &&
              Array.from({ length: n }).map((_, i) => (
                <motion.circle
                  key={`rep-${i}`}
                  r={4}
                  fill={COLORS.reply}
                  initial={{ cx: q.x, cy: q.y + 4, opacity: 0 }}
                  animate={{ cx: [q.x, p.x], cy: [q.y + 4, p.y + 4], opacity: [0, 1, 1, 0] }}
                  transition={{ duration: dur, delay: (i * dur) / n + dur / (2 * n), repeat: Infinity, ease: "linear", opacity: { times: [0, 0.1, 0.9, 1], duration: dur, delay: (i * dur) / n + dur / (2 * n), repeat: Infinity } }}
                />
              ))}
            {!reduce && state === "check" && (
              <motion.circle
                r={3.5}
                fill={COLORS.check}
                animate={{ cx: [p.x, q.x, p.x], cy: [p.y, q.y, p.y] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "easeInOut" }}
              />
            )}
          </g>
        );
      })}

      {/* Piezas, de atrás hacia adelante */}
      <AnimatePresence>
        {sorted.map((n) => {
          const { el, height } = drawPiece({ kind: n.kind, cx: n.x, cy: n.y, status: n.status, scale: n.scale });
          const labelAt = iso(n.x, n.y, height + 22);
          const ground = iso(n.x, n.y, 0);
          return (
            <motion.g
              key={n.id}
              initial={{ opacity: 0, y: -24 }}
              animate={{ opacity: n.status === "down" ? 0.5 : 1, y: 0 }}
              exit={{ opacity: 0, y: -16 }}
              transition={{ type: "spring", stiffness: 260, damping: 24 }}
            >
              {n.status === "hot" && !reduce && (
                <motion.ellipse
                  cx={ground.x}
                  cy={ground.y}
                  rx={46}
                  ry={26}
                  fill="none"
                  stroke={COLORS.heavy}
                  strokeWidth={3}
                  animate={{ opacity: [0.9, 0.1, 0.9], scale: [0.9, 1.15, 0.9] }}
                  style={{ transformOrigin: `${ground.x}px ${ground.y}px` }}
                  transition={{ duration: 1.2, repeat: Infinity }}
                />
              )}
              {el}
              {n.label && <Label x={labelAt.x} y={labelAt.y} text={n.label} />}
              {n.note && (
                <Label
                  x={labelAt.x}
                  y={labelAt.y + 20}
                  text={n.note}
                  tone={n.status === "down" ? "error" : n.status === "hot" ? "warn" : "muted"}
                />
              )}
              {n.status === "down" && (
                <text x={ground.x} y={ground.y - height / 2} textAnchor="middle" fontSize={30} fontWeight={800} fill={COLORS.error}>
                  ✕
                </text>
              )}
            </motion.g>
          );
        })}
      </AnimatePresence>
    </svg>
  );
}

function Label({ x, y, text, tone = "default" }: { x: number; y: number; text: string; tone?: "default" | "muted" | "warn" | "error" }) {
  const w = text.length * 6.4 + 18;
  const bg = { default: "var(--iso-label)", muted: "var(--iso-label)", warn: "#f97316", error: "#ef4444" }[tone];
  const fg = { default: "var(--iso-label-ink)", muted: "var(--iso-muted)", warn: "#ffffff", error: "#ffffff" }[tone];
  return (
    <g>
      <rect x={x - w / 2} y={y - 11} width={w} height={20} rx={10} fill={bg} stroke="var(--iso-grid)" strokeWidth={tone === "default" || tone === "muted" ? 1 : 0} />
      <text x={x} y={y + 3} textAnchor="middle" fontSize={11} fontWeight={600} fill={fg} style={{ fontFamily: "var(--font-mono)" }}>
        {text}
      </text>
    </g>
  );
}

function Floor({ nodes }: { nodes: { x: number; y: number }[] }) {
  if (nodes.length === 0) return null;
  const { x0, x1, y0, y1 } = floorBounds(nodes);
  const lines = [];
  for (let x = Math.ceil(x0); x <= x1; x++) {
    const a = iso(x, y0);
    const b = iso(x, y1);
    lines.push(<line key={`x${x}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />);
  }
  for (let y = Math.ceil(y0); y <= y1; y++) {
    const a = iso(x0, y);
    const b = iso(x1, y);
    lines.push(<line key={`y${y}`} x1={a.x} y1={a.y} x2={b.x} y2={b.y} />);
  }
  return (
    <g>
      <polygon points={pts([iso(x0, y0), iso(x1, y0), iso(x1, y1), iso(x0, y1)])} fill="var(--iso-floor)" />
      <g stroke="var(--iso-grid)" strokeWidth={1}>
        {lines}
      </g>
    </g>
  );
}

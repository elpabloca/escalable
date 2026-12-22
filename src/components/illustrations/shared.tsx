"use client";

// Piezas de dibujo compartidas por las ilustraciones de las lecciones.
// Colores del sitio: azul = petición, naranja = pesada o lenta,
// verde = respuesta, rojo = error.

export const C = { request: "#3b82f6", heavy: "#f59e0b", reply: "#22c55e", error: "#ef4444" };

export function Figure({ caption, children }: { caption?: React.ReactNode; children: React.ReactNode }) {
  return (
    <figure className="not-prose my-10 rounded-3xl border border-line bg-panel p-5 sm:p-7">
      {children}
      {caption && <figcaption className="mt-4 text-sm leading-6 text-muted">{caption}</figcaption>}
    </figure>
  );
}

/** Persona sencilla: cabeza y hombros. */
export function Person({ x, y, s = 1, fill = "var(--iso-person)" }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={-7} r={4.5} fill={fill} />
      <path d="M-7 6c0-8 14-8 14 0Z" fill={fill} />
    </g>
  );
}

/** Servidor de rack. `tone` pinta el borde y las luces (p. ej. rojo si está saturado). */
export function Server({
  x,
  y,
  w = 56,
  h = 64,
  label,
  tone,
  labelSize = 12,
}: {
  x: number;
  y: number;
  w?: number;
  h?: number;
  label?: string;
  tone?: string;
  labelSize?: number;
}) {
  const rows = Math.max(1, Math.floor((h - 8) / 18));
  const pad = (h - rows * 18 + 6) / 2;
  return (
    <g>
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={8}
        fill={tone ? `color-mix(in oklab, ${tone} 10%, var(--panel))` : "var(--panel)"}
        stroke={tone ?? "var(--ink)"}
        strokeOpacity={tone ? 1 : 0.6}
        strokeWidth={tone ? 2 : 1.5}
      />
      {Array.from({ length: rows }, (_, i) => (
        <g key={i}>
          <rect x={x - w / 2 + 7} y={y - h / 2 + pad + i * 18} width={w - 14} height={12} rx={3} fill="var(--line)" />
          <circle cx={x + w / 2 - 13} cy={y - h / 2 + pad + 6 + i * 18} r={2} fill={tone ?? C.reply} />
        </g>
      ))}
      {label && (
        <text x={x} y={y + h / 2 + labelSize + 4} textAnchor="middle" fontSize={labelSize} fill="var(--muted)">
          {label}
        </text>
      )}
    </g>
  );
}

export function Node({ x, y, w, h = 40, title, sub, tone }: { x: number; y: number; w: number; h?: number; title: string; sub?: string; tone?: string }) {
  return (
    <g>
      <rect
        x={x - w / 2}
        y={y - h / 2}
        width={w}
        height={h}
        rx={10}
        fill={tone ? `color-mix(in oklab, ${tone} 12%, var(--panel))` : "var(--panel)"}
        stroke={tone ?? "var(--ink)"}
        strokeOpacity={tone ? 1 : 0.45}
        strokeWidth={tone ? 2 : 1.5}
      />
      <text x={x} y={sub ? y - 3 : y + 5} textAnchor="middle" fontSize={14} fontWeight={600} fill="var(--ink)">
        {title}
      </text>
      {sub && (
        <text x={x} y={y + 13} textAnchor="middle" fontSize={11.5} fill="var(--muted)">
          {sub}
        </text>
      )}
    </g>
  );
}


/** Base de datos: un cilindro verde. `s` escala todo el dibujo. */
export function Db({ x, y, s = 1, label, value }: { x: number; y: number; s?: number; label?: string; value?: React.ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <ellipse cx={0} cy={18} rx={22} ry={6} fill="#3dbb98" stroke="#1b6e58" />
      <rect x={-22} y={-18} width={44} height={36} fill="#3dbb98" />
      <line x1={-22} y1={-18} x2={-22} y2={18} stroke="#1b6e58" />
      <line x1={22} y1={-18} x2={22} y2={18} stroke="#1b6e58" />
      <ellipse cx={0} cy={-18} rx={22} ry={6} fill="#8ee6cc" stroke="#1b6e58" />
      {value !== undefined && (
        <text x={0} y={9} textAnchor="middle" fontSize={15} fontWeight={700} fill="white">
          {value}
        </text>
      )}
      {label && (
        <text x={0} y={42} textAnchor="middle" fontSize={13} fill="var(--muted)">
          {label}
        </text>
      )}
    </g>
  );
}

/** Teléfono pequeño de usuario. */
export function Phone({ x, y, s = 1, tone = "var(--ink)" }: { x: number; y: number; s?: number; tone?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <rect x={-11} y={-19} width={22} height={38} rx={5} fill="var(--panel)" stroke={tone} strokeOpacity={0.7} strokeWidth={1.8} />
      <rect x={-7.5} y={-14} width={15} height={24} rx={2} fill="color-mix(in oklab, #3b82f6 14%, var(--panel))" />
      <circle cx={0} cy={14.5} r={1.5} fill={tone} opacity={0.5} />
    </g>
  );
}

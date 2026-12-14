"use client";

// Piezas compartidas por las simulaciones de consistencia eventual y fuerte:
// el mismo contador de likes copiado en Bogotá, Virginia y Fráncfort, con los
// mismos controles, para que las dos se puedan comparar lado a lado.

export const COLORS = { request: "#3b82f6", reply: "#22c55e", error: "#ef4444" };
export const CITIES = ["Bogotá", "Virginia", "Fráncfort"] as const;
const X = [70, 200, 330];
const DB_Y = 104;
/** Fráncfort está más lejos que Virginia: lo que viaja hasta allá tarda más. */
export const DISTANCE = [0, 1, 1.8];
export const INITIAL = 41;

/** Posición de un paquete entre Bogotá y otra copia: recto hacia Virginia, en arco hacia Fráncfort. p = 0 en Bogotá, 1 en el destino. */
export function packetPos(to: 1 | 2, p: number) {
  if (to === 1) return { x: X[0] + 30 + (X[1] - 30 - (X[0] + 30)) * p, y: DB_Y };
  const [x0, y0, cx, cy, x1, y1] = [X[0], DB_Y - 32, 200, -14, X[2], DB_Y - 32];
  const q = 1 - p;
  return { x: q * q * x0 + 2 * q * p * cx + p * p * x1, y: q * q * y0 + 2 * q * p * cy + p * p * y1 };
}

export type Tone = "ok" | "old" | "wait" | "error";
export type Reader = { sub: string; tone: Tone };
export type Packet = { id: number; x: number; y: number; color: string };

const PILL: Record<Tone, { bg: string; text: string }> = {
  ok: { bg: "color-mix(in oklab, #22c55e 18%, var(--panel))", text: "fill-emerald-700 dark:fill-emerald-400" },
  old: { bg: "var(--line)", text: "fill-muted" },
  wait: { bg: "color-mix(in oklab, #3b82f6 16%, var(--panel))", text: "fill-blue-700 dark:fill-blue-400" },
  error: { bg: "color-mix(in oklab, #ef4444 18%, var(--panel))", text: "fill-red-700 dark:fill-red-400" },
};

export function Scene({ values, readers, packets, cut }: { values: readonly number[]; readers: Reader[]; packets: Packet[]; cut: boolean }) {
  const link = { stroke: cut ? COLORS.error : "var(--line)", strokeWidth: 2, strokeDasharray: cut ? "5 5" : undefined };
  return (
    <svg viewBox="0 0 400 262" className="w-full" role="img" aria-label={`Likes en ${CITIES.map((c, i) => `${c} ${values[i]}`).join(", ")}`}>
      {/* Enlaces de réplica */}
      <line x1={X[0] + 30} y1={DB_Y} x2={X[1] - 30} y2={DB_Y} {...link} />
      <path d={`M${X[0]} ${DB_Y - 32} Q 200 -14 ${X[2]} ${DB_Y - 32}`} fill="none" {...link} />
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
        const r = readers[i];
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
              {values[i]}
            </text>
            {/* Lo que ve quien lee en esa ciudad */}
            <g transform={`translate(${X[i]} 212)`}>
              <circle cx={-34} cy={-6} r={5} fill="var(--iso-person)" />
              <path d="M-42 8c0-8 16-8 16 0Z" fill="var(--iso-person)" />
              <rect x={-22} y={-14} width={64} height={24} rx={12} fill={PILL[r.tone].bg} />
              <text x={10} y={3} textAnchor="middle" fontSize={13} fontWeight={600} className={PILL[r.tone].text}>
                ve {values[i]}
              </text>
              <text x={0} y={30} textAnchor="middle" fontSize={11} fill="var(--muted)">
                {r.sub}
              </text>
            </g>
          </g>
        );
      })}

      {packets.map((pk) => (
        <circle key={pk.id} cx={pk.x} cy={pk.y} r={6} fill={pk.color} stroke="var(--panel)" strokeWidth={1.5} />
      ))}
    </svg>
  );
}

export function Controls({
  onLike,
  cut,
  onToggleCut,
  onReset,
  delay,
  onDelay,
}: {
  onLike: () => void;
  cut: boolean;
  onToggleCut: () => void;
  onReset: () => void;
  delay: number;
  onDelay: (d: number) => void;
}) {
  return (
    <>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" onClick={onLike} className="h-11 rounded-full bg-ink px-5 text-sm font-medium text-paper transition-opacity hover:opacity-90">
          ♥ Dar like en Bogotá
        </button>
        <button
          type="button"
          onClick={onToggleCut}
          aria-pressed={cut}
          className={`h-11 rounded-full border px-5 text-sm font-medium transition-colors ${cut ? "border-red-500/60 bg-red-500/10 text-red-700 dark:text-red-400" : "border-line hover:bg-line/50"}`}
        >
          {cut ? "Reconectar la red" : "Cortar la red"}
        </button>
        <button type="button" onClick={onReset} className="h-11 rounded-full px-4 text-sm text-muted transition-colors hover:text-ink">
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
          onChange={(e) => onDelay(Number(e.target.value))}
          className="mt-1 w-full accent-[var(--accent)]"
        />
      </label>
    </>
  );
}

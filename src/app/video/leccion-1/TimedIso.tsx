// Versión de IsoScene animada por `t` (segundos) en vez de motion, para poder
// grabarla cuadro a cuadro de forma determinista.

import { floorBounds, iso, pts, sceneViewBox } from "@/components/iso/geometry";
import { drawPiece } from "@/components/iso/pieces";
import type { IsoEdge, IsoNode } from "@/components/iso/IsoScene";

const COLORS = { request: "#3b82f6", heavy: "#f97316", reply: "#22c55e" };
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);

/** `since[id]`: segundo en que apareció cada nodo/arista (para la entrada). */
export default function TimedIso({
  t,
  nodes,
  edges,
  frame,
  since,
}: {
  t: number;
  nodes: IsoNode[];
  edges: IsoEdge[];
  frame: IsoNode[];
  since: (id: string) => number;
}) {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  const sorted = [...nodes].sort((a, b) => a.x + a.y - (b.x + b.y));
  return (
    <svg viewBox={sceneViewBox(frame)} className="block h-auto w-full">
      <Floor nodes={frame} />
      {edges.map((e) => {
        const a = byId.get(e.from);
        const b = byId.get(e.to);
        if (!a || !b) return null;
        const p = iso(a.x, a.y, 3);
        const q = iso(b.x, b.y, 3);
        const key = `${e.from}-${e.to}`;
        const k = easeOut((t - since(key)) / 0.5);
        const n = e.packets ?? 3;
        const dur = 1.8;
        const tt = t - since(key) - 0.3;
        const dots = [];
        if (tt > 0) {
          for (let i = 0; i < n; i++) {
            const ph = (((tt - (i * dur) / n) / dur) % 1 + 1) % 1;
            if (tt < (i * dur) / n) continue;
            const o = ph < 0.1 ? ph / 0.1 : ph > 0.9 ? (1 - ph) / 0.1 : 1;
            const big = e.heavy && i === 0;
            dots.push(<circle key={`r${i}`} cx={p.x + (q.x - p.x) * ph} cy={p.y - 2 + (q.y - p.y) * ph} r={big ? 6.5 : 4.5} fill={big ? COLORS.heavy : COLORS.request} opacity={o} />);
            if (e.reply) {
              const off = dur / (2 * n);
              if (tt < (i * dur) / n + off) continue;
              const ph2 = (((tt - (i * dur) / n - off) / dur) % 1 + 1) % 1;
              const o2 = ph2 < 0.1 ? ph2 / 0.1 : ph2 > 0.9 ? (1 - ph2) / 0.1 : 1;
              dots.push(<circle key={`p${i}`} cx={q.x + (p.x - q.x) * ph2} cy={q.y + 4 + (p.y - q.y) * ph2} r={4} fill={COLORS.reply} opacity={o2} />);
            }
          }
        }
        return (
          <g key={key}>
            <line x1={p.x} y1={p.y} x2={p.x + (q.x - p.x) * k} y2={p.y + (q.y - p.y) * k} stroke="var(--iso-wire)" strokeWidth={3} strokeLinecap="round" opacity={k} />
            {dots}
          </g>
        );
      })}
      {sorted.map((n) => {
        const { el, height } = drawPiece({ kind: n.kind, cx: n.x, cy: n.y, status: n.status });
        const labelAt = iso(n.x, n.y, height + 22);
        const ground = iso(n.x, n.y, 0);
        const k = easeOut((t - since(n.id)) / 0.45);
        const hot = n.status === "hot" ? 0.5 + 0.5 * Math.cos((t * 2 * Math.PI) / 1.2) : 0;
        return (
          <g key={n.id} opacity={k} transform={`translate(0 ${(1 - k) * -24})`}>
            {n.status === "hot" && (
              <ellipse cx={ground.x} cy={ground.y} rx={46 * (0.9 + 0.25 * (1 - hot))} ry={26 * (0.9 + 0.25 * (1 - hot))} fill="none" stroke={COLORS.heavy} strokeWidth={3} opacity={0.1 + 0.8 * hot} />
            )}
            {el}
            {n.label && <Label x={labelAt.x} y={labelAt.y} text={n.label} />}
            {n.note && <Label x={labelAt.x} y={labelAt.y + 30} text={n.note} warn />}
          </g>
        );
      })}
    </svg>
  );
}

function Label({ x, y, text, warn }: { x: number; y: number; text: string; warn?: boolean }) {
  const w = text.length * 9.8 + 22;
  return (
    <g>
      <rect x={x - w / 2} y={y - 14} width={w} height={27} rx={13.5} fill={warn ? "#f97316" : "#ffffff"} stroke="#e6e6df" strokeWidth={warn ? 0 : 1} />
      <text x={x} y={y + 5.5} textAnchor="middle" fontSize={16} fontWeight={700} fill={warn ? "#ffffff" : "#111318"} style={{ fontFamily: "var(--font-jetbrains-mono)" }}>
        {text}
      </text>
    </g>
  );
}

function Floor({ nodes }: { nodes: { x: number; y: number }[] }) {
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

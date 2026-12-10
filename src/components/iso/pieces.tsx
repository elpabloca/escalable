// Piezas isométricas en SVG. Cada pieza se dibuja con su centro en (cx, cy)
// en coordenadas de grilla y devuelve también la altura para ubicar etiquetas.

import { boxFaces, ellipseRadii, iso, pts } from "./geometry";

export type NodeKind = "user" | "server" | "lb" | "db" | "cache" | "queue";
export type NodeStatus = "ok" | "hot" | "down";

type Shades = { top: string; left: string; right: string; line: string };

const SHADES: Record<Exclude<NodeKind, "user">, Shades> = {
  server: { top: "#f4f6fb", left: "#d3daea", right: "#aab6cf", line: "#8a97b3" },
  lb: { top: "#8db8ff", left: "#4c86f5", right: "#2d63d6", line: "#1d4fb8" },
  db: { top: "#8ee6cc", left: "#3dbb98", right: "#258d71", line: "#1b6e58" },
  cache: { top: "#ffc49e", left: "#ff8a4f", right: "#e0612a", line: "#b84a1c" },
  queue: { top: "#d9c9ff", left: "#a98af5", right: "#7d5fd6", line: "#5f45b0" },
};

const LED: Record<NodeStatus, string> = { ok: "#22c55e", hot: "#f97316", down: "#ef4444" };

function Box({ gx, gy, w, d, h, s }: { gx: number; gy: number; w: number; d: number; h: number; s: Shades }) {
  const f = boxFaces(gx, gy, w, d, h);
  return (
    <g strokeLinejoin="round">
      <polygon points={pts(f.left)} fill={s.left} stroke={s.line} strokeWidth={1} />
      <polygon points={pts(f.right)} fill={s.right} stroke={s.line} strokeWidth={1} />
      <polygon points={pts(f.top)} fill={s.top} stroke={s.line} strokeWidth={1} />
    </g>
  );
}

/** Sombra suave en el suelo. */
function Shadow({ cx, cy, r }: { cx: number; cy: number; r: number }) {
  const c = iso(cx + 0.15, cy + 0.15);
  const { rx, ry } = ellipseRadii(r);
  return <ellipse cx={c.x} cy={c.y} rx={rx} ry={ry} fill="var(--iso-shadow)" />;
}

export function drawPiece({
  kind,
  cx,
  cy,
  status = "ok",
  scale = 1,
}: {
  kind: NodeKind;
  cx: number;
  cy: number;
  status?: NodeStatus;
  scale?: number;
}): { el: React.ReactNode; height: number } {
  switch (kind) {
    case "server": {
      const w = 0.95 * scale;
      const h = 70 * scale;
      const gx = cx - w / 2;
      const gy = cy - w / 2;
      const s = SHADES.server;
      // ranuras en la cara frontal izquierda
      const slots = [0.25, 0.45, 0.65].map((k) => {
        const a = iso(gx + 0.15 * w, gy + w, h * k);
        const b = iso(gx + 0.85 * w, gy + w, h * k);
        return <line key={k} x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={s.line} strokeWidth={2} strokeLinecap="round" />;
      });
      const led = iso(gx + w, gy + w * 0.3, h * 0.82);
      return {
        height: h,
        el: (
          <g>
            <Shadow cx={cx} cy={cy} r={0.75 * scale} />
            <Box gx={gx} gy={gy} w={w} d={w} h={h} s={s} />
            {slots}
            <circle cx={led.x} cy={led.y} r={3.5} fill={LED[status]} />
          </g>
        ),
      };
    }
    case "lb": {
      const w = 1.5;
      const d = 1.1;
      const h = 26;
      const gx = cx - w / 2;
      const gy = cy - d / 2;
      // flecha que se abre en tres sobre la tapa
      const o = iso(cx - 0.45, cy, h);
      const m = iso(cx - 0.05, cy, h);
      const ends = [-0.35, 0, 0.35].map((dy) => iso(cx + 0.5, cy + dy, h));
      return {
        height: h,
        el: (
          <g>
            <Shadow cx={cx} cy={cy} r={0.85} />
            <Box gx={gx} gy={gy} w={w} d={d} h={h} s={SHADES.lb} />
            <g stroke="#ffffff" strokeWidth={2.2} strokeLinecap="round" fill="none">
              <line x1={o.x} y1={o.y} x2={m.x} y2={m.y} />
              {ends.map((e, i) => (
                <line key={i} x1={m.x} y1={m.y} x2={e.x} y2={e.y} />
              ))}
            </g>
          </g>
        ),
      };
    }
    case "cache": {
      const w = 0.95;
      const h = 32;
      const t = iso(cx, cy, h);
      return {
        height: h,
        el: (
          <g>
            <Shadow cx={cx} cy={cy} r={0.6} />
            <Box gx={cx - w / 2} gy={cy - w / 2} w={w} d={w} h={h} s={SHADES.cache} />
            <path
              d={`M${t.x + 2} ${t.y - 9} L${t.x - 5} ${t.y + 1} L${t.x} ${t.y + 1} L${t.x - 3} ${t.y + 9} L${t.x + 6} ${t.y - 2} L${t.x + 1} ${t.y - 2} Z`}
              fill="#ffffff"
            />
          </g>
        ),
      };
    }
    case "queue": {
      const s = SHADES.queue;
      return {
        height: 22,
        el: (
          <g>
            <Shadow cx={cx} cy={cy} r={0.9} />
            {[-0.6, 0, 0.6].map((dx) => (
              <Box key={dx} gx={cx + dx - 0.25} gy={cy - 0.3} w={0.5} d={0.6} h={22} s={s} />
            ))}
          </g>
        ),
      };
    }
    case "db": {
      const r = 0.55;
      const h = 58;
      const { rx, ry } = ellipseRadii(r);
      const base = iso(cx, cy, 0);
      const top = iso(cx, cy, h);
      const s = SHADES.db;
      const band = (z: number) => {
        const c = iso(cx, cy, z);
        return <path key={z} d={`M${c.x - rx} ${c.y} A${rx} ${ry} 0 0 0 ${c.x + rx} ${c.y}`} fill="none" stroke={s.line} strokeWidth={1.5} />;
      };
      return {
        height: h,
        el: (
          <g>
            <Shadow cx={cx} cy={cy} r={0.7} />
            <defs>
              <linearGradient id="db-body" x1="0" x2="1">
                <stop offset="0" stopColor={s.left} />
                <stop offset="1" stopColor={s.right} />
              </linearGradient>
            </defs>
            <path
              d={`M${top.x - rx} ${top.y} L${base.x - rx} ${base.y} A${rx} ${ry} 0 0 0 ${base.x + rx} ${base.y} L${top.x + rx} ${top.y} Z`}
              fill="url(#db-body)"
              stroke={s.line}
            />
            {band(h * 0.33)}
            {band(h * 0.66)}
            <ellipse cx={top.x} cy={top.y} rx={rx} ry={ry} fill={s.top} stroke={s.line} />
          </g>
        ),
      };
    }
    case "user": {
      const p = iso(cx, cy, 0);
      return {
        height: 44,
        el: (
          <g>
            <Shadow cx={cx} cy={cy} r={0.35} />
            <path
              d={`M${p.x - 11} ${p.y - 2} Q${p.x - 11} ${p.y - 28} ${p.x} ${p.y - 28} Q${p.x + 11} ${p.y - 28} ${p.x + 11} ${p.y - 2} Z`}
              fill="var(--iso-person)"
            />
            <circle cx={p.x} cy={p.y - 37} r={8} fill="var(--iso-person)" />
          </g>
        ),
      };
    }
  }
}

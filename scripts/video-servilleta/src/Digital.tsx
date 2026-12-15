// "Dibujar mientras se enseña", versión digital: lienzo oscuro con cuadrícula,
// trazos vectoriales con brillo que se dibujan solos (con la punta del lápiz
// encendida), texto que se teclea y paquetes de datos que viajan por los cables.
import React from "react";
import { AbsoluteFill, continueRender, delayRender, interpolate, Easing, staticFile, useCurrentFrame } from "remotion";

export const DURATION_D = 900;

const BG = "#090c13";
const GRID = "#151b28";
const INK = "#e8ecf4";
const MUTED = "#7d869c";
const BLUE = "#4d7cff";
const ORANGE = "#ff9a1f";
const RED = "#ff4d5e";
const GREEN = "#22d3a0";

const h = delayRender("fuentes");
Promise.all([
  new FontFace("Archivo", `url(${staticFile("archivo.woff2")})`, { weight: "100 900", stretch: "62% 125%" }).load(),
  new FontFace("JBM", `url(${staticFile("jbm.woff2")})`, { weight: "600" }).load(),
]).then((fs) => {
  fs.forEach((f) => document.fonts.add(f));
  continueRender(h);
});

const C = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = Easing.inOut(Easing.cubic);

// ---------- geometría de caminos ----------
const cache = new Map<string, SVGPathElement>();
function measure(d: string) {
  let p = cache.get(d);
  if (!p) {
    p = document.createElementNS("http://www.w3.org/2000/svg", "path");
    p.setAttribute("d", d);
    cache.set(d, p);
  }
  return p;
}
function pointAt(d: string, k: number) {
  const p = measure(d);
  const L = p.getTotalLength();
  return p.getPointAtLength(Math.max(0, Math.min(1, k)) * L);
}
const circ = (x: number, y: number, r: number) => `M${x - r} ${y} a${r} ${r} 0 1 0 ${2 * r} 0 a${r} ${r} 0 1 0 ${-2 * r} 0`;
const rrect = (x: number, y: number, w: number, hh: number, r = 18) =>
  `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + hh - r} Q${x + w} ${y + hh} ${x + w - r} ${y + hh} H${x + r} Q${x} ${y + hh} ${x} ${y + hh - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;
const ln = (x1: number, y1: number, x2: number, y2: number) => `M${x1} ${y1} L${x2} ${y2}`;
const ell = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy} a${rx} ${ry} 0 1 0 ${2 * rx} 0 a${rx} ${ry} 0 1 0 ${-2 * rx} 0`;
const halfEll = (cx: number, cy: number, rx: number, ry: number) => `M${cx - rx} ${cy} a${rx} ${ry} 0 0 0 ${2 * rx} 0`;

// ---------- primitivas animadas ----------
/** Uno o varios caminos que se dibujan en orden entre `from` y `to`, con la punta encendida. */
function Draw({ ds, from, to, color = INK, width = 5, fill }: { ds: string[]; from: number; to: number; color?: string; width?: number; fill?: string }) {
  const f = useCurrentFrame();
  if (f < from) return null;
  const p = interpolate(f, [from, to], [0, 1], { ...C, easing: ease });
  const n = ds.length;
  const active = Math.min(n - 1, Math.floor(p * n));
  const fillK = fill ? interpolate(f, [to - 4, to + 8], [0, 1], C) : 0;
  return (
    <g>
      {fill && <path d={ds[0]} fill={fill} opacity={0.22 * fillK} />}
      <g filter="url(#glow)">
        {ds.map((d, i) => {
          const k = Math.max(0, Math.min(1, p * n - i));
          return <path key={i} d={d} stroke={color} strokeWidth={width} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />;
        })}
      </g>
      {p > 0 && p < 1 && (() => {
        const k = p * n - active;
        const pt = pointAt(ds[active], k);
        return (
          <g>
            <circle cx={pt.x} cy={pt.y} r={16} fill={color} opacity={0.35} filter="url(#blur)" />
            <circle cx={pt.x} cy={pt.y} r={6} fill="#fff" />
          </g>
        );
      })()}
    </g>
  );
}

/** Texto que se teclea con cursor de bloque. */
function Type({ text, x, y, size = 64, color = INK, from, cps = 28, anchor = "middle", mono = false, weight = 800, stretch = 110 }: { text: string; x: number; y: number; size?: number; color?: string; from: number; cps?: number; anchor?: "start" | "middle" | "end"; mono?: boolean; weight?: number; stretch?: number }) {
  const f = useCurrentFrame();
  if (f < from) return null;
  const chars = Array.from(text);
  const n = Math.min(chars.length, Math.floor(((f - from) / 30) * cps) + 1);
  const typing = n < chars.length;
  const blink = typing || Math.floor((f - from) / 8) % 2 === 0;
  const showCursor = f - from < (chars.length / cps) * 30 + 20 && blink;
  return (
    <text x={x} y={y} fontFamily={mono ? "JBM" : "Archivo"} fontWeight={mono ? 600 : weight} fontStretch={`${stretch}%`} fontSize={size} fill={color} textAnchor={anchor} letterSpacing={mono ? 0 : -0.5}>
      {chars.map((c, i) => (
        <tspan key={i} opacity={i < n ? 1 : 0}>
          {c}
        </tspan>
      ))}
      {showCursor && <tspan fill={color} opacity={0.9}>▍</tspan>}
    </text>
  );
}

/** Paquetes de datos viajando por un cable (después de dibujarlo). */
function Flow({ d, from, color = BLUE, n = 3, dur = 36, r = 7, until = 99999 }: { d: string; from: number; color?: string; n?: number; dur?: number; r?: number; until?: number }) {
  const f = useCurrentFrame();
  if (f < from || f > until) return null;
  return (
    <g filter="url(#glow)">
      {Array.from({ length: n }).map((_, i) => {
        const t = (f - from - (i * dur) / n) / dur;
        if (t < 0) return null;
        const k = t % 1;
        const pt = pointAt(d, k);
        const o = k < 0.1 ? k / 0.1 : k > 0.9 ? (1 - k) / 0.1 : 1;
        return <circle key={i} cx={pt.x} cy={pt.y} r={r} fill={color} opacity={o} />;
      })}
    </g>
  );
}

function Badge({ x, y, text, color, from }: { x: number; y: number; text: string; color: string; from: number }) {
  const f = useCurrentFrame();
  if (f < from) return null;
  const k = interpolate(f, [from, from + 8], [0, 1], { ...C, easing: Easing.out(Easing.back(2)) });
  const w = text.length * 22 + 40;
  return (
    <g transform={`translate(${x} ${y}) scale(${k})`}>
      <rect x={-w / 2} y={-30} width={w} height={56} rx={28} fill={color} />
      <text x={0} y={9} textAnchor="middle" fontFamily="JBM" fontWeight={600} fontSize={30} fill="#0b0e14">
        {text}
      </text>
    </g>
  );
}

// ---------- piezas ----------
const person = (x: number, y: number, s = 1) => [circ(x, y - 60 * s, 30 * s), `M${x - 46 * s} ${y + 40 * s} C${x - 46 * s} ${y - 20 * s}, ${x + 46 * s} ${y - 20 * s}, ${x + 46 * s} ${y + 40 * s}`];
const server = (x: number, y: number, w = 170, hh = 220) => [
  rrect(x, y, w, hh),
  ln(x + 28, y + hh * 0.28, x + w - 28, y + hh * 0.28),
  ln(x + 28, y + hh * 0.46, x + w - 28, y + hh * 0.46),
  ln(x + 28, y + hh * 0.64, x + w - 28, y + hh * 0.64),
  circ(x + w - 36, y + hh - 30, 9),
];
const db = (cx: number, cy: number, w = 180, hh = 220) => {
  const rx = w / 2, ry = w * 0.16;
  return [ell(cx, cy - hh / 2, rx, ry), ln(cx - rx, cy - hh / 2, cx - rx, cy + hh / 2), ln(cx + rx, cy - hh / 2, cx + rx, cy + hh / 2), halfEll(cx, cy, rx, ry), halfEll(cx, cy + hh / 2, rx, ry)];
};
const arrowDs = (x1: number, y1: number, x2: number, y2: number) => {
  const a = Math.atan2(y2 - y1, x2 - x1), L = 24;
  return [ln(x1, y1, x2, y2), `M${x2 - L * Math.cos(a - 0.5)} ${y2 - L * Math.sin(a - 0.5)} L${x2} ${y2} L${x2 - L * Math.cos(a + 0.5)} ${y2 - L * Math.sin(a + 0.5)}`];
};

// ---------- cámara: un solo lienzo, la cámara baja de una escena a otra ----------
const S = { hook: 0, app: 96, crash: 246, redesign: 426, ask: 606, end: 786 };
const STOPS = [0, S.app, S.redesign, S.ask, S.end];
function camY(f: number) {
  // cada escena vive 1920 px más abajo en el lienzo
  let y = 0;
  for (let i = 1; i < STOPS.length; i++) y += 1920 * interpolate(f, [STOPS[i] - 12, STOPS[i] + 6], [0, 1], { ...C, easing: Easing.inOut(Easing.cubic) });
  return y;
}

function Grid({ cy }: { cy: number }) {
  return (
    <>
      <defs>
        <pattern id="g" width="60" height="60" patternUnits="userSpaceOnUse" patternTransform={`translate(0 ${-cy % 60})`}>
          <path d="M60 0 H0 V60" fill="none" stroke={GRID} strokeWidth="1.5" />
          <circle cx="0" cy="0" r="2.4" fill="#222a3b" />
        </pattern>
        <radialGradient id="vig" cx="50%" cy="42%" r="75%">
          <stop offset="55%" stopColor="#000" stopOpacity="0" />
          <stop offset="100%" stopColor="#000" stopOpacity="0.65" />
        </radialGradient>
        <filter id="glow" filterUnits="userSpaceOnUse" x="-300" y="-300" width="1680" height="2520">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <filter id="blur" filterUnits="userSpaceOnUse" x="-300" y="-300" width="1680" height="2520">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
      <rect width="1080" height="1920" fill={BG} />
      <rect width="1080" height="1920" fill="url(#g)" />
    </>
  );
}

// ---------- escenas (coordenadas locales de 1080x1920) ----------
function Hook() {
  const f = useCurrentFrame();
  const g = f > 34 && f < 44 ? Math.sin(f * 7) * 10 : 0;
  return (
    <g>
      <Type text="// pregunta de entrevista" x={540} y={520} size={36} color={MUTED} mono from={0} cps={60} />
      <Type text="¿Por qué tu app" x={540} y={680} size={104} from={4} cps={50} />
      <Type text="se cae con" x={540} y={810} size={104} from={14} cps={50} />
      <g transform={`translate(${g} 0)`}>
        <text x={540 - g * 0.6} y={985} textAnchor="middle" fontFamily="Archivo" fontWeight={900} fontStretch="125%" fontSize={150} fill={BLUE} opacity={f > 34 && f < 44 ? 0.7 : 0}>
          100 M
        </text>
        <Type text="100 M" x={540} y={985} size={150} color={RED} from={26} cps={30} weight={900} stretch={125} />
      </g>
      <Type text="de usuarios?" x={540} y={1110} size={104} from={36} cps={50} />
      <Draw ds={[ln(250, 1160, 830, 1160)]} from={50} to={62} color={RED} width={8} />
    </g>
  );
}

function App() {
  const f = useCurrentFrame();
  const a = S.app, c = S.crash;
  const crash = f >= c;
  const hot = f >= c + 90;
  const shake = f > c + 90 && f < c + 120 ? Math.sin(f * 2.1) * 10 : 0;
  const crowd: [number, number][] = [[80, 720], [320, 720], [70, 905], [335, 905], [110, 1080], [290, 1080]];
  const w1 = ln(275, 800, 415, 800), w2 = ln(625, 800, 760, 800);
  return (
    <g>
      <Type text="una app con" x={540} y={410} size={72} color={MUTED} from={a + 4} cps={40} />
      {!crash ? (
        <Type text="100 usuarios" x={540} y={530} size={110} color={GREEN} from={a + 12} cps={34} weight={900} />
      ) : (
        <Type text="100 millones" x={540} y={530} size={110} color={RED} from={c} cps={40} weight={900} />
      )}
      <Draw ds={person(200, 820)} from={a + 20} to={a + 38} />
      <Type text="tú" x={200} y={950} size={36} color={MUTED} mono from={a + 38} />
      <Draw ds={arrowDs(275, 800, 415, 800)} from={a + 40} to={a + 50} color={MUTED} width={4} />
      <g transform={`translate(${shake} 0)`}>
        <Draw ds={server(440, 690)} from={a + 50} to={a + 72} color={hot ? RED : INK} fill={hot ? RED : undefined} />
        {hot && <Badge x={525} y={650} text="CPU 100 %" color={RED} from={c + 90} />}
      </g>
      <Type text="servidor" x={525} y={960} size={36} color={MUTED} mono from={a + 70} />
      <Draw ds={arrowDs(625, 800, 760, 800)} from={a + 74} to={a + 84} color={MUTED} width={4} />
      <Draw ds={db(870, 800)} from={a + 82} to={a + 104} color={GREEN} />
      <Type text="base de datos" x={870} y={970} size={36} color={MUTED} mono from={a + 102} />
      <Flow d={w1} from={a + 52} until={c + 20} />
      <Flow d={w2} from={a + 86} n={2} until={c + 20} />
      {!crash && <Type text="✓ con esto basta" x={540} y={1210} size={76} color={GREEN} from={a + 110} cps={30} />}
      {crash && (
        <>
          {crowd.map(([x, y], i) => (
            <Draw key={i} ds={person(x, y, 0.6)} from={c + 24 + i * 5} to={c + 34 + i * 5} width={4} />
          ))}
          <Flow d={w1} from={c + 50} n={9} dur={22} color={ORANGE} r={8} />
          <Flow d={w2} from={c + 60} n={6} dur={22} color={ORANGE} r={8} />
          {hot && <Type text="✕ se cae" x={540} y={1210} size={96} color={RED} from={c + 100} cps={20} weight={900} />}
        </>
      )}
    </g>
  );
}

function Redesign() {
  const t = S.redesign;
  const users: [number, number][] = [[120, 720], [120, 900], [120, 1080]];
  const ys = [600, 830, 1060];
  return (
    <g>
      <Type text="mismos requisitos," x={540} y={400} size={72} color={MUTED} from={t + 4} cps={40} />
      <Type text="otro diseño" x={540} y={515} size={110} color={BLUE} from={t + 16} cps={30} weight={900} />
      {users.map(([x, y], i) => (
        <Draw key={i} ds={person(x, y, 0.6)} from={t + 24 + i * 4} to={t + 34 + i * 4} width={4} />
      ))}
      <Draw ds={arrowDs(185, 880, 280, 880)} from={t + 38} to={t + 44} color={MUTED} width={4} />
      <Draw ds={[rrect(290, 815, 130, 130), ln(310, 880, 400, 880), ln(355, 840, 355, 920)]} from={t + 42} to={t + 60} color={BLUE} fill={BLUE} />
      <Type text="load balancer" x={355} y={995} size={30} color={BLUE} mono from={t + 58} cps={60} />
      {ys.map((y, i) => (
        <React.Fragment key={i}>
          <Draw ds={arrowDs(425, 880, 515, y + 5)} from={t + 62 + i * 6} to={t + 68 + i * 6} color={MUTED} width={4} />
          <Draw ds={server(525, y - 70, 120, 150)} from={t + 66 + i * 6} to={t + 82 + i * 6} width={4} />
          <Flow d={ln(425, 880, 515, y + 5)} from={t + 90} n={2} dur={30} />
        </React.Fragment>
      ))}
      <Draw ds={arrowDs(655, 600, 775, 600)} from={t + 90} to={t + 96} color={MUTED} width={4} />
      <Draw ds={[rrect(785, 535, 150, 120), `M865 560 L840 600 H870 L850 635`]} from={t + 94} to={t + 110} color={ORANGE} fill={ORANGE} />
      <Type text="caché" x={860} y={700} size={30} color={ORANGE} mono from={t + 108} />
      <Draw ds={arrowDs(655, 1060, 775, 1000)} from={t + 110} to={t + 116} color={MUTED} width={4} />
      <Draw ds={db(870, 980, 140, 170)} from={t + 114} to={t + 132} color={GREEN} />
      <Type text="BD" x={870} y={1110} size={30} color={GREEN} mono from={t + 130} />
      <Draw ds={[ln(870, 1130, 870, 1215)]} from={t + 134} to={t + 140} color={MUTED} width={4} />
      <Draw ds={db(870, 1320, 120, 140)} from={t + 138} to={t + 154} color={GREEN} width={4} />
      <Type text="réplica" x={870} y={1440} size={30} color={GREEN} mono from={t + 152} />
      <Flow d={ln(655, 600, 775, 600)} from={t + 112} n={2} dur={30} color={ORANGE} />
      <Flow d={ln(870, 1130, 870, 1215)} from={t + 156} n={2} dur={30} color={GREEN} />
    </g>
  );
}

function Ask() {
  const t = S.ask;
  const qs = ["¿cuántos usuarios?", "¿se lee más de lo que se escribe?", "¿peor un dato viejo o un error?"];
  return (
    <g>
      <Type text="en la entrevista, lo primero" x={540} y={440} size={64} color={MUTED} from={t + 4} cps={50} />
      <Type text="no es dibujar. Es" x={540} y={530} size={64} color={MUTED} from={t + 20} cps={50} />
      <Type text="PREGUNTAR" x={540} y={738} size={104} color={INK} from={t + 36} cps={26} weight={900} stretch={110} />
      <Draw ds={[rrect(80, 610, 920, 180, 90)]} from={t + 48} to={t + 64} color={BLUE} width={6} />
      {qs.map((q, i) => (
        <React.Fragment key={i}>
          <Draw ds={[rrect(90, 905 + i * 140, 52, 52, 12), `M102 ${931 + i * 140} L113 ${943 + i * 140} L132 ${918 + i * 140}`]} from={t + 72 + i * 22} to={t + 80 + i * 22} color={GREEN} width={5} />
          <Type text={q} x={170} y={945 + i * 140} size={46} anchor="start" from={t + 78 + i * 22} cps={44} weight={700} stretch={100} />
        </React.Fragment>
      ))}
    </g>
  );
}

function End() {
  const t = S.end;
  const k = 14, ox = 540 - 16 * k, oy = 690 - 16 * k;
  const P = (x: number, y: number) => [ox + x * k, oy + y * k] as const;
  const br: [number, number, string][] = [[7, 21.5, BLUE], [16, 17.5, ORANGE], [25, 21.5, GREEN]];
  const [tx1, ty1] = P(7.5, 7), [tx2, ty2] = P(7.5, 25);
  return (
    <g>
      <Draw ds={[ln(tx1, ty1, tx2, ty2)]} from={t + 6} to={t + 14} width={44} color={INK} />
      {br.map(([y, e, c], i) => {
        const [a1, b1] = P(7.5, y), [a2, b2] = P(e, y);
        return (
          <React.Fragment key={i}>
            <Draw ds={[ln(a1, b1, a2, b2)]} from={t + 14 + i * 6} to={t + 20 + i * 6} color={c} width={44} />
            {useCurrentFrame() >= t + 18 + i * 6 && <circle cx={a2} cy={b2} r={3.3 * k} fill={BG} />}
            <Draw ds={[circ(a2, b2, 3.3 * k)]} from={t + 18 + i * 6} to={t + 26 + i * 6} color={c} width={30} />
          </React.Fragment>
        );
      })}
      <Type text="Escalaibol" x={540} y={1100} size={120} from={t + 34} cps={30} weight={900} stretch={120} />
      <Type text="Entendiendo cómo funciona la tecnología" x={540} y={1190} size={46} color={MUTED} from={t + 46} cps={60} weight={600} stretch={100} />
      <Type text="sígueme para el siguiente →" x={540} y={1320} size={58} color={BLUE} from={t + 56} cps={60} weight={800} />
    </g>
  );
}

export const Digital: React.FC = () => {
  const f = useCurrentFrame();
  const cy = camY(f);
  const scenes = [Hook, App, Redesign, Ask, End];
  // zoom suave durante el movimiento de cámara
  const bump = Math.max(...STOPS.slice(1).map((s) => Math.sin(Math.PI * interpolate(f, [s - 12, s + 6], [0, 1], C))));
  const z = 1 - 0.07 * bump;
  return (
    <AbsoluteFill style={{ background: BG }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <Grid cy={cy} />
        <g transform={`translate(540 960) scale(${z}) translate(-540 -960) translate(0 ${-cy})`}>
          {scenes.map((Sc, i) => {
            const top = i * 1920;
            if (Math.abs(top - cy) > 1920) return null;
            return (
              <g key={i} transform={`translate(0 ${top})`}>
                <Sc />
              </g>
            );
          })}
        </g>
        <rect width="1080" height="1920" fill="url(#vig)" />
      </svg>
    </AbsoluteFill>
  );
};

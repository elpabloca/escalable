// "Dibujar mientras se enseña", versión digital: lienzo oscuro con cuadrícula,
// trazos vectoriales con brillo que se dibujan solos (con la punta del lápiz
// encendida), texto que se teclea y paquetes de datos que viajan por los cables.
import React from "react";
import { AbsoluteFill, continueRender, delayRender, interpolate, Easing, staticFile, useCurrentFrame } from "remotion";

export const DURATION_L = 900;

const BG = "#090c13";
const GRID = "#151b28";
const INK = "#e8ecf4";
const MUTED = "#7d869c";
const BLUE = "#4f7bff"; // azul del logo, un punto más claro para fondo oscuro
const ORANGE = "#ff8a00";
const RED = "#ff8a00"; // sin rojo: los avisos usan el naranja del logo
const GREEN = "#12b886";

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
  const rise = interpolate(f, [from, from + 10], [36, 0], { ...C, easing: Easing.out(Easing.cubic) });
  return (
    <g transform={`translate(0 ${rise})`}>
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
// Mide el texto con la fuente real y reduce el tamaño si no cabe en el ancho del video.
let probe: SVGTextElement | null = null;
function fitSize(text: string, size: number, x: number, anchor: string, mono: boolean, weight: number, stretch: number) {
  if (!probe) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    svg.setAttribute("style", "position:absolute;left:-9999px;top:0;visibility:hidden");
    probe = document.createElementNS("http://www.w3.org/2000/svg", "text");
    svg.appendChild(probe);
    document.body.appendChild(svg);
  }
  probe.setAttribute("font-family", mono ? "JBM" : "Archivo");
  probe.setAttribute("font-weight", String(mono ? 600 : weight));
  probe.setAttribute("font-stretch", `${stretch}%`);
  probe.setAttribute("font-size", String(size));
  probe.setAttribute("letter-spacing", mono ? "0" : "-0.5");
  probe.textContent = text + "▍";
  const w = probe.getComputedTextLength();
  const M = 56;
  const avail = anchor === "middle" ? 2 * Math.min(x, 1080 - x) - 2 * M : anchor === "start" ? 1080 - M - x : x - M;
  return w > avail ? Math.floor((size * avail) / w) : size;
}

function Type({ text, x, y, size = 64, color = INK, from, cps = 28, anchor = "middle", mono = false, weight = 800, stretch = 110 }: { text: string; x: number; y: number; size?: number; color?: string; from: number; cps?: number; anchor?: "start" | "middle" | "end"; mono?: boolean; weight?: number; stretch?: number }) {
  const f = useCurrentFrame();
  if (f < from) return null;
  size = fitSize(text, size, x, anchor, mono, weight, stretch);
  const words = text.split(" ");
  const step = Math.max(2, Math.round(30 / Math.max(6, cps / 3)));
  return (
    <text x={x} y={y} fontFamily={mono ? "JBM" : "Archivo"} fontWeight={mono ? 600 : weight} fontStretch={`${stretch}%`} fontSize={size} fill={color} textAnchor={anchor} letterSpacing={mono ? 0 : -0.5}>
      {(() => {
        // dy relativo (una posición absoluta partiría el texto en trozos y rompería el centrado)
        let prev = 0;
        return words.map((w, i) => {
          const k = interpolate(f, [from + i * step, from + i * step + 10], [0, 1], { ...C, easing: Easing.out(Easing.cubic) });
          const off = (1 - k) * size * 0.7;
          const dy = off - prev;
          prev = off;
          return (
            <tspan key={i} dy={dy} opacity={k}>
              {(i ? " " : "") + w}
            </tspan>
          );
        });
      })()}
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

// ---------- escenas (versión para principiantes: la app como restaurante) ----------
function Label({ x, y, a, b, color, from }: { x: number; y: number; a: string; b: string; color: string; from: number }) {
  return (
    <>
      <Type text={a} x={x} y={y} size={36} color={color} from={from} cps={50} weight={800} stretch={100} />
      <Type text={b} x={x} y={y + 38} size={26} color={MUTED} mono from={from + 8} cps={60} />
    </>
  );
}

const clock = (x: number, y: number, r = 34) => [circ(x, y, r), ln(x, y, x, y - r * 0.6), ln(x, y, x + r * 0.5, y)];
const register = (x: number, y: number, w = 150, hh = 110) => [rrect(x, y, w, hh, 14), ln(x + 20, y + 30, x + w - 20, y + 30), rrect(x + 20, y + 50, w - 40, 40, 8)];

function Hook() {
  return (
    <g>
      <Type text="Le pusiste 10 servidores" x={540} y={660} size={70} color={BLUE} from={2} cps={50} weight={900} />
      <Type text="más a tu app…" x={540} y={760} size={70} from={14} cps={50} />
      <Type text="y NO va más rápido" x={540} y={930} size={82} color={ORANGE} from={30} cps={40} weight={900} stretch={115} />
      <Type text="¿por qué? 🤔" x={540} y={1080} size={80} color={GREEN} from={56} cps={40} />
    </g>
  );
}

// Flujo vertical: el cliente abajo, la petición sube a la caja.
function Column({ x, from, s = 1, clockR = 46, showText = true }: { x: number; from: number; s?: number; clockR?: number; showText?: boolean }) {
  const yb = 1330; // base
  const py = yb, ay1 = yb - 110 * s, ay2 = yb - 220 * s, rh = 120 * s, rw = 190 * s;
  const ry = ay2 - rh - 10 * s, cy = ry - 30 * s - clockR;
  return (
    <>
      <Draw ds={person(x, py, s)} from={from} to={from + 14} width={s < 1 ? 4 : 5} />
      <Draw ds={arrowDs(x, ay1, x, ay2)} from={from + 10} to={from + 18} color={MUTED} width={4} />
      <Flow d={ln(x, ay1, x, ay2)} from={from + 20} n={2} dur={40} />
      <Draw ds={register(x - rw / 2, ry, rw, rh)} from={from + 16} to={from + 30} width={s < 1 ? 4 : 5} />
      <Draw ds={clock(x, cy, clockR)} from={from + 28} to={from + 40} color={ORANGE} width={s < 1 ? 4 : 6} />
      {showText && <Type text="2 min" x={x} y={cy - clockR - 18} size={s < 1 ? 34 : 50} color={ORANGE} from={from + 38} weight={900} />}
    </>
  );
}

function App() {
  const f = useCurrentFrame();
  const a = S.app, c = S.crash;
  const more = f >= c;
  const xs = [140, 300, 460, 620, 780, 940];
  return (
    <g>
      {!more ? (
        <>
          <Type text="imagina un supermercado" x={540} y={410} size={68} color={MUTED} from={a + 4} cps={44} />
          <Type text="con una sola caja" x={540} y={520} size={88} color={GREEN} from={a + 16} cps={34} weight={900} />
          <Column x={540} from={a + 24} />
          <Label x={790} y={1310} a="cliente" b="petición" color={INK} from={a + 30} />
          <Label x={790} y={1040} a="cajera" b="servidor" color={INK} from={a + 46} />
          <Type text="LATENCIA =" x={540} y={1520} size={68} color={ORANGE} from={a + 84} cps={40} weight={900} />
          <Type text="cuánto tardan en atenderte" x={540} y={1600} size={52} from={a + 94} cps={50} weight={700} stretch={100} />
        </>
      ) : (
        <>
          <Type text="abres 6 cajas:" x={540} y={410} size={68} color={MUTED} from={c + 2} cps={44} />
          <Type text="30 → 180 clientes/hora" x={540} y={520} size={78} color={BLUE} from={c + 12} cps={40} weight={900} />
          {xs.map((x, i) => (
            <Column key={i} x={x} from={c + 22 + i * 3} s={0.62} clockR={30} />
          ))}
          <Type text="THROUGHPUT ↑" x={540} y={1470} size={64} color={BLUE} from={c + 96} cps={40} weight={900} />
          <Type text="= cuántos atiendes por hora" x={540} y={1545} size={46} from={c + 104} cps={50} weight={700} stretch={100} />
          <Type text="pero a cada cliente lo siguen" x={540} y={1650} size={46} color={MUTED} from={c + 126} cps={50} weight={700} stretch={100} />
          <Type text="atendiendo en 2 min" x={540} y={1720} size={54} color={ORANGE} from={c + 136} cps={50} weight={900} />
        </>
      )}
    </g>
  );
}

function Redesign() {
  const t = S.redesign;
  const f = useCurrentFrame();
  const curve = "M170 1250 L560 1238 C700 1225 760 1150 790 980 L815 700";
  const k = interpolate(f, [t + 80, t + 150], [0, 1], C);
  const pt = f >= t + 80 ? pointAt(curve, k) : null;
  const hot = k > 0.75;
  return (
    <g>
      <Type text="¿y si llega demasiada gente?" x={540} y={400} size={60} color={MUTED} from={t + 4} cps={50} weight={700} stretch={100} />
      <Type text="la fila se dispara" x={540} y={510} size={92} color={RED} from={t + 18} cps={34} weight={900} />
      <Draw ds={arrowDs(150, 1300, 950, 1300)} from={t + 30} to={t + 40} color={MUTED} width={4} />
      <Draw ds={arrowDs(150, 1300, 150, 640)} from={t + 34} to={t + 44} color={MUTED} width={4} />
      <Type text="clientes llegando (carga) →" x={950} y={1360} size={32} color={MUTED} anchor="end" mono from={t + 40} cps={60} />
      <Type text="espera ↑" x={170} y={620} size={32} color={MUTED} anchor="start" mono from={t + 44} cps={60} />
      <Draw ds={["M820 1300 L820 650"]} from={t + 48} to={t + 58} color={RED} width={3} />
      <Type text="límite" x={835} y={680} size={32} color={RED} anchor="start" mono from={t + 56} />
      <Draw ds={[curve]} from={t + 60} to={t + 150} color={hot ? RED : GREEN} width={7} />
      {pt && (
        <g filter="url(#glow)">
          <circle cx={pt.x} cy={pt.y} r={16} fill={hot ? RED : GREEN} />
        </g>
      )}
      <Type text="cuando el sistema llega a su límite," x={540} y={1480} size={44} from={t + 140} cps={60} weight={700} stretch={100} />
      <Type text="la latencia explota" x={540} y={1550} size={56} color={RED} from={t + 154} cps={50} weight={900} />
    </g>
  );
}

function Ask() {
  const t = S.ask;
  const qs: [string, string, string][] = [["⏱ LATENCIA", "qué tan rápido te responden", ORANGE], ["🚚 THROUGHPUT", "cuánto aguanta a la vez", BLUE]];
  const fixes: [string, string][] = [["más rápido →", "caché, CDN"], ["más capacidad →", "más servidores"]];
  return (
    <g>
      <Type text="dos palabras, dos cosas" x={540} y={420} size={60} color={MUTED} from={t + 4} cps={50} weight={700} stretch={100} />
      <Type text="distintas:" x={540} y={500} size={60} color={MUTED} from={t + 18} cps={50} weight={700} stretch={100} />
      {qs.map(([a, b, col], i) => (
        <React.Fragment key={i}>
          <Draw ds={[rrect(90, 590 + i * 240, 900, 200, 28)]} from={t + 26 + i * 24} to={t + 40 + i * 24} color={col} width={5} fill={col} />
          <Type text={a} x={540} y={680 + i * 240} size={72} color={col} from={t + 34 + i * 24} cps={30} weight={900} stretch={110} />
          <Type text={b} x={540} y={750 + i * 240} size={46} from={t + 42 + i * 24} cps={50} weight={700} stretch={100} />
        </React.Fragment>
      ))}
      {fixes.map(([a, b], i) => (
        <React.Fragment key={i}>
          <Type text={a} x={520} y={1150 + i * 90} size={46} color={MUTED} anchor="end" from={t + 96 + i * 20} cps={50} weight={700} stretch={100} />
          <Type text={b} x={540} y={1150 + i * 90} size={46} color={GREEN} anchor="start" from={t + 104 + i * 20} cps={50} weight={900} stretch={105} />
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
      <Type text="Entendiendo cómo funciona la tecnología" x={540} y={1195} size={50} color={MUTED} from={t + 46} cps={60} weight={600} stretch={100} />
    </g>
  );
}

export const Latencia: React.FC = () => {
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
export { Type };

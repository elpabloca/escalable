// "Diseño de sistemas explicado en una servilleta": dibujos a mano (Rough.js)
// que se trazan solos, letra manuscrita y el temblor de línea de la animación
// dibujada a mano ("line boil"). Remotion, 1080x1920 a 30 fps.
import React, { useMemo, useState } from "react";
import { AbsoluteFill, continueRender, delayRender, interpolate, Easing, staticFile, useCurrentFrame } from "remotion";
import rough from "roughjs";

export const DURATION = 900;

const INK = "#262a33";
const BLUE = "#2f5bff";
const ORANGE = "#ff8a00";
const RED = "#e5383b";
const GREEN = "#12a17a";
const PAPER = "#fbf7ee";

// ---------- fuentes ----------
const fontHandle = delayRender("fuentes");
Promise.all([
  new FontFace("Caveat", `url(${staticFile("caveat.woff2")})`, { weight: "700" }).load(),
  new FontFace("Kalam", `url(${staticFile("kalam.woff2")})`, { weight: "700" }).load(),
]).then((fs) => {
  fs.forEach((f) => document.fonts.add(f));
  continueRender(fontHandle);
});

// ---------- dibujo a mano ----------
type Op = (g: ReturnType<typeof rough.generator>, o: object) => any;
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

function useSeed() {
  const f = useCurrentFrame();
  return 1 + (Math.floor(f / 4) % 3); // el trazo "tiembla" cada 4 cuadros
}

/** Trazo que se dibuja entre los cuadros `from` y `to`. */
function Sketch({ op, from, to, color = INK, width = 5, fill, rough: r = 1.4, opacity = 1 }: { op: Op; from: number; to: number; color?: string; width?: number; fill?: string; rough?: number; opacity?: number }) {
  const frame = useCurrentFrame();
  const seed = useSeed();
  const paths = useMemo(() => {
    const g = rough.generator();
    const o = { seed, roughness: r, bowing: 1.2, stroke: color, strokeWidth: width, fill, fillStyle: "hachure", hachureGap: 14, fillWeight: 3, hachureAngle: -41 };
    const drawable = op(g, o);
    const list = Array.isArray(drawable) ? drawable : [drawable];
    return list.flatMap((d) => {
      const ps = g.toPaths(d);
      return ps.map((pi, i) => ({ ...pi, isFill: d.sets[i]?.type === "fillSketch" }));
    });
  }, [seed, op, color, width, fill, r]);
  if (frame < from) return null;
  const p = interpolate(frame, [from, to], [0, 1], { ...clamp, easing: Easing.inOut(Easing.quad) });
  return (
    <g opacity={opacity}>
      {paths.map((pi, i) => {
        // el relleno (hachure) se dibuja después del contorno
        const isFill = pi.isFill;
        const k = isFill ? interpolate(p, [0.5, 1], [0, 1], clamp) : interpolate(p, [0, fill ? 0.6 : 1], [0, 1], clamp);
        return (
          <path key={i} d={pi.d} stroke={pi.stroke} strokeWidth={pi.strokeWidth} fill="none" strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - k} />
        );
      })}
    </g>
  );
}

/** Texto manuscrito que aparece letra por letra. */
function Hand({ text, x, y, size = 80, color = INK, from, cps = 22, anchor = "middle", font = "Caveat", rot = 0 }: { text: string; x: number; y: number; size?: number; color?: string; from: number; cps?: number; anchor?: "start" | "middle" | "end"; font?: string; rot?: number }) {
  const frame = useCurrentFrame();
  const seed = useSeed();
  if (frame < from) return null;
  const chars = Array.from(text);
  const n = Math.min(chars.length, Math.floor(((frame - from) / 30) * cps) + 1);
  // ancho del texto completo para anclar sin que "camine" mientras se escribe
  const wobble = (seed - 2) * 0.35;
  return (
    <text x={x} y={y} fontFamily={font} fontWeight={700} fontSize={size} fill={color} textAnchor={anchor} transform={`rotate(${rot + wobble} ${x} ${y})`}>
      {chars.map((c, i) => (
        <tspan key={i} opacity={i < n ? 1 : 0}>
          {c}
        </tspan>
      ))}
    </text>
  );
}

// ---------- piezas ----------
const person = (x: number, y: number, s = 1): Op => (g, o) => [
  g.circle(x, y - 70 * s, 46 * s, o),
  g.line(x, y - 47 * s, x, y + 30 * s, o),
  g.line(x - 34 * s, y - 15 * s, x + 34 * s, y - 15 * s, o),
  g.line(x, y + 30 * s, x - 26 * s, y + 80 * s, o),
  g.line(x, y + 30 * s, x + 26 * s, y + 80 * s, o),
];
const server = (x: number, y: number, w = 170, h = 220): Op => (g, o) => [
  g.rectangle(x, y, w, h, o),
  g.line(x + 22, y + h * 0.25, x + w - 22, y + h * 0.25, o),
  g.line(x + 22, y + h * 0.45, x + w - 22, y + h * 0.45, o),
  g.line(x + 22, y + h * 0.65, x + w - 22, y + h * 0.65, o),
  g.circle(x + w - 30, y + h - 28, 14, o),
];
const db = (cx: number, cy: number, w = 180, h = 220): Op => (g, o) => [
  g.ellipse(cx, cy - h / 2, w, w * 0.32, o),
  g.line(cx - w / 2, cy - h / 2, cx - w / 2, cy + h / 2, o),
  g.line(cx + w / 2, cy - h / 2, cx + w / 2, cy + h / 2, o),
  g.arc(cx, cy, w, w * 0.32, 0, Math.PI, false, o),
  g.arc(cx, cy + h / 2, w, w * 0.32, 0, Math.PI, false, o),
];
const arrow = (x1: number, y1: number, x2: number, y2: number): Op => (g, o) => {
  const a = Math.atan2(y2 - y1, x2 - x1), L = 28;
  return [
    g.line(x1, y1, x2, y2, o),
    g.line(x2, y2, x2 - L * Math.cos(a - 0.45), y2 - L * Math.sin(a - 0.45), o),
    g.line(x2, y2, x2 - L * Math.cos(a + 0.45), y2 - L * Math.sin(a + 0.45), o),
  ];
};
const box = (x: number, y: number, w: number, h: number): Op => (g, o) => g.rectangle(x, y, w, h, o);
const line = (x1: number, y1: number, x2: number, y2: number): Op => (g, o) => g.line(x1, y1, x2, y2, o);
const ellipse = (cx: number, cy: number, w: number, h: number): Op => (g, o) => g.ellipse(cx, cy, w, h, o);
const zig = (pts: [number, number][]): Op => (g, o) => g.linearPath(pts, o);

// ---------- páginas (la servilleta se mueve entre escenas) ----------
function Page({ from, to, children }: { from: number; to: number; children: React.ReactNode }) {
  const frame = useCurrentFrame();
  if (frame < from - 1 || frame >= to + 10) return null;
  const inK = interpolate(frame, [from, from + 10], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const outK = interpolate(frame, [to, to + 10], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
  const x = inK * 1100 - outK * 1100;
  const r = inK * 6 - outK * 6;
  return <g transform={`translate(${x} 0) rotate(${r} 540 960)`}>{children}</g>;
}

function Napkin() {
  // papel con fibras (ruido) y una mancha de café, como una servilleta real
  return (
    <>
      <defs>
        <filter id="fibra">
          <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="4" />
          <feColorMatrix values="0 0 0 0 0.35  0 0 0 0 0.3  0 0 0 0 0.25  0 0 0 0.07 0" />
        </filter>
        <pattern id="relieve" width="64" height="64" patternUnits="userSpaceOnUse">
          <rect width="64" height="64" fill={PAPER} />
          <path d="M0 32 Q16 28 32 32 T64 32" stroke="#efe9db" strokeWidth="2" fill="none" />
        </pattern>
      </defs>
      <rect width="1080" height="1920" fill="url(#relieve)" />
      <rect width="1080" height="1920" filter="url(#fibra)" />
      <circle cx="905" cy="1640" r="120" fill="none" stroke="#c9a77a" strokeOpacity="0.28" strokeWidth="16" />
      <circle cx="912" cy="1646" r="104" fill="none" stroke="#c9a77a" strokeOpacity="0.12" strokeWidth="6" />
    </>
  );
}

// ---------- escenas ----------
const S = { hook: 0, app: 96, crash: 246, redesign: 426, ask: 606, end: 786 };

function Hook() {
  return (
    <Page from={-20} to={S.app - 10}>
      <Hand text="¿por qué tu app" x={540} y={620} size={128} from={2} cps={40} />
      <Hand text="se cae con" x={540} y={760} size={128} from={14} cps={40} />
      <Hand text="100 millones" x={540} y={930} size={170} color={RED} from={24} cps={36} rot={-3} />
      <Sketch op={zig([[150, 970], [930, 955]])} from={40} to={50} color={RED} width={9} />
      <Hand text="de usuarios?" x={540} y={1090} size={128} from={38} cps={40} />
      <Hand text="(explicado en una servilleta ✍️)" x={540} y={1260} size={64} color="#6b7080" from={58} cps={50} />
    </Page>
  );
}

function App() {
  const f = useCurrentFrame();
  const crash = f >= S.crash;
  const shake = f > S.crash + 95 && f < S.crash + 125 ? Math.sin(f * 2.3) * 12 : 0;
  const crowd: [number, number][] = [[80, 740], [320, 740], [70, 905], [335, 905], [110, 1080], [290, 1080], [200, 1110]];
  return (
    <Page from={S.app} to={S.redesign - 10}>
      <Hand text="una app con" x={540} y={420} size={92} from={S.app + 4} cps={30} />
      <Hand text="100 usuarios" x={540} y={530} size={120} color={GREEN} from={S.app + 14} cps={30} />
      <Sketch op={person(200, 820)} from={S.app + 20} to={S.app + 40} />
      <Hand text="tú" x={200} y={1000} size={58} from={S.app + 38} />
      <Sketch op={arrow(275, 800, 415, 800)} from={S.app + 42} to={S.app + 52} />
      <g transform={`translate(${shake} 0)`}>
        <Sketch op={server(440, 690)} from={S.app + 50} to={S.app + 72} />
        {crash && <Sketch op={box(440, 690, 170, 220)} from={S.crash + 80} to={S.crash + 100} color={RED} width={3} fill={RED} />}
      </g>
      <Hand text="servidor" x={525} y={975} size={58} from={S.app + 70} />
      <Sketch op={arrow(625, 800, 760, 800)} from={S.app + 74} to={S.app + 84} />
      <Sketch op={db(870, 800)} from={S.app + 82} to={S.app + 104} />
      <Hand text="base de datos" x={870} y={985} size={58} from={S.app + 102} />
      <Hand text="✓ con esto basta" x={540} y={1200} size={96} color={GREEN} from={S.app + 112} cps={26} rot={-2} />
      {crash && (
        <>
          {/* tachar y corregir */}
          <Sketch op={zig([[250, 505], [830, 500]])} from={S.crash} to={S.crash + 8} color={RED} width={8} />
          <Hand text="100 millones 😬" x={540} y={625} size={104} color={RED} from={S.crash + 8} cps={30} rot={-3} />
          {crowd.map(([x, y], i) => (
            <Sketch key={i} op={person(x, y, 0.62)} from={S.crash + 30 + i * 5} to={S.crash + 40 + i * 5} width={4} />
          ))}
          <Sketch op={zig([[470, 700], [520, 770], [490, 800], [560, 860], [530, 905]])} from={S.crash + 95} to={S.crash + 103} color={RED} width={8} />
          <Sketch op={zig([[150, 1185], [930, 1170]])} from={S.crash + 100} to={S.crash + 108} color={RED} width={8} />
          <Hand text="💥 se cae" x={540} y={1340} size={120} color={RED} from={S.crash + 108} cps={20} rot={2} />
        </>
      )}
    </Page>
  );
}

function Redesign() {
  const t = S.redesign;
  const users: [number, number][] = [[120, 700], [120, 880], [120, 1060]];
  const servers = [600, 830, 1060];
  return (
    <Page from={t} to={S.ask - 10}>
      <Hand text="mismos requisitos," x={540} y={400} size={96} from={t + 4} cps={34} />
      <Hand text="otro diseño" x={540} y={510} size={124} color={BLUE} from={t + 18} cps={30} rot={-2} />
      {users.map(([x, y], i) => (
        <Sketch key={i} op={person(x, y, 0.62)} from={t + 26 + i * 4} to={t + 36 + i * 4} width={4} />
      ))}
      <Sketch op={arrow(185, 880, 280, 880)} from={t + 40} to={t + 46} />
      <Sketch op={box(290, 815, 130, 130)} from={t + 44} to={t + 62} color={BLUE} fill={BLUE} />
      <Hand text="load" x={355} y={995} size={46} color={BLUE} from={t + 60} />
      <Hand text="balancer" x={355} y={1040} size={46} color={BLUE} from={t + 62} />
      {servers.map((y, i) => (
        <React.Fragment key={i}>
          <Sketch op={arrow(425, 880, 515, y + 5)} from={t + 64 + i * 6} to={t + 70 + i * 6} />
          <Sketch op={server(525, y - 70, 120, 150)} from={t + 68 + i * 6} to={t + 84 + i * 6} width={4} />
        </React.Fragment>
      ))}
      <Sketch op={arrow(655, 600, 775, 600)} from={t + 92} to={t + 98} />
      <Sketch op={box(785, 535, 150, 120)} from={t + 96} to={t + 112} color={ORANGE} fill={ORANGE} />
      <Hand text="caché" x={860} y={715} size={52} color={ORANGE} from={t + 110} />
      <Sketch op={arrow(655, 1060, 775, 1000)} from={t + 112} to={t + 118} />
      <Sketch op={db(870, 980, 140, 170)} from={t + 116} to={t + 134} color={GREEN} width={5} />
      <Hand text="BD" x={870} y={1110} size={52} color={GREEN} from={t + 132} />
      <Sketch op={line(870, 1130, 870, 1220)} from={t + 136} to={t + 142} width={4} />
      <Sketch op={db(870, 1320, 120, 140)} from={t + 140} to={t + 156} color={GREEN} width={4} />
      <Hand text="réplica" x={870} y={1440} size={52} color={GREEN} from={t + 154} />
    </Page>
  );
}

function Ask() {
  const t = S.ask;
  const qs = ["¿cuántos usuarios?", "¿se lee más de lo que se escribe?", "¿qué es peor: un dato viejo o un error?"];
  return (
    <Page from={t} to={S.end - 10}>
      <Hand text="en la entrevista," x={540} y={440} size={92} from={t + 4} cps={34} />
      <Hand text="lo primero es…" x={540} y={545} size={92} from={t + 16} cps={34} />
      <Hand text="PREGUNTAR" x={540} y={770} size={190} color={RED} from={t + 34} cps={30} rot={-3} />
      <Sketch op={ellipse(540, 710, 860, 260)} from={t + 48} to={t + 62} color={RED} width={7} rough={2} />
      {qs.map((q, i) => (
        <React.Fragment key={i}>
          <Sketch op={box(70, 930 + i * 150 - 36, 44, 44)} from={t + 70 + i * 22} to={t + 76 + i * 22} width={4} />
          <Sketch op={zig([[78, 930 + i * 150 - 12], [92, 930 + i * 150 + 4], [122, 930 + i * 150 - 34]])} from={t + 76 + i * 22} to={t + 80 + i * 22} color={GREEN} width={6} />
          <Hand text={q} x={140} y={930 + i * 150} size={i === 2 ? 62 : 68} anchor="start" from={t + 76 + i * 22} cps={34} />
        </React.Fragment>
      ))}
    </Page>
  );
}

function End() {
  const t = S.end;
  // la E de metro de Escalaibol, dibujada a mano (cuadrícula de 32 -> x14)
  const k = 14, ox = 540 - 16 * k, oy = 680 - 16 * k;
  const P = (x: number, y: number): [number, number] => [ox + x * k, oy + y * k];
  const br: [number, number, string][] = [[7, 21.5, BLUE], [16, 17.5, ORANGE], [25, 21.5, GREEN]];
  return (
    <Page from={t} to={DURATION + 20}>
      <Sketch op={line(...P(7.5, 7), ...P(7.5, 25))} from={t + 6} to={t + 14} width={16} />
      {br.map(([y, e, c], i) => (
        <React.Fragment key={i}>
          <Sketch op={line(...P(7.5, y), ...P(e, y))} from={t + 14 + i * 6} to={t + 20 + i * 6} color={c} width={16} />
          <Sketch op={(g, o) => g.circle(...P(e, y), 3.3 * 2 * k, o)} from={t + 18 + i * 6} to={t + 26 + i * 6} color={c} width={12} />
        </React.Fragment>
      ))}
      <Hand text="Escalaibol" x={540} y={1080} size={150} from={t + 34} cps={26} />
      <Hand text="diseño de sistemas, a mano y paso a paso" x={540} y={1180} size={58} color="#6b7080" from={t + 44} cps={80} />
      <Hand text="sígueme para más servilletas ✍️" x={540} y={1330} size={80} color={BLUE} from={t + 54} cps={60} rot={-2} />
    </Page>
  );
}

export const Servilleta: React.FC = () => {
  const [, set] = useState(0);
  void set;
  return (
    <AbsoluteFill style={{ background: PAPER }}>
      <svg viewBox="0 0 1080 1920" width={1080} height={1920}>
        <Napkin />
        <Hook />
        <App />
        <Redesign />
        <Ask />
        <End />
      </svg>
    </AbsoluteFill>
  );
};

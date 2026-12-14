"use client";

// Video vertical (9:16) de la lección 1 para redes sociales.
// Se diseña a 540×960 px CSS y se graba a 2× (1080×1920) con Playwright,
// avanzando un reloj falso cuadro por cuadro (ver scripts/grabar.mjs).
// Todo depende de `t` (segundos desde window.__go()), así que es determinista.

import { useEffect, useState } from "react";
import type { IsoEdge, IsoNode } from "@/components/iso/IsoScene";
import TimedIso from "./TimedIso";

declare global {
  interface Window {
    __go?: () => void;
    __DURATION?: number;
  }
}

// ---------- utilidades de tiempo ----------
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const easeOut = (x: number) => 1 - Math.pow(1 - clamp(x), 3);
const easeInOut = (x: number) => {
  const v = clamp(x);
  return v < 0.5 ? 4 * v * v * v : 1 - Math.pow(-2 * v + 2, 3) / 2;
};
/** 0→1 entre start y start+dur, con easing. */
const ap = (t: number, start: number, dur = 0.5) => easeOut((t - start) / dur);
/** Estilo de entrada: sube y aparece. */
const enter = (t: number, start: number, dur = 0.5, dy = 18) => {
  const p = ap(t, start, dur);
  return { opacity: p, transform: `translateY(${(1 - p) * dy}px)` };
};
const pop = (t: number, start: number, dur = 0.45) => {
  const x = clamp((t - start) / dur);
  // easeOutBack
  const c1 = 1.70158;
  const c3 = c1 + 1;
  const s = x === 0 ? 0 : 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
  return { opacity: clamp(x * 2), transform: `scale(${0.6 + 0.4 * s})` };
};

// ---------- escenas ----------
type Scene = { id: string; dur: number; render: (lt: number, d: number) => React.ReactNode };

const SCENES: Scene[] = [
  { id: "hook", dur: 4.6, render: (lt) => <Hook t={lt} /> },
  { id: "tradeoffs", dur: 5.4, render: (lt) => <TradeOffs t={lt} /> },
  { id: "escala", dur: 13, render: (lt) => <Escala t={lt} /> },
  { id: "fases", dur: 12.4, render: (lt) => <Fases t={lt} /> },
  { id: "consistencia", dur: 9.6, render: (lt) => <Consistencia t={lt} /> },
  { id: "cierre", dur: 7.5, render: (lt) => <Cierre t={lt} /> },
];
const STARTS = SCENES.map((_, i) => SCENES.slice(0, i).reduce((s, x) => s + x.dur, 0));
const TOTAL = SCENES.reduce((s, x) => s + x.dur, 0);
const FADE = 0.35;

export default function Video() {
  const [t, setT] = useState(0);

  useEffect(() => {
    let t0: number | null = null;
    let raf = 0;
    window.__DURATION = TOTAL;
    window.__go = () => {
      t0 = performance.now();
    };
    const loop = (now: number) => {
      if (t0 !== null) setT((now - t0) / 1000);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    const auto = new URLSearchParams(location.search).has("auto");
    if (auto) window.__go();
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center overflow-hidden bg-[#e9e9e3]">
      <div
        className="relative overflow-hidden text-[#111318]"
        style={{
          width: 540,
          height: 960,
          background: "#f5f5f1",
          backgroundImage: "radial-gradient(#d9d9d1 1.1px, transparent 1.2px)",
          backgroundSize: "18px 18px",
          fontFamily: "var(--font-archivo), system-ui, sans-serif",
        }}
      >
        <TopBar t={t} />
        {SCENES.map((s, i) => {
          const lt = t - STARTS[i];
          if (lt < -FADE || lt > s.dur + 0.01) return null;
          const last = i === SCENES.length - 1;
          const fin = last ? 1 : clamp((s.dur - lt) / FADE);
          const fout = i === 0 ? 1 : clamp((lt + FADE) / FADE);
          const o = Math.min(fin, fout);
          if (lt < 0) return null;
          return (
            <div key={s.id} className="absolute inset-x-0" style={{ top: 120, bottom: 0, opacity: o }}>
              {s.render(lt, s.dur)}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function TopBar({ t }: { t: number }) {
  return (
    <div className="absolute inset-x-0 top-0 z-10 px-7 pt-7">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-[19px] font-bold tracking-tight" style={display}>
          <Logo size={28} />
          Escalaibol
        </div>
        <div className="rounded-full border border-[#e2e2dc] bg-white px-3 py-1 text-[12px] font-semibold text-[#5b6170]" style={{ fontFamily: "var(--font-jetbrains-mono)" }}>
          lección 1 · diseño de sistemas
        </div>
      </div>
      <div className="mt-4 flex gap-1.5">
        {SCENES.map((s, i) => {
          const p = clamp((t - STARTS[i]) / s.dur);
          return (
            <div key={s.id} className="h-[4px] flex-1 overflow-hidden rounded-full bg-[#e2e2dc]" style={{ flexGrow: s.dur }}>
              <div className="h-full rounded-full bg-[#2f5bff]" style={{ width: `${p * 100}%` }} />
            </div>
          );
        })}
      </div>
    </div>
  );
}

const display = { fontFamily: "var(--font-archivo), sans-serif", fontStretch: "118%" } as const;

/** La E de metro del sitio (src/app/layout.tsx): tronco en tinta y un ramal por ruta. */
const BRANCHES = [
  { y: 7, end: 21.5, color: "#2f5bff" },
  { y: 16, end: 17.5, color: "#ff8a00" },
  { y: 25, end: 21.5, color: "#12b886" },
];
function Logo({ size, ink = "#111318", paper = "#f5f5f1", style }: { size: number; ink?: string; paper?: string; style?: React.CSSProperties }) {
  return (
    <svg width={size} height={size} viewBox="0 0 32 32" aria-hidden style={style}>
      <path d="M7.5 7V25" stroke={ink} strokeWidth="3.4" strokeLinecap="round" />
      {BRANCHES.map((b) => (
        <path key={b.y} d={`M7.5 ${b.y}H${b.end}`} stroke={b.color} strokeWidth="3.4" strokeLinecap="round" />
      ))}
      {BRANCHES.map((b) => (
        <circle key={b.y} cx={b.end} cy={b.y} r="3.3" fill={paper} stroke={b.color} strokeWidth="2.6" />
      ))}
    </svg>
  );
}
/** El favicon (src/app/icon.svg): la misma E sobre una baldosa de tinta. */
function AppIcon({ size, style }: { size: number; style?: React.CSSProperties }) {
  return (
    <div className="flex items-center justify-center bg-[#111318]" style={{ width: size, height: size, borderRadius: size * 0.22, boxShadow: "0 12px 30px rgba(17,19,24,0.18)", ...style }}>
      <Logo size={size * 0.86} ink="#eef0f4" paper="#111318" />
    </div>
  );
}
const mono = { fontFamily: "var(--font-jetbrains-mono), monospace" } as const;

function Kicker({ children, color = "#2f5bff", style }: { children: React.ReactNode; color?: string; style?: React.CSSProperties }) {
  return (
    <p className="text-[14px] font-semibold tracking-wide uppercase" style={{ ...mono, color, ...style }}>
      {children}
    </p>
  );
}

// ---------- 1. Gancho ----------
function Hook({ t }: { t: number }) {
  const words = ["Te", "piden", "diseñar", "Instagram"];
  return (
    <div className="flex h-full flex-col px-8 pt-[60px]">
      <AppIcon size={72} style={{ ...pop(t, 0, 0.5), marginBottom: 28 }} />
      <Kicker style={enter(t, 0.1)}>Entrevista de diseño de sistemas</Kicker>
      <h1 className="mt-5 text-[52px] leading-[1.04] font-bold tracking-tight" style={display}>
        {words.map((w, i) => (
          <span key={w} className="mr-[0.25em] inline-block" style={enter(t, 0.25 + i * 0.14, 0.45, 26)}>
            {w === "Instagram" ? <span className="text-[#2f5bff]">{w}</span> : w}
          </span>
        ))}
        <br />
        <span className="inline-block" style={enter(t, 0.95, 0.45, 26)}>
          en <Clock t={t} /> min.
        </span>
      </h1>
      <p className="mt-10 text-[30px] font-semibold text-[#5b6170]" style={{ ...display, ...enter(t, 2.1, 0.5) }}>
        ¿Por dónde empiezas?
      </p>
      <div className="mt-12 flex gap-3" style={enter(t, 2.9, 0.5)}>
        {["Servidores", "Base de datos", "Kafka", "Caché"].map((x, i) => (
          <span
            key={x}
            className="rounded-xl border-2 border-dashed border-[#b9bfcc] bg-white px-3 py-2 text-[14px] font-semibold text-[#5b6170]"
            style={{ ...mono, ...pop(t, 2.9 + i * 0.15), rotate: `${[-4, 3, -2, 5][i]}deg` }}
          >
            {x}?
          </span>
        ))}
      </div>
    </div>
  );
}

function Clock({ t }: { t: number }) {
  const v = Math.round(45 * easeOut((t - 0.95) / 1.1));
  return <span className="inline-block min-w-[1.25em] text-[#2f5bff] tabular-nums">{v}</span>;
}

// ---------- 2. Trade-offs ----------
function TradeOffs({ t }: { t: number }) {
  return (
    <div className="flex h-full flex-col px-8 pt-[110px]">
      <h2 className="text-[42px] leading-[1.08] font-bold tracking-tight" style={display}>
        <span className="inline-block" style={enter(t, 0.1)}>No hay respuesta</span>{" "}
        <span className="inline-block" style={enter(t, 0.3)}>correcta.</span>
        <br />
        <span className="inline-block text-[#2f5bff]" style={enter(t, 0.9)}>
          Hay trade-offs.
        </span>
      </h2>
      <div className="mt-10 rounded-3xl border border-[#e2e2dc] bg-white p-6 shadow-[0_10px_30px_rgba(17,19,24,0.06)]" style={enter(t, 1.6, 0.5, 30)}>
        <p className="text-[14px] font-semibold text-[#5b6170]" style={mono}>
          decisión
        </p>
        <p className="mt-1 flex items-center gap-3 text-[26px] font-bold" style={display}>
          <span className="inline-block h-7 w-7 rounded-md bg-[#ff8a4f]" /> Agregar una caché
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-[#e9f9f1] p-4" style={pop(t, 2.3)}>
            <p className="text-[13px] font-semibold text-[#12855f]" style={mono}>
              + ventaja
            </p>
            <p className="mt-1 text-[19px] leading-snug font-semibold text-[#0d5c42]">Lecturas mucho más rápidas</p>
          </div>
          <div className="rounded-2xl bg-[#fdecec] p-4" style={pop(t, 2.8)}>
            <p className="text-[13px] font-semibold text-[#c62828]" style={mono}>
              − costo
            </p>
            <p className="mt-1 text-[19px] leading-snug font-semibold text-[#8c1d1d]">A veces muestra datos viejos</p>
          </div>
        </div>
      </div>
      <p className="mt-8 text-[22px] leading-snug font-semibold text-[#5b6170]" style={enter(t, 3.6)}>
        Lo que evalúan es que sepas <span className="text-[#111318]">justificar cada decisión</span>.
      </p>
    </div>
  );
}

// ---------- 3. Misma app, otra escala ----------
const few: IsoNode[] = [{ id: "u2", kind: "user", x: 0, y: 0, label: "100 usuarios" }];
const many: IsoNode[] = [
  { id: "u1", kind: "user", x: 0, y: -1.6 },
  { id: "u2", kind: "user", x: 0, y: 0, label: "100 M usuarios" },
  { id: "u3", kind: "user", x: 0, y: 1.6 },
];
const STEPS: { title: string; sub: string; tone: string; nodes: IsoNode[]; edges: IsoEdge[] }[] = [
  {
    title: "100 usuarios",
    sub: "Un servidor y una base de datos. Barato y correcto.",
    tone: "#12b886",
    nodes: [...few, { id: "s1", kind: "server", x: 4, y: 0, label: "Servidor" }, { id: "db", kind: "db", x: 7.5, y: 0, label: "Base de datos" }],
    edges: [
      { from: "u2", to: "s1", reply: true, packets: 2 },
      { from: "s1", to: "db", packets: 1 },
    ],
  },
  {
    title: "100 millones",
    sub: "Mismos requisitos. El servidor ya no da abasto.",
    tone: "#f97316",
    nodes: [
      ...many,
      { id: "s1", kind: "server", x: 4, y: 0, label: "Servidor", status: "hot", note: "CPU 100 %" },
      { id: "db", kind: "db", x: 7.5, y: 0, label: "Base de datos", note: "saturada" },
    ],
    edges: [...many.map((u) => ({ from: u.id, to: "s1", packets: 3, heavy: true })), { from: "s1", to: "db", packets: 3, heavy: true }],
  },
  {
    title: "Otro diseño",
    sub: "Load balancer, varios servidores, caché y réplica.",
    tone: "#2f5bff",
    nodes: [
      ...many,
      { id: "lb", kind: "lb", x: 2.8, y: 0, label: "Load balancer" },
      { id: "a", kind: "server", x: 5.4, y: -2.2 },
      { id: "s1", kind: "server", x: 5.4, y: 0 },
      { id: "c", kind: "server", x: 5.4, y: 2.2 },
      { id: "cache", kind: "cache", x: 8, y: -1.8, label: "Caché" },
      { id: "db", kind: "db", x: 8.6, y: 1, label: "BD principal" },
      { id: "rep", kind: "db", x: 10.6, y: -0.4, label: "Réplica" },
    ],
    edges: [
      ...many.map((u) => ({ from: u.id, to: "lb", packets: 2 })),
      { from: "lb", to: "a", reply: true, packets: 2 },
      { from: "lb", to: "s1", reply: true, packets: 2 },
      { from: "lb", to: "c", reply: true, packets: 2 },
      { from: "a", to: "cache", packets: 1 },
      { from: "s1", to: "cache", packets: 1 },
      { from: "c", to: "db", packets: 1 },
      { from: "db", to: "rep", packets: 1 },
    ],
  },
];
const FRAME = STEPS[2].nodes;
const STEP_AT = [0.4, 4.4, 8.4];
const edgeKey = (e: IsoEdge) => `${e.from}-${e.to}`;
/** Segundo en que apareció un nodo o arista que sigue presente en el paso k. */
function since(id: string, k: number) {
  let first = k;
  while (first > 0) {
    const prev = STEPS[first - 1];
    if (!prev.nodes.some((n) => n.id === id) && !prev.edges.some((e) => edgeKey(e) === id)) break;
    first--;
  }
  const st = STEPS[first];
  const ni = st.nodes.findIndex((n) => n.id === id);
  if (ni >= 0) return STEP_AT[first] + ni * 0.1;
  const ei = st.edges.findIndex((e) => edgeKey(e) === id);
  return STEP_AT[first] + 0.35 + ei * 0.07;
}

function Escala({ t }: { t: number }) {
  const k = t < STEP_AT[1] ? 0 : t < STEP_AT[2] ? 1 : 2;
  const s = STEPS[k];
  const users = k === 0 ? 100 : Math.round(100 + (1e8 - 100) * easeInOut((t - STEP_AT[1]) / 1.4));
  return (
    <div className="flex h-full flex-col px-6 pt-[34px]">
      <Kicker style={{ ...enter(t, 0), paddingLeft: 4 }}>Misma app, otra escala</Kicker>
      <div className="mt-2 flex items-baseline gap-3 px-1" style={enter(t, 0.1)}>
        <span className="text-[50px] leading-none font-bold tracking-tight tabular-nums" style={display}>
          {users.toLocaleString("es-CO")}
        </span>
        <span className="text-[22px] font-semibold text-[#5b6170]">usuarios</span>
      </div>
      <div className="relative mt-5 overflow-hidden rounded-3xl border border-[#e2e2dc] bg-white shadow-[0_10px_30px_rgba(17,19,24,0.06)]" style={enter(t, 0.2, 0.5, 30)}>
        <div className="absolute top-3 left-3 z-10 rounded-full bg-[#f5f5f1] px-3 py-1 text-[12px] font-semibold text-[#5b6170]" style={mono}>
          paso {k + 1}/3
        </div>
        <div className="px-1 pt-8 pb-1">
          <TimedIso t={t} nodes={s.nodes} edges={s.edges} frame={FRAME} since={(id) => since(id, k)} />
        </div>
      </div>
      <div key={k} className="mt-6 px-1">
        <p className="flex items-center gap-2.5 text-[30px] font-bold tracking-tight" style={{ ...display, ...enter(t, STEP_AT[k] + 0.15) }}>
          <span className="inline-block h-3.5 w-3.5 rounded-full" style={{ background: s.tone }} />
          {s.title}
        </p>
        <p className="mt-2 text-[21px] leading-snug font-medium text-[#3b404c]" style={enter(t, STEP_AT[k] + 0.35)}>
          {s.sub}
        </p>
        {k === 2 && (
          <p className="mt-3 text-[17px] leading-snug font-medium text-[#5b6170]" style={enter(t, STEP_AT[2] + 1.6)}>
            El primer diseño no estaba mal: era el justo para su escala.
          </p>
        )}
      </div>
    </div>
  );
}

// ---------- 4. Las cinco fases ----------
const PHASES = [
  { name: "Requisitos", short: "Req.", min: 5, color: "#cddcff", strong: "#2f5bff", line: "¿Qué hace y para cuántos usuarios?" },
  { name: "Entidades", short: "Ent.", min: 2, color: "#e2dcff", strong: "#7d5fd6", line: "¿Qué datos guarda y devuelve?" },
  { name: "API", short: "API", min: 5, color: "#d3e7ee", strong: "#2a8fa8", line: "Un endpoint por requisito." },
  { name: "Alto nivel", short: "Alto nivel", min: 13, color: "#c8ecdc", strong: "#109e6c", line: "Un diseño simple, de punta a punta." },
  { name: "Profundización", short: "Profundización", min: 12, color: "#ffdccf", strong: "#e0612a", line: "Cuellos de botella, fallos y trade-offs." },
];
const PH0 = 1.2;
const PHD = 2.15;

function Fases({ t }: { t: number }) {
  const active = Math.min(PHASES.length - 1, Math.floor((t - PH0) / PHD));
  return (
    <div className="flex h-full flex-col px-7 pt-[40px]">
      <Kicker style={enter(t, 0)}>La entrevista: ~45 min</Kicker>
      <h2 className="mt-3 text-[35px] leading-[1.08] font-bold tracking-tight" style={{ ...display, ...enter(t, 0.15) }}>
        Tú llevas la conversación.
        <br />
        <span className="text-[#5b6170]">En 5 fases.</span>
      </h2>

      {/* barra proporcional a los minutos */}
      <div className="mt-9 flex gap-1.5">
        {PHASES.map((p, k) => {
          const on = t >= PH0 && k === active;
          const done = t >= PH0 && k < active;
          return (
            <div key={p.name} className="min-w-0" style={{ flexGrow: p.min, flexBasis: 0, ...pop(t, 0.5 + k * 0.1) }}>
              <div
                className="flex h-14 items-center justify-center rounded-xl text-[15px] font-bold"
                style={{ ...mono, background: on ? p.strong : p.color, color: on ? "#fff" : "#111318", opacity: done ? 0.55 : 1, transition: "none" }}
              >
                {k + 1}
              </div>
              <p className="mt-1.5 truncate text-[12px] text-[#5b6170]" style={mono}>
                {p.min >= 5 ? `${p.min} min` : `${p.min}′`}
              </p>
            </div>
          );
        })}
      </div>

      {/* tarjeta de la fase activa */}
      <div className="relative mt-6 h-[240px]">
        {PHASES.map((p, k) => {
          const lt = t - (PH0 + k * PHD);
          if (lt < 0 || (k < PHASES.length - 1 && lt > PHD + 0.3)) return null;
          const out = k < PHASES.length - 1 ? clamp((PHD - lt) / 0.25) : 1;
          const e = enter(t, PH0 + k * PHD, 0.4, 24);
          return (
            <div key={p.name} className="absolute inset-0 rounded-3xl border border-[#e2e2dc] bg-white p-6 shadow-[0_10px_30px_rgba(17,19,24,0.06)]" style={{ ...e, opacity: e.opacity * out }}>
              <p className="text-[14px] font-semibold" style={{ ...mono, color: p.strong }}>
                fase {k + 1} · ~{p.min} min
              </p>
              <p className="mt-2 text-[38px] leading-tight font-bold tracking-tight" style={display}>
                {p.name}
              </p>
              <p className="mt-4 text-[25px] leading-snug font-medium text-[#3b404c]">{p.line}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ---------- 5. Consistencia eventual ----------
const CITIES = [
  { name: "Bogotá", tag: "escribe aquí", y: 0, at: 1.6 },
  { name: "Virginia", tag: "copia", y: 1, at: 3.0 },
  { name: "Fráncfort", tag: "copia", y: 2, at: 4.5 },
];

function Consistencia({ t }: { t: number }) {
  const LIKE = 1.6;
  const end = CITIES[2].at;
  const synced = t >= end;
  const windowP = clamp((t - LIKE) / (end - LIKE));
  return (
    <div className="flex h-full flex-col px-7 pt-[40px]">
      <Kicker style={enter(t, 0)}>Consistencia eventual</Kicker>
      <h2 className="mt-3 text-[31px] leading-[1.1] font-bold tracking-tight" style={{ ...display, ...enter(t, 0.15) }}>
        Das un like en Bogotá.
        <br />
        <span className="text-[#5b6170]">¿Cuándo lo ve Alemania?</span>
      </h2>

      <div className="relative mt-7">
        {/* cable que une las copias */}
        <div className="absolute top-[44px] bottom-[44px] left-[34px] w-[3px] rounded bg-[#e2e2dc]" style={enter(t, 0.4)} />
        {/* paquete viajando */}
        {t > LIKE && t < end + 0.1 && (
          <div
            className="absolute left-[26px] z-20 h-[19px] w-[19px] rounded-full bg-[#3b82f6] shadow-[0_0_0_6px_rgba(59,130,246,0.18)]"
            style={{ top: 34 + 104 * 2 * easeInOut((t - LIKE) / (end - LIKE)) }}
          />
        )}
        <div className="flex flex-col gap-4">
          {CITIES.map((c, i) => {
            const updated = t >= c.at;
            const flash = clamp(1 - (t - c.at) / 0.6);
            const stale = !updated && t > LIKE;
            return (
              <div
                key={c.name}
                className="relative flex h-[88px] items-center gap-4 rounded-2xl border-2 bg-white pr-5 pl-3"
                style={{
                  ...enter(t, 0.4 + i * 0.12),
                  borderColor: updated && t < end + 0.6 ? `rgba(34,197,94,${0.3 + 0.7 * flash})` : stale ? "#fdba74" : "#e2e2dc",
                }}
              >
                <div className="z-10 flex h-[46px] w-[46px] items-center justify-center rounded-full text-[13px] font-bold text-white" style={{ ...mono, background: i === 0 ? "#2f5bff" : "#8a97b3" }}>
                  {["BOG", "VA", "FRA"][i]}
                </div>
                <div className="flex-1">
                  <p className="text-[22px] font-bold" style={display}>
                    {c.name}
                  </p>
                  <p className="text-[13px] text-[#5b6170]" style={mono}>
                    {stale ? "valor viejo" : c.tag}
                  </p>
                </div>
                <div className="flex items-center gap-2 text-[36px] font-bold tabular-nums" style={display}>
                  <Heart filled={updated} pulse={flash} />
                  <span style={{ color: stale ? "#e0612a" : "#111318" }}>{updated ? "1.205" : "1.204"}</span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* ventana de inconsistencia */}
      <div className="mt-6" style={enter(t, 0.9)}>
        <div className="flex items-center justify-between text-[14px] font-semibold" style={mono}>
          <span style={{ color: synced ? "#12855f" : "#e0612a" }}>{synced ? "todas las copias coinciden ✓" : "ventana de inconsistencia"}</span>
          <span className="text-[#5b6170] tabular-nums">{(Math.max(0, Math.min(t, end) - LIKE) * 1).toFixed(1)} s</span>
        </div>
        <div className="mt-2 h-3 overflow-hidden rounded-full bg-[#e2e2dc]">
          <div className="h-full rounded-full" style={{ width: `${windowP * 100}%`, background: synced ? "#22c55e" : "#f97316" }} />
        </div>
      </div>
      <p className="mt-6 text-[22px] leading-snug font-semibold text-[#3b404c]" style={enter(t, 5.4)}>
        Para un like, está bien. <span className="text-[#c62828]">Para el saldo de tu banco, no.</span>
      </p>
    </div>
  );
}

function Heart({ filled, pulse }: { filled: boolean; pulse: number }) {
  return (
    <svg width="30" height="30" viewBox="0 0 24 24" style={{ transform: `scale(${1 + 0.35 * pulse})` }} aria-hidden>
      <path
        d="M12 21s-7.5-4.6-9.6-9.2C.9 8.4 3 4.5 6.7 4.5c2.1 0 3.6 1.2 4.3 2.4.7-1.2 2.2-2.4 4.3-2.4 3.7 0 5.8 3.9 4.3 7.3C19.5 16.4 12 21 12 21z"
        fill={filled ? "#ef4444" : "none"}
        stroke={filled ? "#ef4444" : "#b9bfcc"}
        strokeWidth="2"
      />
    </svg>
  );
}

// ---------- 6. Cierre ----------
function Cierre({ t }: { t: number }) {
  return (
    <div className="flex h-full flex-col px-8 pt-[60px]">
      <div className="rounded-3xl bg-[#fdecec] p-6" style={enter(t, 0.1, 0.5, 26)}>
        <p className="text-[14px] font-semibold text-[#c62828]" style={mono}>
          error #1 en la entrevista
        </p>
        <p className="mt-2 text-[29px] leading-tight font-bold text-[#5c1414]" style={display}>
          Dibujar cajas antes de preguntar.
        </p>
      </div>
      <p className="mt-8 text-[40px] leading-[1.08] font-bold tracking-tight" style={{ ...display, ...enter(t, 1.3) }}>
        Empieza siempre por
        <br />
        <span className="text-[#2f5bff]">los requisitos.</span>
      </p>
      <p className="mt-5 text-[21px] leading-snug font-medium text-[#3b404c]" style={enter(t, 2.1)}>
        Sin ellos no sabes si diseñas para 100 usuarios o para 100 millones.
      </p>
      <div className="mt-10 flex items-center gap-4 rounded-3xl bg-[#111318] p-5 text-white" style={enter(t, 3.2, 0.5, 26)}>
        <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-[#2f5bff] text-[26px] font-bold" style={display}>
          2
        </div>
        <div>
          <p className="text-[13px] font-semibold text-[#9aa1b2]" style={mono}>
            siguiente lección
          </p>
          <p className="text-[22px] leading-tight font-bold" style={display}>
            Fundamentos: pensar en escala
          </p>
        </div>
      </div>
      <div className="mt-8 flex items-center justify-center gap-4" style={enter(t, 3.9)}>
        <AppIcon size={64} style={pop(t, 3.9, 0.55)} />
        <div>
          <p className="text-[26px] leading-none font-bold tracking-tight" style={display}>
            Escalaibol
          </p>
          <p className="mt-1.5 text-[16px] font-semibold text-[#5b6170]">Sígueme: diseño de sistemas, lección a lección.</p>
        </div>
      </div>
    </div>
  );
}

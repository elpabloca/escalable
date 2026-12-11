"use client";

import { useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";

// Basado en el Delivery Framework de Hello Interview, para una entrevista de ~45 min.
// Cada fase trae un ejemplo: lo que habría en la pizarra al terminarla si te
// piden "diseña un acortador de URLs".
const PHASES = [
  {
    name: "Requisitos",
    minutes: 5,
    goal: "Entender qué se construye y para qué escala.",
    doing: "Listas 3 a 5 requisitos funcionales (“el usuario puede…”) y 3 a 5 no funcionales (usuarios, latencia, disponibilidad o consistencia). Haces estimaciones solo si cambian el diseño.",
    ask: "¿Cuántos usuarios diarios? ¿Qué pasa más: leer o escribir? ¿Qué es peor, un dato viejo o un error?",
    mistake: "Empezar a dibujar sin preguntar, o pasar 15 minutos en cuentas que no cambian nada.",
  },
  {
    name: "Entidades",
    minutes: 2,
    goal: "Nombrar los datos con los que trabaja el sistema.",
    doing: "Una lista corta: User, Note, Share… Sin columnas todavía; los detalles salen al dibujar.",
    ask: "¿Qué cosas guarda y devuelve el sistema?",
    mistake: "Diseñar el esquema completo de la base de datos aquí.",
  },
  {
    name: "API",
    minutes: 5,
    goal: "Definir el contrato entre el cliente y el sistema.",
    doing: "Un endpoint por requisito funcional, por ejemplo POST /notes y GET /notes/:id. REST salvo que haya una razón para otra cosa.",
    ask: "¿Cubre cada requisito funcional al menos un endpoint?",
    mistake: "Pasar el usuario en el cuerpo de la petición en vez de sacarlo del token de autenticación.",
  },
  {
    name: "Diseño de alto nivel",
    minutes: 13,
    goal: "Un diseño simple que funcione de punta a punta.",
    doing: "Dibujas cliente, servidores, base de datos y lo mínimo para cumplir cada requisito funcional, recorriendo la API endpoint por endpoint.",
    ask: "¿Puedo seguir una petición desde el usuario hasta la base de datos y de vuelta?",
    mistake: "Meter Kafka, sharding y caché desde el principio “por si acaso”, sin decir qué problema resuelven.",
  },
  {
    name: "Profundización",
    minutes: 12,
    goal: "Cumplir los requisitos no funcionales.",
    doing: "Buscas cuellos de botella y fallos: ¿qué se rompe con 10 veces más tráfico? ¿Y si se cae este componente? Propones la mejora y nombras el trade-off.",
    ask: "¿Qué alternativa descarté y por qué?",
    mistake: "Esperar a que el entrevistador te diga dónde profundizar. En niveles senior se espera que lo propongas tú.",
  },
];

const TOTAL = PHASES.reduce((s, p) => s + p.minutes, 0);
const STARTS = PHASES.map((_, k) => PHASES.slice(0, k).reduce((s, p) => s + p.minutes, 0));

export default function InterviewTimeline() {
  const [i, setI] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const p = PHASES[i];
  const next = PHASES[i + 1];

  const go = (k: number, focus = false) => {
    const target = (k + PHASES.length) % PHASES.length;
    setI(target);
    if (focus) tabs.current[target]?.focus();
  };

  return (
    <div className="not-prose my-10 rounded-3xl border border-line bg-panel p-5 sm:p-7">
      <p className="text-sm text-muted">
        Una entrevista de 45 minutos. Toca una fase o usa las flechas del teclado.
      </p>

      {/* Barra de tiempo: el ancho de cada fase es proporcional a sus minutos. */}
      <div
        className="mt-4 flex gap-1"
        role="tablist"
        aria-label="Fases de la entrevista"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(i + 1, true);
          if (e.key === "ArrowLeft") go(i - 1, true);
        }}
      >
        {PHASES.map((ph, k) => {
          const state = k === i ? "now" : k < i ? "done" : "todo";
          return (
            <button
              key={ph.name}
              ref={(el) => {
                tabs.current[k] = el;
              }}
              type="button"
              role="tab"
              id={`fase-tab-${k}`}
              aria-controls="fase-panel"
              aria-selected={k === i}
              tabIndex={k === i ? 0 : -1}
              aria-label={`Fase ${k + 1}: ${ph.name}, ${ph.minutes} minutos`}
              onClick={() => setI(k)}
              className={`flex h-12 min-w-9 items-center justify-center rounded-xl font-mono text-sm font-semibold transition-colors ${
                state === "now" ? "bg-accent text-white" : state === "done" ? "bg-accent/20 text-accent hover:bg-accent/30" : "bg-line/70 text-muted hover:bg-line"
              }`}
              style={{ flexGrow: ph.minutes, flexBasis: 0 }}
            >
              {state === "done" ? <Check /> : k + 1}
            </button>
          );
        })}
      </div>
      {/* Regla de minutos en los límites de cada fase */}
      <div className="relative mt-1.5 h-4 font-mono text-[11px] text-muted" aria-hidden>
        {[...STARTS, TOTAL].map((m, k) => (
          <span
            key={m}
            className={`absolute ${k === 0 ? "" : k === PHASES.length ? "-translate-x-full" : "-translate-x-1/2"} ${
              k === 2 ? "hidden sm:block" : ""
            }`}
            style={{ left: `${(m / TOTAL) * 100}%` }}
          >
            {m}′
          </span>
        ))}
      </div>

      <AnimatePresence mode="wait" initial={false}>
        <motion.div
          key={i}
          id="fase-panel"
          role="tabpanel"
          aria-labelledby={`fase-tab-${i}`}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          className="mt-5"
        >
          <p className="text-sm font-medium text-accent">
            Fase {i + 1} de {PHASES.length}: {p.name} <span className="font-normal text-muted">(minuto {STARTS[i]} a {STARTS[i] + p.minutes})</span>
          </p>
          <p className="mt-1 font-display text-2xl leading-tight font-semibold tracking-tight text-balance">{p.goal}</p>

          <div className="mt-5 grid gap-4 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <div className="space-y-3 max-lg:order-last">
              <Block title="Qué haces">{p.doing}</Block>
              <Block title="La pregunta que te guía">{p.ask}</Block>
              <div className="rounded-2xl px-4 py-3.5" style={{ background: "color-mix(in oklab, #dc2626 8%, var(--panel))" }}>
                <p className="text-xs font-semibold text-red-600 dark:text-red-400">Error común</p>
                <p className="mt-1 text-[15px] leading-relaxed text-ink/85">{p.mistake}</p>
              </div>
            </div>
            <Whiteboard phase={i} />
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="mt-5 flex justify-between gap-2">
        <button
          type="button"
          onClick={() => go(i - 1)}
          disabled={i === 0}
          className="h-11 shrink-0 rounded-full border border-line px-4 text-sm font-medium whitespace-nowrap transition hover:bg-line/50 disabled:opacity-40 sm:px-5"
        >
          <span aria-hidden>←</span>
          <span className="max-sm:sr-only"> Anterior</span>
        </button>
        <button type="button" onClick={() => go(i + 1)} className="h-11 min-w-0 truncate rounded-full bg-ink px-5 text-sm font-medium whitespace-nowrap text-paper transition hover:opacity-90">
          {next ? `Siguiente: ${next.name}` : "Volver a empezar"}
        </button>
      </div>
      <p className="mt-4 text-xs text-muted">
        Las cinco fases suman {TOTAL} minutos; el resto se va en presentarse y en tus preguntas al final.
      </p>
    </div>
  );
}

function Check() {
  return (
    <svg viewBox="0 0 12 12" className="h-3.5 w-3.5" aria-hidden fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M2.5 6.3 5 8.6l4.5-5" />
    </svg>
  );
}

function Block({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-line px-4 py-3.5">
      <p className="text-xs font-semibold text-muted">{title}</p>
      <p className="mt-1 text-[15px] leading-relaxed text-ink/85">{children}</p>
    </div>
  );
}

/* ───────────── Pizarra: el ejemplo del acortador de URLs ───────────── */

function Whiteboard({ phase }: { phase: number }) {
  return (
    <figure
      className="flex flex-col rounded-2xl border border-line p-4"
      style={{
        backgroundColor: "var(--paper)",
        backgroundImage: "radial-gradient(var(--dot) 1px, transparent 1px)",
        backgroundSize: "16px 16px",
      }}
    >
      <figcaption className="text-xs font-semibold text-muted">En la pizarra: “diseña un acortador de URLs”</figcaption>
      <div className="mt-3 flex flex-1 flex-col justify-center">{BOARDS[phase]}</div>
    </figure>
  );
}

function Note({ kind, children }: { kind: "func" | "nofunc"; children: React.ReactNode }) {
  return (
    <li className="flex items-start gap-2 rounded-lg border border-line bg-panel px-3 py-2 text-sm leading-snug">
      <span
        className={`mt-0.5 shrink-0 rounded px-1.5 py-px text-[10px] font-semibold ${
          kind === "func" ? "bg-accent/15 text-accent" : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-400"
        }`}
      >
        {kind === "func" ? "Funcional" : "No funcional"}
      </span>
      <span className="text-ink/85">{children}</span>
    </li>
  );
}

const BOARDS: React.ReactNode[] = [
  <ul key="req" className="space-y-2">
    <Note kind="func">Crear un link corto a partir de una URL larga</Note>
    <Note kind="func">Abrir el link corto y llegar a la URL original</Note>
    <Note kind="nofunc">Redirigir en menos de 100 ms</Note>
    <Note kind="nofunc">100 M redirecciones al día; se lee mucho más de lo que se escribe</Note>
  </ul>,

  <div key="ent" className="grid grid-cols-2 gap-3">
    {[
      ["ShortUrl", "código, URL original, creador"],
      ["User", "quien crea los links"],
    ].map(([name, desc]) => (
      <div key={name} className="rounded-lg border-2 border-ink/70 bg-panel px-3 py-2.5">
        <p className="font-mono text-sm font-semibold">{name}</p>
        <p className="mt-0.5 text-xs leading-snug text-muted">{desc}</p>
      </div>
    ))}
  </div>,

  <div key="api" className="space-y-2 font-mono text-[13px]">
    {[
      ["POST", "/urls", "{ url } → { código }", "#3b82f6"],
      ["GET", "/{código}", "→ 302 a la URL original", "#22c55e"],
    ].map(([method, path, rest, color]) => (
      <div key={method} className="rounded-lg border border-line bg-panel px-3 py-2.5">
        <span className="mr-2 rounded px-1.5 py-0.5 text-[11px] font-bold text-white" style={{ background: color }}>
          {method}
        </span>
        <span className="font-semibold text-ink">{path}</span>
        <span className="mt-1 block text-muted">{rest}</span>
      </div>
    ))}
    <p className="pt-1 font-sans text-xs text-muted">El creador sale del token de sesión, no del cuerpo.</p>
  </div>,

  <Diagram key="high" withCache={false} />,
  <Diagram key="deep" withCache />,
];

/** Cajas y flechas: cliente → servidor → base de datos; en la profundización entra una caché. */
function Diagram({ withCache }: { withCache: boolean }) {
  const labels: { lines: string[]; cache?: boolean }[] = [
    { lines: ["Cliente"] },
    { lines: ["Servidor"] },
    ...(withCache ? [{ lines: ["Caché"], cache: true }] : []),
    { lines: ["Base de", "datos"] },
  ];
  const W = 340;
  const gap = 24;
  const w = (W - (labels.length - 1) * gap) / labels.length;
  const x = (k: number) => k * (w + gap);
  return (
    <div>
      <svg viewBox={`0 0 ${W} 104`} className="w-full" role="img" aria-label={`Diagrama: ${labels.map((b) => b.lines.join(" ")).join(" → ")}`}>
        <defs>
          <marker id={`flecha-${withCache}`} viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto-start-reverse">
            <path d="M0 0 8 4 0 8Z" fill="#3b82f6" />
          </marker>
        </defs>
        {labels.slice(0, -1).map((_, k) => (
          <line key={k} x1={x(k) + w + 3} y1={40} x2={x(k + 1) - 4} y2={40} stroke="#3b82f6" strokeWidth={2} markerEnd={`url(#flecha-${withCache})`} />
        ))}
        {labels.map((b, k) => (
          <g key={b.lines.join()}>
            <rect
              x={x(k) + 1}
              y={18}
              width={w - 2}
              height={44}
              rx={8}
              fill={b.cache ? "#ffc49e" : "var(--panel)"}
              stroke={b.cache ? "#e0612a" : "var(--ink)"}
              strokeOpacity={b.cache ? 1 : 0.7}
              strokeWidth={2}
            />
            <text textAnchor="middle" fontSize={13} fontWeight={600} fill={b.cache ? "#7c2d12" : "var(--ink)"}>
              {b.lines.map((line, j) => (
                <tspan key={line} x={x(k) + w / 2} y={44 + (j - (b.lines.length - 1) / 2) * 15}>
                  {line}
                </tspan>
              ))}
            </text>
          </g>
        ))}
        <text x={W / 2} y={90} textAnchor="middle" fontSize={12} fill="var(--muted)">
          {withCache ? "GET /{código}: si está en caché, no toca la base de datos" : "GET /{código}: busca el código y responde 302"}
        </text>
      </svg>
      {withCache && (
        <div className="mt-2 space-y-2 text-sm leading-snug">
          <p className="rounded-lg border border-line bg-panel px-3 py-2">
            <span className="font-semibold">Por qué:</span> 100 M redirecciones al día y casi nunca cambian. Desde memoria se responde en milisegundos.
          </p>
          <p className="rounded-lg border border-line bg-panel px-3 py-2">
            <span className="font-semibold">Trade-off:</span> si alguien borra un link, la caché puede seguir redirigiendo unos minutos, hasta que venza su TTL.
          </p>
        </div>
      )}
    </div>
  );
}

"use client";

// Dibujos para la respuesta de ejemplo del ejercicio de Instagram
// (lección "Qué es el diseño de sistemas"). Tres piezas, una por parte:
// requisitos funcionales, no funcionales y like vs foto (consistencia).

import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";

const C = {
  request: "#3b82f6", // azul = petición
  reply: "#22c55e", // verde = respuesta
  error: "#ef4444", // rojo = error
  heavy: "#f97316", // naranja = escritura
  accent: "var(--accent)",
  panel: "var(--panel)",
  paper: "var(--paper)",
  line: "var(--line)",
  ink: "var(--ink)",
  muted: "var(--muted)",
};

/* ───────────────────────── Funcionales ───────────────────────── */

/** Marco de teléfono de 120 × 200 con la pantalla en (14, 22, 92, 156). */
function Phone({ children }: { children: React.ReactNode }) {
  return (
    <g>
      <rect x={6} y={6} width={108} height={188} rx={18} fill={C.panel} stroke={C.line} strokeWidth={2} />
      <rect x={46} y={12} width={28} height={4} rx={2} fill={C.line} />
      <rect x={14} y={22} width={92} height={156} rx={8} fill={C.paper} />
      {children}
    </g>
  );
}

function Heart({ x, y, s = 1, filled = false }: { x: number; y: number; s?: number; filled?: boolean }) {
  return (
    <path
      transform={`translate(${x} ${y}) scale(${s})`}
      d="M0 3C0-1 5-2 6 2c1-4 6-3 6 1 0 3-3 5-6 8-3-3-6-5-6-8Z"
      fill={filled ? C.error : "none"}
      stroke={filled ? C.error : C.muted}
      strokeWidth={1.4}
      strokeLinejoin="round"
    />
  );
}

function Photo({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} rx={4} fill="color-mix(in oklab, var(--accent) 14%, var(--panel))" />
      <circle cx={x + w * 0.72} cy={y + h * 0.3} r={Math.min(w, h) * 0.09} fill="#fbbf24" />
      <path
        d={`M${x} ${y + h} L${x + w * 0.35} ${y + h * 0.5} L${x + w * 0.6} ${y + h * 0.78} L${x + w * 0.78} ${y + h * 0.62} L${x + w} ${y + h} Z`}
        fill="color-mix(in oklab, var(--accent) 45%, var(--panel))"
      />
    </g>
  );
}

const FUNCTIONS = [
  {
    title: "Subir una foto",
    text: "con una descripción",
    draw: (
      <Phone>
        <Photo x={22} y={34} w={76} h={70} />
        <rect x={22} y={112} width={60} height={5} rx={2.5} fill={C.line} />
        <rect x={22} y={122} width={44} height={5} rx={2.5} fill={C.line} />
        <rect x={22} y={146} width={76} height={22} rx={11} fill={C.request} />
        <path d="M60 163v-11m-5 5 5-5 5 5" stroke="white" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      </Phone>
    ),
  },
  {
    title: "Seguir a otras personas",
    text: "para ver lo que publican",
    draw: (
      <Phone>
        <circle cx={60} cy={62} r={20} fill="color-mix(in oklab, var(--accent) 22%, var(--panel))" />
        <circle cx={60} cy={56} r={7} fill={C.panel} />
        <path d="M47 75c3-7 23-7 26 0" fill={C.panel} />
        <rect x={34} y={92} width={52} height={6} rx={3} fill={C.ink} opacity={0.75} />
        <rect x={42} y={104} width={36} height={5} rx={2.5} fill={C.line} />
        <rect x={30} y={124} width={60} height={22} rx={11} fill={C.request} />
        <text x={60} y={139} textAnchor="middle" fontSize={11} fontWeight={600} fill="white">
          Seguir
        </text>
      </Phone>
    ),
  },
  {
    title: "Ver el feed",
    text: "con las fotos de quienes sigues",
    draw: (
      <Phone>
        {[30, 104].map((y, i) => (
          <g key={y}>
            <circle cx={26} cy={y + 4} r={4.5} fill={C.line} />
            <rect x={34} y={y + 1.5} width={30} height={5} rx={2.5} fill={C.line} />
            <Photo x={20} y={y + 12} w={80} h={44} />
            <Heart x={20} y={y + 61} s={0.85} filled={i === 0} />
          </g>
        ))}
      </Phone>
    ),
  },
];

export function IgFunctional() {
  return (
    <figure className="not-prose my-4">
      <div className="grid grid-cols-3 gap-3 sm:gap-5">
        {FUNCTIONS.map((f) => (
          <div key={f.title} className="text-center">
            <svg viewBox="0 0 120 200" className="mx-auto w-full max-w-[9.5rem]" role="img" aria-label={`Pantalla: ${f.title}`}>
              {f.draw}
            </svg>
            <p className="mt-2 text-sm leading-snug font-semibold text-ink">{f.title}</p>
            <p className="text-xs leading-snug text-muted">{f.text}</p>
          </div>
        ))}
      </div>
    </figure>
  );
}

/* ───────────────────────── No funcionales ───────────────────────── */

function Card({ title, caption, children }: { title: string; caption: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col rounded-xl border border-line bg-paper/60 p-4">
      <p className="font-display text-lg leading-tight font-bold text-ink">{title}</p>
      <div className="my-3 flex flex-1 items-center">{children}</div>
      <p className="text-xs leading-snug text-muted">{caption}</p>
    </div>
  );
}

export function IgNonFunctional() {
  return (
    <figure className="not-prose my-4 grid gap-3 sm:grid-cols-3">
      <Card title="Feed en < 500 ms" caption="Latencia: el feed aparece en menos de medio segundo.">
        <svg viewBox="0 0 200 64" className="w-full" role="img" aria-label="Barra de 0 a 1 segundo con el límite en 500 ms y el feed llegando a unos 300 ms">
          <rect x={4} y={22} width={192} height={14} rx={7} fill={C.line} />
          <rect x={4} y={22} width={96} height={14} rx={7} fill="color-mix(in oklab, #22c55e 25%, transparent)" />
          <rect x={4} y={22} width={58} height={14} rx={7} fill={C.reply} />
          <line x1={100} y1={14} x2={100} y2={44} stroke={C.ink} strokeWidth={2} strokeDasharray="3 3" />
          <text x={100} y={10} textAnchor="middle" fontSize={11} fontWeight={600} fill={C.ink}>
            límite 500 ms
          </text>
          {[
            [4, "0"],
            [196, "1 s"],
          ].map(([x, t]) => (
            <text key={t} x={x} y={58} textAnchor={x === 4 ? "start" : "end"} fontSize={10} fill={C.muted}>
              {t}
            </text>
          ))}
          <text x={62} y={58} textAnchor="middle" fontSize={10} fill={C.reply} fontWeight={600}>
            ~300 ms
          </text>
        </svg>
      </Card>

      <Card title="0 fotos perdidas" caption="Durabilidad: cada foto se guarda en varias copias; si un disco falla, sigue a salvo.">
        <svg viewBox="0 0 200 80" className="w-full" role="img" aria-label="Una foto copiada en tres discos; uno falla y la foto sigue en los otros dos">
          <Photo x={4} y={24} w={40} h={32} />
          {[12, 40, 68].map((y, i) => {
            const down = i === 1;
            return (
              <g key={y}>
                <path d={`M48 40 C 80 40, 90 ${y}, 120 ${y}`} fill="none" stroke={down ? C.line : C.request} strokeWidth={1.6} strokeDasharray={down ? "3 3" : undefined} />
                <Cylinder cx={142} top={y - 7} rx={20} ry={5} h={14} on={!down} />
                {down ? (
                  <path d={`M172 ${y - 6}l10 12m0-12-10 12`} stroke={C.error} strokeWidth={2.2} strokeLinecap="round" />
                ) : (
                  <path d={`M171 ${y}l4 4 8-9`} stroke={C.reply} strokeWidth={2.2} fill="none" strokeLinecap="round" strokeLinejoin="round" />
                )}
              </g>
            );
          })}
        </svg>
      </Card>

      <Card title="Muchas lecturas" caption="Escala: cientos de millones de usuarios al día; por cada foto subida se ven cientos (ilustrativo).">
        <div className="w-full">
          <svg viewBox="0 0 200 64" className="w-full" role="img" aria-label="Cuadrícula de 100 celdas: una es una escritura y 99 son lecturas">
            {Array.from({ length: 100 }, (_, i) => {
              const col = i % 20;
              const row = Math.floor(i / 20);
              return <rect key={i} x={4 + col * 9.7} y={4 + row * 11.5} width={7.5} height={9} rx={1.5} fill={i === 0 ? C.heavy : "color-mix(in oklab, #3b82f6 55%, var(--panel))"} />;
            })}
          </svg>
          <p className="mt-1 flex gap-3 text-[11px] text-muted">
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-sm" style={{ background: C.heavy }} /> 1 escritura
            </span>
            <span className="flex items-center gap-1">
              <span className="h-2 w-2 rounded-sm" style={{ background: "color-mix(in oklab, #3b82f6 55%, var(--panel))" }} /> 99 lecturas
            </span>
          </p>
        </div>
      </Card>
    </figure>
  );
}

/** Disco de almacenamiento: base, cuerpo y tapa, en ese orden para que nada tape el texto. */
function Cylinder({ cx, top, rx, ry, h, on }: { cx: number; top: number; rx: number; ry: number; h: number; on: boolean }) {
  const stroke = on ? "#1b6e58" : C.muted;
  const body = on ? "#3dbb98" : C.line;
  return (
    <g>
      <ellipse cx={cx} cy={top + h} rx={rx} ry={ry} fill={body} stroke={stroke} strokeWidth={1} />
      <rect x={cx - rx} y={top} width={rx * 2} height={h} fill={body} />
      <line x1={cx - rx} y1={top} x2={cx - rx} y2={top + h} stroke={stroke} strokeWidth={1} />
      <line x1={cx + rx} y1={top} x2={cx + rx} y2={top + h} stroke={stroke} strokeWidth={1} />
      <ellipse cx={cx} cy={top} rx={rx} ry={ry} fill={on ? "#8ee6cc" : C.line} stroke={stroke} strokeWidth={1} />
    </g>
  );
}

/* ───────────────────────── Like vs foto ───────────────────────── */

/** Ejecuta pasos con retraso; los cancela si el componente se desmonta o se reinicia. */
function useTimeline() {
  const timers = useRef<number[]>([]);
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return (steps: [number, () => void][]) => {
    timers.current.forEach(clearTimeout);
    timers.current = steps.map(([ms, fn]) => window.setTimeout(fn, ms));
  };
}

/** Punto que viaja de (x1, y1) a (x2, y2) una vez por cada `run`. */
function Packet({ run, from, to, color, duration }: { run: number; from: [number, number]; to: [number, number]; color: string; duration: number }) {
  return (
    <motion.circle
      key={run}
      r={6}
      fill={color}
      initial={{ cx: from[0], cy: from[1], opacity: 1 }}
      animate={{ cx: to[0], cy: to[1], opacity: [1, 1, 0] }}
      transition={{ duration, ease: "easeInOut", opacity: { duration, times: [0, 0.9, 1] } }}
    />
  );
}

function MiniPhone({ x, label, children }: { x: number; label: string; children: React.ReactNode }) {
  return (
    <g>
      <rect x={x} y={40} width={70} height={110} rx={12} fill={C.panel} stroke={C.line} strokeWidth={2} />
      <rect x={x + 6} y={52} width={58} height={86} rx={6} fill={C.paper} />
      {children}
      <text x={x + 35} y={170} textAnchor="middle" fontSize={13} fontWeight={600} fill={C.ink}>
        {label}
      </text>
    </g>
  );
}

function Server({ x, y, label }: { x: number; y: number; label: string }) {
  return (
    <g>
      <rect x={x} y={y} width={64} height={44} rx={8} fill="#d3daea" stroke="#8a97b3" strokeWidth={1.2} />
      {[12, 22, 32].map((dy) => (
        <line key={dy} x1={x + 10} y1={y + dy} x2={x + 38} y2={y + dy} stroke="#8a97b3" strokeWidth={2} strokeLinecap="round" />
      ))}
      <circle cx={x + 52} cy={y + 12} r={3} fill={C.reply} />
      <text x={x + 32} y={y - 8} textAnchor="middle" fontSize={12} fill={C.muted}>
        {label}
      </text>
    </g>
  );
}

type LikePhase = "idle" | "sent" | "stale" | "synced";

function LikeDemo() {
  const reduce = useReducedMotion();
  const k = reduce ? 0.3 : 1;
  const [phase, setPhase] = useState<LikePhase>("idle");
  const [run, setRun] = useState(0);
  const play = useTimeline();

  const start = () => {
    setRun((r) => r + 1);
    setPhase("sent");
    play([
      [700 * k, () => setPhase("stale")],
      [2300 * k, () => setPhase("synced")],
    ]);
  };

  const ana = phase === "idle" ? 41 : 42;
  const beto = phase === "synced" ? 42 : 41;
  const status = {
    idle: "Toca el botón: Ana da like a una foto.",
    sent: "Ana ve su like al instante, aunque el servidor todavía no lo procesó.",
    stale: "Beto todavía ve 41. No pasa nada grave: la app sigue respondiendo.",
    synced: "Unos segundos después Beto también ve 42. Eso es consistencia eventual.",
  }[phase];

  return (
    <Demo
      title="El like: disponible primero"
      tone={C.reply}
      button={phase === "idle" ? "♥ Dar like como Ana" : "Repetir"}
      busy={phase === "sent" || phase === "stale"}
      onPlay={start}
      status={status}
    >
      <svg viewBox="0 0 320 180" className="w-full" role="img" aria-label={`Like de Ana: Ana ve ${ana}, Beto ve ${beto}`}>
        <line x1={80} y1={95} x2={128} y2={62} stroke={C.line} strokeWidth={2} />
        <line x1={192} y1={62} x2={240} y2={95} stroke={C.line} strokeWidth={2} strokeDasharray={phase === "stale" ? "4 4" : undefined} />
        <Server x={128} y={40} label="Servidor de likes" />
        <MiniPhone x={10} label="Ana">
          <Photo x={18} y={58} w={54} h={42} />
          <Heart x={20} y={110} s={1} filled={ana === 42} />
          <text x={38} y={120} fontSize={13} fontWeight={700} fill={C.ink}>
            {ana}
          </text>
        </MiniPhone>
        <MiniPhone x={240} label="Beto">
          <Photo x={248} y={58} w={54} h={42} />
          <Heart x={250} y={110} s={1} filled={beto === 42} />
          <motion.text key={beto} x={268} y={120} fontSize={13} fontWeight={700} fill={beto === 42 ? C.reply : C.ink} initial={{ opacity: 0.2 }} animate={{ opacity: 1 }}>
            {beto}
          </motion.text>
          {phase === "stale" && (
            <text x={275} y={134} textAnchor="middle" fontSize={10} fill={C.muted}>
              aún sin cambios
            </text>
          )}
        </MiniPhone>
        {phase === "sent" && <Packet run={run} from={[80, 95]} to={[140, 62]} color={C.request} duration={0.7 * k} />}
        {phase === "stale" && <Packet run={run} from={[180, 62]} to={[240, 95]} color={C.reply} duration={1.6 * k} />}
      </svg>
    </Demo>
  );
}

type PhotoPhase = "idle" | "uploading" | "copying" | "confirming" | "done";

function PhotoDemo() {
  const reduce = useReducedMotion();
  const k = reduce ? 0.3 : 1;
  const [phase, setPhase] = useState<PhotoPhase>("idle");
  const [copies, setCopies] = useState(0);
  const [run, setRun] = useState(0);
  const play = useTimeline();

  const start = () => {
    setRun((r) => r + 1);
    setCopies(0);
    setPhase("uploading");
    play([
      [800 * k, () => setPhase("copying")],
      [1000 * k, () => setCopies(1)],
      [1350 * k, () => setCopies(2)],
      [1700 * k, () => setCopies(3)],
      [1900 * k, () => setPhase("confirming")],
      [2700 * k, () => setPhase("done")],
    ]);
  };

  const status = {
    idle: "Toca el botón: subes una foto nueva.",
    uploading: "La foto viaja al almacenamiento. Tu teléfono espera.",
    copying: "Se guarda en tres copias antes de responder.",
    confirming: "Solo con las copias hechas, el sistema confirma.",
    done: "Ahora sí: “Publicada”. Si confirmara antes, la foto podría perderse.",
  }[phase];

  return (
    <Demo
      title="La foto: guardar antes de confirmar"
      tone={C.request}
      button={phase === "idle" ? "Publicar una foto" : "Repetir"}
      busy={phase !== "idle" && phase !== "done"}
      onPlay={start}
      status={status}
    >
      <svg viewBox="0 0 320 180" className="w-full" role="img" aria-label={`Subida de foto: ${phase === "done" ? "publicada" : "en proceso"}`}>
        <line x1={80} y1={95} x2={190} y2={95} stroke={C.line} strokeWidth={2} />
        <MiniPhone x={10} label="Tú">
          <Photo x={18} y={58} w={54} h={42} />
          {phase === "done" ? (
            <g>
              <circle cx={45} cy={114} r={7} fill={C.reply} />
              <path d="M41.5 114.2l2.4 2.4 4.6-5" stroke="white" strokeWidth={1.8} fill="none" strokeLinecap="round" strokeLinejoin="round" />
              <text x={45} y={133} textAnchor="middle" fontSize={11} fontWeight={700} fill={C.reply}>
                Publicada
              </text>
            </g>
          ) : phase === "idle" ? (
            <rect x={18} y={110} width={54} height={18} rx={9} fill={C.request} />
          ) : (
            <text x={45} y={123} textAnchor="middle" fontSize={11} fill={C.muted}>
              Subiendo…
            </text>
          )}
        </MiniPhone>
        <text x={250} y={34} textAnchor="middle" fontSize={12} fill={C.muted}>
          Almacenamiento
        </text>
        {[0, 1, 2].map((i) => {
          const y = 52 + i * 40;
          const on = copies > i;
          return (
            <g key={i}>
              <Cylinder cx={250} top={y} rx={42} ry={8} h={18} on={on} />
              <text x={250} y={y + 18} textAnchor="middle" fontSize={12} fontWeight={600} fill={on ? "white" : C.muted}>
                copia {i + 1}
              </text>
            </g>
          );
        })}
        {phase === "uploading" && <Packet run={run} from={[80, 95]} to={[205, 95]} color={C.request} duration={0.8 * k} />}
        {phase === "confirming" && <Packet run={run} from={[205, 95]} to={[80, 95]} color={C.reply} duration={0.8 * k} />}
      </svg>
    </Demo>
  );
}

function Demo({
  title,
  tone,
  button,
  busy,
  onPlay,
  status,
  children,
}: {
  title: string;
  tone: string;
  button: string;
  busy: boolean;
  onPlay: () => void;
  status: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col rounded-xl border border-line bg-paper/60 p-4">
      <p className="flex items-start gap-2 font-display leading-snug font-semibold text-ink">
        <span aria-hidden className="mt-[0.4em] h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: tone }} />
        {title}
      </p>
      <div className="mt-2">{children}</div>
      <p className="min-h-[2.75rem] text-sm leading-snug text-muted" aria-live="polite">
        {status}
      </p>
      <button
        type="button"
        onClick={onPlay}
        disabled={busy}
        className="mt-3 h-11 rounded-full bg-ink px-5 text-sm font-medium text-paper transition-opacity hover:opacity-90 disabled:opacity-40"
      >
        {busy ? "Mirando cómo pasa…" : button}
      </button>
    </div>
  );
}

export function IgConsistency() {
  return (
    <figure className="not-prose my-4 grid gap-3 sm:grid-cols-2">
      <LikeDemo />
      <PhotoDemo />
    </figure>
  );
}

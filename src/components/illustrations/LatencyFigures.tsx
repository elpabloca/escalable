"use client";

// Dibujos de la lección "Latencia y throughput". Son ilustraciones (casi)
// estáticas: cada una explica una sola idea de la lección. Colores del sitio:
// azul = petición, naranja = pesada o lenta, verde = respuesta, rojo = error.

import { useState } from "react";
import { motion, useReducedMotion } from "motion/react";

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
function Person({ x, y, s = 1, fill = "var(--iso-person)" }: { x: number; y: number; s?: number; fill?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <circle cx={0} cy={-7} r={4.5} fill={fill} />
      <path d="M-7 6c0-8 14-8 14 0Z" fill={fill} />
    </g>
  );
}

function Server({ x, y, w = 56, h = 64, label }: { x: number; y: number; w?: number; h?: number; label?: string }) {
  return (
    <g>
      <rect x={x - w / 2} y={y - h / 2} width={w} height={h} rx={8} fill="var(--panel)" stroke="var(--ink)" strokeOpacity={0.6} strokeWidth={1.5} />
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={x - w / 2 + 7} y={y - h / 2 + 8 + i * 18} width={w - 14} height={12} rx={3} fill="var(--line)" />
          <circle cx={x + w / 2 - 13} cy={y - h / 2 + 14 + i * 18} r={2} fill={C.reply} />
        </g>
      ))}
      {label && (
        <text x={x} y={y + h / 2 + 16} textAnchor="middle" fontSize={12} fill="var(--muted)">
          {label}
        </text>
      )}
    </g>
  );
}

/* ------------------------------------------------------------------ */
/* Dibujo 1: la ida y vuelta de una petición                           */
/* ------------------------------------------------------------------ */

export function RoundTripFigure() {
  const reduce = useReducedMotion();
  const loop = { duration: 2.4, repeat: Infinity, repeatDelay: 0.8, ease: "linear" as const };
  const times = [0, 0.46, 0.54, 1];

  return (
    <Figure caption="La latencia es todo el viaje: la petición sale del teléfono, el servidor trabaja y la respuesta vuelve. El cronómetro corre desde que tocas hasta que ves el resultado.">
      <svg viewBox="0 0 400 200" className="w-full" role="img" aria-label="Un teléfono envía una petición a un servidor y recibe la respuesta: la ida y vuelta tarda 200 ms, eso es la latencia">
        <defs>
          <marker id="rt-blue" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto">
            <path d="M0 0L10 5L0 10Z" fill={C.request} />
          </marker>
          <marker id="rt-green" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={7} markerHeight={7} orient="auto">
            <path d="M0 0L10 5L0 10Z" fill={C.reply} />
          </marker>
        </defs>

        {/* Teléfono */}
        <g>
          <rect x={30} y={80} width={46} height={80} rx={9} fill="var(--panel)" stroke="var(--ink)" strokeOpacity={0.7} strokeWidth={2} />
          <rect x={36} y={90} width={34} height={56} rx={3} fill="color-mix(in oklab, #3b82f6 14%, var(--panel))" />
          <rect x={41} y={98} width={24} height={4} rx={2} fill={C.request} opacity={0.6} />
          <rect x={41} y={106} width={18} height={4} rx={2} fill={C.request} opacity={0.35} />
          <rect x={41} y={114} width={22} height={4} rx={2} fill={C.request} opacity={0.35} />
          <circle cx={53} cy={153} r={2.5} fill="var(--ink)" opacity={0.5} />
          <text x={53} y={180} textAnchor="middle" fontSize={12} fill="var(--muted)">
            usuario
          </text>
        </g>

        <Server x={340} y={120} label="servidor" />

        {/* Ida y vuelta */}
        <line x1={88} y1={104} x2={302} y2={104} stroke={C.request} strokeWidth={2.5} markerEnd="url(#rt-blue)" />
        <text x={195} y={96} textAnchor="middle" fontSize={12} fontWeight={600} fill={C.request}>
          petición
        </text>
        <line x1={306} y1={138} x2={92} y2={138} stroke={C.reply} strokeWidth={2.5} markerEnd="url(#rt-green)" />
        <text x={195} y={156} textAnchor="middle" fontSize={12} fontWeight={600} fill={C.reply}>
          respuesta
        </text>

        {!reduce && (
          <motion.circle
            r={6}
            stroke="var(--panel)"
            strokeWidth={1.5}
            initial={{ cx: 88, cy: 104, fill: C.request }}
            animate={{ cx: [88, 302, 302, 92], cy: [104, 104, 138, 138], fill: [C.request, C.request, C.reply, C.reply] }}
            transition={{ ...loop, times }}
          />
        )}

        {/* Cronómetro */}
        <g transform="translate(195 42)">
          <rect x={-4} y={-31} width={8} height={6} rx={1.5} fill="var(--ink)" opacity={0.7} />
          <circle r={22} fill="var(--panel)" stroke="var(--ink)" strokeOpacity={0.7} strokeWidth={2} />
          {[0, 90, 180, 270].map((a) => (
            <line key={a} x1={0} y1={-17} x2={0} y2={-14} stroke="var(--muted)" strokeWidth={1.5} transform={`rotate(${a})`} />
          ))}
          <motion.line
            x1={0}
            y1={0}
            x2={0}
            y2={-15}
            stroke={C.error}
            strokeWidth={2}
            strokeLinecap="round"
            animate={reduce ? undefined : { rotate: [0, 360] }}
            transition={loop}
            style={{ originX: "0px", originY: "0px" }}
          />
          <circle r={2.5} fill="var(--ink)" />
        </g>
        <text x={228} y={38} fontSize={15} fontWeight={700} fill="var(--ink)">
          200 ms
        </text>
        <text x={228} y={55} fontSize={12} fill="var(--muted)">
          = latencia
        </text>

        {/* Llave que abarca toda la ida y vuelta */}
        <path d="M88 76 v-6 h214 v6" fill="none" stroke="var(--muted)" strokeWidth={1.2} strokeDasharray="3 3" />
      </svg>
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Dibujo 2: la cajera del supermercado                                */
/* ------------------------------------------------------------------ */

function Till({ x, y, queue, w = 40 }: { x: number; y: number; queue: number; w?: number }) {
  return (
    <g>
      {/* Reloj: lo que tarda cada cliente no cambia */}
      <g transform={`translate(${x} ${y - 40})`}>
        <rect x={-21} y={-10} width={42} height={20} rx={10} fill="color-mix(in oklab, #f59e0b 16%, var(--panel))" />
        <circle cx={-12} cy={0} r={4.5} fill="none" stroke={C.heavy} strokeWidth={1.4} />
        <path d="M-12 -2.5v2.5h2" fill="none" stroke={C.heavy} strokeWidth={1.3} strokeLinecap="round" />
        <text x={7} y={3.5} textAnchor="middle" fontSize={9.5} fontWeight={600} className="fill-amber-700 dark:fill-amber-400">
          2 min
        </text>
      </g>
      {/* Cajera detrás de la caja */}
      <Person x={x} y={y - 12} fill="var(--muted)" />
      <rect x={x - w / 2} y={y - 6} width={w} height={14} rx={3} fill="var(--line)" stroke="var(--ink)" strokeOpacity={0.35} />
      {/* Cliente que está siendo atendido y fila */}
      {Array.from({ length: queue }, (_, i) => (
        <Person key={i} x={x} y={y + 30 + i * 21} s={0.85} fill={i === 0 ? C.request : "var(--iso-person)"} />
      ))}
    </g>
  );
}

function TillPanel({ tills, queues, total, title }: { tills: number; queues: number[]; total: number; title: string }) {
  const width = 280;
  const gap = width / tills;
  return (
    <div className="rounded-2xl bg-paper/60 p-4">
      <p className="text-sm font-semibold">{title}</p>
      <svg viewBox={`0 0 ${width} 230`} className="mt-2 w-full" role="img" aria-label={`${title}: ${total} clientes por hora, 2 minutos por cliente`}>
        {Array.from({ length: tills }, (_, i) => (
          <Till key={i} x={gap * i + gap / 2} y={62} queue={queues[i]} w={Math.min(40, gap - 8)} />
        ))}
      </svg>
      <p className="mt-1 text-center font-mono text-2xl font-semibold tabular-nums" style={{ color: C.request }}>
        {total} <span className="text-base font-normal text-muted">clientes/hora</span>
      </p>
    </div>
  );
}

export function CashierFigure() {
  return (
    <Figure caption="Con 6 cajas atiendes 6 veces más clientes por hora (más throughput), pero cada cliente sigue tardando 2 minutos en la caja (la misma latencia). Lo único que mejora para el cliente es que espera menos en la fila.">
      <div className="grid gap-4 sm:grid-cols-2">
        <TillPanel title="1 caja" tills={1} queues={[7]} total={30} />
        <TillPanel title="6 cajas" tills={6} queues={[2, 2, 1, 2, 1, 2]} total={180} />
      </div>
      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: C.request }} />
          cliente que está siendo atendido
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[var(--iso-person)]" />
          cliente en la fila
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: C.heavy }} />
          tiempo de atención por cliente
        </span>
      </div>
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Dibujo 4: qué pieza mejora qué                                     */
/* ------------------------------------------------------------------ */

const LAT = "#0f9f6e"; // verde: baja la latencia
const THR = "#2f5bff"; // azul: sube el throughput

function Node({ x, y, w, h = 40, title, sub, tone }: { x: number; y: number; w: number; h?: number; title: string; sub?: string; tone?: string }) {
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

function Arrow({ d, dashed }: { d: string; dashed?: boolean }) {
  return <path d={d} fill="none" stroke="var(--muted)" strokeWidth={1.5} strokeDasharray={dashed ? "4 4" : undefined} markerEnd="url(#arch-arrow)" />;
}

export function ArchitectureFigure() {
  return (
    <Figure
      caption={
        <>
          En <strong style={{ color: LAT }}>verde</strong>, lo que baja la latencia: la CDN sirve desde cerca del usuario y la caché evita ir a la base de datos. En{" "}
          <strong style={{ color: THR }}>azul</strong>, lo que sube el throughput: el load balancer reparte el tráfico entre varios servidores iguales.
        </>
      }
    >
      <svg viewBox="0 0 480 300" className="w-full" role="img" aria-label="Usuarios, CDN, load balancer, tres servidores, caché Redis y base de datos">
        <defs>
          <marker id="arch-arrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
            <path d="M0 0L10 5L0 10Z" fill="var(--muted)" />
          </marker>
        </defs>

        {/* Grupo que sube el throughput */}
        <rect x={110} y={52} width={196} height={222} rx={16} fill="none" stroke={THR} strokeWidth={1.5} strokeDasharray="6 5" />
        <text x={208} y={44} textAnchor="middle" fontSize={13.5} fontWeight={700} fill={THR}>
          ↑ sube el throughput
        </text>

        {/* Usuarios */}
        <g>
          <Person x={30} y={168} />
          <Person x={50} y={160} />
          <Person x={40} y={186} />
          <text x={42} y={212} textAnchor="middle" fontSize={13} fill="var(--muted)">
            usuarios
          </text>
        </g>

        {/* CDN cerca de los usuarios */}
        <Node x={44} y={82} w={76} h={44} title="CDN" sub="cerca de ti" tone={LAT} />
        <Arrow d="M44 150 V104" dashed />
        <text x={38} y={124} textAnchor="end" fontSize={11.5} fill="var(--muted)">
          fotos
        </text>
        <text x={38} y={136} textAnchor="end" fontSize={11.5} fill="var(--muted)">
          y JS
        </text>

        {/* Load balancer */}
        <Arrow d="M66 172 H122" />
        <Node x={158} y={172} w={72} h={48} title="Load" sub="balancer" tone={THR} />

        {/* Servidores */}
        {[92, 172, 252].map((y) => (
          <g key={y}>
            <Arrow d={`M192 172 C 210 172, 210 ${y}, 228 ${y}`} />
            <Node x={262} y={y} w={72} title="Servidor" tone={THR} />
            <Arrow d={`M294 ${y} C 316 ${y}, 316 172, 336 172`} />
          </g>
        ))}

        {/* Caché */}
        <Node x={368} y={172} w={64} h={48} title="Caché" sub="Redis" tone={LAT} />
        <Arrow d="M399 172 H418" />

        {/* Base de datos */}
        <g transform="translate(446 172)">
          <ellipse cx={0} cy={18} rx={22} ry={6} fill="#3dbb98" stroke="#1b6e58" />
          <rect x={-22} y={-18} width={44} height={36} fill="#3dbb98" />
          <line x1={-22} y1={-18} x2={-22} y2={18} stroke="#1b6e58" />
          <line x1={22} y1={-18} x2={22} y2={18} stroke="#1b6e58" />
          <ellipse cx={0} cy={-18} rx={22} ry={6} fill="#8ee6cc" stroke="#1b6e58" />
          <text x={0} y={44} textAnchor="middle" fontSize={12.5} fill="var(--muted)">
            base de
          </text>
          <text x={0} y={57} textAnchor="middle" fontSize={12.5} fill="var(--muted)">
            datos
          </text>
        </g>

        <text x={400} y={120} textAnchor="middle" fontSize={13.5} fontWeight={700} fill={LAT}>
          ↓ baja la latencia
        </text>
        <path d="M376 126 L370 142" stroke={LAT} strokeWidth={1.5} markerEnd="url(#arch-arrow)" />
        <text x={44} y={48} textAnchor="middle" fontSize={13.5} fontWeight={700} fill={LAT}>
          ↓ baja la latencia
        </text>
      </svg>
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Dibujo 6: percentiles en un histograma con cola larga               */
/* ------------------------------------------------------------------ */

// Datos ilustrativos: cuántas peticiones (de 10 000) cayeron en cada rango.
// Cuerpo: rangos de 20 ms de 0 a 500 ms. Cola: rangos de 500 ms de 0,5 a 6 s.
// Están elegidos para que el p50 dé 80 ms, el p99 3 s y el promedio unos 180 ms.
const BODY = [100, 900, 2100, 1900, 1300, 800, 520, 380, 290, 230, 180, 150, 125, 105, 90, 78, 68, 60, 53, 47, 42, 38, 34, 31, 28];
const TAIL = [90, 60, 45, 32, 24, 22, 19, 17, 15, 14, 13];

export function PercentileFigure() {
  const [showMean, setShowMean] = useState(true);
  const W = 400;
  const left = 16;
  const bodyW = 248; // 0–500 ms
  const tailW = 120; // 0,5–6 s
  const gapX = 10; // corte del eje
  const base = 200;
  const max = 2150;
  const h = (n: number) => Math.max(2, (n / max) * 150);
  const xBody = (ms: number) => left + (ms / 500) * bodyW;
  const xTail = (ms: number) => left + bodyW + gapX + ((ms - 500) / 5500) * tailW;
  const bw = bodyW / BODY.length;
  const tw = tailW / TAIL.length;

  const p50 = xBody(80);
  const mean = xBody(180);
  const p99 = xTail(3000);

  return (
    <Figure caption="Datos ilustrativos de 10 000 peticiones. La mayoría tarda menos de 100 ms, pero hay una cola larga de peticiones lentas a la derecha. El promedio no describe a nadie: no es lo que siente la mayoría ni lo que sufre el 1 % más lento.">
      <div className="mb-3 flex justify-end">
        <button
          type="button"
          onClick={() => setShowMean((v) => !v)}
          aria-pressed={showMean}
          className="h-9 rounded-full border border-line px-4 text-sm text-muted transition hover:text-ink"
        >
          {showMean ? "Ocultar el promedio" : "Mostrar el promedio"}
        </button>
      </div>
      <svg viewBox={`0 0 ${W} 250`} className="w-full" role="img" aria-label="Histograma de tiempos de respuesta: p50 en 80 ms y p99 en 3 segundos, con una cola larga a la derecha">
        {BODY.map((n, i) => (
          <rect key={`b${i}`} x={left + i * bw + 0.5} y={base - h(n)} width={bw - 1} height={h(n)} rx={1.5} fill={C.request} opacity={0.85} />
        ))}
        {TAIL.map((n, i) => {
          const from = 500 + i * 500;
          const slow = from >= 3000;
          return (
            <rect
              key={`t${i}`}
              x={left + bodyW + gapX + i * tw + 0.5}
              y={base - h(n)}
              width={tw - 1}
              height={h(n)}
              rx={1.5}
              fill={slow ? C.error : C.heavy}
              opacity={0.85}
            />
          );
        })}

        {/* Eje X con corte */}
        <line x1={left} y1={base} x2={left + bodyW + 3} y2={base} stroke="var(--muted)" />
        <line x1={left + bodyW + gapX - 3} y1={base} x2={left + bodyW + gapX + tailW} y2={base} stroke="var(--muted)" />
        <path
          d={`M${left + bodyW} ${base + 5} l5 -10 M${left + bodyW + gapX - 5} ${base + 5} l5 -10`}
          stroke="var(--muted)"
          strokeWidth={1.2}
        />
        {[0, 100, 200, 300, 400, 500].map((ms) => (
          <text key={ms} x={xBody(ms)} y={base + 16} textAnchor="middle" fontSize={12} fill="var(--muted)">
            {ms}
          </text>
        ))}
        {[3000, 6000].map((ms) => (
          <text key={ms} x={xTail(ms)} y={base + 16} textAnchor={ms === 6000 ? "end" : "middle"} fontSize={12} fill="var(--muted)">
            {ms / 1000} s
          </text>
        ))}
        <text x={xBody(250)} y={base + 34} textAnchor="middle" fontSize={13} fill="var(--muted)">
          tiempo de respuesta (ms)
        </text>
        <text x={left + bodyW + gapX + tailW / 2} y={base + 34} textAnchor="middle" fontSize={13} fill="var(--muted)">
          la cola lenta
        </text>

        {/* p50 */}
        <line x1={p50} y1={30} x2={p50} y2={base} stroke="var(--ink)" strokeWidth={1.8} />
        <text x={p50 + 5} y={30} fontSize={14} fontWeight={700} fill="var(--ink)">
          p50 = 80 ms
        </text>
        <text x={p50 + 5} y={47} fontSize={12} fill="var(--muted)">
          la mitad tarda menos
        </text>

        {/* promedio */}
        {showMean && (
          <g>
            <line x1={mean} y1={70} x2={mean} y2={base} stroke="var(--muted)" strokeWidth={1.5} strokeDasharray="4 4" />
            <text x={mean + 5} y={76} fontSize={13} fontWeight={600} fill="var(--muted)">
              promedio ≈ 180 ms
            </text>
          </g>
        )}

        {/* p99 */}
        <line x1={p99} y1={30} x2={p99} y2={base} stroke={C.error} strokeWidth={1.8} />
        <text x={p99 - 5} y={30} textAnchor="end" fontSize={14} fontWeight={700} fill={C.error}>
          p99 = 3 s
        </text>
        <text x={p99 - 5} y={47} textAnchor="end" fontSize={12} fill="var(--muted)">
          el 1 % tarda más
        </text>
      </svg>
      <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: C.request }} />
          peticiones normales
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: C.heavy }} />
          lentas
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-sm" style={{ background: C.error }} />
          el 1 % más lento (más allá del p99)
        </span>
      </div>
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Dibujo 7: la escalera de unidades de tiempo                         */
/* ------------------------------------------------------------------ */

const UNITS = [
  { name: "segundo", sym: "s", factor: 1e9 },
  { name: "milisegundo", sym: "ms", factor: 1e6 },
  { name: "microsegundo", sym: "µs", factor: 1e3 },
  { name: "nanosegundo", sym: "ns", factor: 1 },
] as const;

const fmt = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 6 });

/** Números como en el resto del sitio: miles separados con espacio fino. */
function num(n: number) {
  return fmt.format(n).replace(/\./g, " ");
}

export function UnitStairsFigure() {
  const [value, setValue] = useState(250);
  const [unit, setUnit] = useState<(typeof UNITS)[number]["sym"]>("ms");
  const ns = value * UNITS.find((u) => u.sym === unit)!.factor;

  const stepW = 92;
  const stepH = 36;
  return (
    <Figure caption="Cada escalón es 1 000 veces más pequeño que el anterior. Bajar un escalón es multiplicar el número por 1 000; subirlo es dividir entre 1 000.">
      <svg viewBox="0 0 400 230" className="w-full" role="img" aria-label="Escalera de unidades: segundo, milisegundo, microsegundo y nanosegundo; cada bajada divide entre 1 000">
        <defs>
          <marker id="stairs-arrow" viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
            <path d="M0 0L10 5L0 10Z" fill={C.heavy} />
          </marker>
        </defs>
        {UNITS.map((u, i) => {
          const x = 16 + i * stepW;
          const y = 50 + i * stepH;
          return (
            <g key={u.sym}>
              <rect
                x={x}
                y={y}
                width={stepW}
                height={220 - y}
                fill={`color-mix(in oklab, var(--accent) ${34 - i * 8}%, var(--panel))`}
                stroke="var(--accent)"
                strokeOpacity={0.5}
              />
              <text x={x + stepW / 2} y={y + 26} textAnchor="middle" fontSize={20} fontWeight={700} fill="var(--ink)" className="font-mono">
                {u.sym}
              </text>
              <text x={x + stepW / 2} y={y + 44} textAnchor="middle" fontSize={10.5} fill="var(--muted)">
                1 {u.name}
              </text>
              {i < UNITS.length - 1 && (
                <g>
                  <path
                    d={`M${x + stepW - 22} ${y - 6} Q ${x + stepW + 6} ${y - 30}, ${x + stepW + 26} ${y + stepH - 8}`}
                    fill="none"
                    stroke={C.heavy}
                    strokeWidth={1.8}
                    markerEnd="url(#stairs-arrow)"
                  />
                  <text x={x + stepW + 4} y={y - 22} textAnchor="middle" fontSize={11.5} fontWeight={700} className="fill-amber-700 dark:fill-amber-400">
                    ÷ 1 000
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Convertidor */}
      <div className="mt-5 rounded-2xl bg-paper/60 p-4">
        <p className="text-sm font-semibold">Pruébalo: escribe un tiempo</p>
        <div className="mt-3 flex flex-wrap items-center gap-2">
          <input
            type="number"
            inputMode="decimal"
            min={0}
            value={Number.isFinite(value) ? value : ""}
            onChange={(e) => setValue(Number(e.target.value))}
            className="h-11 w-32 rounded-xl border border-line bg-panel px-3 font-mono text-base tabular-nums"
            aria-label="Cantidad"
          />
          <div className="flex rounded-full border border-line p-1 text-sm" role="group" aria-label="Unidad">
            {UNITS.map((u) => (
              <button
                key={u.sym}
                type="button"
                onClick={() => setUnit(u.sym)}
                aria-pressed={unit === u.sym}
                className={`h-9 min-w-11 rounded-full px-3 font-mono transition ${unit === u.sym ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}
              >
                {u.sym}
              </button>
            ))}
          </div>
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {UNITS.map((u) => (
            <div key={u.sym} className={`rounded-xl border px-3 py-2 ${u.sym === unit ? "border-accent/50" : "border-line"} bg-panel`}>
              <dt className="text-xs text-muted">{u.name}s</dt>
              <dd className="mt-0.5 font-mono text-sm font-medium break-all tabular-nums">
                {num(ns / u.factor)} {u.sym}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Dibujo 8: los números que conviene saber, en tiempo real y humano   */
/* ------------------------------------------------------------------ */

const OPS = [
  { label: "Leer de la RAM", real: "~100 ns", human: "1 segundo", perSec: "~10 millones", ns: 100, color: C.request },
  { label: "Leer del SSD", real: "~100 µs", human: "~17 minutos", perSec: "~10 000", ns: 100_000, color: C.heavy },
  { label: "Ida y vuelta en el mismo centro de datos", real: "~0,5 ms", human: "~1,4 horas", perSec: "~2 000", ns: 500_000, color: C.reply },
  { label: "Ida y vuelta Colombia ↔ Europa", real: "~150 ms", human: "~17 días", perSec: "6 o 7", ns: 150_000_000, color: C.error },
];

export function HumanScaleFigure() {
  const [human, setHuman] = useState(false);
  const minLog = 1; // 10 ns
  const maxLog = Math.log10(150_000_000);

  return (
    <Figure caption="Las barras están en escala logarítmica: cada tramo del mismo largo es 10 veces más tiempo. A escala humana, si leer de la RAM tardara un segundo, una petición a Europa tardaría más de dos semanas. Por eso existen la caché en memoria y las CDN.">
      <div className="flex justify-end">
        <div className="flex rounded-full border border-line p-1 text-sm" role="group" aria-label="Escala">
          {[
            { v: false, t: "Tiempo real" },
            { v: true, t: "Si la RAM tardara 1 s" },
          ].map((o) => (
            <button
              key={o.t}
              type="button"
              onClick={() => setHuman(o.v)}
              aria-pressed={human === o.v}
              className={`h-9 rounded-full px-4 transition ${human === o.v ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}
            >
              {o.t}
            </button>
          ))}
        </div>
      </div>
      <ul className="mt-5 space-y-4">
        {OPS.map((o, i) => {
          const pct = 8 + ((Math.log10(o.ns) - minLog) / (maxLog - minLog)) * 92;
          return (
            <li key={o.label}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="text-ink/85">{o.label}</span>
                <motion.span
                  key={human ? "h" : "r"}
                  initial={{ opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="shrink-0 font-mono text-[13px] font-semibold whitespace-nowrap tabular-nums"
                  style={{ color: o.color }}
                >
                  {human ? o.human : o.real}
                </motion.span>
              </div>
              <div className="mt-1.5 h-3 rounded-full bg-line/60">
                <motion.div
                  className="h-3 rounded-full"
                  style={{ background: o.color }}
                  initial={{ width: 0 }}
                  whileInView={{ width: `${pct}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.7, delay: i * 0.1, ease: "easeOut" }}
                />
              </div>
              <p className="mt-1 text-xs text-muted">Caben {o.perSec} en un segundo</p>
            </li>
          );
        })}
      </ul>
    </Figure>
  );
}

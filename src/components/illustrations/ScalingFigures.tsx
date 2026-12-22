"use client";

// Dibujos de la lección "Escalado vertical y horizontal, y CAP". Cada uno
// explica una sola idea; las simulaciones de la lección están en
// components/interactive (CartSim y CapPartitionSim).

import { motion, useReducedMotion } from "motion/react";
import { C, Db, Figure, Node, Person, Phone, Server } from "./shared";

const HORIZONTAL = "#2f5bff";
const VERTICAL = "#d97706";

function Marker({ id, color = "var(--muted)" }: { id: string; color?: string }) {
  return (
    <marker id={id} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
      <path d="M0 0L10 5L0 10Z" fill={color} />
    </marker>
  );
}

/* ------------------------------------------------------------------ */
/* Dibujo 1: un solo servidor que ya no da abasto                      */
/* ------------------------------------------------------------------ */

export function OverloadFigure() {
  const reduce = useReducedMotion();
  const phones = [
    { x: 34, y: 46 },
    { x: 78, y: 70 },
    { x: 34, y: 112 },
    { x: 78, y: 136 },
    { x: 34, y: 178 },
    { x: 78, y: 202 },
  ];
  const target = { x: 286, y: 128 };
  return (
    <Figure caption="Todos los usuarios llegan a la misma máquina. Cuando la CPU llega al 100 %, las peticiones empiezan a esperar su turno y cada respuesta tarda más.">
      <svg viewBox="0 0 400 240" className="w-full" role="img" aria-label="Muchos teléfonos envían peticiones a un único servidor con la CPU al 100 %, que responde lento">
        <defs>
          <Marker id="ov-arrow" color={C.request} />
        </defs>
        {phones.map((p, i) => (
          <g key={i}>
            <path
              d={`M${p.x + 16} ${p.y} Q ${180} ${(p.y + target.y) / 2}, ${target.x - 58} ${target.y - 20 + i * 8}`}
              fill="none"
              stroke={C.request}
              strokeOpacity={0.55}
              strokeWidth={1.6}
              markerEnd="url(#ov-arrow)"
            />
            <Phone x={p.x} y={p.y} s={0.9} />
          </g>
        ))}

        {/* Peticiones esperando en la puerta */}
        {[0, 1, 2, 3].map((i) => (
          <motion.circle
            key={i}
            cx={target.x - 70 - i * 12}
            cy={target.y + 54}
            r={4.5}
            fill={C.request}
            animate={reduce ? undefined : { opacity: [0.35, 1, 0.35] }}
            transition={{ duration: 1.4, repeat: Infinity, delay: i * 0.2 }}
          />
        ))}
        <text x={target.x - 88} y={target.y + 76} textAnchor="middle" fontSize={12} fill="var(--muted)">
          esperando turno
        </text>

        <Server x={target.x} y={target.y} w={84} h={118} tone={C.error} />

        {/* Medidor de CPU */}
        <g transform={`translate(${target.x} 36)`}>
          <path d="M-30 0 A30 30 0 0 1 30 0" fill="none" stroke="var(--line)" strokeWidth={8} strokeLinecap="round" />
          <path d="M-30 0 A30 30 0 0 1 30 0" fill="none" stroke={C.error} strokeWidth={8} strokeLinecap="round" />
          <motion.line
            x1={0}
            y1={0}
            x2={25}
            y2={0}
            stroke="var(--ink)"
            strokeWidth={2.5}
            strokeLinecap="round"
            animate={reduce ? undefined : { rotate: [-6, 2, -6] }}
            transition={{ duration: 0.5, repeat: Infinity }}
            style={{ originX: "0px", originY: "0px" }}
          />
          <circle r={3.5} fill="var(--ink)" />
          <text x={0} y={18} textAnchor="middle" fontSize={13} fontWeight={700} fill={C.error}>
            CPU 100 %
          </text>
        </g>

        {/* Reloj de arena: lento */}
        <g transform={`translate(${target.x + 70} ${target.y - 6})`}>
          <path d="M-9 -14h18M-9 14h18M-7 -14c0 9 14 9 14 14s-14 5-14 14M7 -14c0 9-14 9-14 14s14 5 14 14" fill="none" stroke={C.heavy} strokeWidth={2} strokeLinecap="round" />
          <path d="M-4 9 h8 l-4 -5Z" fill={C.heavy} />
          <text x={0} y={32} textAnchor="middle" fontSize={13} fontWeight={700} className="fill-amber-700 dark:fill-amber-400">
            lento
          </text>
        </g>
      </svg>
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Dibujo 2: vertical contra horizontal                                */
/* ------------------------------------------------------------------ */

function Panel({ title, tone, children }: { title: string; tone: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-paper/60 p-4">
      <p className="text-sm font-semibold" style={{ color: tone }}>
        {title}
      </p>
      {children}
    </div>
  );
}

export function ScaleCompareFigure() {
  const sizes = [
    { x: 46, w: 38, h: 48, cpu: "4 CPU", cost: "$" },
    { x: 128, w: 54, h: 84, cpu: "16 CPU", cost: "$$$" },
    { x: 226, w: 78, h: 136, cpu: "64 CPU", cost: "$$$$$$$" },
  ];
  const floor = 200;
  return (
    <Figure caption="Vertical: la misma máquina, cada vez más grande y más cara, hasta un techo, y si se cae se cae todo. Horizontal: más máquinas normales detrás de un load balancer; para crecer agregas otra.">
      <div className="grid gap-4 sm:grid-cols-2">
        <Panel title="Vertical (scale up)" tone={VERTICAL}>
          <svg viewBox="0 0 300 250" className="mt-2 w-full" role="img" aria-label="Un servidor que crece de 4 a 64 CPU hasta un techo, con la advertencia de punto único de falla">
            <defs>
              <Marker id="sc-up" color={VERTICAL} />
            </defs>
            {/* Techo */}
            <line x1={10} y1={30} x2={290} y2={30} stroke={C.error} strokeWidth={2} strokeDasharray="6 5" />
            <text x={290} y={22} textAnchor="end" fontSize={12} fontWeight={600} fill={C.error}>
              límite: la máquina más grande
            </text>
            {sizes.map((s) => (
              <g key={s.cpu}>
                <Server x={s.x} y={floor - s.h / 2} w={s.w} h={s.h} />
                <text x={s.x} y={floor + 17} textAnchor="middle" fontSize={12} fontWeight={600} fill="var(--ink)">
                  {s.cpu}
                </text>
                <text x={s.x} y={floor + 33} textAnchor="middle" fontSize={12} fontWeight={600} className="fill-amber-700 dark:fill-amber-400">
                  {s.cost}
                </text>
              </g>
            ))}
            <path d="M40 140 Q 70 70, 170 64" fill="none" stroke={VERTICAL} strokeWidth={2.2} markerEnd="url(#sc-up)" />
            <text x={100} y={50} textAnchor="middle" fontSize={12} fontWeight={600} fill={VERTICAL}>
              más CPU, más RAM
            </text>
            {/* Punto único de falla */}
            <g transform="translate(226 104)">
              <circle r={13} fill={C.error} />
              <text x={0} y={5} textAnchor="middle" fontSize={16} fontWeight={800} fill="white">
                !
              </text>
            </g>
          </svg>
          <p className="mt-1 flex items-center gap-2 text-sm font-medium text-red-700 dark:text-red-400">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white">!</span>
            Único punto de falla
          </p>
        </Panel>

        <Panel title="Horizontal (scale out)" tone={HORIZONTAL}>
          <svg viewBox="0 0 300 250" className="mt-2 w-full" role="img" aria-label="Usuarios, un load balancer y cuatro servidores iguales en fila, con espacio para agregar más">
            <defs>
              <Marker id="sc-side" color={HORIZONTAL} />
              <Marker id="sc-lb" />
            </defs>
            <Person x={128} y={26} />
            <Person x={150} y={20} />
            <Person x={172} y={26} />
            <path d="M150 38 V56" stroke="var(--muted)" strokeWidth={1.5} markerEnd="url(#sc-lb)" />
            <Node x={150} y={78} w={120} h={36} title="Load balancer" tone={HORIZONTAL} />
            {[40, 100, 160, 220].map((x) => (
              <g key={x}>
                <path d={`M150 96 C 150 118, ${x} 112, ${x} 132`} fill="none" stroke="var(--muted)" strokeWidth={1.3} markerEnd="url(#sc-lb)" />
                <Server x={x} y={166} w={44} h={60} />
              </g>
            ))}
            {/* Servidor que puedes agregar */}
            <rect x={258} y={136} width={36} height={60} rx={8} fill="none" stroke={HORIZONTAL} strokeWidth={1.5} strokeDasharray="4 4" />
            <text x={276} y={172} textAnchor="middle" fontSize={20} fontWeight={600} fill={HORIZONTAL}>
              +
            </text>
            <path d="M24 222 H286" stroke={HORIZONTAL} strokeWidth={2.2} markerEnd="url(#sc-side)" />
            <text x={150} y={242} textAnchor="middle" fontSize={12} fontWeight={600} fill={HORIZONTAL}>
              agrega más máquinas iguales
            </text>
          </svg>
          <p className="mt-1 flex items-center gap-2 text-sm font-medium text-emerald-700 dark:text-emerald-400">
            <span className="flex h-5 w-5 items-center justify-center rounded-full bg-emerald-500 text-xs font-bold text-white">✓</span>
            Si una se cae, las demás siguen
          </p>
        </Panel>
      </div>
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Dibujo 4: un bus grande o una flota con despachador                 */
/* ------------------------------------------------------------------ */

function Car({ x, y, color }: { x: number; y: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-22 4 v-8 q0 -4 4 -4 h6 l6 -8 h16 l6 8 h4 q4 0 4 4 v8Z" fill={color} />
      <path d="M-9 -8 l4 -6 h6 v6Z M3 -8 v-6 h5 l4 6Z" fill="var(--panel)" opacity={0.85} />
      <circle cx={-12} cy={5} r={4.5} fill="var(--ink)" />
      <circle cx={12} cy={5} r={4.5} fill="var(--ink)" />
    </g>
  );
}

export function BusFleetFigure() {
  const cars = [
    { x: 250, y: 58 },
    { x: 350, y: 58 },
    { x: 250, y: 176 },
    { x: 350, y: 176 },
  ];
  return (
    <Figure caption="El bus es una sola máquina enorme: lleva mucho, pero si se vara, nadie llega. La flota son muchas máquinas normales y el despachador (el load balancer) reparte los viajes entre las que estén funcionando.">
      <svg viewBox="0 0 400 220" className="w-full" role="img" aria-label="Un bus grande frente a una flota de carros con un despachador en el centro">
        {/* Bus */}
        <g>
          <rect x={14} y={78} width={160} height={66} rx={12} fill={VERTICAL} />
          {[0, 1, 2, 3, 4].map((i) => (
            <rect key={i} x={24 + i * 28} y={88} width={22} height={20} rx={3} fill="var(--panel)" opacity={0.9} />
          ))}
          <rect x={150} y={88} width={16} height={44} rx={3} fill="var(--panel)" opacity={0.6} />
          <circle cx={46} cy={146} r={10} fill="var(--ink)" />
          <circle cx={142} cy={146} r={10} fill="var(--ink)" />
          <text x={94} y={184} textAnchor="middle" fontSize={13} fontWeight={700} fill={VERTICAL}>
            Vertical: un bus más grande
          </text>
        </g>

        <line x1={200} y1={20} x2={200} y2={200} stroke="var(--line)" strokeWidth={1.5} />

        {/* Flota con despachador */}
        {cars.map((c, i) => (
          <g key={i}>
            <line x1={300} y1={117} x2={c.x} y2={c.y} stroke={HORIZONTAL} strokeWidth={1.3} strokeDasharray="3 4" />
            <Car x={c.x} y={c.y} color={HORIZONTAL} />
          </g>
        ))}
        <circle cx={300} cy={114} r={24} fill="var(--panel)" stroke={HORIZONTAL} strokeWidth={2} />
        <Person x={300} y={120} s={1.3} />
        {/* Diadema del despachador */}
        <path d="M292 106 a8 8 0 0 1 16 0" fill="none" stroke={HORIZONTAL} strokeWidth={2} />
        <rect x={254} y={142} width={92} height={20} rx={10} fill="var(--panel)" stroke={HORIZONTAL} strokeOpacity={0.4} />
        <text x={300} y={156} textAnchor="middle" fontSize={11.5} fontWeight={600} fill="var(--ink)">
          despachador
        </text>
        <text x={300} y={208} textAnchor="middle" fontSize={13} fontWeight={700} fill={HORIZONTAL}>
          Horizontal: una flota
        </text>
      </svg>
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Dibujo 5: la arquitectura típica                                    */
/* ------------------------------------------------------------------ */

export function TypicalArchFigure() {
  return (
    <Figure
      caption={
        <>
          Los servidores de aplicación no guardan estado, así que escalan <strong style={{ color: HORIZONTAL }}>horizontalmente</strong>: agregas uno más y listo. La
          base de datos guarda todo el estado y repartirla es difícil, así que crece <strong style={{ color: VERTICAL }}>verticalmente</strong> mientras se pueda.
        </>
      }
    >
      <svg viewBox="0 0 460 250" className="w-full" role="img" aria-label="Usuarios, load balancer, tres servidores de aplicación escalados horizontalmente y una base de datos grande escalada verticalmente">
        <defs>
          <Marker id="ta-arrow" />
        </defs>
        <Person x={28} y={112} />
        <Person x={46} y={104} />
        <Person x={36} y={132} />
        <text x={38} y={158} textAnchor="middle" fontSize={13} fill="var(--muted)">
          usuarios
        </text>
        <path d="M60 120 H92" stroke="var(--muted)" strokeWidth={1.5} markerEnd="url(#ta-arrow)" />
        <Node x={130} y={120} w={72} h={48} title="Load" sub="balancer" />

        <rect x={186} y={28} width={104} height={196} rx={16} fill="none" stroke={HORIZONTAL} strokeWidth={1.5} strokeDasharray="6 5" />
        <text x={238} y={20} textAnchor="middle" fontSize={13.5} fontWeight={700} fill={HORIZONTAL}>
          ↔ horizontal
        </text>
        {[64, 126, 188].map((y) => (
          <g key={y}>
            <path d={`M166 120 C 182 120, 182 ${y}, 200 ${y}`} fill="none" stroke="var(--muted)" strokeWidth={1.5} markerEnd="url(#ta-arrow)" />
            <Server x={238} y={y} w={64} h={46} />
            <path d={`M272 ${y} C 300 ${y}, 300 128, 330 128`} fill="none" stroke="var(--muted)" strokeWidth={1.5} markerEnd="url(#ta-arrow)" />
          </g>
        ))}
        <text x={238} y={242} textAnchor="middle" fontSize={12} fill="var(--muted)">
          app sin estado
        </text>

        <Db x={388} y={128} s={1.75} />
        <text x={388} y={42} textAnchor="middle" fontSize={13.5} fontWeight={700} fill={VERTICAL}>
          ↑ vertical,
        </text>
        <text x={388} y={58} textAnchor="middle" fontSize={13.5} fontWeight={700} fill={VERTICAL}>
          por ahora
        </text>
        <text x={388} y={210} textAnchor="middle" fontSize={13} fill="var(--muted)">
          una base de
        </text>
        <text x={388} y={226} textAnchor="middle" fontSize={13} fill="var(--muted)">
          datos grande
        </text>
      </svg>
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Dibujo 6: el triángulo CAP y las dos respuestas posibles            */
/* ------------------------------------------------------------------ */

function Replica({ x, y, value, label }: { x: number; y: number; value: string; label: string }) {
  return (
    <g>
      <Db x={x} y={y} value={value} />
      <text x={x} y={y + 42} textAnchor="middle" fontSize={13} fill="var(--muted)">
        {label}
      </text>
    </g>
  );
}

function Scenario({ choice }: { choice: "C" | "A" }) {
  const isC = choice === "C";
  const tone = isC ? C.error : C.heavy;
  return (
    <div className="rounded-2xl bg-paper/60 p-4">
      <p className="text-sm font-semibold">{isC ? "Si eliges C (consistencia)" : "Si eliges A (disponibilidad)"}</p>
      <svg viewBox="0 0 260 196" className="mt-2 w-full" role="img" aria-label={isC ? "La réplica sin conexión responde con un error" : "La réplica sin conexión responde con un dato que puede estar viejo"}>
        <Replica x={46} y={58} value="0" label="réplica 1" />
        <Replica x={214} y={58} value={isC ? "?" : "1"} label="réplica 2" />
        <line x1={72} y1={58} x2={188} y2={58} stroke={C.error} strokeWidth={2} strokeDasharray="5 5" />
        <circle cx={130} cy={58} r={9} fill="var(--panel)" stroke={C.error} strokeWidth={1.5} />
        <path d="M126 54l8 8m0-8-8 8" stroke={C.error} strokeWidth={2} strokeLinecap="round" />
        <text x={130} y={38} textAnchor="middle" fontSize={12} fill={C.error}>
          red cortada
        </text>
        {/* Usuario que lee en la réplica 2 y lo que recibe */}
        <Person x={214} y={128} s={1.1} />
        <path d="M214 112 V102" stroke="var(--muted)" strokeWidth={1.2} />
        <rect x={10} y={146} width={240} height={44} rx={12} fill={`color-mix(in oklab, ${tone} 16%, var(--panel))`} />
        <text x={130} y={165} textAnchor="middle" fontSize={14} fontWeight={700} fill={tone}>
          {isC ? "Error, intenta más tarde" : "Queda 1 asiento"}
        </text>
        <text x={130} y={182} textAnchor="middle" fontSize={12} fill="var(--muted)">
          {isC ? "prefiere no responder" : "puede estar desactualizado"}
        </text>
      </svg>
    </div>
  );
}

export function CapTriangleFigure() {
  const v = { C: { x: 90, y: 26 }, A: { x: 36, y: 112 }, P: { x: 144, y: 112 } };
  return (
    <Figure caption="La red entre las dos réplicas se cortó y la réplica 1 ya vendió el último asiento. La réplica 2 no lo sabe. Puede negarse a responder (C) o responder con lo que tiene (A); lo que no puede es responder siempre y siempre bien.">
      <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-6">
        <svg viewBox="0 0 180 156" className="w-44 shrink-0" role="img" aria-label="Triángulo CAP: consistencia, disponibilidad y tolerancia a particiones, que es obligatoria">
          <path d={`M${v.C.x} ${v.C.y} L${v.A.x} ${v.A.y} L${v.P.x} ${v.P.y}Z`} fill="color-mix(in oklab, var(--accent) 8%, var(--panel))" stroke="var(--line)" strokeWidth={2} />
          {(["C", "A"] as const).map((k) => (
            <g key={k}>
              <circle cx={v[k].x} cy={v[k].y} r={17} fill="var(--panel)" stroke="var(--ink)" strokeOpacity={0.5} strokeWidth={1.5} />
              <text x={v[k].x} y={v[k].y + 6} textAnchor="middle" fontSize={17} fontWeight={800} fill="var(--ink)">
                {k}
              </text>
            </g>
          ))}
          <circle cx={v.P.x} cy={v.P.y} r={18} fill="var(--accent)" />
          <text x={v.P.x} y={v.P.y + 6} textAnchor="middle" fontSize={17} fontWeight={800} fill="white">
            P
          </text>
          <text x={v.P.x} y={v.P.y + 36} textAnchor="middle" fontSize={12} fontWeight={700} fill="var(--accent)">
            obligatorio
          </text>
        </svg>
        <p className="text-sm leading-6 text-muted sm:max-w-xs">
          <strong className="text-ink">P</strong> no se elige: la red va a fallar. Cuando falle, el sistema se queda con <strong className="text-ink">C</strong> o con{" "}
          <strong className="text-ink">A</strong>.
        </p>
      </div>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Scenario choice="C" />
        <Scenario choice="A" />
      </div>
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Dibujo 7: ejemplos de cada lado                                     */
/* ------------------------------------------------------------------ */

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x={4} y={11} width={16} height={10} rx={2} />
      <path d="M8 11V7a4 4 0 0 1 8 0v4" />
    </svg>
  );
}

function BoltIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-6 w-6" fill="currentColor" aria-hidden>
      <path d="M13 2 4 14h7l-1 8 9-12h-7l1-8Z" />
    </svg>
  );
}

const SIDES = [
  {
    key: "C",
    title: "Eligen consistencia (C)",
    motto: "Mejor un error que un dato equivocado.",
    color: "#2f5bff",
    Icon: LockIcon,
    items: [
      { t: "Banco", d: "Un saldo viejo permitiría gastar dos veces el mismo dinero." },
      { t: "Reserva del último asiento", d: "Vender el mismo asiento a dos personas es peor que pedir que reintenten." },
    ],
  },
  {
    key: "A",
    title: "Eligen disponibilidad (A)",
    motto: "Mejor un dato un poco viejo que un error.",
    color: "#d97706",
    Icon: BoltIcon,
    items: [
      { t: "Likes de Instagram", d: "Ver 1 203 en lugar de 1 207 por unos segundos no le hace daño a nadie." },
      { t: "El feed", d: "Mejor un feed sin la última foto que una pantalla de error." },
      { t: "El “visto” de WhatsApp", d: "Si llega unos segundos tarde, nadie lo nota." },
    ],
  },
] as const;

export function CapExamplesFigure() {
  return (
    <Figure>
      <div className="grid gap-4 sm:grid-cols-2">
        {SIDES.map(({ key, title, motto, color, Icon, items }) => (
          <div key={key} className="rounded-2xl p-5" style={{ background: `color-mix(in oklab, ${color} 8%, var(--panel))` }}>
            <div className="flex items-center gap-3" style={{ color }}>
              <span className="flex h-11 w-11 items-center justify-center rounded-full" style={{ background: `color-mix(in oklab, ${color} 16%, var(--panel))` }}>
                <Icon />
              </span>
              <div>
                <p className="font-display text-base font-bold sm:text-lg">{title}</p>
                <p className="text-sm text-muted">{motto}</p>
              </div>
            </div>
            <ul className="mt-4 space-y-3">
              {items.map((it) => (
                <li key={it.t} className="rounded-xl bg-panel px-4 py-3">
                  <p className="font-semibold">{it.t}</p>
                  <p className="mt-0.5 text-sm text-muted">{it.d}</p>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Figure>
  );
}

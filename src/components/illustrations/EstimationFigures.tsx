"use client";

// Dibujos de la lección "Estimaciones back-of-the-envelope". La calculadora
// interactiva está en components/interactive/EnvelopeCalculator.

import { C, Db, Figure, Node, Person, Server } from "./shared";

const INK_PEN = "#2f5bff";

function Marker({ id, color = "var(--muted)" }: { id: string; color?: string }) {
  return (
    <marker id={id} viewBox="0 0 10 10" refX={8} refY={5} markerWidth={6} markerHeight={6} orient="auto">
      <path d="M0 0L10 5L0 10Z" fill={color} />
    </marker>
  );
}

/* ------------------------------------------------------------------ */
/* Dibujo 1: la cuenta en el sobre decide el diseño                    */
/* ------------------------------------------------------------------ */

export function EnvelopeFigure() {
  return (
    <Figure caption="Una cuenta de 30 segundos te dice de qué tamaño es el problema. Con 100 peticiones por segundo basta un servidor; con 100 000 necesitas load balancer, varios servidores, caché y CDN.">
      <div className="grid items-center gap-5 sm:grid-cols-[1fr_1.2fr]">
        <svg viewBox="0 0 240 170" className="w-full" role="img" aria-label="Un sobre con la cuenta 500 millones de usuarios dividido entre 100 000 segundos, aproximadamente 5 000 por segundo">
          <g transform="rotate(-4 120 85)">
            <rect x={14} y={18} width={212} height={136} rx={6} fill="color-mix(in oklab, #f59e0b 10%, var(--panel))" stroke="var(--ink)" strokeOpacity={0.35} strokeWidth={1.5} />
            {/* Solapa del sobre, vista por detrás */}
            <path d="M14 18 L120 92 L226 18" fill="none" stroke="var(--ink)" strokeOpacity={0.2} strokeWidth={1.5} />
            <path d="M14 154 L92 96 M226 154 L148 96" fill="none" stroke="var(--ink)" strokeOpacity={0.15} strokeWidth={1.5} />
            <g fill={INK_PEN} fontStyle="italic" fontWeight={600}>
              <text x={30} y={50} fontSize={15}>
                500 M usuarios
              </text>
              <text x={30} y={74} fontSize={15}>
                ÷ 100 000 s
              </text>
              <line x1={28} y1={82} x2={150} y2={80} stroke={INK_PEN} strokeWidth={1.6} />
              <text x={30} y={106} fontSize={20} fontWeight={800}>
                ≈ 5 000/s
              </text>
              <ellipse cx={86} cy={100} rx={66} ry={18} fill="none" stroke={C.error} strokeWidth={1.5} transform="rotate(-3 86 100)" />
              <text x={160} y={136} fontSize={12} fill="var(--muted)">
                ¡caché!
              </text>
            </g>
          </g>
        </svg>

        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl bg-paper/60 p-3">
            <p className="font-mono text-lg font-bold" style={{ color: C.request }}>
              100/s
            </p>
            <svg viewBox="0 0 120 110" className="mt-1 w-full" role="img" aria-label="Diseño pequeño: un servidor y una base de datos">
              <Server x={40} y={50} w={44} h={60} />
              <Db x={92} y={54} s={0.8} />
              <line x1={62} y1={52} x2={74} y2={52} stroke="var(--muted)" strokeWidth={1.5} />
            </svg>
            <p className="text-xs text-muted">un servidor y listo</p>
          </div>
          <div className="rounded-2xl bg-paper/60 p-3">
            <p className="font-mono text-lg font-bold" style={{ color: C.heavy }}>
              100 000/s
            </p>
            <svg viewBox="0 0 120 110" className="mt-1 w-full" role="img" aria-label="Diseño grande: CDN, load balancer, varios servidores, caché y base de datos">
              <rect x={2} y={4} width={30} height={16} rx={4} fill="color-mix(in oklab, #22c55e 18%, var(--panel))" stroke={C.reply} />
              <text x={17} y={15.5} textAnchor="middle" fontSize={8} fontWeight={700} fill="var(--ink)">
                CDN
              </text>
              <rect x={2} y={44} width={22} height={22} rx={4} fill="var(--panel)" stroke="var(--ink)" strokeOpacity={0.5} />
              <text x={13} y={58} textAnchor="middle" fontSize={8} fontWeight={700} fill="var(--ink)">
                LB
              </text>
              {[14, 36, 58, 80].map((y) => (
                <g key={y}>
                  <line x1={24} y1={55} x2={36} y2={y + 6} stroke="var(--muted)" strokeWidth={0.8} />
                  <rect x={36} y={y} width={22} height={13} rx={2.5} fill="var(--panel)" stroke="var(--ink)" strokeOpacity={0.5} />
                  <line x1={58} y1={y + 6} x2={70} y2={55} stroke="var(--muted)" strokeWidth={0.8} />
                </g>
              ))}
              <rect x={70} y={44} width={24} height={22} rx={4} fill="color-mix(in oklab, #22c55e 18%, var(--panel))" stroke={C.reply} />
              <text x={82} y={58} textAnchor="middle" fontSize={7} fontWeight={700} fill="var(--ink)">
                caché
              </text>
              <Db x={108} y={56} s={0.45} />
            </svg>
            <p className="text-xs text-muted">LB, servidores, caché y CDN</p>
          </div>
        </div>
      </div>
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Dibujo 2: la escalera de unidades de almacenamiento                 */
/* ------------------------------------------------------------------ */

const STORAGE = [
  { u: "B", ex: ["1 letra"] },
  { u: "KB", ex: ["un mensaje", "corto"] },
  { u: "MB", ex: ["una foto", "(~2 MB)"] },
  { u: "GB", ex: ["una película", "HD"] },
  { u: "TB", ex: ["un disco", "duro"] },
  { u: "PB", ex: ["un centro", "de datos"] },
];

export function StorageStairsFigure() {
  const w = 66;
  const rise = 30;
  const base = 240;
  return (
    <Figure caption="Cada escalón es 1 000 veces más grande que el anterior: mil (10³), millón (10⁶), mil millones (10⁹), billón (10¹²) y mil billones (10¹⁵).">
      <svg viewBox="0 0 420 260" className="w-full" role="img" aria-label="Escalera de unidades de almacenamiento: byte, kilobyte, megabyte, gigabyte, terabyte y petabyte; cada escalón multiplica por 1 000">
        <defs>
          <Marker id="st-up" color={C.heavy} />
        </defs>
        {STORAGE.map((s, i) => {
          const x = 12 + i * w;
          const h = 62 + i * rise;
          const y = base - h;
          return (
            <g key={s.u}>
              <rect
                x={x}
                y={y}
                width={w}
                height={h}
                fill={`color-mix(in oklab, var(--accent) ${10 + i * 6}%, var(--panel))`}
                stroke="var(--accent)"
                strokeOpacity={0.5}
              />
              <text x={x + w / 2} y={y + 26} textAnchor="middle" fontSize={20} fontWeight={800} fill="var(--ink)" className="font-mono">
                {s.u}
              </text>
              {s.ex.map((line, j) => (
                <text key={j} x={x + w / 2} y={y + 44 + j * 14} textAnchor="middle" fontSize={11} fill="var(--muted)">
                  {line}
                </text>
              ))}
              {i < STORAGE.length - 1 && (
                <g>
                  <path d={`M${x + w / 2 + 6} ${y - 6} Q ${x + w} ${y - 34}, ${x + w + w / 2 - 6} ${y - rise - 8}`} fill="none" stroke={C.heavy} strokeWidth={1.6} markerEnd="url(#st-up)" />
                  <text x={x + w / 2 + 2} y={y - 12} textAnchor="end" fontSize={11} fontWeight={700} className="fill-amber-700 dark:fill-amber-400">
                    × 1 000
                  </text>
                </g>
              )}
            </g>
          );
        })}
        <line x1={8} y1={base} x2={412} y2={base} stroke="var(--muted)" />
      </svg>
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Dibujo 3: 1 día ≈ 100 000 segundos                                  */
/* ------------------------------------------------------------------ */

export function DayClockFigure() {
  const r = 70;
  return (
    <Figure caption="Un día tiene 86 400 segundos. Redondear a 100 000 (10⁵) te equivoca en un 15 %, que no cambia ninguna decisión, y hace que dividir sea solo quitar cinco ceros.">
      <div className="grid items-center gap-4 sm:grid-cols-[200px_1fr]">
        <svg viewBox="0 0 180 180" className="mx-auto w-44 sm:w-full" role="img" aria-label="Reloj de 24 horas">
          <circle cx={90} cy={90} r={r + 8} fill="var(--panel)" stroke="var(--ink)" strokeOpacity={0.6} strokeWidth={2.5} />
          {/* Madrugada sombreada */}
          <path d={`M90 90 L90 ${90 - r} A${r} ${r} 0 0 1 ${90 + r * Math.sin(Math.PI / 2)} ${90 - r * Math.cos(Math.PI / 2)}Z`} fill="var(--line)" opacity={0.6} />
          {Array.from({ length: 24 }, (_, h) => {
            const a = (h / 24) * Math.PI * 2;
            const long = h % 6 === 0;
            return (
              <g key={h}>
                <line
                  x1={90 + Math.sin(a) * (r - (long ? 10 : 5))}
                  y1={90 - Math.cos(a) * (r - (long ? 10 : 5))}
                  x2={90 + Math.sin(a) * r}
                  y2={90 - Math.cos(a) * r}
                  stroke="var(--ink)"
                  strokeOpacity={long ? 0.8 : 0.35}
                  strokeWidth={long ? 2 : 1.2}
                />
                {long && (
                  <text x={90 + Math.sin(a) * (r - 22)} y={90 - Math.cos(a) * (r - 22) + 5} textAnchor="middle" fontSize={13} fontWeight={700} fill="var(--ink)">
                    {h === 0 ? 24 : h}
                  </text>
                )}
              </g>
            );
          })}
          <line x1={90} y1={90} x2={90 + 30} y2={90 + 30} stroke="var(--ink)" strokeWidth={3} strokeLinecap="round" />
          <line x1={90} y1={90} x2={90 - 10} y2={90 - 48} stroke={C.error} strokeWidth={2} strokeLinecap="round" />
          <circle cx={90} cy={90} r={4} fill="var(--ink)" />
        </svg>
        <div className="space-y-2 font-mono text-lg tabular-nums sm:text-xl">
          <p>
            24 h × 60 min × 60 s
          </p>
          <p className="text-muted">= 86 400 s</p>
          <p className="text-2xl font-bold text-accent sm:text-3xl">≈ 100 000 s</p>
          <p className="font-sans text-sm text-muted">
            Ejemplo: 50 M fotos al día ÷ 100 000 = <strong className="text-ink">500 por segundo</strong>.
          </p>
        </div>
      </div>
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Dibujo 4: el tráfico de un día, promedio y pico                     */
/* ------------------------------------------------------------------ */

// Tráfico relativo por hora (0–23): bajo de madrugada, sube en la tarde-noche.
const TRAFFIC = [0.35, 0.25, 0.18, 0.14, 0.13, 0.17, 0.3, 0.55, 0.8, 0.95, 1.0, 1.05, 1.15, 1.1, 1.05, 1.1, 1.2, 1.4, 1.7, 2.05, 2.4, 2.2, 1.5, 0.8];

export function DailyTrafficFigure() {
  const avg = TRAFFIC.reduce((a, b) => a + b, 0) / TRAFFIC.length;
  const peak = Math.max(...TRAFFIC);
  const peakHour = TRAFFIC.indexOf(peak);
  const L = 40;
  const R = 390;
  const T = 30;
  const B = 200;
  const max = 2.7;
  const x = (h: number) => L + (h / 23) * (R - L);
  const y = (v: number) => B - (v / max) * (B - T);
  // Curva suave con Catmull-Rom.
  const pts = TRAFFIC.map((v, h) => [x(h), y(v)] as const);
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += ` C ${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6}, ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6}, ${p2[0]} ${p2[1]}`;
  }
  const area = `${d} L${x(23)} ${B} L${x(0)} ${B}Z`;

  return (
    <Figure caption="El tráfico no es parejo: de madrugada casi no hay nadie y en la noche todos están en el celular. Diseñas para el pico, no para el promedio, y como regla rápida el pico es 2 o 3 veces el promedio.">
      <svg viewBox="0 0 400 240" className="w-full" role="img" aria-label="Curva de tráfico de un día con el promedio y el pico, que es unas 2,5 veces el promedio">
        <path d={area} fill="color-mix(in oklab, #3b82f6 14%, var(--panel))" />
        <path d={d} fill="none" stroke={C.request} strokeWidth={2.5} />
        {/* Promedio */}
        <line x1={L} y1={y(avg)} x2={R} y2={y(avg)} stroke="var(--muted)" strokeWidth={1.5} strokeDasharray="5 5" />
        <text x={L + 4} y={y(avg) - 7} fontSize={13} fontWeight={600} fill="var(--muted)">
          promedio
        </text>
        {/* Pico */}
        <line x1={x(peakHour)} y1={y(peak)} x2={x(peakHour)} y2={y(avg)} stroke={C.heavy} strokeWidth={1.5} />
        <circle cx={x(peakHour)} cy={y(peak)} r={6} fill={C.heavy} stroke="var(--panel)" strokeWidth={2} />
        <text x={x(peakHour) - 10} y={y(peak) - 10} textAnchor="end" fontSize={13.5} fontWeight={700} className="fill-amber-700 dark:fill-amber-400">
          pico ≈ 2-3× promedio
        </text>
        {/* Eje X */}
        <line x1={L} y1={B} x2={R} y2={B} stroke="var(--muted)" />
        {[0, 6, 12, 18, 23].map((h) => (
          <text key={h} x={x(h)} y={B + 18} textAnchor={h === 23 ? "end" : "middle"} fontSize={12} fill="var(--muted)">
            {h === 23 ? "24 h" : `${h} h`}
          </text>
        ))}
        <text x={x(3.5)} y={y(0.62)} textAnchor="middle" fontSize={11.5} fill="var(--muted)">
          madrugada
        </text>
        <text x={(L + R) / 2} y={B + 36} textAnchor="middle" fontSize={12} fill="var(--muted)">
          hora del día
        </text>
        <text x={14} y={(T + B) / 2} textAnchor="middle" fontSize={12} fill="var(--muted)" transform={`rotate(-90 14 ${(T + B) / 2})`}>
          peticiones/s
        </text>
      </svg>
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Dibujo 5: el cálculo de Instagram como un flujo de pasos            */
/* ------------------------------------------------------------------ */

function Flow({ title, color, steps }: { title: string; color: string; steps: { v: string; op?: boolean; result?: boolean }[] }) {
  return (
    <div className="rounded-2xl bg-paper/60 p-4">
      <p className="text-sm font-semibold" style={{ color }}>
        {title}
      </p>
      <ol className="mt-3 flex flex-col items-center">
        {steps.map((s, i) => (
          <li key={i} className="flex flex-col items-center">
            {i > 0 && <span aria-hidden className="h-4 w-px bg-line" />}
            {s.op ? (
              <span className="rounded-full border border-dashed px-3 py-1 font-mono text-sm" style={{ borderColor: color, color }}>
                {s.v}
              </span>
            ) : (
              <span
                className={`rounded-xl px-4 py-2 text-center font-mono font-semibold tabular-nums ${s.result ? "text-lg text-white" : "bg-panel text-base"}`}
                style={s.result ? { background: color } : { border: "1px solid var(--line)" }}
              >
                {s.v}
              </span>
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function InstagramFlowFigure() {
  return (
    <Figure caption="Las dos cuentas salen del mismo número de partida. Cada paso es una multiplicación o una división con números redondos, y cada resultado se dice en voz alta.">
      <div className="mb-3 flex justify-center">
        <span className="rounded-xl bg-ink px-5 py-2.5 font-mono text-lg font-bold text-paper">500 M usuarios diarios</span>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <Flow
          title="Escrituras (subidas)"
          color={C.heavy}
          steps={[{ v: "× 0,1 suben una foto", op: true }, { v: "50 M fotos/día" }, { v: "÷ 100 000 s", op: true }, { v: "500 subidas/s", result: true }]}
        />
        <Flow
          title="Lecturas (vistas)"
          color={C.request}
          steps={[{ v: "× 50 vistas", op: true }, { v: "25 000 M vistas/día" }, { v: "÷ 100 000 s", op: true }, { v: "250 000 lecturas/s", result: true }]}
        />
      </div>
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Dibujo 6: la balanza de lecturas y escrituras                       */
/* ------------------------------------------------------------------ */

export function ReadWriteBalanceFigure() {
  const tilt = 14; // grados
  const arm = 130;
  const rad = (tilt * Math.PI) / 180;
  const cx = 200;
  const cy = 74;
  const left = { x: cx - arm * Math.cos(rad), y: cy - arm * Math.sin(rad) };
  const right = { x: cx + arm * Math.cos(rad), y: cy + arm * Math.sin(rad) };
  return (
    <Figure caption="Por cada foto que se sube, se ven 500. Un sistema así es de lectura intensiva: lo que más importa es servir lecturas rápido y barato, y eso se logra con caché y CDN.">
      <svg viewBox="0 0 400 260" className="w-full" role="img" aria-label="Balanza muy inclinada: 500 escrituras por segundo de un lado y 250 000 lecturas por segundo del otro, relación 500 a 1">
        {/* Soporte */}
        <path d={`M${cx} ${cy} L${cx - 30} 240 H${cx + 30}Z`} fill="var(--line)" />
        <rect x={cx - 60} y={236} width={120} height={10} rx={5} fill="var(--muted)" opacity={0.5} />
        {/* Brazo */}
        <line x1={left.x} y1={left.y} x2={right.x} y2={right.y} stroke="var(--ink)" strokeWidth={4} strokeLinecap="round" />
        <circle cx={cx} cy={cy} r={7} fill="var(--ink)" />
        {/* Platillo izquierdo: escrituras (liviano, arriba) */}
        <line x1={left.x} y1={left.y} x2={left.x - 32} y2={left.y + 52} stroke="var(--muted)" />
        <line x1={left.x} y1={left.y} x2={left.x + 32} y2={left.y + 52} stroke="var(--muted)" />
        <path d={`M${left.x - 38} ${left.y + 52} H${left.x + 38} Q ${left.x} ${left.y + 68}, ${left.x - 38} ${left.y + 52}Z`} fill="var(--muted)" opacity={0.6} />
        <rect x={left.x - 9} y={left.y + 34} width={18} height={18} rx={3} fill={C.heavy} />
        <text x={left.x} y={left.y + 88} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--ink)">
          500
        </text>
        <text x={left.x} y={left.y + 104} textAnchor="middle" fontSize={12} fill="var(--muted)">
          escrituras/s
        </text>
        {/* Platillo derecho: lecturas (pesado, abajo) */}
        <line x1={right.x} y1={right.y} x2={right.x - 44} y2={right.y + 70} stroke="var(--muted)" />
        <line x1={right.x} y1={right.y} x2={right.x + 44} y2={right.y + 70} stroke="var(--muted)" />
        {[
          [-39, 46],
          [-13, 46],
          [13, 46],
          [-26, 22],
          [0, 22],
        ].map(([dx, dy], i) => (
          <rect key={i} x={right.x + dx} y={right.y + dy} width={26} height={24} rx={3} fill={C.request} stroke="var(--panel)" strokeWidth={1.5} />
        ))}
        <path d={`M${right.x - 50} ${right.y + 70} H${right.x + 50} Q ${right.x} ${right.y + 88}, ${right.x - 50} ${right.y + 70}Z`} fill="var(--muted)" opacity={0.6} />
        <text x={right.x} y={right.y + 106} textAnchor="middle" fontSize={14} fontWeight={700} fill="var(--ink)">
          250 000
        </text>
        <text x={right.x} y={right.y + 122} textAnchor="middle" fontSize={12} fill="var(--muted)">
          lecturas/s
        </text>
        {/* Relación */}
        <rect x={cx - 44} y={16} width={88} height={34} rx={17} fill="var(--ink)" />
        <text x={cx} y={39} textAnchor="middle" fontSize={18} fontWeight={800} fill="var(--paper)" className="font-mono">
          500 : 1
        </text>
      </svg>
    </Figure>
  );
}

/* ------------------------------------------------------------------ */
/* Dibujo 7: cada número lleva a una decisión                          */
/* ------------------------------------------------------------------ */

function Badge({ x, y, text, color }: { x: number; y: number; text: string; color: string }) {
  const w = text.length * 7.4 + 20;
  return (
    <g>
      <rect x={x - w / 2} y={y - 13} width={w} height={26} rx={13} fill={color} />
      <text x={x} y={y + 4.5} textAnchor="middle" fontSize={12.5} fontWeight={700} fill="white">
        {text}
      </text>
    </g>
  );
}

export function NumbersToDesignFigure() {
  return (
    <Figure caption="Cada número de la estimación justifica una pieza del diseño. Esa conexión, dicha en voz alta, es lo que el entrevistador quiere oír.">
      <svg viewBox="0 0 460 300" className="w-full" role="img" aria-label="Arquitectura de Instagram: 250 000 lecturas por segundo llevan a CDN y caché, 180 PB a almacenamiento de objetos, 90 TB de metadatos a base de datos con réplicas">
        <defs>
          <Marker id="nd-arrow" />
          <Marker id="nd-blue" color={C.request} />
          <Marker id="nd-orange" color={C.heavy} />
          <Marker id="nd-green" color="#0f9f6e" />
        </defs>

        {/* Usuarios y CDN */}
        <Person x={30} y={164} />
        <Person x={48} y={156} />
        <Person x={38} y={182} />
        <text x={40} y={206} textAnchor="middle" fontSize={12} fill="var(--muted)">
          usuarios
        </text>
        <Node x={140} y={96} w={78} h={40} title="CDN" tone={C.reply} />
        <path d="M58 158 C 80 130, 90 100, 100 98" fill="none" stroke="var(--muted)" strokeWidth={1.5} strokeDasharray="4 4" markerEnd="url(#nd-arrow)" />
        <path d="M62 170 H112" stroke="var(--muted)" strokeWidth={1.5} markerEnd="url(#nd-arrow)" />

        {/* Servidores de app */}
        <Node x={150} y={170} w={70} h={44} title="App" sub="servidores" />

        {/* Caché */}
        <Node x={270} y={120} w={74} h={40} title="Caché" sub="Redis" tone={C.reply} />
        <path d="M186 160 C 210 130, 220 120, 232 120" fill="none" stroke="var(--muted)" strokeWidth={1.5} markerEnd="url(#nd-arrow)" />

        {/* Almacenamiento de objetos */}
        <g>
          <rect x={232} y={214} width={88} height={44} rx={10} fill="color-mix(in oklab, #f59e0b 12%, var(--panel))" stroke={C.heavy} strokeWidth={2} />
          <text x={276} y={233} textAnchor="middle" fontSize={13} fontWeight={600} fill="var(--ink)">
            Objetos
          </text>
          <text x={276} y={249} textAnchor="middle" fontSize={11} fill="var(--muted)">
            tipo S3
          </text>
        </g>
        <path d="M186 182 C 210 220, 214 236, 228 236" fill="none" stroke="var(--muted)" strokeWidth={1.5} markerEnd="url(#nd-arrow)" />
        <path d="M232 230 C 160 250, 150 140, 140 118" fill="none" stroke={C.heavy} strokeOpacity={0.5} strokeWidth={1.2} strokeDasharray="3 4" />

        {/* Base de datos con réplicas */}
        <Db x={392} y={176} s={1.1} />
        <Db x={430} y={196} s={0.6} />
        <Db x={354} y={196} s={0.6} />
        <text x={392} y={232} textAnchor="middle" fontSize={12} fill="var(--muted)">
          BD + réplicas
        </text>
        <path d="M186 170 H360" stroke="var(--muted)" strokeWidth={1.5} markerEnd="url(#nd-arrow)" />

        {/* Números que justifican cada pieza */}
        <Badge x={196} y={30} text="250 000 lecturas/s" color={C.request} />
        <path d="M170 44 L148 72" stroke={C.request} strokeWidth={1.6} markerEnd="url(#nd-blue)" />
        <path d="M222 44 L258 96" stroke={C.request} strokeWidth={1.6} markerEnd="url(#nd-blue)" />

        <Badge x={380} y={280} text="180 PB de fotos" color={C.heavy} />
        <path d="M330 278 L324 258" stroke={C.heavy} strokeWidth={1.6} markerEnd="url(#nd-orange)" />

        <Badge x={388} y={92} text="90 TB metadatos" color="#0f9f6e" />
        <path d="M392 106 L392 148" stroke="#0f9f6e" strokeWidth={1.6} markerEnd="url(#nd-green)" />
      </svg>
    </Figure>
  );
}

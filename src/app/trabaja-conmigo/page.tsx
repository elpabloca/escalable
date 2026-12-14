import type { Metadata } from "next";
import Link from "next/link";
import { contactKeyword, contactLinks } from "@/lib/contact";

export const metadata: Metadata = {
  title: "Trabaja conmigo",
  description:
    "Diseño y desarrollo de sistemas que aguantan los picos de venta sin caerse ni disparar la factura de la nube. Auditoría gratis de 20 minutos.",
};

// Lo que el dueño del negocio ve, no lo que el ingeniero diagnostica.
const symptoms = [
  { title: "Se cae justo cuando más vendes", body: "Black Friday, una campaña que funcionó, un influencer que te nombró. El día bueno se convierte en el peor." },
  { title: "Se pone lenta en las horas pico", body: "Cada segundo extra de carga son carritos abandonados. El cliente no espera: se va a la competencia." },
  { title: "La factura de la nube crece más que las ventas", body: "Pagas servidores grandes todo el mes para aguantar dos días de tráfico alto." },
  { title: "Cuando falla, nadie sabe por qué", body: "Te enteras por un cliente enojado, y arreglarlo depende de una sola persona que ya no está." },
];

const services = [
  {
    tag: "Para empezar",
    title: "Auditoría de tu sistema",
    body: "Reviso cómo está armado hoy, dónde se va a romper cuando crezcas y cuánto te cuesta. Te entrego un informe claro, priorizado por impacto en el negocio, que puedes ejecutar conmigo o con tu equipo.",
    items: ["Mapa de tu arquitectura actual", "Cuellos de botella y puntos únicos de falla", "Costos de nube que puedes recortar", "Plan priorizado con esfuerzo estimado"],
  },
  {
    tag: "Para crecer",
    title: "Diseño para escalar",
    body: "Diseño cómo debe evolucionar tu sistema para soportar 10 veces más clientes sin pagar 10 veces más, con decisiones explicadas en pesos y riesgos, no en jerga.",
    items: ["Arquitectura objetivo y ruta para llegar", "Preparación para picos y campañas", "Estrategia de respaldo y recuperación", "Acompañamiento a tu equipo técnico"],
  },
  {
    tag: "Para construir",
    title: "Desarrollo e implementación",
    body: "Construyo o rehago las piezas críticas: backend, base de datos, colas, caché e infraestructura en AWS, con monitoreo para que sepas qué pasa antes que tus clientes.",
    items: ["Backends y APIs que escalan", "Migración a AWS o mejora de lo que ya tienes", "Monitoreo y alertas", "Documentación para que no dependas de mí"],
  },
];

const steps = [
  { title: "Llamada de 20 minutos", body: "Me cuentas qué pasa y qué quieres lograr. Gratis y sin compromiso." },
  { title: "Diagnóstico", body: "Reviso tu sistema y te digo con honestidad si te puedo ayudar y cómo." },
  { title: "Propuesta", body: "Alcance, tiempos y precio cerrados antes de empezar. Sin sorpresas." },
  { title: "Implementación", body: "Entregas cortas que puedes ver funcionando, no un proyecto eterno." },
  { title: "Medición", body: "Comparamos antes y después: velocidad, caídas y costo mensual." },
];

// Traducción de cada técnica al resultado que le importa al negocio.
const translations: { tech: string; result: string; href?: string }[] = [
  { tech: "Load balancer y escalado horizontal", result: "Si llegan 10 veces más clientes, se suman servidores solos y luego se apagan. No pagas el pico todo el mes.", href: "/diseno-sistemas/load-balancers" },
  { tech: "Caché y CDN", result: "Las páginas cargan al instante aunque la base de datos esté ocupada, y tus clientes en otras ciudades no esperan más." },
  { tech: "Colas de mensajes", result: "Un pico de pedidos no tumba la tienda: se atienden en orden en vez de perderse." },
  { tech: "Réplicas y failover", result: "Si se cae un servidor o un centro de datos, el negocio sigue vendiendo." },
  { tech: "Monitoreo y alertas", result: "Te enteras del problema antes que tus clientes, con datos para arreglarlo rápido." },
];

const faqs = [
  { q: "No sé nada de tecnología, ¿igual me sirve?", a: "Sí, es justo para eso. Hablamos de ventas, caídas y costos; la parte técnica la traduzco yo y la dejo documentada para tu equipo." },
  { q: "Ya tengo un equipo de desarrollo.", a: "Mejor. Trabajo con ellos: hago la auditoría o el diseño, ellos implementan y yo acompaño las decisiones difíciles." },
  { q: "¿Solo trabajas con AWS?", a: "AWS es donde tengo más experiencia, pero los principios valen para cualquier nube. Si estás en otra, lo vemos en la llamada." },
  { q: "¿Qué pasa en la llamada gratis?", a: "Me cuentas tu situación, te hago preguntas y te digo qué haría primero. Si no te puedo ayudar, te lo digo y te oriento hacia quién sí." },
];

export default function WorkWithMe() {
  const links = contactLinks();
  return (
    <div>
      {/* Portada: el dolor primero, la oferta concreta al lado. */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-14 pb-12 sm:px-8 lg:grid-cols-[minmax(0,6fr)_minmax(0,5fr)] lg:pt-20">
        <div>
          <p className="font-mono text-xs tracking-wider text-muted uppercase">Trabaja conmigo</p>
          <h1 className="mt-3 font-display text-4xl leading-[1.04] font-bold tracking-tight text-balance sm:text-6xl">
            Que tu sistema aguante tu mejor día de ventas.
          </h1>
          <p className="mt-5 max-w-xl text-lg leading-relaxed text-pretty text-muted">
            Diseño y construyo sistemas para negocios que están creciendo: tiendas, plataformas y apps que no se caen en los picos, cargan rápido y no disparan la factura de la nube.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <a href="#auditoria" className="rounded-full bg-ink px-6 py-3 font-medium text-paper transition-opacity hover:opacity-85">
              Auditoría gratis de 20 minutos
            </a>
            <a href="#servicios" className="font-medium text-muted underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-ink/40">
              Ver servicios
            </a>
          </div>
        </div>
        <PeakChart />
      </section>

      {/* Síntomas */}
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <h2 className="font-display text-3xl font-bold tracking-tight">¿Te suena alguno?</h2>
        <p className="mt-2 max-w-xl text-muted">No son mala suerte: son señales de un sistema que no se diseñó para el tamaño que tu negocio ya tiene.</p>
        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {symptoms.map((s) => (
            <div key={s.title} className="rounded-xl border border-line bg-panel p-6">
              <h3 className="flex items-start gap-2.5 font-display text-lg font-semibold tracking-tight">
                <span aria-hidden className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full bg-[#e5484d]" />
                {s.title}
              </h3>
              <p className="mt-2 leading-relaxed text-pretty text-muted">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Servicios */}
      <section id="servicios" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-12 sm:px-8">
        <h2 className="font-display text-3xl font-bold tracking-tight">Cómo te puedo ayudar</h2>
        <p className="mt-2 max-w-xl text-muted">Puedes empezar por la auditoría y decidir después. Cada etapa sirve por sí sola.</p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {services.map((s, i) => (
            <div key={s.title} className="flex flex-col rounded-xl border border-line bg-panel p-7">
              <p className="font-mono text-xs tracking-wider uppercase" style={{ color: TRACK_COLORS[i] }}>
                {s.tag}
              </p>
              <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight">{s.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-pretty text-muted">{s.body}</p>
              <ul className="mt-5 space-y-2 border-t border-line pt-5 text-[15px]">
                {s.items.map((item) => (
                  <li key={item} className="flex gap-2.5">
                    <span aria-hidden className="mt-[7px] h-2 w-2 shrink-0 rounded-full border-2" style={{ borderColor: TRACK_COLORS[i] }} />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Traducción técnica → negocio */}
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <h2 className="font-display text-3xl font-bold tracking-tight">Lo técnico, en lo que te importa</h2>
        <p className="mt-2 max-w-xl text-muted">
          No necesitas saber qué es cada cosa. Lo que importa es lo que logra. Y si te da curiosidad, en el sitio hay lecciones que lo muestran funcionando.
        </p>
        <dl className="mt-8 divide-y divide-line rounded-xl border border-line bg-panel">
          {translations.map((t) => (
            <div key={t.tech} className="grid gap-1 px-6 py-5 sm:grid-cols-[minmax(0,2fr)_minmax(0,5fr)] sm:gap-8">
              <dt className="font-mono text-sm text-muted">
                {t.href ? (
                  <Link href={t.href} className="underline decoration-line underline-offset-4 transition-colors hover:text-ink">
                    {t.tech}
                  </Link>
                ) : (
                  t.tech
                )}
              </dt>
              <dd className="leading-relaxed text-pretty">{t.result}</dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Proceso como línea de metro, igual que las rutas del sitio */}
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <h2 className="font-display text-3xl font-bold tracking-tight">Cómo trabajamos</h2>
        <ol className="mt-10 grid gap-0 md:grid-cols-5 md:gap-6">
          {steps.map((s, i) => (
            <li key={s.title} className="relative pb-8 pl-10 md:pb-0 md:pl-0">
              {/* tramo de línea: vertical en móvil, horizontal en escritorio */}
              {i < steps.length - 1 && (
                <span aria-hidden className="absolute top-3 bottom-0 left-[11px] w-[3px] bg-accent md:top-[11px] md:right-[-24px] md:bottom-auto md:left-3 md:h-[3px] md:w-auto" />
              )}
              <span aria-hidden className="absolute top-0 left-0 h-6 w-6 rounded-full border-[3px] border-accent bg-paper md:relative md:block" />
              <h3 className="font-display font-semibold tracking-tight md:mt-4">
                <span className="mr-1.5 font-mono text-sm text-muted">{i + 1}.</span>
                {s.title}
              </h3>
              <p className="mt-1.5 text-[15px] leading-relaxed text-pretty text-muted">{s.body}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* Prueba: el propio sitio */}
      <section className="mx-auto max-w-6xl px-5 py-12 sm:px-8">
        <div className="grid gap-6 rounded-xl border border-line bg-panel p-7 sm:p-9 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:items-center">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight sm:text-3xl">¿Por qué yo?</h2>
            <p className="mt-3 leading-relaxed text-pretty text-muted">
              Soy Juan. Escalaibol es mi forma de demostrarlo: un sitio donde explico diseño de sistemas, AWS y algoritmos con simulaciones que funcionan de verdad. Si puedo explicarle a cualquiera por qué un sistema se cae, puedo explicarte el tuyo y arreglarlo.
            </p>
          </div>
          <div className="flex flex-col gap-3">
            <Link href="/diseno-sistemas/load-balancers" className="rounded-lg border border-line px-4 py-3 transition-colors hover:border-ink/25">
              <span className="block text-sm text-muted">Pruébalo tú</span>
              <span className="font-medium">Simulador de load balancer ↗</span>
            </Link>
            <Link href="/#rutas" className="rounded-lg border border-line px-4 py-3 transition-colors hover:border-ink/25">
              <span className="block text-sm text-muted">Todo el contenido</span>
              <span className="font-medium">Las tres rutas de aprendizaje</span>
            </Link>
          </div>
        </div>
      </section>

      {/* Preguntas */}
      <section className="mx-auto max-w-3xl px-5 py-12 sm:px-8">
        <h2 className="font-display text-3xl font-bold tracking-tight">Preguntas frecuentes</h2>
        <div className="mt-6 divide-y divide-line border-y border-line">
          {faqs.map((f) => (
            <details key={f.q} className="group py-1">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 py-3 font-medium [&::-webkit-details-marker]:hidden">
                {f.q}
                <span aria-hidden className="shrink-0 text-xl text-muted transition-transform group-open:rotate-45">+</span>
              </summary>
              <p className="pb-4 leading-relaxed text-pretty text-muted">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Llamado a la acción */}
      <section id="auditoria" className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-12 pb-24 sm:px-8">
        <div className="rounded-2xl bg-ink px-7 py-10 text-paper sm:px-12 sm:py-14">
          <h2 className="max-w-2xl font-display text-3xl leading-tight font-bold tracking-tight text-balance sm:text-4xl">
            Auditoría gratis de 20 minutos
          </h2>
          <p className="mt-4 max-w-xl text-lg leading-relaxed text-pretty opacity-75">
            Me cuentas qué te preocupa de tu sistema y te digo dónde está el riesgo más grande y qué haría primero. Sin costo y sin compromiso. Escríbeme <span className="font-mono font-semibold opacity-100">{contactKeyword}</span> y lo agendamos.
          </p>
          {links.length > 0 ? (
            <div className="mt-8 flex flex-wrap gap-3">
              {links.map((l, i) => (
                <a
                  key={l.href}
                  href={l.href}
                  target={l.href.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  className={
                    i === 0
                      ? "rounded-full bg-paper px-6 py-3 font-medium text-ink transition-opacity hover:opacity-85"
                      : "rounded-full border border-paper/30 px-6 py-3 font-medium transition-colors hover:border-paper/70"
                  }
                >
                  {l.label}
                </a>
              ))}
            </div>
          ) : (
            <p className="mt-8 inline-block rounded-lg border border-dashed border-paper/40 px-4 py-3 font-mono text-sm opacity-80">
              Canal de contacto por definir (src/lib/contact.ts)
            </p>
          )}
        </div>
      </section>
    </div>
  );
}

const TRACK_COLORS = ["var(--track-diseno)", "var(--track-aws)", "var(--track-algoritmos)"];

/**
 * El gráfico que todo dueño de tienda entiende: tráfico de una semana con un
 * pico. La capacidad fija (punteada) se queda corta y el sistema se cae (rojo);
 * la capacidad elástica (verde) sube con el pico y luego baja para no pagarla.
 */
function PeakChart() {
  // Tráfico por hora en una semana (0..1), con el pico del viernes.
  const traffic = [0.18, 0.22, 0.2, 0.26, 0.24, 0.3, 0.28, 0.34, 0.55, 0.92, 0.98, 0.7, 0.4, 0.3, 0.26, 0.24];
  const W = 400;
  const H = 240;
  const pad = { l: 16, r: 16, t: 24, b: 34 };
  const x = (i: number) => pad.l + (i / (traffic.length - 1)) * (W - pad.l - pad.r);
  const y = (v: number) => pad.t + (1 - v) * (H - pad.t - pad.b);
  const fixed = 0.5;
  const elastic = traffic.map((v) => Math.max(0.3, v + 0.06));
  const path = (vals: number[]) => vals.map((v, i) => `${i ? "L" : "M"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");
  // Tramo donde el tráfico supera la capacidad fija.
  const over = traffic.map((v, i) => [i, v] as const).filter(([, v]) => v > fixed);
  const first = over[0][0];
  const last = over[over.length - 1][0];

  return (
    <figure className="rounded-3xl border border-line bg-panel/60 p-5 backdrop-blur-sm">
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full" role="img" aria-label="Gráfico: el tráfico sube en un pico de ventas. Con capacidad fija el sistema se cae durante el pico; con capacidad elástica la capacidad sube con el tráfico y luego baja.">
        {/* zona de caída */}
        <rect x={x(first - 0.5)} y={pad.t} width={x(last + 0.5) - x(first - 0.5)} height={H - pad.t - pad.b} fill="#e5484d" opacity={0.08} rx={6} />
        <text x={(x(first) + x(last)) / 2} y={pad.t - 8} textAnchor="middle" className="fill-[#e5484d] font-mono text-[11px]">
          caída sin escalar
        </text>
        {/* tráfico */}
        <path d={`${path(traffic)} L${x(traffic.length - 1)} ${y(0)} L${x(0)} ${y(0)} Z`} fill="var(--track-diseno)" opacity={0.12} />
        <path d={path(traffic)} fill="none" stroke="var(--track-diseno)" strokeWidth={2.5} strokeLinejoin="round" />
        {/* capacidad fija */}
        <line x1={x(0)} x2={x(traffic.length - 1)} y1={y(fixed)} y2={y(fixed)} stroke="var(--muted)" strokeWidth={2} strokeDasharray="5 5" />
        {/* capacidad elástica */}
        <path d={path(elastic)} fill="none" stroke="var(--track-algoritmos)" strokeWidth={2.5} strokeLinejoin="round" />
        <line x1={pad.l} x2={W - pad.r} y1={y(0)} y2={y(0)} stroke="var(--line)" strokeWidth={1.5} />
        {["lun", "mar", "mié", "jue", "vie", "sáb", "dom"].map((d, i) => (
          <text key={d} x={pad.l + ((i + 0.5) / 7) * (W - pad.l - pad.r)} y={H - 12} textAnchor="middle" className="fill-[var(--muted)] font-mono text-[11px]">
            {d}
          </text>
        ))}
      </svg>
      <figcaption className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 px-1 text-sm text-muted">
        <Legend color="var(--track-diseno)">Clientes</Legend>
        <Legend color="var(--muted)" dashed>
          Servidor fijo
        </Legend>
        <Legend color="var(--track-algoritmos)">Capacidad que escala</Legend>
      </figcaption>
    </figure>
  );
}

function Legend({ color, dashed, children }: { color: string; dashed?: boolean; children: React.ReactNode }) {
  return (
    <span className="flex items-center gap-2">
      <span aria-hidden className="h-0 w-5 border-t-[2.5px]" style={{ borderColor: color, borderStyle: dashed ? "dashed" : "solid" }} />
      {children}
    </span>
  );
}

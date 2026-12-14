import Link from "next/link";
import { lessonId, publishedLessons, stations, tracks } from "@/lib/lessons";
import HeroScene from "@/components/stories/HeroScene";
import { ContinueButton, TrackLine } from "@/components/progress/ProgressBits";

export default function Home() {
  const all = tracks.flatMap((t) =>
    publishedLessons(t).map(({ lesson }) => ({ id: lessonId(t.slug, lesson.slug), href: `/${t.slug}/${lesson.slug}`, title: lesson.title })),
  );
  return (
    <div>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-14 pb-10 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pt-20">
        <div>
          <h1 className="font-display text-5xl leading-[1.02] font-bold tracking-tight text-balance sm:text-6xl">
            Mira cómo escalan los sistemas.
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-pretty text-muted">
            Lecciones con diagramas que recorres paso a paso y simulaciones que puedes romper: apaga servidores, satura colas, cambia algoritmos y mira qué pasa.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <ContinueButton lessons={all} first={all[0]} />
            <Link href="#rutas" className="font-medium text-muted underline decoration-line underline-offset-4 transition-colors hover:text-ink hover:decoration-ink/40">
              Ver las tres rutas
            </Link>
          </div>
        </div>
        <div className="rounded-3xl border border-line bg-panel/60 p-2 backdrop-blur-sm">
          <HeroScene />
        </div>
      </section>

      <section id="rutas" className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-10 pb-16 sm:px-8">
        <h2 className="font-display text-3xl font-bold tracking-tight">Tres rutas, lección por lección</h2>
        <p className="mt-2 max-w-xl text-muted">Cada punto de la línea es una lección, en orden. Las que tienen anillo ya están publicadas; las huecas vienen en camino.</p>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {tracks.map((t) => (
            <Link
              key={t.slug}
              href={`/${t.slug}`}
              className="group flex flex-col rounded-xl border border-line bg-panel p-7 transition-colors hover:border-ink/25"
            >
              <h3 className="flex items-start gap-2.5 font-display text-2xl font-semibold tracking-tight">
                <span aria-hidden className="mt-2.5 h-3 w-3 shrink-0 rounded-[3px]" style={{ background: t.accent }} />
                {t.title}
              </h3>
              <p className="mt-3 text-[15px] leading-relaxed text-pretty text-muted">{t.description}</p>
              <TrackLine stations={stations(t)} accent={t.accent} summary className="mt-auto pt-7" />
            </Link>
          ))}
        </div>
      </section>

      {/* La puerta hacia los servicios: discreta, después del contenido. */}
      <section className="mx-auto max-w-6xl px-5 pb-24 sm:px-8">
        <Link
          href="/trabaja-conmigo"
          className="group flex flex-col gap-4 rounded-xl border border-line bg-panel p-7 transition-colors hover:border-ink/25 sm:flex-row sm:items-center sm:justify-between"
        >
          <div>
            <p className="font-mono text-xs tracking-wider text-muted uppercase">Para negocios</p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight">¿Tu sistema se cae cuando más vendes?</h2>
            <p className="mt-2 max-w-xl text-pretty text-muted">Diseño y construyo sistemas que aguantan los picos sin disparar la factura de la nube. Empieza con una auditoría gratis de 20 minutos.</p>
          </div>
          <span className="shrink-0 font-medium transition-transform group-hover:translate-x-1">Trabaja conmigo →</span>
        </Link>
      </section>
    </div>
  );
}

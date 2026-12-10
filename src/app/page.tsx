import Link from "next/link";
import { lessonId, publishedLessons, tracks } from "@/lib/lessons";
import HeroScene from "@/components/stories/HeroScene";
import { ContinueButton, TrackCardStatus } from "@/components/progress/ProgressBits";

export default function Home() {
  const all = tracks.flatMap((t) =>
    publishedLessons(t).map(({ lesson }) => ({ id: lessonId(t.slug, lesson.slug), href: `/${t.slug}/${lesson.slug}`, title: lesson.title })),
  );
  return (
    <div>
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-5 pt-14 pb-10 sm:px-8 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:pt-20">
        <div>
          <p className="font-mono text-sm text-accent">diseño de sistemas · aws · algoritmos</p>
          <h1 className="mt-4 font-display text-5xl leading-[1.02] font-bold tracking-tight text-balance sm:text-6xl">
            Mira cómo escalan los sistemas.
          </h1>
          <p className="mt-5 max-w-md text-lg leading-relaxed text-muted">
            Lecciones con diagramas que recorres paso a paso y simulaciones que puedes romper: apaga servidores, satura colas, cambia algoritmos y mira qué pasa.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ContinueButton lessons={all} first={all[0]} />
            <Link href="#rutas" className="flex h-12 items-center rounded-full border border-line bg-panel px-6 font-medium transition hover:border-ink/30">
              Ver las rutas
            </Link>
          </div>
        </div>
        <div className="rounded-3xl border border-line bg-panel/60 p-2 backdrop-blur-sm">
          <HeroScene />
        </div>
      </section>

      <section id="rutas" className="mx-auto max-w-6xl scroll-mt-20 px-5 pt-10 pb-24 sm:px-8">
        <h2 className="font-display text-3xl font-bold tracking-tight">Tres rutas, lección por lección</h2>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {tracks.map((t) => (
            <Link
              key={t.slug}
              href={`/${t.slug}`}
              className="group relative overflow-hidden rounded-3xl border border-line bg-panel p-7 transition hover:-translate-y-1 hover:shadow-[0_24px_50px_-30px_rgba(15,23,42,0.45)]"
            >
              <span className="absolute inset-x-0 top-0 h-1" style={{ background: t.accent }} />
              <h3 className="font-display text-2xl font-semibold tracking-tight">{t.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-muted">{t.description}</p>
              <TrackCardStatus
                ids={publishedLessons(t).map(({ lesson }) => lessonId(t.slug, lesson.slug))}
                total={t.lessons.length}
                accent={t.accent}
              />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

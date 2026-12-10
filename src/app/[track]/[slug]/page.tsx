import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLesson, lessonId, publishedLessons, stations, tracks } from "@/lib/lessons";
import { LessonProvider } from "@/components/lesson/LessonContext";
import LessonToc from "@/components/lesson/LessonToc";
import LessonEnd from "@/components/lesson/LessonEnd";
import { TrackLine } from "@/components/progress/ProgressBits";

export function generateStaticParams() {
  return tracks.flatMap((t) => publishedLessons(t).map(({ lesson }) => ({ track: t.slug, slug: lesson.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[track]/[slug]">): Promise<Metadata> {
  const { track, slug } = await params;
  const found = getLesson(track, slug);
  return found ? { title: found.lesson.title, description: found.lesson.summary } : {};
}

export default async function LessonPage({ params }: PageProps<"/[track]/[slug]">) {
  const { track: trackSlug, slug } = await params;
  const found = getLesson(trackSlug, slug);
  if (!found) notFound();
  const { track, lesson, number, prev, next, upcoming } = found;
  const id = lessonId(track.slug, lesson.slug);

  const { default: Content } = await import(`@/content/${track.slug}/${lesson.slug}.mdx`);

  return (
    <div className="mx-auto max-w-7xl xl:grid xl:grid-cols-[minmax(0,1fr)_minmax(0,48rem)_minmax(0,1fr)] xl:gap-6">
      <div className="hidden xl:block" />

      <article data-lesson-article className="mx-auto w-full max-w-3xl min-w-0 px-5 pt-14 pb-28 sm:px-8 xl:pb-14">
        <Link href={`/${track.slug}`} className="inline-flex items-center gap-2 text-sm font-medium text-muted transition-colors hover:text-ink">
          <span aria-hidden className="h-2.5 w-2.5 rounded-[3px]" style={{ background: track.accent }} />
          {track.title}
        </Link>
        <TrackLine stations={stations(track, "lesson")} accent={track.accent} current={number} className="mt-5 max-w-sm" />
        <p className="mt-8 text-sm text-muted">
          Lección {number} de {track.lessons.length}, unos {lesson.minutes} minutos
        </p>
        <h1 className="mt-2 font-display text-4xl font-bold tracking-tight text-balance sm:text-5xl">{lesson.title}</h1>
        <p className="mt-4 text-xl leading-relaxed text-muted">{lesson.summary}</p>

        <LessonProvider id={id}>
          <div data-lesson-content className="mt-8">
            <Content />
          </div>
        </LessonProvider>

        <LessonEnd id={id} />

        <nav aria-label="Otras lecciones" className="mt-6 grid gap-3 sm:grid-cols-2">
          {prev ? (
            <Link href={`/${track.slug}/${prev.lesson.slug}`} className="group rounded-2xl border border-line bg-panel p-5 transition hover:border-ink/25">
              <span className="font-mono text-xs text-muted">← lección {prev.number}</span>
              <span className="mt-1 block font-display font-semibold group-hover:text-accent">{prev.lesson.title}</span>
            </Link>
          ) : (
            <span className="hidden sm:block" />
          )}
          {next ? (
            <Link
              href={`/${track.slug}/${next.lesson.slug}`}
              className="group rounded-2xl border border-line bg-panel p-5 text-right transition hover:border-ink/25"
            >
              <span className="font-mono text-xs text-muted">lección {next.number} →</span>
              <span className="mt-1 block font-display font-semibold group-hover:text-accent">{next.lesson.title}</span>
            </Link>
          ) : upcoming ? (
            <Link href={`/${track.slug}#leccion-${upcoming.number}`} className="rounded-2xl border border-dashed border-line p-5 text-right transition hover:border-ink/25">
              <span className="font-mono text-xs text-muted">lección {upcoming.number} · próximamente</span>
              <span className="mt-1 block font-display font-semibold text-muted">{upcoming.lesson.title}</span>
            </Link>
          ) : null}
        </nav>
      </article>

      <aside className="relative">
        <LessonToc />
      </aside>
    </div>
  );
}

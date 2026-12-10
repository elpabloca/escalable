import Link from "next/link";
import { notFound } from "next/navigation";
import { getTrack, isPublished, lessonId, publishedLessons, tracks, type Lesson } from "@/lib/lessons";
import { LessonCheck, TrackProgress } from "@/components/progress/ProgressBits";

export function generateStaticParams() {
  return tracks.map((t) => ({ track: t.slug }));
}

export default async function TrackPage({ params }: PageProps<"/[track]">) {
  const { track: slug } = await params;
  const track = getTrack(slug);
  if (!track) notFound();
  const ids = publishedLessons(track).map(({ lesson }) => lessonId(track.slug, lesson.slug));
  // Un sistema puede practicarse en varias lecciones (p. ej. el URL Shortener se retoma con bases de datos).
  const designMap = new Map<string, number[]>();
  track.lessons.forEach((lesson, i) => lesson.designs?.forEach((name) => designMap.set(name, [...(designMap.get(name) ?? []), i + 1])));
  const designs = [...designMap].map(([name, numbers]) => ({ name, numbers }));

  return (
    <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
      <p className="font-mono text-sm" style={{ color: track.accent }}>
        ruta · {track.lessons.length} lecciones
      </p>
      <h1 className="mt-3 font-display text-4xl font-bold tracking-tight sm:text-5xl">{track.title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted">{track.description}</p>
      <TrackProgress ids={ids} total={track.lessons.length} accent={track.accent} />

      {designs.length > 0 && (
        <section
          aria-labelledby="disenos"
          className="mt-10 rounded-3xl border p-5 sm:p-6"
          style={{ borderColor: tint(track.accent, 35), background: tint(track.accent, 6) }}
        >
          <h2 id="disenos" className="flex items-center gap-2 font-display text-lg font-semibold">
            <DesignIcon color={track.accent} />
            Sistemas que vas a diseñar
          </h2>
          <p className="mt-1 text-sm text-muted">
            Cada uno es un ejercicio tipo entrevista: requisitos, estimación, API, diseño de alto nivel y trade-offs.
          </p>
          <ul className="mt-4 grid gap-2 sm:grid-cols-2">
            {designs.map(({ name, numbers }) => (
              <li key={name}>
                <a
                  href={`#leccion-${numbers[0]}`}
                  className="flex min-h-11 items-center justify-between gap-3 rounded-2xl border border-line bg-panel px-4 py-2 transition hover:border-ink/25"
                >
                  <span className="font-medium">{name}</span>
                  <span className="shrink-0 font-mono text-xs text-muted">
                    {numbers.length === 1 ? `lección ${numbers[0]}` : `lecciones ${numbers.slice(0, -1).join(", ")} y ${numbers.at(-1)}`}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <ol className="mt-12 space-y-3">
        {track.lessons.map((lesson, i) => (
          <li key={lesson.title} id={`leccion-${i + 1}`} className="scroll-mt-24">
            <LessonCard trackSlug={track.slug} accent={track.accent} topicsLabel={track.topicsLabel} lesson={lesson} number={i + 1} />
          </li>
        ))}
      </ol>
    </div>
  );
}

function LessonCard({
  trackSlug,
  accent,
  topicsLabel,
  lesson,
  number,
}: {
  trackSlug: string;
  accent: string;
  topicsLabel: string;
  lesson: Lesson;
  number: number;
}) {
  const published = isPublished(lesson);
  const num = String(number).padStart(2, "0");

  const body = (
    <>
      <span
        className={`font-mono text-2xl font-medium tabular-nums sm:text-3xl ${published ? "" : "opacity-50"}`}
        style={{ color: published ? accent : "var(--muted)" }}
      >
        {num}
      </span>
      <span className="min-w-0 flex-1">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1 font-mono text-xs text-muted">
          {published ? (
            <>
              <span>lección {number} · {lesson.minutes} min</span>
              <LessonCheck id={lessonId(trackSlug, lesson.slug)} />
            </>
          ) : (
            <span className="rounded-full border border-line px-2 py-0.5">próximamente</span>
          )}
        </span>
        <span className={`mt-1 block font-display text-xl font-semibold ${published ? "group-hover:text-accent" : "text-ink/70"}`}>
          {lesson.title}
        </span>
        {published && <span className="mt-1 block text-[15px] text-muted">{lesson.summary}</span>}
        <span className="mt-3 flex flex-wrap gap-1.5">
          <span className="sr-only">{topicsLabel}:</span>
          {lesson.topics.map((t) => (
            <span key={t} className="rounded-full border border-line bg-paper/60 px-2.5 py-0.5 text-xs text-muted">
              {t}
            </span>
          ))}
        </span>
        {lesson.designs && (
          <span
            className="mt-3 flex flex-wrap items-center gap-x-2 gap-y-1 rounded-2xl border px-3 py-2 text-sm"
            style={{ borderColor: tint(accent, 35), background: tint(accent, 7) }}
          >
            <DesignIcon color={accent} />
            <span className="font-mono text-xs uppercase tracking-wide" style={{ color: accent }}>
              Diseño de sistema
            </span>
            <span className="font-semibold text-ink">{lesson.designs.join(" · ")}</span>
          </span>
        )}
        {lesson.note && <span className="mt-2 block text-sm text-muted">{lesson.note}</span>}
      </span>
    </>
  );

  if (!published) {
    return <div className="flex gap-4 rounded-3xl border border-dashed border-line bg-panel/40 p-5 sm:gap-5 sm:p-6">{body}</div>;
  }
  return (
    <Link
      href={`/${trackSlug}/${lesson.slug}`}
      className="group flex gap-4 rounded-3xl border border-line bg-panel p-5 transition hover:border-ink/25 hover:shadow-[0_18px_40px_-28px_rgba(15,23,42,0.45)] sm:gap-5 sm:p-6"
    >
      {body}
    </Link>
  );
}

function tint(color: string, percent: number) {
  return `color-mix(in oklab, ${color} ${percent}%, transparent)`;
}

/** Tres cajas conectadas: un diagrama de arquitectura mínimo. */
function DesignIcon({ color }: { color: string }) {
  return (
    <svg viewBox="0 0 20 20" width="18" height="18" aria-hidden="true" className="shrink-0" fill="none" stroke={color} strokeWidth="1.6">
      <rect x="7" y="2" width="6" height="4.5" rx="1" />
      <rect x="2" y="13.5" width="6" height="4.5" rx="1" />
      <rect x="12" y="13.5" width="6" height="4.5" rx="1" />
      <path d="M10 6.5V10M5 13.5V10h10v3.5" />
    </svg>
  );
}

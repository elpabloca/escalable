import { Fragment } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getTrack, isPublished, lessonId, stations, tracks, type Lesson } from "@/lib/lessons";
import { LessonCheck, StationMarker, TrackLine } from "@/components/progress/ProgressBits";

export function generateStaticParams() {
  return tracks.map((t) => ({ track: t.slug }));
}

export default async function TrackPage({ params }: PageProps<"/[track]">) {
  const { track: slug } = await params;
  const track = getTrack(slug);
  if (!track) notFound();
  // Un sistema puede practicarse en varias lecciones (p. ej. el URL Shortener se retoma con bases de datos).
  const designMap = new Map<string, number[]>();
  track.lessons.forEach((lesson, i) => lesson.designs?.forEach((name) => designMap.set(name, [...(designMap.get(name) ?? []), i + 1])));
  const designs = [...designMap].map(([name, numbers]) => ({ name, numbers }));

  const n = track.lessons.length;

  return (
    <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
      <h1 className="font-display text-4xl font-bold tracking-tight sm:text-5xl">{track.title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-pretty text-muted">{track.description}</p>
      <TrackLine stations={stations(track, "anchor")} accent={track.accent} summary className="mt-10 max-w-xl" />

      {designs.length > 0 && (
        <section aria-labelledby="disenos" className="mt-12 rounded-xl border border-line bg-panel p-5 sm:p-6">
          <h2 id="disenos" className="flex items-center gap-2 font-display text-lg font-semibold">
            <DesignIcon color={track.accent} />
            Sistemas que vas a diseñar
          </h2>
          <p className="mt-1 text-sm text-muted">
            Cada uno es un ejercicio tipo entrevista: requisitos, estimación, API, diseño de alto nivel y trade-offs.
          </p>
          <ul className="mt-4 grid sm:grid-cols-2 sm:gap-x-8">
            {designs.map(({ name, numbers }) => (
              <li key={name} className="border-t border-line">
                <a href={`#leccion-${numbers[0]}`} className="flex min-h-11 items-center justify-between gap-3 py-2 transition-colors hover:text-accent">
                  <span className="font-medium">{name}</span>
                  <span className="shrink-0 text-sm text-muted tabular-nums">
                    {numbers.length === 1 ? `lección ${numbers[0]}` : `lecciones ${numbers.slice(0, -1).join(", ")} y ${numbers.at(-1)}`}
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Las lecciones como estaciones de una línea de metro: tramo continuo entre
          las publicadas, punteado hacia las que vienen en camino. */}
      <ol className="mt-14" aria-label="Lecciones">
        {track.lessons.map((lesson, i) => {
          const published = isPublished(lesson);
          const last = i === n - 1;
          const nextPublished = !last && isPublished(track.lessons[i + 1]);
          const firstUpcoming = !published && i > 0 && isPublished(track.lessons[i - 1]);
          return (
            <Fragment key={lesson.title}>
              {firstUpcoming && (
                <li aria-hidden className="relative grid grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 sm:gap-x-6">
                  <Segment dashed top={0} bottom={0} />
                  <span />
                  <span className="pb-6 text-sm font-medium text-muted">Próximamente</span>
                </li>
              )}
              <li id={`leccion-${i + 1}`} className="relative grid scroll-mt-24 grid-cols-[2.5rem_minmax(0,1fr)] gap-x-4 sm:gap-x-6">
                {!last && <Segment dashed={!(published && nextPublished)} color={track.accent} top={STATION_Y} bottom={-STATION_Y} />}
                <span className={`relative z-10 flex justify-center ${published ? "" : "pt-1.5"}`}>
                  <StationMarker id={published ? lessonId(track.slug, lesson.slug) : undefined} number={i + 1} accent={track.accent} />
                </span>
                <Stop trackSlug={track.slug} accent={track.accent} topicsLabel={track.topicsLabel} lesson={lesson} number={i + 1} />
              </li>
            </Fragment>
          );
        })}
      </ol>
    </div>
  );
}

/** Altura del centro de cada estación dentro de su fila, para que la línea pase por el medio. */
const STATION_Y = 20;

function Segment({ dashed, color, top, bottom }: { dashed: boolean; color?: string; top: number; bottom: number }) {
  return (
    <span
      aria-hidden
      className={`absolute left-[calc(1.25rem-1px)] w-0 border-l-2 ${dashed ? "border-dashed border-muted/35" : ""}`}
      style={{ top, bottom, borderColor: dashed ? undefined : color }}
    />
  );
}

function Stop({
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
  const designs = lesson.designs && (
    <span className="mt-3 flex items-start gap-2 text-sm">
      <DesignIcon color={accent} />
      <span>
        <span className="text-muted">Diseñas: </span>
        <span className="font-medium text-ink">{lesson.designs.join(" y ")}</span>
      </span>
    </span>
  );

  if (!isPublished(lesson)) {
    return (
      <div className="min-w-0 pt-1.5 pb-8">
        <p className="font-display text-lg leading-snug font-semibold text-ink/75">
          <span className="sr-only">Lección {number}: </span>
          {lesson.title}
          <span className="sr-only">, próximamente</span>
        </p>
        <p className="mt-1 text-sm text-muted">
          <span className="sr-only">{topicsLabel}: </span>
          {lesson.topics.join(", ")}
        </p>
        {designs}
        {lesson.note && <p className="mt-1.5 text-sm text-muted">{lesson.note}</p>}
      </div>
    );
  }

  return (
    <div className="min-w-0 pb-12">
      <Link href={`/${trackSlug}/${lesson.slug}`} className="group -mx-3 -mt-1 block rounded-xl px-3 pt-1 pb-3 transition-colors hover:bg-panel">
        <span className="block font-display text-xl leading-snug font-bold tracking-tight group-hover:text-accent sm:text-2xl">
          <span className="sr-only">Lección {number}: </span>
          {lesson.title}
        </span>
        <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-muted">
          <span>{lesson.minutes} minutos</span>
          <LessonCheck id={lessonId(trackSlug, lesson.slug)} />
        </span>
        <span className="mt-2 block leading-relaxed text-pretty text-ink/80">{lesson.summary}</span>
        <span className="mt-3 flex flex-wrap gap-1.5">
          <span className="sr-only">{topicsLabel}:</span>
          {lesson.topics.map((t) => (
            <span key={t} className="rounded-md border border-line bg-panel px-2 py-0.5 text-xs text-muted">
              {t}
            </span>
          ))}
        </span>
        {designs}
        {lesson.note && <span className="mt-2 block text-sm text-muted">{lesson.note}</span>}
      </Link>
    </div>
  );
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

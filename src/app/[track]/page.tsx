import Link from "next/link";
import { notFound } from "next/navigation";
import { getTrack, tracks } from "@/lib/lessons";

export function generateStaticParams() {
  return tracks.map((t) => ({ track: t.slug }));
}

export default async function TrackPage({ params }: PageProps<"/[track]">) {
  const { track: slug } = await params;
  const track = getTrack(slug);
  if (!track) notFound();

  return (
    <div className="mx-auto max-w-3xl px-6 py-16">
      <div className={`mb-6 h-2 w-16 rounded-full bg-gradient-to-r ${track.accent}`} />
      <h1 className="text-4xl font-bold tracking-tight">{track.title}</h1>
      <p className="mt-3 text-lg text-slate-600 dark:text-slate-400">{track.description}</p>

      {track.lessons.length === 0 ? (
        <p className="mt-10 rounded-xl border border-dashed border-slate-300 p-6 text-slate-500 dark:border-slate-700">
          Todavía no hay lecciones aquí. Vienen pronto.
        </p>
      ) : (
        <ol className="mt-10 space-y-4">
          {track.lessons.map((l) => (
            <li key={l.slug}>
              <Link
                href={`/${track.slug}/${l.slug}`}
                className="block rounded-xl border border-slate-200 p-5 transition hover:border-sky-400 dark:border-slate-800"
              >
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Semana {l.week} · {l.minutes} min
                </p>
                <h2 className="mt-1 text-lg font-semibold">{l.title}</h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{l.summary}</p>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

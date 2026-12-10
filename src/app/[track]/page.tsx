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
    <div className="mx-auto max-w-3xl px-5 py-16 sm:px-8">
      <p className="font-mono text-sm" style={{ color: track.accent }}>
        ruta · 12 semanas
      </p>
      <h1 className="mt-3 font-display text-5xl font-bold tracking-tight">{track.title}</h1>
      <p className="mt-4 text-lg leading-relaxed text-muted">{track.description}</p>

      {track.lessons.length === 0 ? (
        <p className="mt-12 rounded-3xl border border-dashed border-line bg-panel/60 p-8 text-muted">
          Todavía no hay lecciones aquí. Vienen pronto.
        </p>
      ) : (
        <ol className="mt-12 space-y-4">
          {track.lessons.map((l) => (
            <li key={l.slug}>
              <Link
                href={`/${track.slug}/${l.slug}`}
                className="group flex gap-5 rounded-3xl border border-line bg-panel p-6 transition hover:border-ink/25"
              >
                <span className="font-mono text-3xl font-medium tabular-nums" style={{ color: track.accent }}>
                  {String(l.week).padStart(2, "0")}
                </span>
                <span>
                  <span className="block font-mono text-xs text-muted">semana {l.week} · {l.minutes} min</span>
                  <span className="mt-1 block font-display text-xl font-semibold">{l.title}</span>
                  <span className="mt-1 block text-[15px] text-muted">{l.summary}</span>
                </span>
              </Link>
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getLesson, tracks } from "@/lib/lessons";

export function generateStaticParams() {
  return tracks.flatMap((t) => t.lessons.map((l) => ({ track: t.slug, slug: l.slug })));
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
  const { track, lesson } = found;

  const { default: Content } = await import(`@/content/${track.slug}/${lesson.slug}.mdx`);

  return (
    <article className="mx-auto max-w-3xl px-5 py-14 sm:px-8">
      <Link href={`/${track.slug}`} className="font-mono text-sm text-muted hover:text-ink">
        ← {track.title.toLowerCase()}
      </Link>
      <p className="mt-8 font-mono text-sm" style={{ color: track.accent }}>
        semana {lesson.week} · {lesson.minutes} min
      </p>
      <h1 className="mt-2 font-display text-5xl font-bold tracking-tight text-balance">{lesson.title}</h1>
      <p className="mt-4 text-xl leading-relaxed text-muted">{lesson.summary}</p>
      <div className="mt-8">
        <Content />
      </div>
    </article>
  );
}

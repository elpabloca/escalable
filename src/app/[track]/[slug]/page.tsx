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
    <article className="mx-auto max-w-3xl px-6 py-14">
      <Link href={`/${track.slug}`} className="text-sm text-slate-500 hover:text-slate-900 dark:hover:text-white">
        ← {track.title}
      </Link>
      <p className="mt-6 text-xs font-semibold uppercase tracking-wide text-slate-500">
        Semana {lesson.week} · {lesson.minutes} min
      </p>
      <h1 className="mt-2 text-4xl font-bold tracking-tight">{lesson.title}</h1>
      <p className="mt-3 text-lg text-slate-600 dark:text-slate-400">{lesson.summary}</p>
      <div className="mt-6">
        <Content />
      </div>
    </article>
  );
}

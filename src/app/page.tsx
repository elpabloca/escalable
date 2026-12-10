import Link from "next/link";
import { tracks } from "@/lib/lessons";

export default function Home() {
  return (
    <div className="mx-auto max-w-5xl px-6 py-16">
      <p className="text-sm font-semibold uppercase tracking-widest text-sky-600 dark:text-sky-400">Aprende viendo</p>
      <h1 className="mt-3 max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl">
        Sistemas que escalan, explicados con simulaciones que puedes romper.
      </h1>
      <p className="mt-5 max-w-2xl text-lg text-slate-600 dark:text-slate-400">
        Cada lección tiene una explicación corta, una simulación interactiva, retos guiados y un quiz.
      </p>

      <div className="mt-12 grid gap-6 md:grid-cols-3">
        {tracks.map((t) => (
          <Link
            key={t.slug}
            href={`/${t.slug}`}
            className="group rounded-2xl border border-slate-200 p-6 transition hover:-translate-y-1 hover:shadow-lg dark:border-slate-800"
          >
            <div className={`mb-5 h-2 w-16 rounded-full bg-gradient-to-r ${t.accent}`} />
            <h2 className="text-xl font-semibold">{t.title}</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{t.description}</p>
            <p className="mt-4 text-sm font-medium text-sky-600 group-hover:underline dark:text-sky-400">
              {t.lessons.length === 0 ? "Próximamente" : `${t.lessons.length} lección${t.lessons.length > 1 ? "es" : ""} →`}
            </p>
          </Link>
        ))}
      </div>
    </div>
  );
}

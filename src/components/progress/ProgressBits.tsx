"use client";

import Link from "next/link";
import type { Station } from "@/lib/lessons";
import { useProgress } from "@/lib/progress";

// Piezas pequeñas que muestran el progreso guardado en el navegador.
// En el servidor no hay progreso, así que muestran su estado vacío.

type LessonRef = { id: string; href: string; title: string };

/** Botón principal del inicio: sigue con la última lección abierta o empieza la primera. */
export function ContinueButton({ lessons, first }: { lessons: LessonRef[]; first: LessonRef }) {
  const p = useProgress();
  const last = lessons.find((l) => l.id === p.last);
  const target = last ?? first;
  return (
    <Link
      href={target.href}
      className="inline-flex min-h-12 flex-col justify-center rounded-xl bg-ink px-6 py-2.5 text-paper transition-opacity hover:opacity-90"
    >
      <span className="font-medium">{last ? "Seguir donde ibas" : "Empezar la lección 1"}</span>
      <span className="text-sm text-paper/65">{target.title}</span>
    </Link>
  );
}

/**
 * Línea de estaciones: cada lección de la ruta es un nodo conectado, como en
 * un diagrama de red. Hueco = próximamente, anillo = publicada, relleno con
 * ✓ = completada. La estación actual lleva un halo.
 */
export function TrackLine({
  stations,
  accent,
  current,
  summary = false,
  className = "",
}: {
  stations: Station[];
  accent: string;
  current?: number;
  summary?: boolean;
  className?: string;
}) {
  const p = useProgress();
  const published = stations.filter((s) => s.id);
  const done = published.filter((s) => s.id && p.completed[s.id]).length;
  const n = stations.length;
  // Tramo de la línea que ya tiene lecciones publicadas, pintado con el color de la ruta.
  const lastPublished = stations.reduce((acc, s, i) => (s.id ? i : acc), -1);
  const reach = n > 1 && lastPublished > 0 ? lastPublished / (n - 1) : 0;

  return (
    <div className={className}>
      <ol className="relative flex items-center justify-between" aria-label="Lecciones de la ruta">
        <span aria-hidden className="absolute inset-x-1.5 top-1/2 h-0.5 -translate-y-1/2 rounded-full bg-line" />
        {reach > 0 && (
          <span
            aria-hidden
            className="absolute top-1/2 left-1.5 h-0.5 -translate-y-1/2 rounded-full"
            style={{ width: `calc((100% - 0.75rem) * ${reach})`, background: accent }}
          />
        )}
        {stations.map((s, i) => {
          const isPublished = Boolean(s.id);
          const isDone = Boolean(s.id && p.completed[s.id]);
          const isCurrent = s.number === current;
          const state = isDone ? "completada" : isPublished ? "publicada" : "próximamente";

          const dot = (
            <span
              className="relative flex h-3 w-3 items-center justify-center rounded-full"
              style={{
                background: isDone || isCurrent ? accent : isPublished ? "var(--panel)" : "var(--paper)",
                border: `2px solid ${isPublished ? accent : "var(--line)"}`,
                boxShadow: isCurrent ? `0 0 0 4px color-mix(in oklab, ${accent} 22%, transparent)` : undefined,
              }}
            >
              {isDone && (
                <svg viewBox="0 0 8 8" className="h-2 w-2" aria-hidden>
                  <path d="M1.5 4.2 3.2 5.8 6.5 2.3" fill="none" stroke="white" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              )}
            </span>
          );

          const label = `Lección ${s.number}: ${s.title}, ${state}${isCurrent ? " (estás aquí)" : ""}`;
          // El globo con el nombre se alinea hacia adentro en los extremos para no salirse.
          const tipPos = i < 2 ? "left-0" : i > n - 3 ? "right-0" : "left-1/2 -translate-x-1/2";

          return (
            <li key={s.number} className="relative z-10 flex">
              {s.href ? (
                <Link
                  href={s.href}
                  aria-label={label}
                  aria-current={isCurrent ? "page" : undefined}
                  className="group -m-2 flex rounded-full p-2"
                >
                  {dot}
                  <span
                    aria-hidden
                    className={`pointer-events-none absolute bottom-full mb-1.5 hidden whitespace-nowrap rounded-lg bg-ink px-2.5 py-1 text-xs text-paper opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100 sm:block ${tipPos}`}
                  >
                    {s.number}. {s.title}
                  </span>
                </Link>
              ) : (
                <>
                  {dot}
                  <span className="sr-only">{label}</span>
                </>
              )}
            </li>
          );
        })}
      </ol>
      {summary && (
        <p className="mt-3 flex justify-between gap-3 text-xs text-muted">
          <span>{published.length === 0 ? `${n} lecciones, próximamente` : `${published.length} de ${n} publicadas`}</span>
          {done > 0 && (
            <span style={{ color: accent }}>
              {done} completada{done > 1 ? "s" : ""}
            </span>
          )}
        </p>
      )}
    </div>
  );
}

/**
 * Estación numerada de la línea vertical de una ruta. Publicada = anillo con el
 * número; completada = rellena con ✓; próximamente = pequeña y punteada.
 */
export function StationMarker({ id, number, accent }: { id?: string; number: number; accent: string }) {
  const p = useProgress();
  const isDone = Boolean(id && p.completed[id]);
  if (!id) {
    return (
      <span className="flex h-7 w-7 items-center justify-center rounded-full border-[1.5px] border-dashed border-muted/40 bg-paper text-xs text-muted tabular-nums">
        {number}
      </span>
    );
  }
  return (
    <span
      className="flex h-10 w-10 items-center justify-center rounded-full border-2 font-display text-[15px] font-bold tabular-nums"
      style={{ borderColor: accent, background: isDone ? accent : "var(--panel)", color: isDone ? "white" : accent }}
    >
      {isDone ? (
        <svg viewBox="0 0 16 16" className="h-4 w-4" aria-hidden>
          <path d="M3 8.4 6.4 11.6 13 4.6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      ) : (
        number
      )}
      {isDone && <span className="sr-only">{number}, completada</span>}
    </span>
  );
}

/** Marca de "completada" junto a una lección. */
export function LessonCheck({ id }: { id: string }) {
  const p = useProgress();
  if (!p.completed[id]) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
      ✓ Completada
    </span>
  );
}

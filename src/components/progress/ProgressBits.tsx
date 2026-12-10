"use client";

import Link from "next/link";
import { useProgress } from "@/lib/progress";

// Piezas pequeñas que muestran el progreso guardado en el navegador.
// En el servidor no hay progreso, así que muestran su estado vacío.

type LessonRef = { id: string; href: string; title: string };

/** Botón principal del inicio: continúa la última lección abierta o empieza la primera. */
export function ContinueButton({ lessons, first }: { lessons: LessonRef[]; first: LessonRef }) {
  const p = useProgress();
  const last = lessons.find((l) => l.id === p.last);
  const target = last ?? first;
  const label = last ? `Continuar con ${last.title.toLowerCase()}` : `Empezar con ${first.title.toLowerCase()}`;
  return (
    <Link href={target.href} className="flex min-h-12 items-center rounded-full bg-ink px-6 py-3 font-medium text-paper transition hover:opacity-90">
      {label} →
    </Link>
  );
}

/** Texto de avance para la tarjeta de una ruta en el inicio. */
export function TrackCardStatus({ ids, total, accent }: { ids: string[]; total: number; accent: string }) {
  const p = useProgress();
  const done = ids.filter((id) => p.completed[id]).length;
  if (ids.length === 0) {
    return (
      <p className="mt-6 font-mono text-sm" style={{ color: accent }}>
        {total} lecciones · próximamente
      </p>
    );
  }
  return (
    <div className="mt-6">
      <p className="font-mono text-sm" style={{ color: accent }}>
        {ids.length} de {total} publicadas{done > 0 ? ` · ${done} completada${done > 1 ? "s" : ""}` : ""} →
      </p>
      <ProgressBar value={done} max={total} accent={accent} />
    </div>
  );
}

/** Resumen de avance en la página de una ruta. */
export function TrackProgress({ ids, total, accent }: { ids: string[]; total: number; accent: string }) {
  const p = useProgress();
  const done = ids.filter((id) => p.completed[id]).length;
  return (
    <div className="mt-8 max-w-md">
      <div className="flex justify-between font-mono text-xs text-muted">
        <span>
          {done} de {total} completadas
        </span>
        <span>{ids.length} publicadas</span>
      </div>
      <ProgressBar value={done} max={total} accent={accent} />
    </div>
  );
}

/** Marca de "completada" junto a una lección. */
export function LessonCheck({ id }: { id: string }) {
  const p = useProgress();
  if (!p.completed[id]) return null;
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2.5 py-0.5 font-mono text-xs text-emerald-700 dark:text-emerald-400">
      ✓ completada
    </span>
  );
}

function ProgressBar({ value, max, accent }: { value: number; max: number; accent: string }) {
  return (
    <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
      <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${(value / max) * 100}%`, background: accent }} />
    </div>
  );
}

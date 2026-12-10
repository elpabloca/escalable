"use client";

import { progress, quizStats, useProgress } from "@/lib/progress";

/** Cierre de la lección: marcarla como completada y ver cómo te fue en los quizzes. */
export default function LessonEnd({ id }: { id: string }) {
  const p = useProgress();
  const done = Boolean(p.completed[id]);
  const { answered, correct } = quizStats(p, id);

  return (
    <section
      className={`mt-16 rounded-3xl border p-6 transition-colors sm:p-8 ${
        done ? "border-emerald-500/40 bg-emerald-500/[0.07]" : "border-line bg-panel"
      }`}
    >
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="font-display text-xl font-semibold tracking-tight">
            {done ? "Lección completada" : "¿Terminaste la lección?"}
          </p>
          <p className="mt-1 text-[15px] text-muted">
            {answered === 0
              ? "Todavía no respondes ningún quiz de esta lección."
              : `Acertaste ${correct} de ${answered} quiz${answered === 1 ? "" : "zes"} que respondiste.`}
            {done ? " Tu progreso queda guardado en este navegador." : ""}
          </p>
        </div>
        <button
          onClick={() => progress.setCompleted(id, !done)}
          className={`h-12 shrink-0 rounded-full px-6 text-sm font-medium transition ${
            done ? "border border-line bg-panel hover:bg-line/50" : "bg-ink text-paper hover:opacity-90"
          }`}
        >
          {done ? "Marcar como pendiente" : "✓ Marcar como completada"}
        </button>
      </div>
    </section>
  );
}

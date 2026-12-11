"use client";

import { useRef } from "react";

// Respuesta de ejemplo plegada, para comparar después de intentar el reto.
// Verde porque es la respuesta (azul = petición, verde = respuesta).
const GREEN = "#0f9f6e";
const tint = (pct: number, base = "var(--panel)") => `color-mix(in oklab, ${GREEN} ${pct}%, ${base})`;

export default function Solution({ title = "Ver una respuesta de ejemplo", children }: { title?: string; children: React.ReactNode }) {
  const ref = useRef<HTMLDetailsElement>(null);

  const hide = () => {
    const details = ref.current;
    if (!details) return;
    details.open = false;
    // Al cerrar desde abajo, vuelve a dejar el título a la vista.
    details.scrollIntoView({ block: "nearest" });
  };

  return (
    <details
      ref={ref}
      className="solution group not-prose my-8 overflow-hidden rounded-2xl border transition-colors"
      style={{ borderColor: tint(35, "var(--line)"), background: "var(--panel)" }}
    >
      <summary
        className="flex min-h-16 cursor-pointer list-none items-center gap-4 px-5 py-4 select-none sm:px-6 [&::-webkit-details-marker]:hidden"
        style={{ background: tint(7) }}
      >
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-white" style={{ background: GREEN }} aria-hidden>
          <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" />
          </svg>
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-lg leading-snug font-semibold">
            <span className="group-open:hidden">{title}</span>
            <span className="hidden group-open:inline">Respuesta de ejemplo</span>
          </span>
          <span className="block text-sm text-muted">
            <span className="group-open:hidden">Inténtalo primero; después compara con la tuya.</span>
            <span className="hidden group-open:inline">No es la única correcta: lo que importa es que puedas justificar la tuya.</span>
          </span>
        </span>
        <svg
          viewBox="0 0 20 20"
          className="h-5 w-5 shrink-0 text-muted transition-transform duration-200 group-open:rotate-180"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="m5 8 5 5 5-5" />
        </svg>
      </summary>

      <div className="solution-body border-t px-5 pt-6 pb-5 sm:px-7" style={{ borderColor: tint(25, "var(--line)") }}>
        <div className="space-y-9 text-[15.5px] leading-relaxed text-ink/85 [&_p]:my-2 [&_strong]:font-semibold [&_strong]:text-ink">{children}</div>
        <div className="mt-8 flex justify-end border-t border-line pt-4">
          <button type="button" onClick={hide} className="flex h-11 items-center gap-2 rounded-full px-4 text-sm font-medium text-muted transition-colors hover:bg-line/50 hover:text-ink">
            <svg viewBox="0 0 20 20" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
              <path d="m5 12 5-5 5 5" />
            </svg>
            Ocultar la respuesta
          </button>
        </div>
      </div>
    </details>
  );
}

/** Una parte de la respuesta, numerada igual que la pregunta del reto que contesta. */
export function SolutionPart({
  n,
  title,
  answer,
  children,
}: {
  n: number;
  title: string;
  /** Respuesta corta, destacada junto al título. */
  answer?: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <div className="flex items-start gap-3">
        <span
          className="mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-mono text-xs font-semibold"
          style={{ background: "color-mix(in oklab, #7c3aed 14%, var(--panel))", color: "#7c3aed" }}
          aria-label={`Pregunta ${n}`}
        >
          {n}
        </span>
        <div className="min-w-0">
          <h3 className="font-display text-lg leading-snug font-semibold text-ink">{title}</h3>
          {answer && (
            <p className="!mt-1.5 inline-flex rounded-full px-3 py-0.5 text-sm font-semibold" style={{ background: tint(14), color: GREEN }}>
              {answer}
            </p>
          )}
        </div>
      </div>
      <div className="mt-2">{children}</div>
    </section>
  );
}

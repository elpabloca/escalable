"use client";

import { useEffect, useState, useSyncExternalStore } from "react";

// Índice de la lección: barra de progreso de lectura arriba, índice fijo a la
// derecha en pantallas anchas y un botón flotante con el índice en móvil.
// Lee los <h2 id> del contenido ([data-lesson-content]) directamente del DOM.

type Heading = { id: string; text: string };

const CONTENT = "[data-lesson-content]";
const ARTICLE = "[data-lesson-article]";
const ACTIVE_OFFSET = 140; // px desde arriba en que una sección cuenta como "actual"
const NO_HEADINGS: Heading[] = [];

let headingsCache: { key: string; list: Heading[] } = { key: "", list: NO_HEADINGS };

function readHeadings(): Heading[] {
  const list = [...document.querySelectorAll<HTMLElement>(`${CONTENT} h2[id]`)].map((h) => ({
    id: h.id,
    text: h.textContent ?? "",
  }));
  const key = list.map((h) => `${h.id}:${h.text}`).join("|");
  if (key !== headingsCache.key) headingsCache = { key, list };
  return headingsCache.list;
}

function readActive(): string {
  let active = "";
  for (const h of document.querySelectorAll<HTMLElement>(`${CONTENT} h2[id]`)) {
    if (h.getBoundingClientRect().top > ACTIVE_OFFSET) break;
    active = h.id;
  }
  return active;
}

function readPercent(): number {
  const el = document.querySelector(ARTICLE);
  if (!el) return 0;
  const r = el.getBoundingClientRect();
  const scrollable = r.height - window.innerHeight;
  if (scrollable <= 0) return 100;
  return Math.round(Math.min(1, Math.max(0, -r.top / scrollable)) * 100);
}

const subscribeNothing = () => () => {};
function subscribeScroll(onChange: () => void) {
  window.addEventListener("scroll", onChange, { passive: true });
  window.addEventListener("resize", onChange);
  return () => {
    window.removeEventListener("scroll", onChange);
    window.removeEventListener("resize", onChange);
  };
}

export default function LessonToc() {
  const headings = useSyncExternalStore(subscribeNothing, readHeadings, () => NO_HEADINGS);
  const active = useSyncExternalStore(subscribeScroll, readActive, () => "");
  const percent = useSyncExternalStore(subscribeScroll, readPercent, () => 0);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const current = headings.find((h) => h.id === active);

  const list = (onPick?: () => void) => (
    <ol className="space-y-1">
      {headings.map((h, i) => {
        const isActive = h.id === active;
        return (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              onClick={onPick}
              aria-current={isActive ? "location" : undefined}
              className={`flex gap-3 rounded-lg px-3 py-2 text-sm leading-snug transition ${
                isActive ? "bg-accent/10 font-medium text-ink" : "text-muted hover:bg-line/50 hover:text-ink"
              }`}
            >
              <span className={`w-4 shrink-0 text-xs font-semibold tabular-nums ${isActive ? "text-accent" : "text-muted/70"}`}>
                {i + 1}
              </span>
              {h.text}
            </a>
          </li>
        );
      })}
    </ol>
  );

  return (
    <>
      {/* Progreso de lectura */}
      <div className="pointer-events-none fixed inset-x-0 top-0 z-30 h-[3px]" aria-hidden>
        <div className="h-full origin-left bg-accent transition-transform duration-150" style={{ transform: `scaleX(${percent / 100})` }} />
      </div>

      {headings.length > 0 && (
        <>
          {/* Pantallas anchas: índice fijo */}
          <nav aria-label="En esta lección" className="sticky top-24 hidden max-h-[calc(100vh-8rem)] overflow-y-auto py-14 xl:block">
            <p className="mb-3 px-3 text-sm font-semibold">En esta lección</p>
            {list()}
            <div className="mt-5 px-3">
              <div className="h-1 overflow-hidden rounded-full bg-line">
                <div className="h-full rounded-full bg-accent transition-[width] duration-150" style={{ width: `${percent}%` }} />
              </div>
              <p className="mt-2 text-xs text-muted tabular-nums">{percent}% leído</p>
            </div>
          </nav>

          {/* Móvil y tablet: botón flotante */}
          <div className="xl:hidden">
            {open && <button aria-label="Cerrar índice" className="fixed inset-0 z-30 bg-ink/20 backdrop-blur-[2px]" onClick={() => setOpen(false)} />}
            {open && (
              <nav
                aria-label="En esta lección"
                className="fixed inset-x-3 bottom-20 z-40 max-h-[65vh] overflow-y-auto rounded-xl border border-line bg-panel p-3 shadow-[0_24px_60px_-20px_rgba(15,23,42,0.45)]"
              >
                <p className="mb-2 flex justify-between px-3 pt-1 text-sm">
                  <span className="font-semibold">En esta lección</span>
                  <span className="text-xs text-muted tabular-nums">{percent}% leído</span>
                </p>
                {list(() => setOpen(false))}
              </nav>
            )}
            <button
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              className="fixed right-4 bottom-4 z-40 flex h-12 max-w-[calc(100vw-2rem)] items-center gap-3 rounded-full border border-line bg-panel/95 pr-5 pl-2 text-sm font-medium shadow-[0_12px_30px_-12px_rgba(15,23,42,0.45)] backdrop-blur"
            >
              <ProgressRing percent={percent} />
              <span className="truncate">{open ? "Cerrar" : (current?.text ?? "Índice")}</span>
            </button>
          </div>
        </>
      )}
    </>
  );
}

function ProgressRing({ percent }: { percent: number }) {
  const r = 14;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 36 36" className="h-8 w-8 shrink-0 -rotate-90" aria-hidden>
      <circle cx="18" cy="18" r={r} fill="none" stroke="var(--line)" strokeWidth="3" />
      <circle cx="18" cy="18" r={r} fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" strokeDasharray={c} strokeDashoffset={c * (1 - percent / 100)} />
    </svg>
  );
}

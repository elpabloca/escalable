"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import IsoScene, { type IsoEdge, type IsoNode } from "./IsoScene";

export type IsoStep = {
  title: string;
  text: React.ReactNode;
  nodes: IsoNode[];
  edges?: IsoEdge[];
};

/** Diagrama isométrico que se recorre paso a paso (botones o flechas del teclado). */
export default function IsoStepper({ steps, kicker }: { steps: IsoStep[]; kicker?: string }) {
  const [i, setI] = useState(0);
  const step = steps[i];
  const frame = steps.flatMap((s) => s.nodes);
  const go = (d: number) => setI((v) => Math.min(steps.length - 1, Math.max(0, v + d)));

  return (
    <figure
      className="not-prose my-10 overflow-hidden rounded-3xl border border-line bg-panel shadow-[0_1px_0_var(--line),0_24px_60px_-30px_rgba(15,23,42,0.35)] outline-none focus-visible:ring-2 focus-visible:ring-accent"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") go(1);
        if (e.key === "ArrowLeft") go(-1);
      }}
      aria-roledescription="diagrama por pasos"
    >
      <div className="relative">
        <IsoScene nodes={step.nodes} edges={step.edges} frame={frame} ariaLabel={step.title} />
        <div className="absolute top-4 left-4 rounded-full bg-paper/80 px-3 py-1 font-mono text-xs text-muted backdrop-blur">
          {kicker ? `${kicker} · ` : ""}
          {i + 1}/{steps.length}
        </div>
      </div>

      <div className="border-t border-line px-6 py-5 sm:px-8">
        <div className="mb-4 flex gap-1.5" role="tablist" aria-label="Pasos">
          {steps.map((s, k) => (
            <button
              key={k}
              role="tab"
              aria-selected={k === i}
              aria-label={`Paso ${k + 1}: ${s.title}`}
              onClick={() => setI(k)}
              className="group h-6 flex-1 py-2.5"
            >
              <span className={`block h-1 rounded-full transition-colors ${k <= i ? "bg-accent" : "bg-line group-hover:bg-muted/40"}`} />
            </button>
          ))}
        </div>

        <div className="flex min-h-[7.5rem] flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <AnimatePresence mode="wait">
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="max-w-xl"
            >
              <figcaption className="font-display text-xl font-semibold tracking-tight">{step.title}</figcaption>
              <div className="mt-1.5 text-[15px] leading-relaxed text-muted">{step.text}</div>
            </motion.div>
          </AnimatePresence>

          <div className="flex shrink-0 gap-2">
            <button
              onClick={() => go(-1)}
              disabled={i === 0}
              className="h-11 rounded-full border border-line px-5 text-sm font-medium transition hover:bg-line/50 disabled:opacity-40"
            >
              ← Anterior
            </button>
            <button
              onClick={() => (i === steps.length - 1 ? setI(0) : go(1))}
              className="h-11 rounded-full bg-ink px-5 text-sm font-medium text-paper transition hover:opacity-90"
            >
              {i === steps.length - 1 ? "↺ Repetir" : "Siguiente →"}
            </button>
          </div>
        </div>
      </div>
    </figure>
  );
}

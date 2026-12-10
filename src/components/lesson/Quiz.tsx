"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { progress, quizKey, useProgress } from "@/lib/progress";
import { useLessonId } from "./LessonContext";

type Option = { text: string; correct?: boolean; why: string };

const LETTERS = "ABCDEFGH";

export default function Quiz({ question, options }: { question: string; options: Option[] }) {
  // Dentro de una lección la respuesta se guarda en el progreso; fuera de ella, solo en memoria.
  const lessonId = useLessonId();
  const key = lessonId ? quizKey(lessonId, question) : null;
  const saved = useProgress().quizzes;
  const [localPicked, setLocalPicked] = useState<number | null>(null);
  const stored = key ? saved[key]?.picked : undefined;
  const picked = key ? (stored !== undefined && stored < options.length ? stored : null) : localPicked;
  const answered = picked !== null;
  const gotIt = answered && Boolean(options[picked].correct);

  const setPicked = (i: number | null) => {
    if (!key) return setLocalPicked(i);
    progress.setQuiz(key, i === null ? null : { picked: i, correct: Boolean(options[i].correct) });
  };

  return (
    <fieldset className="not-prose my-10 rounded-2xl border border-line bg-panel p-5 sm:p-6">
      <legend className="sr-only">Pregunta</legend>
      <p className="font-display text-lg leading-snug font-semibold text-balance">{question}</p>
      <div className="mt-4 space-y-2">
        {options.map((o, i) => {
          const isPicked = picked === i;
          const state = !answered ? "idle" : o.correct ? "right" : isPicked ? "wrong" : "dim";
          const box = {
            idle: "border-line hover:border-ink/30 hover:bg-paper/60",
            right: "border-emerald-500/60 bg-emerald-500/[0.08]",
            wrong: "border-red-500/60 bg-red-500/[0.07]",
            dim: "border-line opacity-55",
          }[state];
          const badge = {
            idle: "border border-line text-muted group-hover:border-ink/30 group-hover:text-ink",
            right: "bg-emerald-600 text-white",
            wrong: "bg-red-600 text-white",
            dim: "border border-line text-muted",
          }[state];
          return (
            <button
              key={i}
              type="button"
              disabled={answered}
              aria-pressed={isPicked}
              onClick={() => setPicked(i)}
              className={`group flex min-h-12 w-full items-start gap-3 rounded-xl border px-3.5 py-3 text-left text-[15px] transition-colors disabled:cursor-default ${box}`}
            >
              <span className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full font-mono text-xs font-medium transition-colors ${badge}`}>
                {state === "right" ? <Mark ok /> : state === "wrong" ? <Mark /> : LETTERS[i]}
              </span>
              <span className="min-w-0 pt-0.5">
                {o.text}
                <AnimatePresence initial={false}>
                  {answered && (isPicked || o.correct) && (
                    <motion.span
                      initial={{ opacity: 0, y: -4 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.2, ease: [0.23, 1, 0.32, 1] }}
                      className="mt-1.5 block text-sm leading-relaxed text-muted"
                    >
                      {o.why}
                    </motion.span>
                  )}
                </AnimatePresence>
              </span>
            </button>
          );
        })}
      </div>
      <div className={answered ? "mt-4 flex flex-wrap items-center justify-between gap-3 text-sm" : ""} aria-live="polite">
        {answered && (
          <>
            <span className={gotIt ? "font-medium text-emerald-700 dark:text-emerald-400" : "font-medium text-red-700 dark:text-red-400"}>
              {gotIt ? "¡Correcto!" : "No era esa; mira la explicación de la correcta."}
            </span>
            <button type="button" onClick={() => setPicked(null)} className="font-medium text-accent underline-offset-4 hover:underline">
              Intentar de nuevo
            </button>
          </>
        )}
      </div>
    </fieldset>
  );
}

function Mark({ ok = false }: { ok?: boolean }) {
  return (
    <svg viewBox="0 0 12 12" className="h-3 w-3" aria-hidden fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d={ok ? "M2.5 6.3 5 8.6l4.5-5" : "M3 3l6 6M9 3 3 9"} />
    </svg>
  );
}

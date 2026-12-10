"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { progress, quizKey, useProgress } from "@/lib/progress";
import { useLessonId } from "./LessonContext";

type Option = { text: string; correct?: boolean; why: string };

export default function Quiz({ question, options }: { question: string; options: Option[] }) {
  // Dentro de una lección la respuesta se guarda en el progreso; fuera de ella, solo en memoria.
  const lessonId = useLessonId();
  const key = lessonId ? quizKey(lessonId, question) : null;
  const saved = useProgress().quizzes;
  const [localPicked, setLocalPicked] = useState<number | null>(null);
  const stored = key ? saved[key]?.picked : undefined;
  const picked = key ? (stored !== undefined && stored < options.length ? stored : null) : localPicked;
  const answered = picked !== null;

  const setPicked = (i: number | null) => {
    if (!key) return setLocalPicked(i);
    progress.setQuiz(key, i === null ? null : { picked: i, correct: Boolean(options[i].correct) });
  };

  return (
    <div className="not-prose my-8 rounded-2xl border border-line bg-panel p-6">
      <p className="mb-2 font-mono text-xs text-accent">Pon a prueba tu intuición</p>
      <p className="mb-4 font-display text-lg font-semibold">{question}</p>
      <div className="space-y-2">
        {options.map((o, i) => {
          const isPicked = picked === i;
          const tone = !answered
            ? "border-line hover:border-accent"
            : o.correct
              ? "border-emerald-500 bg-emerald-500/10"
              : isPicked
                ? "border-red-500 bg-red-500/10"
                : "border-line opacity-50";
          return (
            <button
              key={i}
              disabled={answered}
              onClick={() => setPicked(i)}
              className={`block min-h-11 w-full rounded-xl border px-4 py-3 text-left text-sm transition ${tone}`}
            >
              {o.text}
              <AnimatePresence>
                {answered && (isPicked || o.correct) && (
                  <motion.span
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-1 block text-muted"
                  >
                    {o.correct ? "✅ " : "❌ "}
                    {o.why}
                  </motion.span>
                )}
              </AnimatePresence>
            </button>
          );
        })}
      </div>
      {answered && (
        <button onClick={() => setPicked(null)} className="mt-4 text-sm text-accent hover:underline">
          Intentar de nuevo
        </button>
      )}
    </div>
  );
}

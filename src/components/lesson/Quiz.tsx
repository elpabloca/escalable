"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

type Option = { text: string; correct?: boolean; why: string };

export default function Quiz({ question, options }: { question: string; options: Option[] }) {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;

  return (
    <div className="not-prose my-6 rounded-xl border border-slate-200 p-5 dark:border-slate-800">
      <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">Pon a prueba tu intuición</p>
      <p className="mb-4 font-medium">{question}</p>
      <div className="space-y-2">
        {options.map((o, i) => {
          const isPicked = picked === i;
          const tone = !answered
            ? "border-slate-200 hover:border-sky-400 dark:border-slate-700"
            : o.correct
              ? "border-emerald-500 bg-emerald-50 dark:bg-emerald-950/40"
              : isPicked
                ? "border-red-500 bg-red-50 dark:bg-red-950/40"
                : "border-slate-200 opacity-60 dark:border-slate-800";
          return (
            <button
              key={i}
              disabled={answered}
              onClick={() => setPicked(i)}
              className={`block w-full rounded-lg border px-4 py-2.5 text-left text-sm transition ${tone}`}
            >
              {o.text}
              <AnimatePresence>
                {answered && (isPicked || o.correct) && (
                  <motion.span
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="mt-1 block text-slate-600 dark:text-slate-400"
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
        <button onClick={() => setPicked(null)} className="mt-3 text-sm text-sky-600 hover:underline dark:text-sky-400">
          Intentar de nuevo
        </button>
      )}
    </div>
  );
}

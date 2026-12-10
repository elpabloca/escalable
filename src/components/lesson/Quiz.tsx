"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

type Option = { text: string; correct?: boolean; why: string };

export default function Quiz({ question, options }: { question: string; options: Option[] }) {
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;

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

"use client";

// Progreso del usuario guardado en el navegador (localStorage): lecciones
// completadas, respuestas de los quizzes y la última lección visitada.
// Se lee con useSyncExternalStore para no romper la hidratación: en el
// servidor (y en el primer render del cliente) el progreso está vacío.

import { useSyncExternalStore } from "react";

export type QuizResult = { picked: number; correct: boolean };

export type Progress = {
  /** id de lección ("track/slug") → fecha en que se completó (ms) */
  completed: Record<string, number>;
  /** "track/slug::pregunta" → respuesta elegida */
  quizzes: Record<string, QuizResult>;
  /** id de la última lección abierta */
  last?: string;
};

const KEY = "escalable:progress:v1";
const EMPTY: Progress = { completed: {}, quizzes: {} };

let cache: { raw: string | null; value: Progress } = { raw: null, value: EMPTY };
const listeners = new Set<() => void>();

function read(): Progress {
  let raw: string | null = null;
  try {
    raw = window.localStorage.getItem(KEY);
  } catch {
    // modo privado o almacenamiento bloqueado: seguimos sin progreso
  }
  if (raw === cache.raw) return cache.value;

  let value = EMPTY;
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<Progress>;
      value = { completed: parsed.completed ?? {}, quizzes: parsed.quizzes ?? {}, last: parsed.last };
    } catch {
      value = EMPTY;
    }
  }
  cache = { raw, value };
  return value;
}

function write(update: (p: Progress) => Progress) {
  const next = update(read());
  try {
    window.localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    return;
  }
  listeners.forEach((l) => l());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  // Mantiene sincronizadas varias pestañas abiertas.
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) onChange();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener("storage", onStorage);
  };
}

export function useProgress(): Progress {
  return useSyncExternalStore(subscribe, read, () => EMPTY);
}

export const quizKey = (lessonId: string, question: string) => `${lessonId}::${question}`;

/** Quizzes respondidos de una lección y cuántos de ellos fueron correctos. */
export function quizStats(p: Progress, lessonId: string) {
  const results = Object.entries(p.quizzes)
    .filter(([k]) => k.startsWith(`${lessonId}::`))
    .map(([, r]) => r);
  return { answered: results.length, correct: results.filter((r) => r.correct).length };
}

export const progress = {
  visit(lessonId: string) {
    if (read().last === lessonId) return;
    write((p) => ({ ...p, last: lessonId }));
  },
  setCompleted(lessonId: string, done: boolean) {
    write((p) => {
      const completed = { ...p.completed };
      if (done) completed[lessonId] = Date.now();
      else delete completed[lessonId];
      return { ...p, completed };
    });
  },
  setQuiz(key: string, result: QuizResult | null) {
    write((p) => {
      const quizzes = { ...p.quizzes };
      if (result) quizzes[key] = result;
      else delete quizzes[key];
      return { ...p, quizzes };
    });
  },
};

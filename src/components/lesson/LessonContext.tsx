"use client";

import { createContext, useContext, useEffect } from "react";
import { progress } from "@/lib/progress";

const LessonIdContext = createContext<string | null>(null);

/** Da a los componentes de la lección (Quiz…) el id de la lección y la registra como la última visitada. */
export function LessonProvider({ id, children }: { id: string; children: React.ReactNode }) {
  useEffect(() => {
    progress.visit(id);
  }, [id]);
  return <LessonIdContext value={id}>{children}</LessonIdContext>;
}

export function useLessonId() {
  return useContext(LessonIdContext);
}

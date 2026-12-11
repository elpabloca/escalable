"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";

// Basado en el Delivery Framework de Hello Interview, para una entrevista de ~45 min.
const PHASES = [
  {
    name: "Requisitos",
    short: "Req.",
    minutes: 5,
    color: "#2f5bff",
    goal: "Entender qué se construye y para qué escala.",
    doing: "Listas 3 a 5 requisitos funcionales (“el usuario puede…”) y 3 a 5 no funcionales (usuarios, latencia, disponibilidad o consistencia). Haces estimaciones solo si cambian el diseño.",
    ask: "¿Cuántos usuarios diarios? ¿Qué pasa más: leer o escribir? ¿Qué es peor, un dato viejo o un error?",
    mistake: "Empezar a dibujar sin preguntar, o pasar 15 minutos en cuentas que no cambian nada.",
  },
  {
    name: "Entidades",
    short: "Ent.",
    minutes: 2,
    color: "#7c3aed",
    goal: "Nombrar los datos con los que trabaja el sistema.",
    doing: "Una lista corta: User, Note, Share… Sin columnas todavía; los detalles salen al dibujar.",
    ask: "¿Qué cosas guarda y devuelve el sistema?",
    mistake: "Diseñar el esquema completo de la base de datos aquí.",
  },
  {
    name: "API",
    short: "API",
    minutes: 5,
    color: "#0891b2",
    goal: "Definir el contrato entre el cliente y el sistema.",
    doing: "Un endpoint por requisito funcional, por ejemplo POST /notes y GET /notes/:id. REST salvo que haya una razón para otra cosa.",
    ask: "¿Cubre cada requisito funcional al menos un endpoint?",
    mistake: "Pasar el usuario en el cuerpo de la petición en vez de sacarlo del token de autenticación.",
  },
  {
    name: "Alto nivel",
    short: "Diseño",
    minutes: 13,
    color: "#0f9f6e",
    goal: "Un diseño simple que funcione de punta a punta.",
    doing: "Dibujas cliente, servidores, base de datos y lo mínimo para cumplir cada requisito funcional, recorriendo la API endpoint por endpoint.",
    ask: "¿Puedo seguir una petición desde el usuario hasta la base de datos y de vuelta?",
    mistake: "Meter Kafka, sharding y caché desde el principio “por si acaso”, sin decir qué problema resuelven.",
  },
  {
    name: "Profundización",
    short: "Prof.",
    minutes: 12,
    color: "#ea580c",
    goal: "Cumplir los requisitos no funcionales.",
    doing: "Buscas cuellos de botella y fallos: ¿qué se rompe con 10 veces más tráfico? ¿Y si se cae este componente? Propones la mejora y nombras el trade-off.",
    ask: "¿Qué alternativa descarté y por qué?",
    mistake: "Esperar a que el entrevistador te diga dónde profundizar. En niveles senior se espera que lo propongas tú.",
  },
];

const TOTAL = PHASES.reduce((s, p) => s + p.minutes, 0);
const STARTS = PHASES.map((_, k) => PHASES.slice(0, k).reduce((s, p) => s + p.minutes, 0));

export default function InterviewTimeline() {
  const [i, setI] = useState(0);
  const p = PHASES[i];

  return (
    <div className="not-prose my-10 rounded-3xl border border-line bg-panel p-5 sm:p-7">
      <div className="flex items-baseline justify-between gap-3">
        <p className="font-mono text-xs text-muted">una entrevista de ~45 min</p>
        <p className="font-mono text-xs text-muted">toca una fase</p>
      </div>

      <div className="mt-3 flex gap-1" role="tablist" aria-label="Fases de la entrevista">
        {PHASES.map((ph, k) => {
          const start = STARTS[k];
          const active = k === i;
          return (
            <button
              key={ph.name}
              role="tab"
              aria-selected={active}
              aria-label={`${ph.name}, ${ph.minutes} min`}
              onClick={() => setI(k)}
              className="group min-w-0 text-left"
              style={{ flexGrow: ph.minutes, flexBasis: 0, minWidth: 48 }}
            >
              <span
                className="block h-12 rounded-xl transition-all sm:h-14"
                style={{
                  background: active ? ph.color : `color-mix(in oklab, ${ph.color} 22%, var(--panel))`,
                  transform: active ? "translateY(-3px)" : undefined,
                }}
              />
              <span className={`mt-2 block truncate text-xs font-medium sm:text-sm ${active ? "text-ink" : "text-muted"}`}>
                <span className="lg:hidden">{ph.short}</span>
                <span className="hidden lg:inline">{ph.name}</span>
              </span>
              <span className="block font-mono text-[11px] whitespace-nowrap text-muted">
                {start}–{start + ph.minutes}′
              </span>
            </button>
          );
        })}
      </div>
      <p className="mt-2 font-mono text-[11px] text-muted">
        {TOTAL} min de diseño · el resto se va en presentarse y en tus preguntas al final
      </p>

      <AnimatePresence mode="wait">
        <motion.div
          key={i}
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.18 }}
          className="mt-6 grid gap-4 sm:grid-cols-2"
        >
          <div className="sm:col-span-2">
            <p className="font-mono text-xs" style={{ color: p.color }}>
              fase {i + 1} · ~{p.minutes} min
            </p>
            <p className="mt-1 font-display text-2xl font-semibold tracking-tight">{p.goal}</p>
          </div>
          <Card title="Qué haces">{p.doing}</Card>
          <Card title="La pregunta que te guía">{p.ask}</Card>
          <div className="rounded-2xl px-4 py-3.5 sm:col-span-2" style={{ background: "color-mix(in oklab, #dc2626 8%, var(--panel))" }}>
            <p className="text-xs font-semibold text-[#dc2626]">Error común</p>
            <p className="mt-1 text-[15px] leading-relaxed text-ink/85">{p.mistake}</p>
          </div>
        </motion.div>
      </AnimatePresence>

      <div className="mt-5 flex justify-between gap-2">
        <button
          onClick={() => setI((v) => Math.max(0, v - 1))}
          disabled={i === 0}
          className="h-11 rounded-full border border-line px-5 text-sm font-medium transition hover:bg-line/50 disabled:opacity-40"
        >
          ← Anterior
        </button>
        <button
          onClick={() => setI((v) => (v + 1) % PHASES.length)}
          className="h-11 rounded-full bg-ink px-5 text-sm font-medium text-paper transition hover:opacity-90"
        >
          {i === PHASES.length - 1 ? "↺ Desde el inicio" : "Siguiente fase →"}
        </button>
      </div>
    </div>
  );
}

function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl border border-line px-4 py-3.5">
      <p className="text-xs font-semibold text-muted">{title}</p>
      <p className="mt-1 text-[15px] leading-relaxed text-ink/85">{children}</p>
    </div>
  );
}

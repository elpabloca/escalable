"use client";

// CAP con el último asiento de un vuelo, copiado en dos réplicas: Bogotá y
// Virginia. Ana usa la réplica de Bogotá y Beto la de Virginia. Con la red
// funcionando, cada reserva se copia a la otra réplica antes de confirmarse.
// Si se corta la red, el sistema elige:
// - C: la réplica que no puede hablar con la otra responde con un error.
// - A: cada réplica responde con lo que tiene, aunque esté viejo. Si los dos
//   reservan durante el corte, el mismo asiento queda vendido dos veces.

import { useState } from "react";
import { motion } from "motion/react";
import { C, Db, Person } from "@/components/illustrations/shared";

type Choice = "C" | "A";
type Tone = "ok" | "stale" | "error" | "info";
type Reply = { text: string; tone: Tone } | null;
type State = {
  seats: [number, number]; // asientos libres que cree cada réplica
  owners: string[]; // a quién se le vendió el asiento
  pendingSync: boolean;
  ana: Reply;
  beto: Reply;
  packet: { id: number; from: 0 | 1 } | null;
  note: Reply;
};

const X = [96, 304];
const Y = 74;
const CITY = ["Bogotá", "Virginia"];
const WHO = ["Ana", "Beto"];

function fresh(): State {
  return { seats: [1, 1], owners: [], pendingSync: false, ana: null, beto: null, packet: null, note: null };
}

const TONE: Record<Tone, { bg: string; text: string }> = {
  ok: { bg: C.reply, text: "text-emerald-700 dark:text-emerald-400" },
  stale: { bg: C.heavy, text: "text-amber-700 dark:text-amber-400" },
  error: { bg: C.error, text: "text-red-700 dark:text-red-400" },
  info: { bg: "#64748b", text: "text-ink" },
};

export default function CapPartitionSim() {
  const [choice, setChoice] = useState<Choice>("C");
  const [cut, setCut] = useState(false);
  const [s, setS] = useState<State>(fresh);
  const [nextId, setNextId] = useState(1);

  const reply = (who: 0 | 1, r: Reply) => (who === 0 ? { ana: r } : { beto: r });

  const reserve = (who: 0 | 1) => {
    setNextId((n) => n + 1);
    setS((p) => {
      const free = p.seats[who];
      if (cut && choice === "C") {
        return { ...p, ...reply(who, { text: "Error: no puedo confirmar con la otra réplica. Intenta más tarde.", tone: "error" }) };
      }
      if (free <= 0) {
        return { ...p, ...reply(who, { text: "No quedan asientos.", tone: "info" }) };
      }
      const seats: [number, number] = [...p.seats];
      seats[who] = 0;
      if (!cut) {
        seats[who === 0 ? 1 : 0] = 0;
        return { ...p, seats, owners: [...p.owners, WHO[who]], packet: { id: nextId, from: who }, ...reply(who, { text: "¡Reservado! El asiento es tuyo.", tone: "ok" }) };
      }
      // Disponibilidad durante el corte: confirma sin poder avisarle a la otra réplica.
      return {
        ...p,
        seats,
        owners: [...p.owners, WHO[who]],
        pendingSync: true,
        ...reply(who, { text: "¡Reservado! (la otra réplica todavía no lo sabe)", tone: "stale" }),
      };
    });
  };

  const check = (who: 0 | 1) => {
    setS((p) => {
      if (cut && choice === "C") return { ...p, ...reply(who, { text: "Error, intenta más tarde.", tone: "error" }) };
      const n = p.seats[who];
      const text = n > 0 ? "Queda 1 asiento libre." : "No quedan asientos.";
      if (cut) return { ...p, ...reply(who, { text: `${text} (puede estar desactualizado)`, tone: "stale" }) };
      return { ...p, ...reply(who, { text, tone: "ok" }) };
    });
  };

  const toggleCut = () => {
    const nowCut = !cut;
    setCut(nowCut);
    setNextId((n) => n + 1);
    setS((p) => {
      if (nowCut || !p.pendingSync) return { ...p, note: null };
      // Al volver la red, las réplicas comparan lo que pasó.
      const conflict = p.owners.length > 1;
      return {
        ...p,
        seats: [0, 0],
        pendingSync: false,
        packet: { id: nextId, from: 0 },
        note: conflict
          ? { text: `Conflicto: el último asiento se vendió dos veces (${p.owners.join(" y ")}). Alguien tendrá que quedarse sin él.`, tone: "error" }
          : { text: "Las réplicas se pusieron de acuerdo: ya no quedan asientos en ninguna.", tone: "ok" },
      };
    });
  };

  const reset = () => {
    setCut(false);
    setS(fresh());
  };

  const link = { stroke: cut ? C.error : "var(--line)", strokeWidth: 2.5, strokeDasharray: cut ? "6 6" : undefined };

  return (
    <div className="not-prose my-10 rounded-3xl border border-line bg-panel p-5 sm:p-7">
      <div className="flex flex-wrap items-center gap-3">
        <span className="text-sm text-muted">Cuando la red falle, prefiero…</span>
        <div className="flex rounded-full border border-line p-1 text-sm" role="group" aria-label="Qué prefiere el sistema">
          {[
            { v: "C" as const, t: "C: consistencia" },
            { v: "A" as const, t: "A: disponibilidad" },
          ].map((o) => (
            <button
              key={o.v}
              type="button"
              onClick={() => {
                setChoice(o.v);
                reset();
              }}
              aria-pressed={choice === o.v}
              className={`h-9 rounded-full px-4 transition ${choice === o.v ? "bg-ink text-paper" : "text-muted hover:text-ink"}`}
            >
              {o.t}
            </button>
          ))}
        </div>
      </div>

      <svg viewBox="0 0 400 186" className="mt-4 w-full" role="img" aria-label={`Réplica de Bogotá con ${s.seats[0]} asientos libres y de Virginia con ${s.seats[1]}; la red está ${cut ? "cortada" : "funcionando"}`}>
        <line x1={X[0] + 30} y1={Y} x2={X[1] - 30} y2={Y} {...link} />
        {cut && (
          <g>
            <circle cx={200} cy={Y} r={11} fill="var(--panel)" stroke={C.error} strokeWidth={1.5} />
            <path d={`M195 ${Y - 5}l10 10m0-10-10 10`} stroke={C.error} strokeWidth={2.2} strokeLinecap="round" />
            <text x={200} y={Y - 20} textAnchor="middle" fontSize={13} fontWeight={600} fill={C.error}>
              partición
            </text>
          </g>
        )}
        {s.packet && (
          <motion.circle
            key={s.packet.id}
            r={6}
            cy={Y}
            fill={C.request}
            stroke="var(--panel)"
            strokeWidth={1.5}
            initial={{ cx: X[s.packet.from] + 30, opacity: 1 }}
            animate={{ cx: X[s.packet.from === 0 ? 1 : 0] + (s.packet.from === 0 ? -30 : 30), opacity: [1, 1, 0] }}
            transition={{ duration: 0.7, ease: "easeInOut" }}
          />
        )}
        {[0, 1].map((i) => (
          <g key={i}>
            <text x={X[i]} y={Y - 40} textAnchor="middle" fontSize={13} fontWeight={600} fill="var(--ink)">
              Réplica {CITY[i]}
            </text>
            <Db x={X[i]} y={Y} s={1.2} value={s.seats[i]} />
            <text x={X[i]} y={Y + 44} textAnchor="middle" fontSize={12} fill="var(--muted)">
              asientos libres
            </text>
            <Person x={X[i]} y={Y + 80} />
            <text x={X[i]} y={Y + 104} textAnchor="middle" fontSize={13} fontWeight={600} fill="var(--ink)">
              {WHO[i]}
            </text>
          </g>
        ))}
      </svg>

      <div className="mt-2 grid gap-3 sm:grid-cols-2">
        {([0, 1] as const).map((i) => {
          const r = i === 0 ? s.ana : s.beto;
          return (
            <div key={i} className="rounded-2xl bg-paper/60 p-3">
              <p className="text-xs text-muted">
                {WHO[i]} usa la réplica de {CITY[i]}
              </p>
              <div className="mt-2 flex flex-wrap gap-2">
                <button type="button" onClick={() => reserve(i)} className="h-10 rounded-full bg-ink px-4 text-sm font-medium text-paper transition-opacity hover:opacity-90">
                  Reservar
                </button>
                <button type="button" onClick={() => check(i)} className="h-10 rounded-full border border-line px-4 text-sm font-medium transition-colors hover:bg-line/50">
                  ¿Hay asientos?
                </button>
              </div>
              <p className={`mt-2 min-h-10 text-sm font-medium ${r ? TONE[r.tone].text : "text-muted"}`} aria-live="polite">
                {r ? r.text : "Todavía no ha hecho nada."}
              </p>
            </div>
          );
        })}
      </div>

      {s.note && (
        <p className={`mt-3 rounded-xl px-4 py-3 text-sm font-medium ${TONE[s.note.tone].text}`} style={{ background: `color-mix(in oklab, ${TONE[s.note.tone].bg} 12%, var(--panel))` }} aria-live="polite">
          {s.note.text}
        </p>
      )}

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={toggleCut}
          aria-pressed={cut}
          className={`h-11 rounded-full border px-5 text-sm font-medium transition-colors ${cut ? "border-red-500/60 bg-red-500/10 text-red-700 dark:text-red-400" : "border-line hover:bg-line/50"}`}
        >
          {cut ? "Reconectar la red" : "Cortar la red"}
        </button>
        <button type="button" onClick={reset} className="h-11 rounded-full px-4 text-sm text-muted transition-colors hover:text-ink">
          Reiniciar
        </button>
      </div>

      <div className="mt-4 flex flex-wrap gap-x-5 gap-y-2 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: C.reply }} />
          respuesta correcta
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: C.heavy }} />
          responde, pero puede estar viejo
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: C.error }} />
          error o conflicto
        </span>
      </div>
    </div>
  );
}

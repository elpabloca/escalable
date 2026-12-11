"use client";

// Consistencia eventual con tres copias de un contador de likes.
// Los likes se escriben en Bogotá y viajan a Virginia y Fráncfort con retraso.
// Mientras viajan, cada ciudad puede ver un número distinto; cuando dejan de
// llegar likes, las tres copias terminan iguales.

import { useEffect, useRef, useState } from "react";
import { COLORS, Controls, DISTANCE, INITIAL, Scene, packetPos } from "./ConsistencyScene";

type Msg = { id: number; to: 1 | 2; value: number; start: number | null; dur: number };
type Sim = {
  values: [number, number, number];
  msgs: Msg[];
  nextId: number;
  cut: boolean;
  divergedAt: number | null;
  lastWindow: number | null;
};
type Snapshot = {
  values: [number, number, number];
  packets: { id: number; to: 1 | 2; p: number }[];
  waiting: number;
  divergedFor: number | null;
  lastWindow: number | null;
};

function fresh(): Sim {
  return { values: [INITIAL, INITIAL, INITIAL], msgs: [], nextId: 0, cut: false, divergedAt: null, lastWindow: null };
}

function snapshotOf(s: Sim, now: number): Snapshot {
  return {
    values: [...s.values],
    packets: s.msgs.filter((m) => m.start !== null).map((m) => ({ id: m.id, to: m.to, p: Math.min(1, (now - (m.start ?? now)) / m.dur) })),
    waiting: s.msgs.filter((m) => m.start === null).length,
    divergedFor: s.divergedAt === null ? null : now - s.divergedAt,
    lastWindow: s.lastWindow,
  };
}

export default function EventualConsistencySim() {
  const sim = useRef<Sim>(fresh());
  const delayRef = useRef(1.5);
  const [delay, setDelay] = useState(1.5);
  const [cut, setCut] = useState(false);
  const [snap, setSnap] = useState<Snapshot>(() => snapshotOf(fresh(), 0));

  useEffect(() => {
    let raf = 0;
    let idle = false;
    const tick = () => {
      const s = sim.current;
      const now = performance.now();
      // Entregar los mensajes que ya llegaron.
      s.msgs = s.msgs.filter((m) => {
        if (m.start === null || now - m.start < m.dur) return true;
        s.values[m.to] = Math.max(s.values[m.to], m.value);
        return false;
      });
      // Medir cuánto dura la ventana en que las copias no coinciden.
      const equal = s.values[0] === s.values[1] && s.values[1] === s.values[2];
      if (!equal && s.divergedAt === null) s.divergedAt = now;
      if (equal && s.divergedAt !== null) {
        s.lastWindow = now - s.divergedAt;
        s.divergedAt = null;
      }
      // Solo re-renderizar mientras pasa algo.
      const busy = s.msgs.length > 0 || s.divergedAt !== null;
      if (busy || !idle) setSnap(snapshotOf(s, now));
      idle = !busy;
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const like = () => {
    const s = sim.current;
    const now = performance.now();
    s.values[0] += 1;
    for (const to of [1, 2] as const) {
      s.msgs.push({ id: s.nextId++, to, value: s.values[0], start: s.cut ? null : now, dur: delayRef.current * 1000 * DISTANCE[to] });
    }
  };

  const toggleCut = () => {
    const s = sim.current;
    s.cut = !s.cut;
    const now = performance.now();
    // Al cortar, lo que iba por el cable se queda esperando; al volver la red, se reenvía.
    s.msgs = s.msgs.map((m) => ({ ...m, start: s.cut ? null : now }));
    setCut(s.cut);
  };

  const reset = () => {
    sim.current = fresh();
    setCut(false);
    setSnap(snapshotOf(sim.current, performance.now()));
  };

  const [b, v, f] = snap.values;
  const equal = b === v && v === f;
  const status = equal
    ? `Consistente: las tres copias muestran ${b}.`
    : cut
      ? `Red cortada: Bogotá sigue aceptando likes (${b}), pero Virginia (${v}) y Fráncfort (${f}) se quedan atrás hasta que vuelva la red.`
      : `Inconsistente por ahora: Bogotá ve ${b}, Virginia ${v} y Fráncfort ${f}. Las copias se van a poner al día solas.`;

  return (
    <div className="not-prose my-10 rounded-3xl border border-line bg-panel p-5 sm:p-7">
      <Scene
        values={snap.values}
        cut={cut}
        readers={snap.values.map((value) => (value === b ? { sub: "al día", tone: "ok" } : { sub: "dato viejo", tone: "old" }))}
        packets={snap.packets.map((pk) => ({ id: pk.id, ...packetPos(pk.to, pk.p), color: COLORS.request }))}
      />

      <p className={`min-h-[3rem] text-sm leading-snug ${equal ? "text-emerald-700 dark:text-emerald-400" : "text-muted"}`} aria-live="polite">
        {status}
        {snap.waiting > 0 && ` ${snap.waiting} actualizaciones esperando.`}
      </p>
      <p className="mt-1 text-xs text-muted tabular-nums">
        {snap.divergedFor !== null
          ? `Ventana de inconsistencia: ${(snap.divergedFor / 1000).toFixed(1)} s y contando`
          : snap.lastWindow !== null
            ? `La última ventana de inconsistencia duró ${(snap.lastWindow / 1000).toFixed(1)} s`
            : "Ventana de inconsistencia: el tiempo en que las copias no coinciden."}
      </p>

      <Controls
        onLike={like}
        cut={cut}
        onToggleCut={toggleCut}
        onReset={reset}
        delay={delay}
        onDelay={(d) => {
          delayRef.current = d;
          setDelay(d);
        }}
      />
    </div>
  );
}

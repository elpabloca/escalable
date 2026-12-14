"use client";

// Consistencia fuerte con las mismas tres copias del contador de likes.
// Un like en Bogotá no cuenta hasta que Virginia y Fráncfort confirman que lo
// guardaron (ida en azul, confirmación en verde). Mientras tanto, todas las
// ciudades siguen viendo el valor anterior: nadie ve nunca un dato viejo, pero
// quien escribe espera, y si la red se corta, el like se rechaza.

import { useEffect, useRef, useState } from "react";
import { COLORS, Controls, DISTANCE, INITIAL, Scene, packetPos, type Reader } from "./ConsistencyScene";

type Msg = { id: number; write: number; to: 1 | 2; kind: "req" | "ack"; start: number; dur: number };
type Write = { id: number; startedAt: number; acks: number };
type Sim = {
  values: [number, number, number];
  msgs: Msg[];
  writes: Write[];
  nextId: number;
  cut: boolean;
  lastLatency: number | null;
  rejected: number;
  lastRejectAt: number | null;
};
type Snapshot = {
  values: [number, number, number];
  packets: { id: number; to: 1 | 2; kind: "req" | "ack"; p: number }[];
  pending: number;
  waitingFor: number | null;
  lastLatency: number | null;
  rejected: number;
  flash: boolean;
};

/** Cuánto tiempo se marca en rojo un like rechazado. */
const FLASH_MS = 1600;

function fresh(): Sim {
  return { values: [INITIAL, INITIAL, INITIAL], msgs: [], writes: [], nextId: 0, cut: false, lastLatency: null, rejected: 0, lastRejectAt: null };
}

function snapshotOf(s: Sim, now: number): Snapshot {
  const oldest = s.writes.reduce<number | null>((min, w) => (min === null || w.startedAt < min ? w.startedAt : min), null);
  return {
    values: [...s.values],
    packets: s.msgs.map((m) => ({ id: m.id, to: m.to, kind: m.kind, p: Math.min(1, (now - m.start) / m.dur) })),
    pending: s.writes.length,
    waitingFor: oldest === null ? null : now - oldest,
    lastLatency: s.lastLatency,
    rejected: s.rejected,
    flash: s.lastRejectAt !== null && now - s.lastRejectAt < FLASH_MS,
  };
}

const secs = (ms: number) => `${(ms / 1000).toFixed(1)} s`;

export default function StrongConsistencySim() {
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
      const arrived = s.msgs.filter((m) => now - m.start >= m.dur);
      if (arrived.length > 0) {
        s.msgs = s.msgs.filter((m) => now - m.start < m.dur);
        for (const m of arrived) {
          if (m.kind === "req") {
            // La copia guardó el like: responde a Bogotá con una confirmación.
            s.msgs = [...s.msgs, { ...m, id: s.nextId++, kind: "ack", start: now }];
            continue;
          }
          s.writes = s.writes.map((w) => (w.id === m.write ? { ...w, acks: w.acks + 1 } : w));
          const done = s.writes.find((w) => w.id === m.write && w.acks === 2);
          if (done) {
            // Las dos copias confirmaron: el like cuenta en las tres a la vez.
            s.writes = s.writes.filter((w) => w !== done);
            s.values = [s.values[0] + 1, s.values[1] + 1, s.values[2] + 1];
            s.lastLatency = now - done.startedAt;
          }
        }
      }
      // Solo re-renderizar mientras pasa algo.
      const busy = s.msgs.length > 0 || (s.lastRejectAt !== null && now - s.lastRejectAt < FLASH_MS);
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
    if (s.cut) {
      // Sin poder hablar con las otras copias, Bogotá no puede garantizar que todas
      // vean lo mismo: prefiere rechazar el like antes que mostrar números distintos.
      s.rejected += 1;
      s.lastRejectAt = now;
      return;
    }
    const write = s.nextId++;
    s.writes = [...s.writes, { id: write, startedAt: now, acks: 0 }];
    s.msgs = [
      ...s.msgs,
      ...([1, 2] as const).map((to) => ({ id: s.nextId++, write, to, kind: "req" as const, start: now, dur: delayRef.current * 1000 * DISTANCE[to] })),
    ];
  };

  const toggleCut = () => {
    const s = sim.current;
    s.cut = !s.cut;
    if (s.cut && s.writes.length > 0) {
      // Los likes que esperaban confirmación fallan: ninguno llegó a contar, así
      // que las tres copias siguen iguales.
      s.rejected += s.writes.length;
      s.lastRejectAt = performance.now();
      s.writes = [];
      s.msgs = [];
    }
    setCut(s.cut);
  };

  const reset = () => {
    sim.current = fresh();
    setCut(false);
    setSnap(snapshotOf(sim.current, performance.now()));
  };

  const b = snap.values[0];
  const bogota: Reader = snap.flash ? { sub: "like rechazado", tone: "error" } : snap.pending > 0 ? { sub: "esperando…", tone: "wait" } : { sub: "al día", tone: "ok" };
  const readers: Reader[] = [bogota, { sub: "al día", tone: "ok" }, { sub: "al día", tone: "ok" }];

  const likes = (n: number) => (n === 1 ? "1 like" : `${n} likes`);
  const status = cut
    ? `Red cortada: Bogotá no puede confirmar con las otras copias, así que rechaza los likes. Nadie ve un número distinto: las tres siguen en ${b}.`
    : snap.pending > 0
      ? `Esperando confirmación (${likes(snap.pending)}): no cuenta hasta que Virginia y Fráncfort respondan. Mientras tanto, las tres ciudades siguen viendo ${b}.`
      : `Consistente: las tres copias muestran ${b}.`;
  const tone = cut || snap.flash ? "text-red-700 dark:text-red-400" : snap.pending > 0 ? "text-muted" : "text-emerald-700 dark:text-emerald-400";

  return (
    <div className="not-prose my-10 rounded-3xl border border-line bg-panel p-5 sm:p-7">
      <Scene
        values={snap.values}
        cut={cut}
        readers={readers}
        packets={snap.packets.map((pk) => ({
          id: pk.id,
          ...packetPos(pk.to, pk.kind === "req" ? pk.p : 1 - pk.p),
          color: pk.kind === "req" ? COLORS.request : COLORS.reply,
        }))}
      />
      <div className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted">
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full" style={{ background: COLORS.request }} />
          Like que viaja a la copia
        </span>
        <span className="flex items-center gap-1.5">
          <span className="size-2.5 rounded-full" style={{ background: COLORS.reply }} />
          Confirmación de vuelta a Bogotá
        </span>
      </div>

      <p className={`min-h-[3rem] text-sm leading-snug ${tone}`} aria-live="polite">
        {status}
        {snap.rejected > 0 && ` ${snap.rejected === 1 ? "1 like rechazado" : `${snap.rejected} likes rechazados`}.`}
      </p>
      <p className="mt-1 text-xs text-muted tabular-nums">
        {snap.waitingFor !== null
          ? `Tiempo de espera: Ana lleva ${secs(snap.waitingFor)} esperando la confirmación`
          : snap.lastLatency !== null
            ? `El último like tardó ${secs(snap.lastLatency)} en confirmarse (ida y vuelta hasta Fráncfort)`
            : "Tiempo de espera: lo que tarda un like en quedar guardado en las tres copias."}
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

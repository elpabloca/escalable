"use client";

import { useState } from "react";
import IsoScene, { type IsoNode } from "@/components/iso/IsoScene";

type Preset = {
  name: string;
  dauExp: number; // log10 de usuarios activos diarios
  writes: number; // escrituras por usuario al día
  reads: number; // lecturas por usuario al día
  sizeKB: number; // tamaño de cada escritura
};

const PRESETS: Preset[] = [
  { name: "Tu app nueva", dauExp: 4, writes: 5, reads: 50, sizeKB: 1 },
  { name: "Twitter (100 M)", dauExp: 8, writes: 2, reads: 100, sizeKB: 1 },
  { name: "Acortador de URLs", dauExp: 7, writes: 1, reads: 10, sizeKB: 0.5 },
  { name: "Chat (WhatsApp)", dauExp: 9, writes: 40, reads: 40, sizeKB: 0.1 },
];

const SECONDS_PER_DAY = 86_400;
const GRID_COLS = 8;
const GRID_ROWS = 5;
const MAX_SHOWN = GRID_COLS * GRID_ROWS;

function compact(n: number) {
  if (n >= 1e9) return `${+(n / 1e9).toFixed(1)} B`;
  if (n >= 1e6) return `${+(n / 1e6).toFixed(1)} M`;
  if (n >= 1e3) return `${+(n / 1e3).toFixed(1)} K`;
  return `${Math.round(n)}`;
}

function bytes(n: number) {
  const units = ["B", "KB", "MB", "GB", "TB", "PB", "EB"];
  let i = 0;
  while (n >= 1000 && i < units.length - 1) {
    n /= 1000;
    i++;
  }
  return `${n >= 100 ? Math.round(n) : +n.toFixed(1)} ${units[i]}`;
}

const frame = [
  { x: 0, y: 0 },
  { x: (GRID_COLS - 1) * 1.25, y: (GRID_ROWS - 1) * 1.25 },
];

export default function EstimationCalculator() {
  const [p, setP] = useState<Preset>(PRESETS[1]);
  const [peak, setPeak] = useState(3);
  const [years, setYears] = useState(5);
  const [capacity, setCapacity] = useState(1000);

  const dau = 10 ** p.dauExp;
  const writeQps = (dau * p.writes) / SECONDS_PER_DAY;
  const readQps = (dau * p.reads) / SECONDS_PER_DAY;
  const peakQps = (writeQps + readQps) * peak;
  const perDay = dau * p.writes * p.sizeKB * 1000;
  const total = perDay * 365 * years;
  const servers = Math.max(1, Math.ceil(peakQps / capacity));
  const shown = Math.min(servers, MAX_SHOWN);

  const nodes: IsoNode[] = Array.from({ length: shown }, (_, i) => ({
    id: `s${i}`,
    kind: "server",
    x: (i % GRID_COLS) * 1.25,
    y: Math.floor(i / GRID_COLS) * 1.25,
    scale: 0.8,
  }));

  const set = (patch: Partial<Preset>) => setP((v) => ({ ...v, ...patch, name: "Personalizado" }));

  return (
    <div className="not-prose my-10 overflow-hidden rounded-3xl border border-line bg-panel">
      <div className="flex flex-wrap gap-2 border-b border-line p-4 sm:px-6">
        {PRESETS.map((pr) => (
          <button
            key={pr.name}
            onClick={() => setP(pr)}
            className={`h-9 rounded-full px-4 text-sm transition ${p.name === pr.name ? "bg-ink text-paper" : "border border-line text-muted hover:text-ink"}`}
          >
            {pr.name}
          </button>
        ))}
      </div>

      <div className="grid gap-0 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        {/* Entradas */}
        <div className="space-y-5 p-5 sm:p-6">
          <Field label="Usuarios activos al día" value={compact(dau)}>
            <input type="range" min={3} max={9.3} step={0.1} value={p.dauExp} onChange={(e) => set({ dauExp: Number(e.target.value) })} className="w-full accent-[var(--accent)]" />
          </Field>
          <Field label="Escrituras por usuario al día" value={`${p.writes}`}>
            <input type="range" min={0.1} max={50} step={0.1} value={p.writes} onChange={(e) => set({ writes: Number(e.target.value) })} className="w-full accent-[var(--accent)]" />
          </Field>
          <Field label="Lecturas por usuario al día" value={`${p.reads}`}>
            <input type="range" min={1} max={500} step={1} value={p.reads} onChange={(e) => set({ reads: Number(e.target.value) })} className="w-full accent-[var(--accent)]" />
          </Field>
          <Field label="Tamaño de cada escritura" value={bytes(p.sizeKB * 1000)}>
            <input type="range" min={0.1} max={100} step={0.1} value={p.sizeKB} onChange={(e) => set({ sizeKB: Number(e.target.value) })} className="w-full accent-[var(--accent)]" />
          </Field>
          <div className="space-y-5 border-t border-dashed border-line pt-5">
            <Field label="Pico sobre el promedio" value={`× ${peak}`}>
              <input type="range" min={1} max={10} step={1} value={peak} onChange={(e) => setPeak(Number(e.target.value))} className="w-full accent-[var(--accent)]" />
            </Field>
            <Field label="Años guardando datos" value={`${years}`}>
              <input type="range" min={1} max={10} step={1} value={years} onChange={(e) => setYears(Number(e.target.value))} className="w-full accent-[var(--accent)]" />
            </Field>
            <Field label="Peticiones/s por servidor" value={compact(capacity)}>
              <input type="range" min={100} max={10000} step={100} value={capacity} onChange={(e) => setCapacity(Number(e.target.value))} className="w-full accent-[var(--accent)]" />
            </Field>
          </div>
        </div>

        {/* Resultados */}
        <div className="border-t border-line bg-paper/50 p-5 sm:p-6 lg:border-t-0 lg:border-l">
          <div className="grid grid-cols-2 gap-3">
            <Result label="Escrituras / s" value={compact(writeQps)} formula={`${compact(dau)} × ${p.writes} ÷ 86 400`} />
            <Result label="Lecturas / s" value={compact(readQps)} formula={`${compact(dau)} × ${p.reads} ÷ 86 400`} />
            <Result label="Pico total / s" value={compact(peakQps)} formula={`(escr. + lect.) × ${peak}`} accent />
            <Result label={`Datos en ${years} años`} value={bytes(total)} formula={`${bytes(perDay)}/día × 365 × ${years}`} />
          </div>

          <div className="mt-5 rounded-2xl border border-line bg-panel">
            <div className="flex items-baseline justify-between gap-3 px-4 pt-3">
              <p className="text-sm text-muted">Servidores para aguantar el pico</p>
              <p className="font-display text-2xl font-bold tabular-nums">{compact(servers)}</p>
            </div>
            <IsoScene nodes={nodes} frame={frame} ariaLabel={`${servers} servidores necesarios`} />
            {servers > MAX_SHOWN && (
              <p className="px-4 pb-3 text-center font-mono text-xs text-muted">mostrando {MAX_SHOWN}, faltan {compact(servers - MAX_SHOWN)} más</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, children }: { label: string; value: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="flex items-baseline justify-between gap-2 text-sm">
        <span className="text-muted">{label}</span>
        <span className="shrink-0 font-mono font-medium whitespace-nowrap tabular-nums">{value}</span>
      </span>
      <span className="mt-1 block">{children}</span>
    </label>
  );
}

function Result({ label, value, formula, accent }: { label: string; value: string; formula: string; accent?: boolean }) {
  return (
    <div className="rounded-2xl border border-line bg-panel p-3.5">
      <p className="text-xs text-muted">{label}</p>
      <p className={`mt-0.5 font-display text-2xl font-bold tabular-nums ${accent ? "text-accent" : ""}`}>{value}</p>
      <p className="mt-1 font-mono text-[11px] leading-snug text-muted">{formula}</p>
    </div>
  );
}

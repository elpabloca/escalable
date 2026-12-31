"use client";

// Calculadora de estimaciones con las reglas de la lección:
// 1 día ≈ 100 000 s, pico = 3 × promedio y 5 000 peticiones/s por servidor.
// Todo se recalcula en vivo al mover los controles.

import { useState } from "react";

const DAY = 100_000;
const PEAK = 3;
const PER_SERVER = 5_000;

const SIZES = [
  { label: "Texto", bytes: 300, hint: "300 B" },
  { label: "Metadatos", bytes: 1_000, hint: "1 KB" },
  { label: "Miniatura", bytes: 200_000, hint: "200 KB" },
  { label: "Foto", bytes: 2_000_000, hint: "2 MB" },
  { label: "1 min de video", bytes: 50_000_000, hint: "50 MB" },
] as const;

// Escrituras por usuario al día: de una cada 100 días a 50 al día.
const WRITE_STEPS = [0.01, 0.02, 0.05, 0.1, 0.2, 0.5, 1, 2, 5, 10, 20, 50];

type Inputs = { usersExp: number; reads: number; writeIdx: number; sizeIdx: number; years: number };

const PRESETS: { name: string; v: Inputs }[] = [
  { name: "Instagram", v: { usersExp: Math.log10(500e6), reads: 50, writeIdx: 3, sizeIdx: 3, years: 5 } },
  { name: "Tu app nueva", v: { usersExp: 4, reads: 20, writeIdx: 6, sizeIdx: 1, years: 3 } },
  { name: "Acortador de URLs", v: { usersExp: 7, reads: 10, writeIdx: 4, sizeIdx: 1, years: 5 } },
  { name: "YouTube", v: { usersExp: Math.log10(800e6), reads: 20, writeIdx: 0, sizeIdx: 4, years: 5 } },
];

const es = new Intl.NumberFormat("es-CO", { maximumFractionDigits: 1 });
const n = (v: number) => es.format(v).replace(/\./g, "\u202f");

/** 1 234 567 → "1,2 M"; 250 000 → "250 000". */
function count(v: number) {
  if (v >= 1e9) return `${n(+(v / 1e9).toFixed(1))} mil M`;
  if (v >= 1e6) return `${n(+(v / 1e6).toFixed(1))} M`;
  if (v >= 100) return n(Math.round(v));
  if (v >= 10) return n(+v.toFixed(1));
  return n(+v.toFixed(2));
}

function bytes(v: number) {
  const units = ["B", "KB", "MB", "GB", "TB", "PB", "EB"];
  let i = 0;
  while (v >= 1000 && i < units.length - 1) {
    v /= 1000;
    i++;
  }
  return `${n(v >= 100 ? Math.round(v) : +v.toFixed(1))} ${units[i]}`;
}

export default function EnvelopeCalculator() {
  const [v, setV] = useState<Inputs>(PRESETS[0].v);
  const [preset, setPreset] = useState<string | null>("Instagram");
  const set = (patch: Partial<Inputs>) => {
    setV((p) => ({ ...p, ...patch }));
    setPreset(null);
  };

  const users = Math.round(10 ** v.usersExp);
  const perUserWrites = WRITE_STEPS[v.writeIdx];
  const size = SIZES[v.sizeIdx];

  const writesDay = users * perUserWrites;
  const readsDay = users * v.reads;
  const writesSec = writesDay / DAY;
  const readsSec = readsDay / DAY;
  const ratio = writesSec > 0 ? readsSec / writesSec : Infinity;
  const storageDay = writesDay * size.bytes;
  const storageTotal = storageDay * 365 * v.years;
  const peakReads = readsSec * PEAK;
  const peakTotal = (readsSec + writesSec) * PEAK;
  const servers = Math.max(1, Math.ceil(peakReads / PER_SERVER));

  const conclusions: { text: string; tone: string }[] = [];
  if (peakTotal < PER_SERVER) conclusions.push({ text: "Cabe en un solo servidor (pero usa dos, por si uno falla)", tone: "#0f9f6e" });
  if (ratio > 10) conclusions.push({ text: "Lectura intensiva: usa caché y CDN", tone: "#2f5bff" });
  else if (ratio < 1) conclusions.push({ text: "Escritura intensiva: piensa en colas y en una base de datos que escriba rápido", tone: "#d97706" });
  if (storageTotal > 1e15) conclusions.push({ text: "Más de 1 PB: usa almacenamiento de objetos (tipo S3)", tone: "#d97706" });
  else if (storageTotal > 10e12) conclusions.push({ text: "Más de 10 TB: no cabe cómodo en un solo disco; planea réplicas o particiones", tone: "#d97706" });
  if (servers > 1) conclusions.push({ text: `Sin caché, unos ${count(servers)} servidores solo para las lecturas pico`, tone: "#64748b" });

  return (
    <div className="not-prose my-10 overflow-hidden rounded-3xl border border-line bg-panel">
      <div className="flex flex-wrap gap-2 border-b border-line p-4 sm:px-6">
        {PRESETS.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => {
              setV(p.v);
              setPreset(p.name);
            }}
            aria-pressed={preset === p.name}
            className={`h-9 rounded-full px-4 text-sm transition ${preset === p.name ? "bg-ink text-paper" : "border border-line text-muted hover:text-ink"}`}
          >
            {p.name}
          </button>
        ))}
      </div>

      <div className="grid lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        {/* Entradas */}
        <div className="space-y-5 p-5 sm:p-6">
          <Field label="Usuarios diarios" value={count(users)}>
            <input type="range" min={3} max={9} step={0.05} value={v.usersExp} onChange={(e) => set({ usersExp: Number(e.target.value) })} className="w-full accent-[var(--accent)]" />
            <span className="mt-0.5 flex justify-between text-[11px] text-muted">
              <span>1 000</span>
              <span>1 M</span>
              <span>1 000 M</span>
            </span>
          </Field>
          <Field label="Lecturas por usuario al día" value={n(v.reads)}>
            <input type="range" min={1} max={200} step={1} value={v.reads} onChange={(e) => set({ reads: Number(e.target.value) })} className="w-full accent-[var(--accent)]" />
          </Field>
          <Field label="Escrituras por usuario al día" value={String(perUserWrites).replace(".", ",")}>
            <input type="range" min={0} max={WRITE_STEPS.length - 1} step={1} value={v.writeIdx} onChange={(e) => set({ writeIdx: Number(e.target.value) })} className="w-full accent-[var(--accent)]" />
          </Field>
          <div>
            <p className="flex items-baseline justify-between text-sm">
              <span className="text-muted">Tamaño de cada escritura</span>
              <span className="font-mono font-medium">{size.hint}</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Tamaño de cada escritura">
              {SIZES.map((s, i) => (
                <button
                  key={s.label}
                  type="button"
                  onClick={() => set({ sizeIdx: i })}
                  aria-pressed={v.sizeIdx === i}
                  className={`h-9 rounded-full px-3 text-sm transition ${v.sizeIdx === i ? "bg-ink text-paper" : "border border-line text-muted hover:text-ink"}`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          </div>
          <Field label="Años de retención" value={String(v.years)}>
            <input type="range" min={1} max={10} step={1} value={v.years} onChange={(e) => set({ years: Number(e.target.value) })} className="w-full accent-[var(--accent)]" />
          </Field>
          <p className="border-t border-dashed border-line pt-4 text-xs leading-5 text-muted">
            Reglas fijas: 1 día ≈ 100 000 s, pico = 3 × promedio, 5 000 peticiones/s por servidor.
          </p>
        </div>

        {/* Resultados */}
        <div className="border-t border-line bg-paper/50 p-5 sm:p-6 lg:border-t-0 lg:border-l">
          <div className="grid grid-cols-2 gap-3">
            <Result label="Escrituras / s" value={count(writesSec)} sub={`pico ${count(writesSec * PEAK)}`} formula={`${count(users)} × ${String(perUserWrites).replace(".", ",")} ÷ 100 000`} color="#f59e0b" />
            <Result label="Lecturas / s" value={count(readsSec)} sub={`pico ${count(peakReads)}`} formula={`${count(users)} × ${v.reads} ÷ 100 000`} color="#3b82f6" />
            <Result label="Lectura : escritura" value={Number.isFinite(ratio) ? `${count(ratio)} : 1` : "—"} formula="lecturas/s ÷ escrituras/s" />
            <Result label="Servidores (lecturas pico)" value={count(servers)} formula={`${count(peakReads)} ÷ 5 000, hacia arriba`} />
            <Result label="Almacenamiento / día" value={bytes(storageDay)} formula={`${count(writesDay)} × ${size.hint}`} />
            <Result label={`Total en ${v.years} año${v.years === 1 ? "" : "s"}`} value={bytes(storageTotal)} formula={`${bytes(storageDay)} × 365 × ${v.years}`} />
          </div>

          <div className="mt-4 space-y-2" aria-live="polite">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">Lo que concluyes</p>
            {conclusions.map((c) => (
              <p key={c.text} className="flex items-start gap-2 rounded-xl bg-panel px-3 py-2 text-sm font-medium" style={{ boxShadow: `inset 3px 0 0 ${c.tone}` }}>
                {c.text}
              </p>
            ))}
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

function Result({ label, value, sub, formula, color }: { label: string; value: string; sub?: string; formula: string; color?: string }) {
  return (
    <div className="rounded-lg border border-line bg-panel p-3.5">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-0.5 font-display text-2xl font-bold tabular-nums" style={color ? { color } : undefined}>
        {value}
      </p>
      {sub && <p className="text-xs font-medium text-muted">{sub}</p>}
      <p className="mt-1 font-mono text-[11px] leading-snug break-words text-muted">{formula}</p>
    </div>
  );
}

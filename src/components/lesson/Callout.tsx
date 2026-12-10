// Cada tipo de callout tiene un tratamiento según lo que comunica:
// - idea / ojo: una nota al margen, fondo teñido y sin borde.
// - reto: un experimento para hacer en la simulación, con pasos numerados.
// - entrevista: un guion para decir en voz alta, en la tipografía de títulos.

const styles = {
  idea: { label: "Idea", color: "var(--accent)", icon: "bulb" },
  ojo: { label: "Ojo", color: "#d97706", icon: "alert" },
  reto: { label: "Reto", color: "#7c3aed", icon: "flask" },
  entrevista: { label: "Dilo así en la entrevista", color: "#0f9f6e", icon: "mic" },
} as const;

type Kind = keyof typeof styles;

const tint = (color: string, pct: number, base = "var(--panel)") => `color-mix(in oklab, ${color} ${pct}%, ${base})`;

export default function Callout({ type = "idea", title, children }: { type?: Kind; title?: string; children: React.ReactNode }) {
  const s = styles[type];

  if (type === "reto") {
    return (
      <aside
        className="not-prose my-10 rounded-2xl border bg-panel px-6 py-5 sm:px-7 [&_ol]:ml-0 [&_ol]:list-none [&_ol]:space-y-3 [&_ol]:[counter-reset:paso] [&_ol>li]:relative [&_ol>li]:pl-10 [&_ol>li]:[counter-increment:paso] [&_ol>li]:before:absolute [&_ol>li]:before:top-0.5 [&_ol>li]:before:left-0 [&_ol>li]:before:flex [&_ol>li]:before:h-6 [&_ol>li]:before:w-6 [&_ol>li]:before:items-center [&_ol>li]:before:justify-center [&_ol>li]:before:rounded-full [&_ol>li]:before:font-mono [&_ol>li]:before:text-xs [&_ol>li]:before:font-medium [&_ol>li]:before:content-[counter(paso)] [&_ol>li]:before:[background:var(--reto-tint)] [&_ol>li]:before:[color:var(--reto)]"
        style={{ borderColor: tint(s.color, 30, "var(--line)"), ["--reto" as string]: s.color, ["--reto-tint" as string]: tint(s.color, 14) }}
      >
        <Header kind={type} title={title} />
        <div className="mt-3 [&_p]:my-2">{children}</div>
      </aside>
    );
  }

  if (type === "entrevista") {
    return (
      <aside className="not-prose my-10 rounded-2xl px-6 py-5 sm:px-7" style={{ background: tint(s.color, 8) }}>
        <Header kind={type} title={title} />
        <div className="mt-3 font-display [&_p]:my-2 [&_p]:text-[18px] [&_p]:leading-8 [&_p]:text-ink">{children}</div>
      </aside>
    );
  }

  return (
    <aside className="not-prose my-8 rounded-2xl px-6 py-5 sm:px-7" style={{ background: tint(s.color, type === "idea" ? 7 : 10) }}>
      <Header kind={type} title={title} />
      <div className="mt-2 [&_p]:my-2">{children}</div>
    </aside>
  );
}

function Header({ kind, title }: { kind: Kind; title?: string }) {
  const s = styles[kind];
  return (
    <p className="flex items-start gap-2.5">
      <Icon name={s.icon} color={s.color} />
      <span className="font-display text-lg leading-snug font-semibold">
        {title ?? s.label}
        {/* Si el título no dice qué tipo de nota es, lo anuncia el lector de pantalla. */}
        {title && <span className="sr-only"> ({s.label})</span>}
      </span>
    </p>
  );
}

function Icon({ name, color }: { name: (typeof styles)[Kind]["icon"]; color: string }) {
  const paths = {
    bulb: "M9 18h6M10 21h4M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V16h5.2v-.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z",
    alert: "M12 4 2.8 19.5h18.4L12 4Zm0 6v4.5m0 2.5v.5",
    flask: "M9.5 3h5M10 3v6L4.8 18.2A1.9 1.9 0 0 0 6.5 21h11a1.9 1.9 0 0 0 1.7-2.8L14 9V3M7.5 15h9",
    mic: "M12 3a3 3 0 0 0-3 3v5a3 3 0 0 0 6 0V6a3 3 0 0 0-3-3Zm-6.5 8a6.5 6.5 0 0 0 13 0M12 17.5V21",
  };
  return (
    <svg viewBox="0 0 24 24" className="mt-0.5 h-5 w-5 shrink-0" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d={paths[name]} />
    </svg>
  );
}

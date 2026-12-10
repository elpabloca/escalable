const styles = {
  idea: { label: "Idea", color: "var(--accent)" },
  ojo: { label: "Ojo", color: "#f59e0b" },
  reto: { label: "Reto", color: "#8b5cf6" },
  entrevista: { label: "En la entrevista", color: "#12b886" },
} as const;

export default function Callout({
  type = "idea",
  title,
  children,
}: {
  type?: keyof typeof styles;
  title?: string;
  children: React.ReactNode;
}) {
  const s = styles[type];
  return (
    <aside
      className="not-prose my-8 rounded-2xl border border-line bg-panel px-6 py-5"
      style={{ boxShadow: `inset 4px 0 0 ${s.color}` }}
    >
      <p className="mb-2 flex items-center gap-2 font-mono text-xs font-medium tracking-wide" style={{ color: s.color }}>
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: s.color }} />
        {s.label}
      </p>
      {title && <p className="mb-2 font-display text-lg font-semibold">{title}</p>}
      <div className="text-[15.5px] leading-relaxed text-ink/80 [&_li]:ml-5 [&_li]:list-disc [&_ol>li]:list-decimal [&_p+p]:mt-2 [&_li+li]:mt-1.5">
        {children}
      </div>
    </aside>
  );
}

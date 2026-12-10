const styles = {
  idea: { icon: "💡", box: "border-sky-400/40 bg-sky-50 dark:bg-sky-950/40" },
  ojo: { icon: "⚠️", box: "border-amber-400/50 bg-amber-50 dark:bg-amber-950/30" },
  reto: { icon: "🧪", box: "border-violet-400/50 bg-violet-50 dark:bg-violet-950/30" },
  entrevista: { icon: "🎤", box: "border-emerald-400/50 bg-emerald-50 dark:bg-emerald-950/30" },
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
    <aside className={`not-prose my-6 rounded-xl border-l-4 px-5 py-4 ${s.box}`}>
      {title && (
        <p className="mb-1 font-semibold">
          {s.icon} {title}
        </p>
      )}
      <div className="text-[15px] leading-relaxed [&_li]:ml-5 [&_li]:list-disc [&_p+p]:mt-2 [&_ol>li]:list-decimal">{children}</div>
    </aside>
  );
}

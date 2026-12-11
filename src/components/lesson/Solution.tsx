/** Respuesta de ejemplo plegada, para comparar después de intentarlo. */
export default function Solution({ title = "Ver una respuesta de ejemplo", children }: { title?: string; children: React.ReactNode }) {
  return (
    <details className="group not-prose my-8 rounded-2xl border border-line bg-panel open:pb-2">
      <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-6 py-3 font-medium select-none [&::-webkit-details-marker]:hidden">
        {title}
        <span className="font-mono text-muted transition-transform group-open:rotate-45" aria-hidden>
          +
        </span>
      </summary>
      <div className="px-6 pb-4 text-[15.5px] leading-relaxed text-ink/85 [&_li]:ml-5 [&_li]:list-disc [&_li+li]:mt-1.5 [&_ol>li]:list-decimal [&_p]:my-2 [&_strong]:font-semibold [&_strong]:text-ink">
        {children}
      </div>
    </details>
  );
}

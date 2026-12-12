import type { Metadata } from "next";
import Link from "next/link";
import { Archivo, JetBrains_Mono } from "next/font/google";
import "./globals.css";

// Una sola familia con eje de anchura: Archivo expandida para los títulos (como el
// rótulo de un plano) y de ancho normal para leer. La mono queda para datos y código.
const archivo = Archivo({ variable: "--font-archivo", subsets: ["latin"], axes: ["wdth"] });
const jetbrains = JetBrains_Mono({ variable: "--font-jetbrains-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Escalaibol · Diseño de sistemas interactivo", template: "%s · Escalaibol" },
  description:
    "Diseño de sistemas, AWS y algoritmos explicados con diagramas isométricos paso a paso y simulaciones que puedes romper.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${archivo.variable} ${jetbrains.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <header className="sticky top-0 z-20 border-b border-line bg-paper/85 backdrop-blur">
          <nav className="mx-auto flex max-w-6xl items-center justify-between gap-2 px-4 py-3 sm:px-8">
            <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold tracking-tight">
              <Logo />
              Escalaibol
            </Link>
            <div className="flex text-sm sm:gap-1">
              {[
                ["/diseno-sistemas", "Diseño", "bg-diseno"],
                ["/aws", "AWS", "bg-aws"],
                ["/algoritmos", "Algoritmos", "bg-algoritmos"],
              ].map(([href, label, dot]) => (
                <Link key={href} href={href} className="flex items-center gap-2 rounded-full px-2 py-2 text-muted transition hover:bg-line/60 hover:text-ink sm:px-3">
                  <span className={`hidden h-2 w-2 rounded-full sm:block ${dot}`} />
                  {label}
                </Link>
              ))}
            </div>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-5 py-6 text-sm text-muted sm:px-8">
            <span>
              <span className="font-medium text-ink">Escalaibol.</span> Aprender sistemas viéndolos funcionar.
            </span>
            <a href="https://github.com/elpabloca/escalable" target="_blank" rel="noopener noreferrer" className="hover:text-ink">
              Código en GitHub <span aria-hidden>↗</span>
              <span className="sr-only"> (se abre en otra pestaña)</span>
            </a>
          </div>
        </footer>
      </body>
    </html>
  );
}

/** Logo: tres bloques isométricos que crecen. */
function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
      <path d="M4 22 L9 19.5 L14 22 L9 24.5 Z" fill="var(--accent)" opacity="0.45" />
      <path d="M10 17 L15 14.5 L20 17 L15 19.5 Z" fill="var(--accent)" opacity="0.7" />
      <path d="M16 12 L21 9.5 L26 12 L21 14.5 Z" fill="var(--accent)" />
      <path d="M16 12 L16 20 L21 22.5 L21 14.5 Z" fill="var(--accent)" opacity="0.85" />
      <path d="M26 12 L26 20 L21 22.5 L21 14.5 Z" fill="var(--accent)" opacity="0.6" />
    </svg>
  );
}

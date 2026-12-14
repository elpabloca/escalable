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
              {/* En pantallas muy angostas queda solo la marca para que quepa la navegación. */}
              <span className="max-[459px]:sr-only">Escalaibol</span>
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
              <Link href="/trabaja-conmigo" className="ml-1 flex items-center rounded-full border border-line px-3 py-2 font-medium text-ink transition hover:border-ink/30 sm:ml-2">
                <span className="sm:hidden">Servicios</span>
                <span className="hidden sm:inline">Trabaja conmigo</span>
              </Link>
            </div>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-wrap justify-between gap-2 px-5 py-6 text-sm text-muted sm:px-8">
            <span>
              <span className="font-medium text-ink">Escalaibol.</span> Aprender sistemas viéndolos funcionar.
            </span>
            <span className="flex flex-wrap gap-x-5 gap-y-2">
              <Link href="/trabaja-conmigo" className="hover:text-ink">
                ¿Tu negocio necesita escalar? Trabaja conmigo
              </Link>
              <a href="https://github.com/elpabloca/escalable" target="_blank" rel="noopener noreferrer" className="hover:text-ink">
              Código en GitHub <span aria-hidden>↗</span>
                <span className="sr-only"> (se abre en otra pestaña)</span>
              </a>
            </span>
          </div>
        </footer>
      </body>
    </html>
  );
}

/**
 * Logo: una E de metro. La línea en tinta y tres ramales que terminan en
 * estación, uno por ruta (diseño, AWS, algoritmos), como la línea de cada ruta.
 * El favicon (app/icon.svg) es la misma marca sobre una baldosa de tinta.
 */
const LOGO_BRANCHES = [
  { y: 7, end: 21.5, color: "var(--track-diseno)" },
  { y: 16, end: 17.5, color: "var(--track-aws)" },
  { y: 25, end: 21.5, color: "var(--track-algoritmos)" },
];

function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden>
      <path d="M7.5 7V25" stroke="var(--ink)" strokeWidth="3.4" strokeLinecap="round" />
      {LOGO_BRANCHES.map((b) => (
        <path key={b.y} d={`M7.5 ${b.y}H${b.end}`} stroke={b.color} strokeWidth="3.4" strokeLinecap="round" />
      ))}
      {LOGO_BRANCHES.map((b) => (
        <circle key={b.y} cx={b.end} cy={b.y} r="3.3" fill="var(--paper)" stroke={b.color} strokeWidth="2.6" />
      ))}
    </svg>
  );
}

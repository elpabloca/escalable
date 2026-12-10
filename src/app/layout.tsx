import type { Metadata } from "next";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });

export const metadata: Metadata = {
  title: { default: "Aprende Sistemas", template: "%s · Aprende Sistemas" },
  description: "Diseño de sistemas, nube y algoritmos explicados de forma visual e interactiva.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es" className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/80 backdrop-blur dark:border-slate-800 dark:bg-slate-950/80">
          <nav className="mx-auto flex max-w-5xl items-center justify-between px-6 py-3">
            <Link href="/" className="font-semibold tracking-tight">
              🧭 Aprende Sistemas
            </Link>
            <div className="flex gap-5 text-sm text-slate-600 dark:text-slate-400">
              <Link href="/diseno-sistemas" className="hover:text-slate-900 dark:hover:text-white">Diseño</Link>
              <Link href="/aws" className="hover:text-slate-900 dark:hover:text-white">AWS</Link>
              <Link href="/algoritmos" className="hover:text-slate-900 dark:hover:text-white">Algoritmos</Link>
            </div>
          </nav>
        </header>
        <main className="flex-1">{children}</main>
      </body>
    </html>
  );
}

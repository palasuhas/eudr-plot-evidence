/**
 * PURPOSE
 *
 *   What every page shares: the typeface, the app's name across the top, the light or dark
 *   switch, and a chosen theme applied before anything appears, so the screen never flashes the
 *   wrong one.
 *
 * SUMMARY
 *
 *   - Every page renders per request, so each one carries a fresh script policy.
 *   - A theme chosen on this browser is applied before the first paint; "follow my computer" is
 *     left to the stylesheet.
 *   - The header links home and to the sources and method page on every page.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   instant = false, headers()
 *     The nonce exists only per request, so no page may be prerendered; Cache Components needs
 *     telling that the wait for the request is meant (Q5 in the plan's questions).
 *   THEME_SCRIPT
 *     Inline in `<head>` and stamped with the nonce, because an effect runs after the first
 *     paint. `eudr:theme` is spelled here and in ThemeToggle.tsx, since a script cannot import.
 *   suppressHydrationWarning
 *     The script sets `data-theme` on <html> before React hydrates.
 *
 * → ../proxy.ts, ../components/ThemeToggle.tsx, ./globals.css
 * → ../../scripts/csp-browser.mjs, ../../scripts/shell-browser.mjs
 * → ../../node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md
 */
import type { Metadata } from "next";
import { headers } from "next/headers";
import Link from "next/link";
import { Geist, Geist_Mono } from "next/font/google";
import { ThemeToggle } from "@/components/ThemeToggle";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "EUDR plot evidence",
  description:
    "What public forest maps say about a farm plot since the end of 2020, with every source named.",
};

export const instant = false;

const THEME_SCRIPT =
  '(function(){try{var t=localStorage.getItem("eudr:theme");' +
  'if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})()';

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const nonce = (await headers()).get("x-nonce") ?? undefined;
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex min-h-full flex-col font-sans">
        <header className="flex items-center justify-between gap-4 border-b border-line bg-surface px-4 py-3">
          <Link href="/" className="font-semibold">
            EUDR plot evidence
          </Link>
          <nav className="flex items-center gap-4">
            <Link href="/method" className="text-sm underline">
              Sources and method
            </Link>
            <ThemeToggle />
          </nav>
        </header>
        {children}
      </body>
    </html>
  );
}

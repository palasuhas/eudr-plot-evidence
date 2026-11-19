/**
 * PURPOSE
 *
 *   What every page shares: the typeface, Public Sans, the rail on the left with every page and
 *   the theme switch, a pane on the right that holds the page, and a chosen theme applied before
 *   anything appears, so the screen never flashes the wrong one.
 *
 * SUMMARY
 *
 *   - Every page renders per request, so each one carries a fresh script policy.
 *   - A theme chosen on this browser is applied before the first paint; "follow my computer" is
 *     left to the stylesheet.
 *   - The window itself never scrolls on a desktop: the pane does, so the rail stays in view.
 *   - The rail is told whether the visitor is signed in, checked on the server from the session
 *     cookie (../lib/auth.ts); a signed-out visit does not reach the database. The pages are told
 *     too, through ../components/Account.tsx, so a result can offer "Save this plot".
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
 *   The pane
 *     A block, not a flex column, so its pages keep their own height and nothing in it is
 *     squeezed to fit; it scrolls instead. Below 768 wide the window scrolls, and the rail is a
 *     drawer (../components/Rail.tsx).
 *
 * → ../proxy.ts, ../components/Rail.tsx, ./globals.css
 * → ../../scripts/csp-browser.mjs, ../../scripts/shell-browser.mjs
 * → ../../node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md
 */
import type { Metadata } from "next";
import { headers } from "next/headers";
import { Public_Sans } from "next/font/google";
import { Rail } from "@/components/Rail";
import { AccountProvider } from "@/components/Account";
import { signedInUser } from "@/lib/auth";
import { SKIP_TO_PAGE } from "@/lib/wording";
import "./globals.css";

/* One variable file covers the three weights the app sets: 400, 600 and 700. Next downloads it at
 * build time and serves it from the app's own address, so no visitor's browser asks Google. */
const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin", "latin-ext"],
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
  const requestHeaders = await headers();
  const nonce = requestHeaders.get("x-nonce") ?? undefined;
  /* A signed-out visitor has no session cookie, so Better Auth answers without asking the
   * database. If the session cannot be read, the rail offers "Sign in" rather than the page
   * failing, and the server log says why (review finding R7-2). */
  const user = await signedInUser(requestHeaders).catch((error) => {
    console.error(`layout: the session could not be read: ${error instanceof Error ? error.message : String(error)}`);
    return null;
  });
  const account = user && { email: user.email };
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${publicSans.variable} h-full antialiased`}
    >
      <head>
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
      </head>
      <body className="flex font-sans max-md:min-h-full max-md:flex-col md:h-dvh md:overflow-hidden">
        {/* Hidden until focused: the first Tab stop takes a keyboard past the rail (task 20, W20-3). */}
        <a
          href="#main"
          className="sr-only rounded-control bg-canvas px-3 py-2 text-13 text-ink shadow-float focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50"
        >
          {SKIP_TO_PAGE}
        </a>
        <Rail account={account} />
        <div data-pane className="min-w-0 flex-1 bg-surface md:overflow-y-auto">
          <AccountProvider account={account}>{children}</AccountProvider>
        </div>
      </body>
    </html>
  );
}

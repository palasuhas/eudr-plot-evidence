/**
 * PURPOSE
 *
 *   What every page shares: the typeface, Public Sans, the navigation rail and theme switch,
 *   the scrolling workspace and its privacy footer, and a chosen theme applied before
 *   anything appears, so the screen never flashes the wrong one.
 *
 * SUMMARY
 *
 *   - Every page renders per request, so each one carries a fresh script policy.
 *   - A theme chosen on this browser is applied before the first paint; "follow my computer" is
 *     left to the stylesheet.
 *   - The workspace scrolls between the navigation and the privacy footer.
 *   - The intro tour is mounted here and shows on the lookup page only (../components/Tour.tsx).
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
 *   KEYS_SCRIPT
 *     Marks the page while the keyboard is in use, so a focus ring shows for keys only.
 *   suppressHydrationWarning
 *     The script sets `data-theme` on <html> before React hydrates.
 *
 *   The pane
 *     A block, not a flex column, so its pages keep their own height and nothing in it is
 *     squeezed to fit; it scrolls instead. Below 768 wide the rail becomes a
 *     drawer (../components/Rail.tsx).
 *
 * → ../proxy.ts, ../components/Rail.tsx, ./globals.css
 * → ../../scripts/csp-browser.mjs, ../../scripts/shell-browser.mjs
 * → ../../node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md
 */
import type { Metadata } from "next";
import { headers } from "next/headers";
import { Public_Sans } from "next/font/google";
import { AppFooter } from "@/components/AppFooter";
import { ThemeToggle } from "@/components/ThemeToggle";
import { Rail } from "@/components/Rail";
import { Tour } from "@/components/Tour";
import { Arrivals } from "@/components/MoveLink";
import { RING } from "@/components/ui";
import { AccountProvider } from "@/components/Account";
import { signedInUser } from "@/lib/auth";
import { SKIP_TO_PAGE } from "@/lib/wording";
import { DEFAULT_PALETTE, PALETTES, PALETTE_KEY } from "@/lib/palettes";
import "./globals.css";
import "./palettes.css";

/* One variable file covers the three weights the app sets: 400, 600 and 700. Next downloads it at
 * build time and serves it from the app's own address, so no visitor's browser asks Google. */
const publicSans = Public_Sans({
  variable: "--font-public-sans",
  subsets: ["latin", "latin-ext"],
});

export const metadata: Metadata = {
  metadataBase: new URL("https://eudr-plot-evidence.vercel.app"),
  title: "Deforest Lens",
  description:
    "What public forest maps say about a farm plot since the end of 2020, with every source named.",
};

export const instant = false;

const THEME_SCRIPT =
  '(function(){try{var t=localStorage.getItem("eudr:theme");' +
  'if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t);' +
  `var p=localStorage.getItem(${JSON.stringify(PALETTE_KEY)});` +
  `if(${JSON.stringify(Object.keys(PALETTES).filter((key) => key !== DEFAULT_PALETTE))}.includes(p))` +
  'document.documentElement.setAttribute("data-palette",p)}catch(e){}})()';

/* Chrome's `:focus-visible` rings anything focused by script, so the ring keys on `data-keys`
 * (globals.css): set by a key that moves or acts, cleared by a pointer press. In a text field
 * Enter and the arrows are typing, so there only Tab and Escape count; in a radio group they move
 * the choice and do count (review HM-6). Copied from Odyss. */
const KEYS_SCRIPT =
  "(function(){var d=document.documentElement;" +
  'addEventListener("keydown",function(e){var t=e.target,k=e.key,f=t.tagName==="TEXTAREA"||t.tagName==="INPUT"&&!/^(radio|checkbox|button|submit|reset|file|range|color)$/.test(t.type);' +
  'if(k==="Tab"&&!e.shiftKey&&!e.altKey&&!e.ctrlKey&&!e.metaKey&&t.matches("textarea[data-example-ready]")&&!d.hasAttribute("data-keys"))return;' +
  'if(k==="Tab"||k==="Escape"||!f&&/^(Enter|Arrow| )/.test(k))d.setAttribute("data-keys","")},true);' +
  'addEventListener("pointerdown",function(){d.removeAttribute("data-keys")},true)})()';

export default async function RootLayout({ children, modal }: LayoutProps<"/">) {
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
        <script nonce={nonce} dangerouslySetInnerHTML={{ __html: THEME_SCRIPT + ";" + KEYS_SCRIPT }} />
      </head>
      <body className="flex h-dvh overflow-hidden font-sans max-md:flex-col">
        {/* Hidden until focused: the first Tab stop takes a keyboard past the rail (task 20, W20-3). */}
        <a
          href="#main"
          className="sr-only rounded-control bg-canvas text-13 text-ink shadow-float focus:not-sr-only focus:px-3 focus:py-2 focus:fixed focus:top-2 focus:left-2 focus:z-50"
        >
          {SKIP_TO_PAGE}
        </a>
        <Arrivals />
        <Rail account={account} />
        <div data-theme-corner className="app-theme-corner">
          {/* Shown only while a page is slow to arrive (../lib/transition.ts data-slow). */}
          <span aria-hidden="true" data-slow-ring className={`${RING} size-4 self-center`} />
          <ThemeToggle />
        </div>
        <div className="flex min-h-0 min-w-0 flex-1 flex-col">
          <div data-pane className="min-h-0 min-w-0 flex-1 overflow-y-auto bg-canvas">
            <AccountProvider account={account}>{children}</AccountProvider>
          </div>
          <AppFooter signedIn={!!account} />
        </div>
        {modal}
        <Tour />
      </body>
    </html>
  );
}

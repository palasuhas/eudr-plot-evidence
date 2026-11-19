"use client";
/**
 * PURPOSE
 *
 *   The app's one way around: a column on the left that is always in view, naming each page with
 *   an icon, marking the one you are on, and keeping the theme switch at its foot. It never
 *   scrolls away and never moves when a page changes.
 *
 * SUMMARY
 *
 *   - The app's name, then Look up a plot, Check a plot file, My plots when signed in, and Sources
 *     and method.
 *   - The current page is marked as every chosen thing is, a layer up and a medium weight, never
 *     by the accent, and says so to a screen reader.
 *   - At its foot, "Sign in", or the signed-in account's email address, which opens the account
 *     page, and "Sign out"; then the theme switch, the privacy page and a note on what the app is.
 *   - Below 768 pixels wide it folds into a drawer behind a menu button in a slim top bar, the
 *     browser's own pop-over, closed by Escape, a tap outside or choosing a page.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   PAGES
 *     My plots joins after Check a plot file for a signed-in visitor only (plan 4, task 8, Q15): one
 *     list, filtered (RV9-9).
 *   account
 *     Read on the server by the layout, from the session cookie Better Auth checked (../lib/
 *     auth.ts); this component only shows it. Sign out posts to Better Auth's own route, then
 *     refreshes, so the layout reads the cleared cookie. If
 *     signing out fails, a sentence says so and the page stays put (RV9-10), rather than seeming
 *     to sign out while the account stays signed in.
 *   The drawer's line over the foot
 *     Drawn above the account block, the top of the foot, as the mockup and the comment below
 *     have it (RV9-12).
 *   current
 *     A page is current on its own address and below it, so a later /check/... stays marked.
 *   go, arrived
 *     A page change slides through ../lib/transition.ts: down the rail from the right, up it from
 *     the left. The rail tells it when the new page has rendered.
 *   Two renderings
 *     The rail and the phone's drawer draw the same contents; only one is ever displayed, so a
 *     screen reader meets one. A pop-over cannot also be a rail that is always shown.
 *
 * → ./ThemeToggle.tsx, ./Note.tsx, ./icons.tsx, ../app/layout.tsx
 * → ../../docs/plans/5-interface/interface.md#the-shape
 */
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { arrived, go } from "@/lib/transition";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { BookIcon, FileCheckIcon, GlyphButton, InfoIcon, MenuIcon, OutlineIcon, PinIcon } from "./icons";
import { Note } from "./Note";
import { ThemeToggle } from "./ThemeToggle";
import type { Account } from "./Account";
import { CHOSEN, ERROR } from "./ui";
import { MY_PLOTS, PRIVACY } from "@/lib/wording";
import { signInHref } from "@/lib/sign-in-path";

const ALL_PAGES: { href: string; label: string; icon: ReactNode; signedInOnly?: true }[] = [
  { href: "/", label: "Look up a plot", icon: <PinIcon /> },
  { href: "/check", label: "Check a plot file", icon: <FileCheckIcon /> },
  { href: "/plots", label: MY_PLOTS, icon: <OutlineIcon />, signedInOnly: true },
  { href: "/method", label: "Sources and method", icon: <BookIcon /> },
  { href: "/about", label: "About", icon: <InfoIcon /> },
];

const ROW = `flex h-control items-center gap-2.5 rounded-control px-2 text-13 text-body transition hover:bg-hover hover:text-ink ${CHOSEN}`;

export function Rail({ account }: { account: Account }) {
  const path = usePathname();
  const current = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));
  const drawer = useRef<HTMLElement>(null);
  const router = useRouter();
  const PAGES = ALL_PAGES.filter((page) => account || !page.signedInOnly);
  const [signOutFailed, setSignOutFailed] = useState(false);
  const at = PAGES.findIndex(({ href }) => current(href));
  const signOut = async () => {
    const response = await fetch("/api/auth/sign-out", { method: "POST", headers: { "content-type": "application/json" }, body: "{}" }).catch(() => null);
    setSignOutFailed(!response?.ok);
    if (!response?.ok) return;
    router.push("/");
    router.refresh();
  };

  useLayoutEffect(() => {
    arrived();
  }, [path]);

  /* Choosing a page closes the drawer, the page already shown included (review CR5-3). The
   * account, sign-in and privacy rows close it on their click too, since a click on the page
   * already shown changes no path (review PR12-N4). */
  const close = () => {
    if (drawer.current?.matches(":popover-open")) drawer.current.hidePopover();
  };
  useEffect(close, [path]);

  /* The drawer draws the mockup's rules under the name and over the foot (plan 6, task 9); the
   * wide rail keeps none, as its mockup does. */
  const contents = (drawer: boolean) => (
    <>
      <Link href="/" className={`px-2 py-1 font-semibold text-ink ${drawer ? "border-b border-line pb-4 text-17" : "text-15"}`}>
        Deforest Lens
      </Link>
      <ul className="flex flex-col gap-0.5">
        {PAGES.map(({ href, label, icon }) => (
          <li key={href}>
            <Link
              href={href}
              aria-current={current(href) ? "page" : undefined}
              onNavigate={(event) => {
                if (current(href)) return close();
                event.preventDefault();
                go(() => router.push(href), PAGES.findIndex((p) => p.href === href) > at ? "forward" : "backward");
              }}
              className={ROW}
            >
              {icon}
              {label}
            </Link>
          </li>
        ))}
      </ul>
      <div className={`mt-auto flex flex-col gap-0.5 ${drawer ? "border-t border-line pt-3" : ""}`} data-account>
        {account ? (
          <>
            <Link href="/account" aria-current={current("/account") ? "page" : undefined} onClick={close} className={`${ROW} min-w-0`} title={account.email}>
              <span className="truncate">Signed in as {account.email}</span>
            </Link>
            <button type="button" onClick={signOut} className={`${ROW} text-left`}>
              Sign out
            </button>
            {signOutFailed && (
              <p role="alert" className={`${ERROR} px-2`} data-sign-out-failed>
                Signing out did not work. Try again in a moment.
              </p>
            )}
          </>
        ) : (
          <Link href={signInHref(path)} aria-current={current("/sign-in") ? "page" : undefined} onClick={close} className={ROW}>
            Sign in
          </Link>
        )}
      </div>
      <div className="flex items-center gap-1">
        <ThemeToggle />
        <Link href="/privacy" aria-current={current("/privacy") ? "page" : undefined} onClick={close} className={`${ROW} h-control-sm text-12`}>
          {PRIVACY}
        </Link>
        <Note name="About this app">
          What public forest maps say about a farm plot since the end of 2020, with every source
          named. It shows what each map says; the conclusion is yours.
        </Note>
      </div>
    </>
  );

  return (
    <>
      <div className="flex items-center justify-between border-b border-line bg-canvas px-4 py-2 md:hidden">
        <Link href="/" className="text-15 font-semibold text-ink">
          Deforest Lens
        </Link>
        <GlyphButton name="Pages" icon={<MenuIcon />} popoverTarget="drawer" />
      </div>
      <nav
        ref={drawer}
        id="drawer"
        popover="auto"
        aria-label="Pages"
        data-drawer
        className="fixed inset-y-0 left-0 m-0 hidden h-dvh w-72 flex-col gap-4 overscroll-contain bg-canvas p-3 shadow-float open:flex md:hidden"
      >
        {contents(true)}
      </nav>
      <nav aria-label="Pages" data-rail className="hidden h-full w-56 shrink-0 flex-col gap-4 bg-canvas p-3 md:flex">
        {contents(false)}
      </nav>
    </>
  );
}

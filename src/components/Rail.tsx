"use client";
/**
 * PURPOSE
 *
 *   The app's one way around: a column on the left that is always in view, naming each page with
 *   an icon, marking the one you are on, and keeping account access at its foot. It never
 *   scrolls away and never moves when a page changes.
 *
 * SUMMARY
 *
 *   - The app's name, then Look up a plot, Check a plot file, My plots when signed in, and Sources
 *     and method.
 *   - The current page is marked as every chosen thing is, a layer up and a medium weight, and
 *     says so to a screen reader. The default palette, Paper and moss, fills it with its green
 *     instead (owner's Mockup B, 2026-11-20; ../app/palettes.css).
 *   - At its foot, "Take a tour", which opens the intro tour on the lookup page, then Settings.
 *   - Under them, "Sign in", or the signed-in account's email address, which opens the account
 *     page, and "Sign out".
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
 *     loads the lookup anew, so the layout reads the cleared cookie. If
 *     signing out fails, a sentence says so and the page stays put (RV9-10), rather than seeming
 *     to sign out while the account stays signed in.
 *   Navigation groups
 *     The workspace holds the tools. A separate list holds the pages explaining their sources
 *     and use. The rail and the drawer keep the same reading and keyboard order.
 *   current
 *     A page is current on its own address and below it, so a later /check/... stays marked.
 *   go
 *     A page change slides through ../lib/transition.ts: down the rail from the right, up it from
 *     the left, from the phone's drawer too. ./MoveLink.tsx tells it when the new page is drawn.
 *   collapsed
 *     Folded to its icons by its own button, or by the lookup result's Expand, which gives it back
 *     on Shrink (../lib/sidebar-fold.ts). The drawer on a phone never folds.
 *   Two renderings
 *     The rail and the phone's drawer draw the same contents; only one is ever displayed, so a
 *     screen reader meets one. A pop-over cannot also be a rail that is always shown.
 *
 * → ./icons.tsx, ../app/layout.tsx
 * → ../../docs/plans/5-interface/interface.md#the-shape
 */
import { Splitter, useBoxSize } from "./Splitter";
import { clampSize, paneLimits } from "@/lib/pane-size";
import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { isFolded, setFolded, subscribe } from "@/lib/sidebar-fold";
import { go } from "@/lib/transition";
import { MoveLink } from "./MoveLink";
import { usePathname, useRouter } from "next/navigation";
import type { ReactNode } from "react";
import { BookIcon, BookmarkIcon, ChecklistIcon, ChevronIcon, CloseIcon, CompassIcon, GlobeIcon, FileCheckIcon, GlyphButton, InfoIcon, MenuIcon, PersonIcon, PinIcon, SettingsIcon, SignOutIcon } from "./icons";
import { Tooltip } from "./Tooltip";
import type { Account } from "./Account";
import { CHOSEN } from "./ui";
import { SignOutButton } from "./SignOutButton";
import { MY_PLOTS } from "@/lib/wording";
import { signInHref } from "@/lib/sign-in-path";
import { showStop, TAKE_TOUR, TOUR_PAGE } from "@/lib/tour";

type Page = { href: string; label: string; icon: ReactNode; signedInOnly?: true };

const WORKSPACE: Page[] = [
  { href: "/lookup", label: "Look up a plot", icon: <PinIcon /> },
  { href: "/check", label: "Check a plot file", icon: <FileCheckIcon /> },
  { href: "/plots", label: MY_PLOTS, icon: <BookmarkIcon />, signedInOnly: true },
  { href: "/countries", label: "Country overview", icon: <GlobeIcon /> },
];
const REFERENCE: Page[] = [
  { href: "/method", label: "Sources and method", icon: <BookIcon /> },
  { href: "/next-steps", label: "Next steps", icon: <ChecklistIcon /> },
  { href: "/about", label: "About", icon: <InfoIcon /> },
];

const ROW = `flex min-h-control-sm items-center gap-2 rounded-control px-3 py-1 text-13 text-body transition hover:bg-hover hover:text-ink ${CHOSEN}`;

/* Tailwind's w-52, the sidebar's width before anyone drags it. */
const RAIL_WIDTH = 208;

export function Rail({ account }: { account: Account }) {
  /* The sidebar's width, dragged by its divider (plan 11): 180 to 360 pixels, always leaving the
   * page at least 560, and back to the usual 208 on Enter or a double-click. Not remembered. */
  const [rail, setRail] = useState<HTMLElement | null>(null);
  const container = useBoxSize(rail?.parentElement ?? null);
  const [preferredWidth, setPreferredWidth] = useState(RAIL_WIDTH);
  const limits = paneLimits(container.width || 1024, 560, 180, 360);
  const railWidth = clampSize(preferredWidth, limits.min, limits.max);
  const path = usePathname();
  const current = (href: string) => (href === "/" ? path === "/" : path === href || path.startsWith(`${href}/`));
  const drawer = useRef<HTMLElement>(null);
  const router = useRouter();
  const tools = WORKSPACE.filter((page) => account || !page.signedInOnly);
  const pages = [...tools, ...REFERENCE];
  /* Shared, so the lookup's Expand can fold it and give it back (plan 10, task 10). */
  const collapsed = useSyncExternalStore(subscribe, isFolded, () => false);
  const at = pages.findIndex(({ href }) => current(href));

  /* Choosing a page closes the drawer, the page already shown included (review CR5-3). The
   * account and sign-in rows close it on their click too, since a click on the page
   * already shown changes no path (review PR12-N4). */
  const close = () => {
    if (drawer.current?.matches(":popover-open")) drawer.current.hidePopover();
  };
  useEffect(close, [path]);
  if (path === "/") return null;

  const pageList = (title: string, items: Page[], compact: boolean) => (
    <div>
      <p aria-hidden="true" hidden={compact} className="mb-1.5 px-3 text-13 font-semibold text-muted">{title}</p>
      <ul aria-label={title} className="flex flex-col gap-0.5">
        {items.map(({ href, label, icon }) => (
          <li key={href}>
            <Tooltip text={compact ? label : ""} side="right" className="block">
              <Link
                href={href}
                aria-label={label}
                aria-current={current(href) ? "page" : undefined}
                onNavigate={(event) => {
                  close();
                  if (current(href)) return;
                  event.preventDefault();
                  go(() => router.push(href), pages.findIndex((p) => p.href === href) > at ? "forward" : "backward", href);
                }}
                className={ROW}
              >
                {icon}
                {!compact && label}
              </Link>
            </Tooltip>
          </li>
        ))}
      </ul>
    </div>
  );

  /* The drawer shuts first, so it does not cover the tour. */
  const takeTour = () => {
    close();
    showStop(0);
    if (path !== TOUR_PAGE) go(() => router.push(TOUR_PAGE), "backward", TOUR_PAGE);
  };

  const contents = (inDrawer: boolean) => {
    const compact = !inDrawer && collapsed;
    const toggleLabel = compact ? "Expand sidebar" : "Collapse sidebar";
    const accountLabel = account ? `Signed in as ${account.email}` : "Sign in";
    return (
      <>
        <div className="rail-heading flex shrink-0 items-center justify-between">
          {!compact && (
            <MoveLink href="/" back onClick={close} className="inline-flex min-h-control min-w-0 items-center rounded-control">
              <span className="brand-signature" role="img" aria-label="Deforest Lens" />
            </MoveLink>
          )}
          {inDrawer ? <GlyphButton name="Close menu" icon={<CloseIcon />} popoverTarget="drawer" popoverTargetAction="hide" /> : (
            <Tooltip text={toggleLabel} side="right">
              <button type="button" className="rail-toggle" aria-label={toggleLabel} aria-controls="desktop-pages" aria-expanded={!collapsed} onClick={() => setFolded(!collapsed)}>
                {compact && <span className="rail-mark" aria-hidden="true" />}
                <ChevronIcon />
              </button>
            </Tooltip>
          )}
        </div>
        <div id={inDrawer ? undefined : "desktop-pages"} className="rail-pages flex min-h-0 flex-1 flex-col gap-6 overflow-y-auto px-1 py-5">
          {pageList("Workspace", tools, compact)}
          {pageList("Reference", REFERENCE, compact)}
        </div>
        <div className="mx-1 mt-2 flex shrink-0 flex-col gap-0.5 border-t border-line pt-3" data-account>
          <Tooltip text={compact ? TAKE_TOUR : ""} side="right" className="block">
            <button type="button" aria-label={TAKE_TOUR} onClick={takeTour} className={`${ROW} w-full cursor-pointer text-left`}>
              <CompassIcon />
              {!compact && TAKE_TOUR}
            </button>
          </Tooltip>
          <Tooltip text={compact ? "Settings" : ""} side="right" className="block">
            <Link href="/settings" aria-label="Settings" aria-current={current("/settings") ? "page" : undefined} onClick={close} className={ROW}>
              <SettingsIcon />
              {!compact && "Settings"}
            </Link>
          </Tooltip>
          <Tooltip text={compact || account ? accountLabel : ""} side="right" className="block">
            <MoveLink href={account ? "/account" : signInHref(path)} aria-label={accountLabel} aria-current={current(account ? "/account" : "/sign-in") ? "page" : undefined} onClick={close} className={ROW}>
              <PersonIcon />
              {!compact && <span className="truncate py-0.5">{accountLabel}</span>}
              {!account && !compact && <span aria-hidden="true" className="ml-auto inline-flex -rotate-90 text-muted"><ChevronIcon /></span>}
            </MoveLink>
          </Tooltip>
          {account && (
            <Tooltip text={compact ? "Sign out" : ""} side="right" className="block">
              <SignOutButton className={`${ROW} w-full text-left`} icon={<SignOutIcon />} label={!compact} />
            </Tooltip>
          )}
        </div>
      </>
    );
  };

  return (
    <>
      <div className="app-mobile-nav flex min-h-14 shrink-0 items-center gap-2 border-b border-line bg-rail md:hidden">
        <GlyphButton name="Pages" icon={<MenuIcon />} popoverTarget="drawer" />
        <MoveLink href="/" back className="inline-flex min-h-control items-center rounded-control">
          <span className="brand-signature" role="img" aria-label="Deforest Lens" />
        </MoveLink>
      </div>
      <nav
        ref={drawer}
        id="drawer"
        popover="auto"
        aria-label="Pages"
        data-drawer
        className="rail-shell fixed inset-y-0 left-0 m-0 hidden h-dvh w-72 max-w-[85vw] flex-col overscroll-contain border-r border-line bg-rail shadow-float open:flex md:hidden"
      >
        {contents(true)}
      </nav>
      <nav ref={setRail} style={collapsed ? undefined : { width: railWidth }} aria-label="Pages" data-rail data-collapsed={collapsed} className="rail-shell hidden h-full w-52 shrink-0 flex-col border-r border-line bg-rail md:flex">
        {contents(false)}
        {!collapsed && (
          <Splitter label="Sidebar width" value={railWidth} {...limits} onValue={setPreferredWidth} onReset={() => setPreferredWidth(RAIL_WIDTH)} className="rail-splitter" />
        )}
      </nav>
    </>
  );
}

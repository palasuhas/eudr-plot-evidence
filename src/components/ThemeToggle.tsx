"use client";

/**
 * COPIED FROM ODYSS
 *
 *   Odyss's private repository at commit 9711aa9 (9711aa93a5eef94aa7eacdb25278cd0968ece9c7), copied whole by the owner's
 *   decision P6D-9 ("The design and code should be exactly the same for odyss and this app").
 *   Changed: only this app's colour, size and corner names in place of Odyss's, and the storage key, which stays `eudr:theme` so a choice a visitor stored before still applies; and one
 *   call to ../lib/palettes.ts's restorePalette, so the palette survives the same remount as the
 *   theme (review R33-W5); and the corner switch's name labels open to its left. This app
 *   writes three keys to the browser: this one, the palette's
 *   (../lib/palettes.ts) and the intro tour's (../lib/tour.ts). Every
 *   "→" path and dated note below is Odyss's and points into that repository, not this one;
 *   three pointers to its docs are written as plain names, as this repo's link check reads them.
 *   → ../../docs/plans/6-redesign/redesign-questions.md
 *
 * PURPOSE
 *
 *   The switch in the window's top-right corner that sets the app light, dark, or to follow
 *   your computer. It remembers the choice on this browser. The colour palette is a separate
 *   choice, made in Settings and remembered by ../lib/palettes.ts.
 *
 * SUMMARY
 *
 *   - Three choices, not two: "follow my computer" is a real answer, and a two-way switch
 *     has no way back to it once you have picked a side.
 *   - Following your computer stores nothing at all.
 *   - A browser that refuses storage still gets the theme it chose, for this visit.
 *   - The page fades from one theme to the other rather than snapping (2026-10-10).
 *   - At rest it shows one glyph, the current choice, and slides open to all three on hover or
 *     keyboard focus, pushing what is beside it along (on request, 2026-10-13).
 *   - On a phone's results page it folds to that one glyph too, and a tap opens it: a choice, a
 *     tap elsewhere or Escape folds it again (on request, 2026-11-08).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   THEME_KEY
 *     `odyss:theme`, one of the two keys the app writes to `localStorage` (the other is the
 *     tour's, `odyss:toured`, in ./Tour.tsx). Also written in the
 *     inline script in `layout.tsx`, which runs before any module loads and cannot import it.
 *   system
 *     The absence of `data-theme` on <html>, so the CSS media query decides and no script
 *     has to run. The flash before paint is stopped by that inline script, not by this
 *     component, whose effect runs after hydration.
 *   withTransition
 *     The click runs inside the view transition *Calculate* uses, so the whole page crossfades
 *     at the screen token, on the spring. Instant under reduced motion. → ../lib/transition.ts
 *   the open order
 *     The current choice stays rightmost and the others open to its left, in their usual
 *     order, until the switch shuts again (`openedOn`). Kept in place, a light theme's glyph slid two places left as the switch opened,
 *     and the pointer resting on it was suddenly over *Dark*.
 *   the slide
 *     The two others open from no width, in the flow, so the links beside the switch move with
 *     it and nothing overlaps: it first opened over them, which the user turned down. Each
 *     cancels the track's 2px gap while shut, so the shut switch is one 26px square filling its track. A hidden
 *     glyph keeps its tab stop: tabbing into it opens the switch (`:focus-visible`). A screen
 *     with no hover, a phone's, shows all three at all times: Tailwind's `hover:` applies only
 *     where a pointer can hover, so a tap could never open it (review, 2026-10-13).
 *     `enter` opening and `exit` shutting, on `--ease-out`: a transition takes the length of
 *     the state it goes to. The one `exit` outside `useExit`, since nothing here is removed
 *     (the user's call, 2026-10-13). → ../app/globals.css, ../../scripts/motion.test.mjs
 *   folds, open
 *     Below 768px with a results table on screen (`data-results`, visible), the switch folds
 *     whatever the screen can hover: the page needs its height, and the switch is rarely
 *     wanted there (the `mobile-fit` plan, task 5). A tap on the chosen glyph toggles `open`;
 *     hover and focus-visible no longer open it, so Escape can shut it while it holds focus.
 *     Tabbing onto a folded glyph opens it, so every choice stays reachable; the chosen glyph
 *     opens on Enter, as a tap. Everywhere else `folds` is false and the switch is exactly as
 *     above. → ./ResultsTable.tsx,
 *     ../../docs/plans/sprint-3-post-feedback/mobile-fit/mobile-fit.md
 *   the null first render
 *     The prerender has no storage, so a first client render that read it would disagree
 *     with the HTML, and React leaves that mismatch in the DOM unpatched.
 *
 * → ../../scripts/browser-store.test.mjs
 * → ../app/layout.tsx, ../app/globals.css
 * → Odyss's docs/decisions/colour-and-type.md, section "the dark theme is measured, not inverted"
 * → ../../node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md
 */

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Monitor, Moon, Sun } from "@/components/icons";
import { TOGGLE_HALF, TOGGLE_OFF, TOGGLE_ON } from "@/components/ui";
import { Tooltip } from "@/components/Tooltip";
import { withTransition } from "@/lib/transition";
import { restorePalette } from "@/lib/palettes";

type Theme = "light" | "dark" | "system";

/** Written in two places; the other is the inline script in `../app/layout.tsx`.
 *  → ../../.claude/rules/code.md,
 *    Odyss's docs/decisions/storage.md, section "the storage keys are renamed with a migration" */
const THEME_KEY = "eudr:theme";

/** `system` when nothing is stored, and when private mode throws on the read itself. */
function stored(): Theme {
  try {
    const raw = localStorage.getItem(THEME_KEY);
    return raw === "light" || raw === "dark" ? raw : "system";
  } catch {
    return "system";
  }
}

/** `system` removes the attribute rather than writing a third value, so the media query in
 *  globals.css takes over again. */
function apply(theme: Theme) {
  const root = document.documentElement;
  if (theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
  try {
    if (theme === "system") localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, theme);
  } catch {
    // A refused write still leaves the theme applied for this visit, and a lost preference
    // is not worth interrupting the page to report.
  }
}

/** Below Tailwind's `md`, the width the app calls a phone. → ../app/globals.css */
const PHONE = "(width < 48rem)";

/** Whether a results table is on screen. A hidden tab keeps its table mounted, so mounted is
 *  not enough. */
const tableShown = () =>
  [...document.querySelectorAll("table[data-results]")].some((table) => table.checkVisibility());

/** The two hidden glyphs: `SLIDE` always, then `SHUT` or, folded and opened, `OPEN` in its
 *  place, never both, as the two set the same properties. Shut, each cancels the track's gap
 *  (`-mr-0.5`). → ../../.claude/rules/code.md */
const SLIDE = "inline-flex overflow-hidden transition-[max-width,margin,opacity] ease-out";
const SHUT = "-mr-0.5 max-w-0 opacity-0 duration-(--duration-exit)";
const OPEN = "mr-0 max-w-7 opacity-100 duration-(--duration-enter)";

/**
 * Glyphs only, in the order the choice runs: light, follow this screen, dark, less the current
 * one, which the open switch puts last (`the open order`). Each keeps
 * its name as `aria-label` and `title`: an icon without a name is a control nobody can
 * address. → ./icons.tsx
 */
const OPTIONS: { value: Theme; label: string; icon: React.ReactNode }[] = [
  { value: "light", label: "Light", icon: <Sun /> },
  { value: "system", label: "System", icon: <Monitor /> },
  { value: "dark", label: "Dark", icon: <Moon /> },
];

function subscribeTheme(notify: () => void) {
  const observer = new MutationObserver(notify);
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  return () => observer.disconnect();
}

function currentTheme(): Theme {
  const selected = document.documentElement.dataset.theme;
  return selected === "dark" || selected === "light" ? selected : "system";
}

const serverTheme = () => null;

/** Both controls read the applied theme, including when browser storage is unavailable. */
export function ThemeChoices() {
  const theme = useSyncExternalStore(subscribeTheme, currentTheme, serverTheme);
  /* Glyphs only, each named by its tooltip, on the lookup switch's track: a hairline, a 2-pixel
   * gap and 28-pixel knobs, 44 under a finger (owner, 2026-12-13, Odyss's icon switch). In Paper
   * and moss the chosen knob takes the logo's wash (../app/palettes.css `data-theme-choices`). */
  return <div role="group" aria-label="Display mode" data-theme-choices className={`inline-flex w-fit gap-0.5 rounded-control border border-line bg-raised p-0.5`}>
    {OPTIONS.map(({ value, label, icon }) => (
      <Tooltip key={value} text={label} className="contents">
        <button type="button" aria-label={label} aria-pressed={theme === value}
          onClick={() => withTransition(() => apply(value))}
          className={`grid size-7 cursor-pointer place-items-center rounded-tip border border-transparent pointer-coarse:size-11 ${theme === value ? TOGGLE_ON : TOGGLE_OFF}`}>
          {icon}
        </button>
      </Tooltip>
    ))}
  </div>;
}

export function ThemeToggle() {
  // The server cannot read a device preference. After hydration both controls follow the root.
  const theme = useSyncExternalStore(subscribeTheme, currentTheme, serverTheme);
  /** The choice the open order is built around, kept until the switch shuts: rebuilt on every
   *  click, the picked glyph jumped to the end under the pointer and lost its focus (review,
   *  2026-10-13). A touch never moves it, since a touch screen shows all three at once. */
  const [openedOn, setOpenedOn] = useState<Theme | null>(null);
  /** Open after a click until the pointer moves off the switch: the page's crossfade sends the
   *  switch a real `pointerleave`, and it shut and reordered under a pointer that never moved
   *  (review, 2026-10-13). → ../lib/transition.ts */
  const [holding, setHolding] = useState(false);
  const group = useRef<HTMLDivElement>(null);
  /** Folded on a phone's results page, and opened there by a tap. → `folds, open` */
  const [folds, setFolds] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const phone = matchMedia(PHONE);
    // ponytail: watches the body only below 768px, and runs at most once a frame: each run's
    // `checkVisibility` forces a layout, and a scroll or a transition changes classes many
    // times a frame (PR #58 review). A flag set by the table itself, if this still shows.
    let watch: MutationObserver | null = null;
    let frame = 0;
    // Unfolding shuts it too, so the next fold starts shut.
    const fold = () => {
      frame = 0;
      const now = phone.matches && tableShown();
      setFolds(now);
      if (!now) setOpen(false);
    };
    const soon = () => {
      if (!frame) frame = requestAnimationFrame(fold);
    };
    const check = () => {
      watch?.disconnect();
      watch = null;
      fold();
      if (!phone.matches) return;
      watch = new MutationObserver(soon);
      watch.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden", "class"] });
    };
    check();
    phone.addEventListener("change", check);
    return () => {
      phone.removeEventListener("change", check);
      watch?.disconnect();
      cancelAnimationFrame(frame);
    };
  }, []);
  // A tap anywhere else shuts it. Not `blur`: a tap does not focus a button in every browser.
  useEffect(() => {
    if (!open) return;
    const away = (event: PointerEvent) => {
      if (!group.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    return () => document.removeEventListener("pointerdown", away);
  }, [open]);
  useEffect(() => {
    if (!holding) return;
    const release = (event: PointerEvent) => {
      // By position, not target: during the crossfade the target is the page's overlay.
      const box = group.current?.getBoundingClientRect();
      if (box && event.clientX >= box.left && event.clientX <= box.right && event.clientY >= box.top && event.clientY <= box.bottom) return;
      setHolding(false);
      setOpenedOn(null);
    };
    document.addEventListener("pointermove", release);
    return () => document.removeEventListener("pointermove", release);
  }, [holding]);

  // Re-applying the attribute is for Strict Mode's remount in development, which resets
  // <html> and drops what the inline script set; in production it rewrites the same value.
  // The lint rule guards against a render loop, and this runs once with empty deps.
  useEffect(() => {
    const choice = stored();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setOpenedOn(choice);
    apply(choice);
    restorePalette();
  }, []);

  // `system` until the effect has read the choice, as the prerender has no storage to read.
  const current = theme ?? "system";
  const last = openedOn ?? current;
  const order = [...OPTIONS.filter(({ value }) => value !== last), ...OPTIONS.filter(({ value }) => value === last)];
  return (
    // The quiet toggle's look, not Home's tabs: a display preference, not a page's main choice.
    // Sized to one glyph at rest, since the window's corner has nothing to fill. → ./Nav.tsx
    // The opaque ground under the `/60` track, for content scrolled under the app's pinned switch.
    <div className="inline-flex shrink-0 rounded-control bg-surface">
    <div
      role="group"
      aria-label="Display mode"
      // Not `TOGGLE`'s padded track: the chosen square fills the track to its border, since a
      // knob inset in a bordered track read as two borders (on request, 2026-10-13).
      className="group inline-flex shrink-0 items-center gap-0.5 rounded-control border border-line bg-raised/60"
      ref={group}
      data-hold={holding || undefined}
      onPointerLeave={(event) => {
        if (event.pointerType !== "touch" && !holding) setOpenedOn(theme);
      }}
      onBlur={(event) => {
        if (event.currentTarget.contains(event.relatedTarget)) return;
        setOpenedOn(theme);
        setOpen(false);
      }}
      // Keyboard focus on a folded glyph only: a tap focuses the chosen one too, and its click
      // would shut it again; Escape hands focus back to the chosen one, which must stay shut.
      onFocus={(event) => {
        if (folds && event.target.matches(":focus-visible:not([aria-pressed=true])")) setOpen(true);
      }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !open) return;
        setOpen(false);
        event.currentTarget.querySelector<HTMLButtonElement>("[aria-pressed=true]")?.focus();
      }}
    >
      {order.map(({ value, label, icon }) => (
        <Tooltip
          key={value}
          text={label}
          // Beside the switch: below it, the label covered a result's New lookup (owner, 2026-12-25).
          side="left"
          className={
            value === current
              ? "inline-flex"
              : folds
                ? `${SLIDE} ${open ? OPEN : SHUT}`
                : `${SLIDE} ${SHUT} group-hover:mr-0 group-hover:duration-(--duration-enter) group-has-[:focus-visible]:duration-(--duration-enter) group-hover:max-w-7 group-hover:opacity-100 group-has-[:focus-visible]:mr-0 group-has-[:focus-visible]:max-w-7 group-has-[:focus-visible]:opacity-100 group-data-[hold]:mr-0 group-data-[hold]:max-w-7 group-data-[hold]:opacity-100 [@media(hover:none)]:mr-0 [@media(hover:none)]:max-w-7 [@media(hover:none)]:opacity-100`
          }
        >
          <button
            type="button"
            aria-pressed={theme === value}
            aria-label={label}
            aria-expanded={folds && value === current ? open : undefined}
            onClick={(event) => {
              if (folds) {
                // The chosen glyph opens and shuts it; any other is a choice, and shuts it.
                // The order is set on opening, so nothing moves under the finger while open.
                if (value === current) {
                  if (!open) setOpenedOn(current);
                  setOpen(!open);
                  return;
                }
                setOpen(false);
              }
              // A mouse's click holds the switch open; a tap's needs nothing, as all three show.
              else if (event.detail > 0) setHolding(true);
              withTransition(() => {
                apply(value);
              });
            }}
            // Equal padding, so each half is a 26px square around its 14px glyph, flush with the
            // track's border: squares read as a control where slightly wide slots read as a
            // smear. `leading-none` because a glyph needs no line box. TOGGLE_HALF sets no
            // padding, so these two do not race. → ./ui.ts `TOGGLE_HALF`
            className={`${TOGGLE_HALF} flex shrink-0 items-center justify-center p-1.5 leading-none ${
              theme === value ? TOGGLE_ON : TOGGLE_OFF
            }`}
          >
            {icon}
          </button>
        </Tooltip>
      ))}
    </div>
    </div>
  );
}

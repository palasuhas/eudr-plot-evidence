"use client";

/**
 * COPIED FROM ODYSS
 *
 *   Odyss's private repository at commit 9711aa9 (9711aa93a5eef94aa7eacdb25278cd0968ece9c7), copied whole by the owner's
 *   decision P6D-9 ("The design and code should be exactly the same for odyss and this app").
 *   Changed: only this app's colour, size and corner names in place of Odyss's. Every
 *   "→" path and dated note below is Odyss's and points into that repository, not this one;
 *   a pointer to its docs is written as a plain name, as this repo's link check reads them.
 *   → ../../docs/plans/6-redesign/redesign-questions.md
 *
 * PURPOSE
 *
 *   A button that is only an icon needs a word when you point at it. The browser's own
 *   tooltip is slow, small and grey, and looks like nothing else in the app. This is the
 *   app's own, used for every control that has one: a short dark label just above it, the
 *   moment the pointer or the keyboard reaches it.
 *
 * SUMMARY
 *
 *   - Shows its text above what it wraps, centred, on hover and on keyboard focus; below
 *     it when the window's top edge leaves no room.
 *   - Works on a greyed-out button too, so a disabled view can still say why.
 *   - Escape or a scroll hides it. It never takes focus and never catches the pointer, and a
 *     tap on a touch screen does not leave it behind.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Tooltip
 *     Portalled, `fixed` from the wrapper's rect: the pane clips anything positioned inside
 *     it. Into the open `<dialog>` or `[popover]` it sits in, if any, since both draw in the
 *     top layer and would cover a tooltip left in `document.body`. The handlers are on the
 *     wrapper, not the button, so a `disabled` button with `pointer-events-none` still shows
 *     its reason. `className` replaces the wrapper's own, for a control that must stretch.
 *   tip, on-tip, shadow-(--shadow-tip)
 *     Its own tokens, from the user's two reference screenshots (2026-10-09): near-black with
 *     white text in light; in dark, the same with the 1px rim a floating thing wears there.
 *     → ../app/globals.css, ../../scripts/contrast.test.mjs
 *
 * → ../../.claude/rules/layout.md, a popup positioned inside the pane is clipped by it
 * → Odyss's docs/decisions/components.md, section "an icon button's name is a tooltip of our own"
 */

import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useExit } from "@/components/useExit";

/** The top-layer element a control sits in, if any. `:popover-open` throws in a browser that
 *  does not know it (Safari before 17, Firefox before 125), which once broke every tooltip
 *  there, so it is asked for on its own and a bare `[popover]` stands in. */
export function topLayer(el: Element): Element | null {
  const dialog = el.closest("dialog[open]");
  if (dialog) return dialog;
  try {
    return el.closest("[popover]:popover-open");
  } catch {
    return el.closest("[popover]");
  }
}

export function Tooltip({
  text,
  className = "inline-flex",
  side = "top",
  children,
}: {
  text: string;
  className?: string;
  /** `right` for the collapsed rail's icons: centred above a 56px strip at the window's left
   *  edge, a long name ran off the screen (reported 2026-10-13). → ./Nav.tsx */
  side?: "top" | "right";
  children: ReactNode;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [at, setAt] = useState<{ x: number; y: number; below: boolean; right: boolean; into: Element } | null>(null);
  const show = () => {
    const el = ref.current;
    // Nothing to say, nothing to draw: an empty label would be a black chip.
    if (!el || !text) return;
    // A `contents` wrapper has no box of its own, so it is placed from what it wraps.
    const rect = (className === "contents" ? (el.firstElementChild ?? el) : el).getBoundingClientRect();
    const into = topLayer(el) ?? document.body;
    // Below when there is no room above: the theme switch sits 20px from the window's top, and
    // its tooltips were cut off there (reported 2026-10-09). 40px is a tooltip and its gap.
    const below = rect.top < 40;
    if (side === "right") setAt({ x: rect.right, y: rect.top + rect.height / 2, below: false, right: true, into });
    else setAt({ x: rect.left + rect.width / 2, y: below ? rect.bottom : rect.top, below, right: false, into });
  };
  const hide = () => setAt(null);
  const box = useRef<HTMLSpanElement>(null);
  /** A fade, in and out, at the state length: a tooltip comes with every hover, and a rise on
   *  every hover is motion with no news. → ./useExit.ts */
  const tip = useExit(at);
  // Kept 8px inside the window, before it is painted: centred on a control near the edge, a
  // long one ran off it (reported 2026-10-14, a Place names tick). A margin, so the translate
  // that centres it and its fade are left as they are. `text` too: a tip whose words change
  // under the pointer (*Expand* to *Back to the column*) changes width.
  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    el.style.marginLeft = "0px";
    const { left, right } = el.getBoundingClientRect();
    const over = right - (window.innerWidth - 8);
    el.style.marginLeft = `${over > 0 ? -over : Math.max(0, 8 - left)}px`;
  }, [tip.shown, text]);
  // Placed once, `fixed`, so a scroll would leave it behind; it goes instead.
  useEffect(() => {
    if (!at) return;
    window.addEventListener("scroll", hide, true);
    return () => window.removeEventListener("scroll", hide, true);
  }, [at]);
  return (
    <span
      ref={ref}
      className={className}
      onPointerEnter={show}
      onPointerLeave={hide}
      // The keyboard's focus only: a tap focuses the button after its `pointerleave`, which
      // left the tooltip stuck on a phone.
      onFocus={(event) => {
        try {
          if ((event.target as Element).matches(":focus-visible")) show();
        } catch {
          // A browser without `:focus-visible` shows nothing on focus rather than sticking.
        }
      }}
      onBlur={hide}
      onKeyDown={(event) => {
        if (event.key === "Escape") hide();
      }}
    >
      {children}
      {tip.shown &&
        createPortal(
          // `w-max`, capped at the window less its 8px margins: one line, as before, until the
          // words are wider than the window, then they wrap (the step rail's, review of PR #63).
          // `translate` lifts it by its own height and centres it; `rise` animates
          // `transform`, a separate property, so the two compose. 6px from the control.
          <span
            ref={box}
            role="tooltip"
            style={
              tip.shown.right
                ? { left: tip.shown.x + 6, top: tip.shown.y }
                : { left: tip.shown.x, top: tip.shown.below ? tip.shown.y + 6 : tip.shown.y - 6 }
            }
            onTransitionEnd={tip.done}
            className={`pointer-events-none fixed z-50 transition-opacity starting:opacity-0 ${tip.leaving ? "opacity-0" : ""} ${tip.shown.right ? "-translate-y-1/2" : tip.shown.below ? "-translate-x-1/2" : "-translate-x-1/2 -translate-y-full"} w-max max-w-[calc(100vw-1rem)] rounded-tip bg-ink px-2 py-1 text-12 text-canvas shadow-(--shadow-card)`}
          >
            {text}
          </span>,
          tip.shown.into,
        )}
    </span>
  );
}

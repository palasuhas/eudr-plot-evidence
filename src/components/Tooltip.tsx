"use client";

/**
 * COPIED FROM ODYSS
 *
 *   Odyss's private repository at commit 9711aa9 (9711aa93a5eef94aa7eacdb25278cd0968ece9c7), copied whole by the owner's
 *   decision P6D-9 ("The design and code should be exactly the same for odyss and this app").
 *   Adapted to this app's tokens and measured against the visible viewport. `side="left"` is this
 *   app's own addition (owner, 2026-12-25, PR #89). Every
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
 *   side="left"
 *     Left of the whole group the control sits in, not of the control, whose neighbours it would
 *     cover. The group is watched too, so the label moves along as the theme switch slides open.
 *   tip, on-tip, shadow-(--shadow-tip)
 *     Its own tokens, from the user's two reference screenshots (2026-10-09): near-black with
 *     white text in light; in dark, the same with the 1px rim a floating thing wears there.
 *     → ../app/globals.css, ../../scripts/contrast.test.mjs
 *
 * → ../../.claude/rules/layout.md, a popup positioned inside the pane is clipped by it
 * → Odyss's docs/decisions/components.md, section "an icon button's name is a tooltip of our own"
 */

import { useLayoutEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useExit } from "@/components/useExit";

/** The top-layer element a control sits in, if any. `:popover-open` throws in a browser that
 *  does not know it (Safari before 17, Firefox before 125), which once broke every tooltip
 *  there, so it is asked for on its own and a bare `[popover]` stands in. */
function topLayer(el: Element): Element | null {
  try {
    return el.closest("dialog[open], [popover]:popover-open");
  } catch {
    return el.closest("dialog[open], [popover]");
  }
}

export function Tooltip({
  text,
  side = "top",
  className = "inline-flex",
  children,
}: {
  text: string;
  side?: "top" | "right" | "left";
  className?: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [host, setHost] = useState<Element | null>(null);
  const box = useRef<HTMLSpanElement>(null);
  const tip = useExit(host);
  const show = () => {
    if (ref.current && text) setHost(topLayer(ref.current) ?? document.body);
  };
  const hide = () => setHost(null);

  useLayoutEffect(() => {
    const label = box.current;
    const wrapper = ref.current;
    if (!tip.shown || !label || !wrapper) return;
    const anchor = wrapper.firstElementChild ?? wrapper;
    const group = side === "left" ? wrapper.parentElement : null;
    // A manual popover floats above clipped panels, including when the trigger is in a dialog.
    label.showPopover?.();
    const viewport = window.visualViewport;
    const inset = 8;
    const gap = 6;
    function place() {
      if (!label) return;
      const left = (viewport?.offsetLeft ?? 0) + inset;
      const top = (viewport?.offsetTop ?? 0) + inset;
      const right = left + (viewport?.width ?? document.documentElement.clientWidth) - 2 * inset;
      const bottom = top + (viewport?.height ?? document.documentElement.clientHeight) - 2 * inset;
      label.style.maxWidth = `${Math.max(1, right - left)}px`;
      const trigger = anchor.getBoundingClientRect();
      const { width, height } = label.getBoundingClientRect();
      const above = trigger.top - gap - top;
      const below = bottom - trigger.bottom - gap;
      const before = group ? group.getBoundingClientRect().left - gap - width : left - 1;
      const beside = before >= left || (side === "right" && trigger.right + gap + width <= right);
      const x = before >= left ? before : beside ? trigger.right + gap : trigger.left + (trigger.width - width) / 2;
      const y = beside ? trigger.top + (trigger.height - height) / 2
        : above >= height || above >= below ? trigger.top - gap - height : trigger.bottom + gap;
      label.style.left = `${Math.max(left, Math.min(x, right - width))}px`;
      label.style.top = `${Math.max(top, Math.min(y, bottom - height))}px`;
    }
    place();
    const observer = new ResizeObserver(place);
    observer.observe(label);
    observer.observe(anchor);
    if (wrapper !== anchor) observer.observe(wrapper);
    if (group) observer.observe(group);
    const escape = (event: KeyboardEvent) => { if (event.key === "Escape") hide(); };
    document.addEventListener("keydown", escape);
    document.addEventListener("transitionend", place);
    window.addEventListener("scroll", hide, true);
    window.addEventListener("resize", place);
    viewport?.addEventListener("resize", place);
    viewport?.addEventListener("scroll", place);
    return () => {
      observer.disconnect();
      document.removeEventListener("keydown", escape);
      document.removeEventListener("transitionend", place);
      window.removeEventListener("scroll", hide, true);
      window.removeEventListener("resize", place);
      viewport?.removeEventListener("resize", place);
      viewport?.removeEventListener("scroll", place);
    };
  }, [tip.shown, text, side]);
  return (
    <span
      ref={ref}
      className={className}
      onPointerEnter={(event) => { if (event.pointerType !== "touch") show(); }}
      onPointerDown={hide}
      onPointerLeave={hide}
      // The keyboard's focus only: a tap focuses the button after its `pointerleave`, which
      // left the tooltip stuck on a phone. `data-keys`, not `:focus-visible`, which Chrome also
      // matches on a script's focus, so a dialog opened with its close button's name showing
      // (the focus ring's own rule, ../app/layout.tsx KEYS_SCRIPT).
      onFocus={() => {
        if (document.documentElement.hasAttribute("data-keys")) show();
      }}
      onBlur={hide}
    >
      {children}
      {text && tip.shown &&
        createPortal(
          <span
            ref={box}
            popover="manual"
            role="tooltip"
            onTransitionEnd={tip.done}
            className={`pointer-events-none fixed inset-auto m-0 w-max rounded-tip border-0 bg-ink px-2 py-1 text-12 text-canvas shadow-(--shadow-card) transition-opacity starting:opacity-0 [overflow-wrap:anywhere] ${tip.leaving ? "opacity-0" : ""}`}
          >
            {text}
          </span>,
          tip.shown,
        )}
    </span>
  );
}

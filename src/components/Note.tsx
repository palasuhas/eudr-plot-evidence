"use client";
/**
 * PURPOSE
 *
 *   "More about this" without leaving the page or covering it: a press on a small info button
 *   opens a short note just below it, and Escape or a press anywhere else closes it. A phone can
 *   open it too, which a hover-only tip could not.
 *
 * SUMMARY
 *
 *   - The browser's own pop-over does the opening, closing and Escape; no package.
 *   - The note opens below its button, and moves left or up if it would leave the window.
 *   - It never covers the page with a dimmer: it is a note, not a question.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   place
 *     Runs as the note opens. CSS anchor positioning would do this with no script, but is not in
 *     every browser yet (libraries.md, L-N3), so a few lines read the button's place instead.
 *   popover="auto"
 *     Light dismiss: a press outside or Escape closes it, and opening another closes this one.
 *
 * → ./icons.tsx, ./ui.ts
 * → ../../docs/plans/5-interface/libraries.md#what-the-browser-gives-with-no-package
 */
import { useId, useRef, type ReactNode } from "react";
import { GlyphButton, InfoIcon } from "./icons";

const GAP = 6;

export function Note({ name, children }: { name: string; children: ReactNode }) {
  const id = useId();
  const trigger = useRef<HTMLSpanElement>(null);

  function place(note: HTMLElement) {
    const button = trigger.current?.querySelector("button");
    if (!button) return;
    const at = button.getBoundingClientRect();
    const width = note.offsetWidth;
    const height = note.offsetHeight;
    const left = Math.max(GAP, Math.min(at.left, innerWidth - width - GAP));
    const below = at.bottom + GAP;
    const top = below + height > innerHeight - GAP ? Math.max(GAP, Math.min(at.top - height - GAP, innerHeight - height - GAP)) : Math.max(GAP, below);
    note.style.left = `${left}px`;
    note.style.top = `${top}px`;
  }

  return (
    <span ref={trigger} className="inline-flex">
      <GlyphButton name={name} icon={<InfoIcon />} popoverTarget={id} />
      <div
        id={id}
        popover="auto"
        onToggle={(event) => {
          if (event.newState === "open") place(event.currentTarget);
        }}
        className="fixed inset-auto m-0 max-h-[calc(100dvh-12px)] max-w-[min(20rem,calc(100vw-12px))] overflow-y-auto rounded-control bg-overlay p-3 text-13 text-body shadow-float"
      >
        {children}
      </div>
    </span>
  );
}

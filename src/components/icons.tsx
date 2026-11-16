/**
 * PURPOSE
 *
 *   The app's icons, drawn by hand in one file so they share one style and need no package. Each
 *   takes the colour of the words beside it, and a button with only an icon always says its name
 *   to a screen reader and in a small label on hover.
 *
 * SUMMARY
 *
 *   - One grid of 24, one stroke of 1.75, round ends, no fill.
 *   - Glyph is the frame every icon is drawn in; each icon is a few lines of path.
 *   - GlyphButton is the one way to make an icon-only button: the name is required.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Glyph
 *     Adapted from Odyss's src/components/icons.tsx (read on GitHub, 2026-11-16): the frame and its
 *     stroke rules are Odyss's; the shapes are drawn for this app. aria-hidden, because the words
 *     or the button's name carry the meaning.
 *   size
 *     16 beside words, as Odyss's 14 to 20 range; the caller does not pick one.
 *
 * → ./ui.ts
 * → ../../docs/plans/5-interface/odyss-design.md#icons
 */
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { GLYPH, TIP } from "./ui";

function Glyph({ children }: { children: ReactNode }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="size-4 shrink-0"
    >
      {children}
    </svg>
  );
}

/** Look up a plot: a pin over a field's outline. */
export const PinIcon = () => (
  <Glyph>
    <path d="M12 21s-6-5.6-6-10.5a6 6 0 0 1 12 0C18 15.4 12 21 12 21z" />
    <circle cx="12" cy="10.5" r="2.25" />
  </Glyph>
);

/** Check a plot file: a page with a tick. */
export const FileCheckIcon = () => (
  <Glyph>
    <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
    <path d="M14 3v5h5" />
    <path d="m9 14.5 2 2 4-4" />
  </Glyph>
);

/** Sources and method: an open book. */
export const BookIcon = () => (
  <Glyph>
    <path d="M3 5.5c3-1.3 6-1.3 9 .5 3-1.8 6-1.8 9-.5V19c-3-1.3-6-1.3-9 .5-3-1.8-6-1.8-9-.5z" />
    <path d="M12 6v13.5" />
  </Glyph>
);

/** More about this: opens a note. */
export const InfoIcon = () => (
  <Glyph>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5M12 8h.01" />
  </Glyph>
);

/** Open the pages, on a phone: three lines. */
export const MenuIcon = () => (
  <Glyph>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Glyph>
);

/** Close: an X. */
export const CloseIcon = () => (
  <Glyph>
    <path d="M6 6l12 12M18 6 6 18" />
  </Glyph>
);

/** An icon-only button. The name is required: it is what a screen reader hears and what the
 *  small label shows on hover and keyboard focus. */
export function GlyphButton({
  name,
  icon,
  className = "",
  ...rest
}: { name: string; icon: ReactNode } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" aria-label={name} className={`${GLYPH} ${className}`} {...rest}>
      {icon}
      <span aria-hidden="true" className={TIP}>
        {name}
      </span>
    </button>
  );
}

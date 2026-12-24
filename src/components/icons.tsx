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
 *   Lucide
 *     Plan 6's glyphs (OutlineIcon to LockIcon) are Lucide's shapes, lucide-static 0.460.0. Its
 *     licence, which asks for this notice: ISC License. Copyright (c) for portions of Lucide are
 *     held by Cole Bemis 2013-2022 as part of Feather (MIT). All other copyright (c) for Lucide are
 *     held by Lucide Contributors 2022. Permission to use, copy, modify, and/or distribute this
 *     software for any purpose with or without fee is hereby granted, provided that the above
 *     copyright notice and this permission notice appear in all copies. THE SOFTWARE IS PROVIDED
 *     "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH REGARD TO THIS SOFTWARE INCLUDING ALL
 *     IMPLIED WARRANTIES OF MERCHANTABILITY AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE
 *     FOR ANY SPECIAL, DIRECT, INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER
 *     RESULTING FROM LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
 *     OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR PERFORMANCE OF THIS
 *     SOFTWARE.
 *   Sun, Moon, Monitor
 *     Odyss's own shapes, for the theme switch copied from Odyss (plan 6, task 2).
 *
 * → ./ui.ts
 * → ../../docs/plans/5-interface/odyss-design.md#icons
 */
import type { ButtonHTMLAttributes, ReactNode } from "react";
import { GLYPH } from "./ui";
import { Tooltip } from "./Tooltip";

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
      data-glyph
      className="size-4 shrink-0"
    >
      {children}
    </svg>
  );
}

/** The theme switch's three glyphs, drawn as Odyss draws them (plan 6, P6D-9). Odyss's names,
 *  because its ThemeToggle is copied unchanged. */
export const Sun = () => (
  <Glyph>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6L17 7M7 17l-1.4 1.4" />
  </Glyph>
);

export const Moon = () => (
  <Glyph>
    <path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" />
  </Glyph>
);

/** Follow the system: the shape every OS uses for this setting. */
export const Monitor = () => (
  <Glyph>
    <rect x="3" y="5" width="18" height="11" rx="1.5" />
    <path d="M12 16v3.5M8.5 19.5h7" />
  </Glyph>
);

/** Look up a plot: a pin over a field's outline. */
export const PinIcon = () => (
  <Glyph>
    <path d="M12 21s-6-5.6-6-10.5a6 6 0 0 1 12 0C18 15.4 12 21 12 21z" />
    <circle cx="12" cy="10.5" r="2.25" />
  </Glyph>
);

export const UndoIcon = () => (
  <Glyph><path d="M8 4 3 9l5 5M4 9h9a7 7 0 0 1 7 7v3" /></Glyph>
);
export const FinishIcon = () => (
  <Glyph><path d="m4 12 5 5L20 6" /></Glyph>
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

/** Sign out of the current account. */
export const SignOutIcon = () => (
  <Glyph>
    <path d="M9 4H5v16h4M10 12h10m-4-4 4 4-4 4" />
  </Glyph>
);

/** Open the pages on a phone. */
export const MenuIcon = () => (
  <Glyph>
    <path d="M4 7h16M4 12h16M4 17h16" />
  </Glyph>
);

/** Sliders for Settings. */
export const SettingsIcon = () => (
  <Glyph>
    <path d="M3 7h9m4 0h5M3 17h3m4 0h11" />
    <circle cx="14" cy="7" r="2" /><circle cx="8" cy="17" r="2" />
  </Glyph>
);

/** Close: an X. */
export const CloseIcon = () => (
  <Glyph>
    <path d="M6 6l12 12M18 6 6 18" />
  </Glyph>
);

/** Widen the result to half the page. Lucide "maximize-2". */
export const ExpandIcon = () => (
  <Glyph>
    <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7" />
  </Glyph>
);

/** Give the result its usual width back. Lucide "minimize-2". */
export const ShrinkIcon = () => (
  <Glyph>
    <path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7" />
  </Glyph>
);

/** Fold a box in the result's column down to its row of buttons. Lucide "minus". */
export const MinimiseIcon = () => (
  <Glyph>
    <path d="M5 12h14" />
  </Glyph>
);

/** Open a folded box again: a small window, as a desktop's restore button draws it. */
export const RestoreIcon = () => (
  <Glyph>
    <path d="M6 6h12v12H6z" />
  </Glyph>
);

/** The plot's chat: a speech bubble, the shape the chat's header drew before it had a button. */
export const ChatIcon = () => (
  <Glyph>
    <path d="M20.5 11.4a8.7 8.7 0 0 1-8.8 8.5c-1.5 0-3-.4-4.2-1l-4.3 1.2 1.2-4.2a8.3 8.3 0 0 1-1.2-4.5 8.7 8.7 0 0 1 17.3 0Z" />
  </Glyph>
);

/** An icon-only button. The name is required: it is what a screen reader hears and what the
 *  small label shows on hover and keyboard focus. */
export function GlyphButton({
  name,
  icon,
  look = GLYPH,
  className = "",
  ...rest
}: { name: string; icon: ReactNode; look?: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <Tooltip text={name} className="contents">
      <button type="button" aria-label={name} className={`${look} ${className}`} {...rest}>
        {icon}
      </button>
    </Tooltip>
  );
}

/* Plan 6's glyphs, copied from Lucide (lucide-static 0.460.0, read from unpkg on 2026-11-16) into
 * this file's frame. Lucide is ISC-licensed; its notice is in this file's header. Named for what
 * each marks in this app. */

/** Draw an outline. Lucide "pentagon". */
export const OutlineIcon = () => (
  <Glyph>
    <path d="M10.83 2.38a2 2 0 0 1 2.34 0l8 5.74a2 2 0 0 1 .73 2.25l-3.04 9.26a2 2 0 0 1-1.9 1.37H7.04a2 2 0 0 1-1.9-1.37L2.1 10.37a2 2 0 0 1 .73-2.25z" />
  </Glyph>
);

/** Drop a circle. Lucide "circle". */
export const CircleIcon = () => (
  <Glyph>
    <circle cx="12" cy="12" r="10" />
  </Glyph>
);

/** Clear the current drawing. */
export const EraserIcon = () => (
  <Glyph>
    <path d="m13.4 3.6 7 7a2 2 0 0 1 0 2.8L13 21H8l-5-5a2 2 0 0 1 0-2.8l10.4-9.6Z" />
    <path d="m7.5 9 8 8M12.5 21H22" />
  </Glyph>
);

/** A fold's open-and-shut mark; it turns when the fold opens. Lucide "chevron-down". */
export const ChevronIcon = () => (
  <span data-chevron className="inline-flex">
    <Glyph>
      <path d="m6 9 6 6 6-6" />
    </Glyph>
  </span>
);

/** Places to fix in a file. Lucide "triangle-alert". */
export const AlertIcon = () => (
  <Glyph>
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3" />
    <path d="M12 9v4" />
    <path d="M12 17h.01" />
  </Glyph>
);

/** A map layer, a version or several rules at once. Lucide "layers". */
export const LayersIcon = () => (
  <Glyph>
    <path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z" />
    <path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65" />
    <path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65" />
  </Glyph>
);

/** Where a source reaches. Lucide "globe". */
export const GlobeIcon = () => (
  <Glyph>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20" />
    <path d="M2 12h20" />
  </Glyph>
);

/** A licence. Lucide "scale". */
export const ScaleIcon = () => (
  <Glyph>
    <path d="m16 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
    <path d="m2 16 3-8 3 8c-.87.65-1.92 1-3 1s-2.13-.35-3-1Z" />
    <path d="M7 21h10" />
    <path d="M12 3v18" />
    <path d="M3 7h2c2 0 5-1 7-2 2 1 5 2 7 2h2" />
  </Glyph>
);

/** The forest map. Lucide "tree-deciduous". */
export const TreeIcon = () => (
  <Glyph>
    <path d="M8 19a4 4 0 0 1-2.24-7.32A3.5 3.5 0 0 1 9 6.03V6a3 3 0 1 1 6 0v.04a3.5 3.5 0 0 1 3.24 5.65A4 4 0 0 1 16 19Z" />
    <path d="M12 19v3" />
  </Glyph>
);

/** Tree-cover loss by year. Lucide "chart-column-increasing". */
export const ChartIcon = () => (
  <Glyph>
    <path d="M13 17V9" />
    <path d="M18 17V5" />
    <path d="M3 3v16a2 2 0 0 0 2 2h16" />
    <path d="M8 17v-3" />
  </Glyph>
);

/** Have the AI put the result into words. Lucide "sparkles". */
export const SparklesIcon = () => (
  <Glyph>
    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
    <path d="M20 3v4M22 5h-4" />
  </Glyph>
);

/** A satellite picture. Lucide "image". */
export const ImageIcon = () => (
  <Glyph>
    <rect width="18" height="18" x="3" y="3" rx="2" ry="2" />
    <circle cx="9" cy="9" r="2" />
    <path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21" />
  </Glyph>
);

/** Changes Deforest Lens can make to a file. Lucide "wrench". */
export const WrenchIcon = () => (
  <Glyph>
    <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z" />
  </Glyph>
);

export const PrinterIcon = () => (
  <Glyph>
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" />
    <rect x="6" y="14" width="12" height="8" rx="1" />
  </Glyph>
);

export const UsersIcon = () => (
  <Glyph>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </Glyph>
);

export const LockIcon = () => (
  <Glyph>
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </Glyph>
);

/** Save a named plot, using the shared icon frame. */
export const SaveIcon = () => <Glyph><path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h12l4 4v12a2 2 0 0 1-2 2Z"/><path d="M7 3v6h10V3M7 21v-8h10v8"/></Glyph>;

/** Take the intro tour. Lucide "compass". */
export const CompassIcon = () => (
  <Glyph>
    <path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z" />
    <circle cx="12" cy="12" r="10" />
  </Glyph>
);

/**
 * PURPOSE
 *
 *   The app's icons, all from one set (Lucide), kept in one file so they share one style and need
 *   no package. Each takes the colour of the words beside it, and a button with only an icon always says its name
 *   to a screen reader and in a small label on hover.
 *
 * SUMMARY
 *
 *   - One set, Lucide, on one grid of 24 with one stroke of 1.75, round ends, no fill (owner,
 *     2026-12-24). One picture keeps one meaning: a new icon takes a shape not used here yet.
 *   - Glyph is the frame every icon is drawn in; each icon is a few lines of path.
 *   - GlyphButton is the one way to make an icon-only button: the name is required.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Glyph
 *     Adapted from Odyss's src/components/icons.tsx (read on GitHub, 2026-11-16): the frame and its
 *     stroke rules are Odyss's; the shapes are Lucide's. aria-hidden, because the words
 *     or the button's name carry the meaning.
 *   size
 *     16 beside words, as Odyss's 14 to 20 range; the caller does not pick one.
 *   Lucide
 *     Every shape is lucide-static 0.460.0's, some with their short lines joined into one path. Its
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
 *     Odyss's names, because the theme switch is copied from Odyss (plan 6, task 2).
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

/** The theme switch's three glyphs. Lucide "sun", "moon" and "monitor". */
export const Sun = () => (
  <Glyph>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </Glyph>
);

export const Moon = () => (
  <Glyph>
    <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
  </Glyph>
);

/** Follow the system: the shape every OS uses for this setting. */
export const Monitor = () => (
  <Glyph>
    <rect width="20" height="14" x="2" y="3" rx="2" />
    <path d="M8 21h8M12 17v4" />
  </Glyph>
);

/** A place, and the pages that look one up. Lucide "map-pin". */
export const PinIcon = () => (
  <Glyph>
    <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" />
    <circle cx="12" cy="10" r="3" />
  </Glyph>
);

/** Take back the last corner. Lucide "undo-2". */
export const UndoIcon = () => (
  <Glyph>
    <path d="M9 14 4 9l5-5" />
    <path d="M4 9h10.5a5.5 5.5 0 0 1 5.5 5.5a5.5 5.5 0 0 1-5.5 5.5H11" />
  </Glyph>
);

/** Done, or nothing wrong found. Lucide "check". */
export const FinishIcon = () => (
  <Glyph>
    <path d="M20 6 9 17l-5-5" />
  </Glyph>
);

/** Check a plot file: a page with a tick. Lucide "file-check". */
export const FileCheckIcon = () => (
  <Glyph>
    <path d="M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z" />
    <path d="M14 2v4a2 2 0 0 0 2 2h4" />
    <path d="m9 15 2 2 4-4" />
  </Glyph>
);

/** Sources and method: an open book. Lucide "book-open". */
export const BookIcon = () => (
  <Glyph>
    <path d="M12 7v14" />
    <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z" />
  </Glyph>
);

/** More about this: opens a note. Lucide "info". */
export const InfoIcon = () => (
  <Glyph>
    <circle cx="12" cy="12" r="10" />
    <path d="M12 16v-4M12 8h.01" />
  </Glyph>
);

/** Sign out of the current account. Lucide "log-out". */
export const SignOutIcon = () => (
  <Glyph>
    <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
    <path d="m16 17 5-5-5-5M21 12H9" />
  </Glyph>
);

/** Open the pages on a phone. Lucide "menu". */
export const MenuIcon = () => (
  <Glyph>
    <path d="M4 12h16M4 6h16M4 18h16" />
  </Glyph>
);

/** Sliders for Settings. Lucide "settings-2". */
export const SettingsIcon = () => (
  <Glyph>
    <path d="M20 7h-9M14 17H5" />
    <circle cx="17" cy="17" r="3" />
    <circle cx="7" cy="7" r="3" />
  </Glyph>
);

/** Close: an X. Lucide "x". */
export const CloseIcon = () => (
  <Glyph>
    <path d="M18 6 6 18M6 6l12 12" />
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

/** Fold a box in the result's column down to its row of buttons. Also steps a number down. Lucide "minus". */
export const MinimiseIcon = () => (
  <Glyph>
    <path d="M5 12h14" />
  </Glyph>
);

/** Open a folded box again: a small window, as a desktop's restore button draws it. Lucide
 *  "square". */
export const RestoreIcon = () => (
  <Glyph>
    <rect width="18" height="18" x="3" y="3" rx="2" />
  </Glyph>
);

/** The plot's chat: a speech bubble. Lucide "message-circle". */
export const ChatIcon = () => (
  <Glyph>
    <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z" />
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

/** Clear the current drawing. Lucide "eraser". */
export const EraserIcon = () => (
  <Glyph>
    <path d="m7 21-4.3-4.3c-1-1-1-2.5 0-3.4l9.6-9.6c1-1 2.5-1 3.4 0l5.6 5.6c1 1 1 2.5 0 3.4L13 21" />
    <path d="M22 21H7M5 11l9 9" />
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

/** Step a number up; MinimiseIcon's line steps it down. Lucide "plus". */
export const PlusIcon = () => (
  <Glyph>
    <path d="M5 12h14M12 5v14" />
  </Glyph>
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
    <path d="M20 3v4M22 5h-4M4 17v2M5 18H3" />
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

/** Print a sheet. Lucide "printer". */
export const PrinterIcon = () => (
  <Glyph>
    <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
    <path d="M6 9V3a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v6" />
    <rect x="6" y="14" width="12" height="8" rx="1" />
  </Glyph>
);

/** The people the app is for. Lucide "users". */
export const UsersIcon = () => (
  <Glyph>
    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
    <circle cx="9" cy="7" r="4" />
    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
  </Glyph>
);

/** What is kept, and privacy. Lucide "lock". */
export const LockIcon = () => (
  <Glyph>
    <rect width="18" height="11" x="3" y="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </Glyph>
);

/** Look up or search. Lucide "search". */
export const SearchIcon = () => (
  <Glyph>
    <circle cx="11" cy="11" r="8" />
    <path d="m21 21-4.3-4.3" />
  </Glyph>
);

/** Give a file. Lucide "upload". */
export const UploadIcon = () => (
  <Glyph>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <path d="m17 8-5-5-5 5M12 3v12" />
  </Glyph>
);

/** Download a file. Lucide "download". */
export const DownloadIcon = () => (
  <Glyph>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <path d="m7 10 5 5 5-5M12 15V3" />
  </Glyph>
);

/** Sign in. Lucide "log-in". */
export const SignInIcon = () => (
  <Glyph>
    <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
    <path d="m10 17 5-5-5-5M15 12H3" />
  </Glyph>
);

/** One person's account. Lucide "user". */
export const PersonIcon = () => (
  <Glyph>
    <path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </Glyph>
);

/** My plots, the ones a person kept. Lucide "bookmark". */
export const BookmarkIcon = () => (
  <Glyph>
    <path d="m19 21-7-4-7 4V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16z" />
  </Glyph>
);

/** Next steps. Lucide "list-checks". */
export const ChecklistIcon = () => (
  <Glyph>
    <path d="m3 17 2 2 4-4M3 7l2 2 4-4M13 6h8M13 12h8M13 18h8" />
  </Glyph>
);

/** Light or dark. Lucide "sun-moon". */
export const DisplayIcon = () => (
  <Glyph>
    <path d="M12 8a2.83 2.83 0 0 0 4 4 4 4 0 1 1-4-4" />
    <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4" />
  </Glyph>
);

/** A password. Lucide "key-round". */
export const KeyIcon = () => (
  <Glyph>
    <path d="M2.586 17.414A2 2 0 0 0 2 18.828V21a1 1 0 0 0 1 1h3a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h1a1 1 0 0 0 1-1v-1a1 1 0 0 1 1-1h.172a2 2 0 0 0 1.414-.586l.814-.814a6.5 6.5 0 1 0-4-4z" />
    <circle cx="16.5" cy="7.5" r=".5" fill="currentColor" />
  </Glyph>
);

/** Delete for good. Lucide "trash-2". */
export const DeleteIcon = () => (
  <Glyph>
    <path d="M3 6h18M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6" />
    <path d="M8 6V4c0-1 1-2 2-2h4c1 0 2 1 2 2v2M10 11v6M14 11v6" />
  </Glyph>
);

/** Do it again. Lucide "rotate-cw". */
export const RetryIcon = () => (
  <Glyph>
    <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8" />
    <path d="M21 3v5h-5" />
  </Glyph>
);

/** Stop a run. Lucide "circle-stop". */
export const StopIcon = () => (
  <Glyph>
    <circle cx="12" cy="12" r="10" />
    <rect x="9" y="9" width="6" height="6" rx="1" />
  </Glyph>
);

/** Swap latitude and longitude. Lucide "arrow-left-right". */
export const SwapIcon = () => (
  <Glyph>
    <path d="M8 3 4 7l4 4M4 7h16" />
    <path d="m16 21 4-4-4-4M20 17H4" />
  </Glyph>
);

/** Bring the plot back into view. Lucide "locate-fixed". */
export const TargetIcon = () => (
  <Glyph>
    <path d="M2 12h3M19 12h3M12 2v3M12 19v3" />
    <circle cx="12" cy="12" r="7" />
    <circle cx="12" cy="12" r="3" />
  </Glyph>
);

/** Send a question. Lucide "arrow-up". */
export const SendIcon = () => (
  <Glyph>
    <path d="m5 12 7-7 7 7M12 19V5" />
  </Glyph>
);

/** Back to the page before. Lucide "arrow-left". */
export const BackIcon = () => (
  <Glyph>
    <path d="m12 19-7-7 7-7M19 12H5" />
  </Glyph>
);

/** On to another page of the app. Lucide "arrow-right". */
export const ForwardIcon = () => (
  <Glyph>
    <path d="M5 12h14M12 5l7 7-7 7" />
  </Glyph>
);

/** A link that leaves the app. Lucide "arrow-up-right". */
export const OutsideIcon = () => (
  <Glyph>
    <path d="M7 7h10v10M7 17 17 7" />
  </Glyph>
);

/** Save a named plot. Lucide "save". */
export const SaveIcon = () => (
  <Glyph>
    <path d="M15.2 3a2 2 0 0 1 1.4.6l3.8 3.8a2 2 0 0 1 .6 1.4V19a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2z" />
    <path d="M17 21v-7a1 1 0 0 0-1-1H8a1 1 0 0 0-1 1v7M7 3v4a1 1 0 0 0 1 1h7" />
  </Glyph>
);

/** Take the intro tour. Lucide "compass". */
export const CompassIcon = () => (
  <Glyph>
    <path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z" />
    <circle cx="12" cy="12" r="10" />
  </Glyph>
);

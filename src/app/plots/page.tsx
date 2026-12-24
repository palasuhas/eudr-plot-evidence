/**
 * PURPOSE
 *
 *   My plots: the plots a signed-in person saved, as a table beside an empty reading pane that
 *   says what to do. Choosing a plot opens its own page, which fills the same pane.
 *
 * SUMMARY
 *
 *   - Signed out, or with nothing saved, the frame shows one sentence and no pane.
 *   - The empty pane shows on wide screens only; a phone has the table alone until a plot is
 *     chosen, which opens as a bottom sheet.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Dates in the table
 *     Written as the server's date, in UTC with the zone named, because the server cannot know the
 *     reader's time zone. The result's own page shows the reader's local time.
 *
 * → ./frame.tsx, ./[id]/page.tsx, ../../lib/plots.ts
 * → ../../../scripts/saved-plots-check.mjs
 */
import type { Metadata } from "next";
import { PlotsFrame } from "./frame";
import { BookmarkIcon } from "@/components/icons";
import { PANE } from "@/components/ui";
import { PICK_A_PLOT, SAVED_PLOT } from "@/lib/wording";

export const metadata: Metadata = {
  title: "My plots · Deforest Lens",
  description: "The plots you saved, with the date of each saved result.",
  robots: { index: false },
};

export default function MyPlots() {
  return (
    <PlotsFrame
      back="/plots"
      pane={
        <aside aria-label={SAVED_PLOT} data-saved-pane="empty" className={`${PANE} items-center justify-center p-6 text-center text-body max-md:hidden md:h-full`}>
          <span className="mb-4 grid size-12 place-items-center rounded-panel border border-line text-muted" aria-hidden="true"><BookmarkIcon /></span>
          <p className="max-w-60">{PICK_A_PLOT}</p>
        </aside>
      }
    />
  );
}

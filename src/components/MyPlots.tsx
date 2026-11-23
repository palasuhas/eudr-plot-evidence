"use client";
/**
 * PURPOSE
 *
 *   The browser's half of My plots: a table of the plots a person saved, which they can search by
 *   name, and the reading pane beside it where a chosen plot's dated results open. The list stays
 *   in view while each plot is read, as the lookup's result does beside its map.
 *
 * SUMMARY
 *
 *   - The table scrolls inside its own frame; a search field narrows it by name as you type.
 *   - The chosen plot is marked in the table, and its results fill the pane beside it.
 *   - On a phone the pane is the lookup's bottom sheet, and closing it goes back to the list.
 *   - Each plot keeps its own web address, so a link to one still opens it.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   PlotTable
 *     Filters on the names it was given; nothing is fetched again. The current plot comes from the
 *     address, so the mark and the pane cannot disagree.
 *   SavedPane
 *     PANE and PaneBody from the lookup's pane, and its Sheet below 768 wide: one pane, two pages.
 *     A pane opened at a plot's address on a phone is drawn wide first, then becomes the sheet once
 *     the page knows its width, so the plot is drawn twice on that first load (review T10R-4).
 *     Closing replaces the address with /plots, which draws the empty pane. A replace, not a push:
 *     a push would leave the closed plot one Back away, and a phone's back gesture, which closes
 *     the sheet, would then open it again (review PR12-N1).
 *
 * → ../app/plots/frame.tsx
 * → ../../scripts/saved-plots-browser.mjs
 */
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { PlotSummary } from "@/lib/saved";
import { NotAvailable } from "./NotAvailable";
import { PaneBody, Sheet, useNarrow } from "./Workspace";
import { CHOSEN, FIELD, FRAME, LABEL, PANE, TABLE, TABLE_HEAD, TABLE_ROW, TD, TH } from "./ui";
import { BACK_TO_PLOTS, CLOSE_SAVED_PLOT, MY_PLOTS, NO_PLOT_MATCHES, PLOTS_COLUMNS, SAVED_PLOT, SEARCH_PLOTS, plotHectares, utcDate } from "@/lib/wording";

export function PlotTable({ plots }: { plots: PlotSummary[] }) {
  const [query, setQuery] = useState("");
  const path = usePathname();
  const shown = plots.filter((p) => p.name.toLowerCase().includes(query.trim().toLowerCase()));
  return (
    <div className="flex min-h-0 flex-col gap-4">
      <label className={`${LABEL} max-w-sm`}>
        {SEARCH_PLOTS}
        <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} className={`${FIELD} w-full`} data-plot-search />
      </label>
      <div tabIndex={0} role="region" aria-label={MY_PLOTS} className={`${FRAME} rounded-panel border border-line bg-surface shadow-(--shadow-card) md:max-h-none md:min-h-0`}>
        <table className={TABLE} data-plots={plots.length}>
          <thead className="sticky top-0 bg-raised">
            <tr className={TABLE_HEAD}>
              <th className={`${TH} text-left`}>{PLOTS_COLUMNS.plot}</th>
              <th className={`${TH} text-right`}>{PLOTS_COLUMNS.size}</th>
              <th className={`${TH} text-left max-sm:hidden`}>{PLOTS_COLUMNS.last}</th>
              <th className={`${TH} text-right`}>{PLOTS_COLUMNS.results}</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((plot) => (
              <tr key={plot.id} className={TABLE_ROW} data-plot-row={plot.id}>
                <td className={TD}>
                  <Link
                    href={`/plots/${plot.id}`}
                    aria-current={path === `/plots/${plot.id}` ? "page" : undefined}
                    className={`-mx-2 block rounded-control px-2 py-0.5 font-medium [overflow-wrap:anywhere] ${CHOSEN}`}
                  >
                    {plot.name}
                  </Link>
                </td>
                <td className={`${TD} text-right`}>{plot.hectares == null ? <NotAvailable /> : plotHectares(plot.hectares)}</td>
                <td className={`${TD} max-sm:hidden`}>{plot.results[0] ? utcDate(plot.results[0].at) : <NotAvailable />}</td>
                <td className={`${TD} text-right`}>{plot.results.length.toLocaleString("en")}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {shown.length === 0 && <p className="px-2 py-3 text-13 text-body" data-no-match>{NO_PLOT_MATCHES}</p>}
      </div>
    </div>
  );
}

export function SavedPane({ children }: { children: ReactNode }) {
  const router = useRouter();
  const narrow = useNarrow();
  const back = () => router.replace("/plots");
  if (narrow) return <Sheet pane="saved" onClose={back} name={SAVED_PLOT} closeName={CLOSE_SAVED_PLOT} another={BACK_TO_PLOTS}>{children}</Sheet>;
  return (
    <aside aria-label={SAVED_PLOT} data-saved-pane className={`${PANE} animate-rise md:h-full`}>
      <PaneBody title={SAVED_PLOT} onClose={back} closeName={CLOSE_SAVED_PLOT}>{children}</PaneBody>
    </aside>
  );
}

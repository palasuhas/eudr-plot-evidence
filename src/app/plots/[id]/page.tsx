/**
 * PURPOSE
 *
 *   One saved plot: the result the person chose, shown exactly as it was saved, with its date and
 *   the version of Deforest Lens that made it, and every other saved result's date beside it, so a change
 *   over time can be seen by opening one after another.
 *
 * SUMMARY
 *
 *   - The newest result opens by default; ?result=<id> opens another.
 *   - "Look up again" adds a new dated result; "Delete this plot" deletes it with all its results.
 *   - Signed out, or a plot that is not the visitor's: a plain line, and nothing of the plot.
 *   - It opens in My plots' reading pane beside the table, or as a bottom sheet on a phone
 *     (plan 6, task 10), and keeps this address, so a link to it still opens it.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The data is read here on the server, through the signed-in person's own rows
 *   (../../../lib/plots.ts); ../../../components/SavedPlot.tsx shows it in the browser.
 *   shownPlot
 *     Only the shown result's answer goes to the browser; the others go as dates (PR12-S1).
 *   readPlot
 *     cache() makes it one read per request: the frame starts it beside the list's read, and the
 *     pane picks up the same answer, so the plot does not wait for the list (review PR12-CR1).
 *
 * → ../../../lib/plots.ts, ../../../components/SavedPlot.tsx
 * → ../../../../scripts/saved-plots-check.mjs
 */
import type { Metadata } from "next";
import { headers } from "next/headers";
import { cache, Suspense } from "react";
import { orUnreachable } from "@/lib/auth";
import { savedPlot } from "@/lib/plots";
import { shownPlot } from "@/lib/saved";
import { SavedPlot } from "@/components/SavedPlot";
import { SavedPane } from "@/components/MyPlots";
import { PlotsFrame } from "../frame";
import { ACCOUNT_UNREACHABLE, PLOT_NOT_SAVED, READING_PLOT } from "@/lib/wording";
import { Loading } from "@/components/Loading";

export const metadata: Metadata = {
  title: "Saved plot · Deforest Lens",
  description: "A plot you saved, with each saved result.",
  robots: { index: false },
};

const readPlot = cache(async (id: string) => orUnreachable(savedPlot(await headers(), id), "saved plot page"));

export default function SavedPlotPage({ params, searchParams }: PageProps<"/plots/[id]">) {
  return (
    <PlotsFrame
      back={Promise.all([params, searchParams]).then(([{ id }, { result }]) =>
        typeof result === "string" ? `/plots/${id}?result=${result}` : `/plots/${id}`,
      )}
      preload={() => void params.then(({ id }) => readPlot(id))}
      pane={
        <SavedPane>
          <Suspense fallback={<Loading>{READING_PLOT}</Loading>}>
            <Plot params={params} searchParams={searchParams} />
          </Suspense>
        </SavedPane>
      }
    />
  );
}

async function Plot({ params, searchParams }: Pick<PageProps<"/plots/[id]">, "params" | "searchParams">) {
  const { id } = await params;
  const { result } = await searchParams;
  const plot = await readPlot(id);
  if (plot === "unreachable") return <p className="text-body" data-plot="unreachable">{ACCOUNT_UNREACHABLE}</p>;
  /* Signed out, the frame shows its own Sign in link and never this pane (review PR14-1). */
  if (!plot) return null;
  if (plot === "missing") return <p className="text-body" data-plot="missing">{PLOT_NOT_SAVED}</p>;
  return <SavedPlot plot={shownPlot(plot, result)} />;
}

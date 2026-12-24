"use client";
/**
 * PURPOSE
 *
 *   Shows one saved plot in the browser: the chosen result as it was saved, with its date and Deforest Lens's
 *   version, the dates of the other results to open in turn, and the plot's two actions, "Look up
 *   again" and "Delete this plot".
 *
 * SUMMARY
 *
 *   - The result is drawn by the same PlotResult as a fresh lookup, so a saved result reads, prints
 *     and offers satellite pictures exactly as it did on the day (its evidence sheet included).
 *   - "Look up again" asks the maps now and opens the new result; the old ones stay.
 *   - "Download the plot file it came from" hands back the file that result was looked up from.
 *   - "Delete this plot" asks first, then deletes the plot and every result, and goes to My plots.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   PlotResult without server rendering
 *     Its evidence sheet footer reads window.location, and its dates are in the reader's time zone,
 *     which the server does not know, so it is drawn in the browser only.
 *   place
 *     The saved outline as a GeoJSON MultiPolygon, built by lib/saved.ts's outlinePlace, which
 *     "Look up again" also uses, so the satellite pictures ask for the same plot.
 *
 * → ../app/plots/[id]/page.tsx, ./PlotLookup.tsx, ../lib/plots.ts
 */
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { outlinePlace, type SavedAnswer, type ShownPlot } from "@/lib/saved";
import { send } from "@/lib/send";
import { useConfirm } from "./Confirm";
import { BARE, CHOSEN, ERROR, GREY, LINK } from "./ui";
import { DeleteIcon, RetryIcon } from "./icons";
import { Busy } from "./Waiting";
import {
  DELETE_FAILED,
  DELETE_PLOT,
  DOWNLOAD_RESULT_FILE,
  NO_RESULT_FILE,
  LOOKING_UP,
  LOOK_UP_AGAIN,
  RESULTS_HEADING,
  confirmDelete,
  ranOn,
  savedOn,
  utcDate,
  DELETING,
} from "@/lib/wording";

const PlotResult = dynamic(() => import("./PlotLookup").then((m) => m.PlotResult), { ssr: false });

export function SavedPlot({ plot }: { plot: ShownPlot }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"again" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { result } = plot;
  const [dialog, confirm] = useConfirm();

  async function again() {
    setBusy("again");
    setError(null);
    const sent = await send<SavedAnswer>("/api/lookup", { again: plot.id });
    setBusy(null);
    if ("error" in sent) return setError(sent.error);
    router.push(`/plots/${plot.id}?result=${sent.answer.saved.resultId}`);
    router.refresh();
  }

  async function remove() {
    if (!(await confirm(confirmDelete(plot.name), DELETE_PLOT))) return;
    setBusy("delete");
    setError(null);
    const response = await fetch(`/api/plots/${plot.id}`, { method: "DELETE" }).catch(() => null);
    if (!response?.ok) {
      setBusy(null);
      const body = await response?.json().catch(() => null);
      return setError(body?.error ?? DELETE_FAILED);
    }
    router.push("/plots");
    router.refresh();
  }

  return (
    <div className="flex flex-col gap-4" data-saved-plot={plot.id}>
      <h2 className="text-17 font-semibold [overflow-wrap:anywhere]">{plot.name}</h2>
      <nav aria-label={RESULTS_HEADING} className="flex flex-col gap-1">
        <h3 className="text-13 font-medium text-muted">{RESULTS_HEADING}</h3>
        <ul className="flex flex-wrap gap-1">
          {plot.dates.map((r) => (
            <li key={r.id}>
              <Link
                href={`/plots/${plot.id}?result=${r.id}`}
                aria-current={r.id === result?.id ? "page" : undefined}
                data-result-link={r.id}
                className={`${BARE} rounded-control ${CHOSEN}`}
              >
                {utcDate(r.at)}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
      <div className="flex flex-wrap gap-3">
        <button type="button" disabled={busy !== null} onClick={again} className={GREY} data-look-up-again>
          <Busy icon={<RetryIcon />} since={busy === "again"} idle={LOOK_UP_AGAIN} busy={LOOKING_UP} />
        </button>
        <button type="button" disabled={busy !== null} onClick={remove} className={GREY} data-delete-plot>
          <Busy icon={<DeleteIcon />} since={busy === "delete"} idle={DELETE_PLOT} busy={DELETING} />
        </button>
      </div>
      {error && <p role="alert" className={ERROR}>{error}</p>}
      {dialog}
      {result && (
        <PlotResult
          key={result.id}
          answer={result.answer}
          place={outlinePlace(result.answer.plot)}
          head={
            <p className="text-13 text-body" data-saved-result={result.id}>
              {savedOn(result.at)} {ranOn(result.commit)}{" "}
              {result.hasFile ? (
                <a href={`/api/plots/${plot.id}?result=${result.id}`} download data-result-file className={`${LINK} print:hidden`}>
                  {DOWNLOAD_RESULT_FILE}
                </a>
              ) : (
                <span data-result-file="none">{NO_RESULT_FILE}</span>
              )}
            </p>
          }
        />
      )}
    </div>
  );
}

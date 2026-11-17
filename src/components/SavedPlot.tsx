"use client";
/**
 * PURPOSE
 *
 *   Shows one saved plot in the browser: the chosen result as it was saved, with its date and S3's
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
 *     The saved outline as a GeoJSON MultiPolygon, the shape "Look up again" also sends, so the
 *     satellite pictures ask for the same plot.
 *
 * → ../app/plots/[id]/page.tsx, ./PlotLookup.tsx, ../lib/plots.ts
 */
import dynamic from "next/dynamic";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import type { SavedAnswer, SavedResult } from "@/lib/saved";
import { send } from "@/lib/send";
import { BARE, CHOSEN, ERROR, GREY, LINK } from "./ui";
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
} from "@/lib/wording";

const PlotResult = dynamic(() => import("./PlotLookup").then((m) => m.PlotResult), { ssr: false });

type Plot = { id: string; name: string; results: SavedResult[] };

export function SavedPlot({ plot, chosen }: { plot: Plot; chosen: string | null }) {
  const router = useRouter();
  const [busy, setBusy] = useState<"again" | "delete" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const result = plot.results.find((r) => r.id === chosen);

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
    if (!window.confirm(confirmDelete(plot.name))) return;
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
    <div className="mt-2 flex flex-col gap-4" data-saved-plot={plot.id}>
      <h1 className="text-24 font-semibold">{plot.name}</h1>
      <nav aria-label={RESULTS_HEADING} className="flex flex-col gap-1">
        <h2 className="text-13 font-medium text-muted">{RESULTS_HEADING}</h2>
        <ul className="flex flex-wrap gap-1">
          {plot.results.map((r) => (
            <li key={r.id}>
              <Link
                href={`/plots/${plot.id}?result=${r.id}`}
                aria-current={r.id === chosen ? "page" : undefined}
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
          {busy === "again" ? LOOKING_UP : LOOK_UP_AGAIN}
        </button>
        <button type="button" disabled={busy !== null} onClick={remove} className={GREY} data-delete-plot>
          {DELETE_PLOT}
        </button>
      </div>
      {error && <p role="alert" className={ERROR}>{error}</p>}
      {result && (
        <PlotResult
          key={result.id}
          answer={result.answer}
          place={{
            geojson: {
              type: "Feature",
              properties: { name: result.answer.plot.name },
              geometry: { type: "MultiPolygon", coordinates: result.answer.plot.polygons },
            },
          }}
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

"use client";

/**
 * PURPOSE
 *
 *   The answer for one coordinate: what JRC's 2020 forest map labels that spot, the map named
 *   with its version and year, and a reminder that one spot is not a plot.
 *
 * SUMMARY
 *
 *   - Shown in the lookup's pane when a single coordinate is looked up, and for a point plot in a
 *     whole-file lookup.
 *   - A spot the map has no value for reads "Not available".
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Every figure shown comes from the server's answer or the source constant, never typed here.
 *   LookupAnswer is imported as a type only, so none of the server's code reaches the browser.
 *   The spot's form went into the lookup's one box on 2026-11-21 (owner): ./PlotLookup.tsx sends
 *   a lone coordinate and shows this result.
 *
 * → ../lib/lookup.ts, ../lib/wording.ts, ./PlotLookup.tsx, ./PlotQueue.tsx
 * → ../../scripts/lookup-browser.mjs
 */
import { Source } from "./Source";
import { TILE, TILES } from "@/components/ui";
import { TreeIcon } from "@/components/icons";
import { useRef } from "react";
import { PrintSheet, SheetFooter, SheetHeader } from "@/components/EvidenceSheet";
import { NotAvailable } from "@/components/NotAvailable";
import { ResultLabel } from "@/components/ResultLabel";
import { resultLabels } from "@/lib/labels";
import type { LookupAnswer } from "@/lib/lookup";
import { GFC2020_CREDIT, NOT_AVAILABLE, ONE_SPOT_ONLY } from "@/lib/wording";

/* One spot's answer. Also shown for a point plot in a whole-file lookup (task 15), where it is given
 * the plot's name and prints as an evidence sheet like an outline's (review RV4-2). */
export function SpotResult({ answer, sheetName }: { answer: LookupAnswer; sheetName?: string | null }) {
  const sheet = useRef<HTMLElement>(null);
  const asSheet = sheetName !== undefined;
  return (
    <section ref={sheet} data-answer className={TILES}>
      {asSheet && <SheetHeader name={sheetName} at={answer.at} />}
      <p className="text-13 text-muted">
        At latitude {answer.point.latitude}, longitude {answer.point.longitude}
      </p>
      <div data-line="gfc2020" className={`${TILE} flex-row items-start gap-3`}>
      <span className="mt-1 text-muted">
        <TreeIcon />
      </span>
      <div className="flex flex-col gap-2">
      <ResultLabel label={resultLabels({ spot: answer.value }).gfc2020} />
      {/* The label above names the reading and its map, so the reading is not said again (owner,
        * 2026-11-23, plan 12, P12-10); only a missing value is explained. */}
      {answer.value === NOT_AVAILABLE && (
        <p className="text-17 font-medium">
          <NotAvailable />: the map has no value for this spot.
        </p>
      )}
      <Source kind="gfc" name={answer.source.name} link={answer.source.link} detail={`version ${answer.source.version}, map year ${answer.source.date}`}>
        {GFC2020_CREDIT}
      </Source>
      </div>
      </div>
      <p className="text-13 text-muted">{ONE_SPOT_ONLY}</p>
      {asSheet && (
        <>
          <PrintSheet target={sheet} />
          <SheetFooter />
        </>
      )}
    </section>
  );
}

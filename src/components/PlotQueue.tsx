"use client";

/**
 * PURPOSE
 *
 *   A person with a file of many plots can look every one up with one press, and watch a table
 *   fill in as each answers, instead of picking plots one by one. Any row opens that plot's full
 *   result, and every looked-up plot can be printed as its own evidence sheet.
 *
 * SUMMARY
 *
 *   - "Look up every plot", for a file of 2 to 100 plots; a larger file is told to go one by one.
 *   - Each row shows what GFC2020 and Hansen say, or why the plot was not looked up, with a count
 *     of the plots that have an answer and a Stop button while it runs.
 *   - A plot not looked up has "Try again"; "Print all evidence sheets" prints one page per plot.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   PlotQueue
 *     The pacing and retries are lib/plot-queue.ts's. The pacer lives in a ref, so a single
 *     plot's "Try again" keeps the same two-second spacing as the run. No server route is added:
 *     each plot goes to /api/lookup as any lookup does.
 *   The print-all sheets
 *     Rendered hidden by globals.css, one PlotResult or SpotResult per answered plot, each on its
 *     own page with the sheet's title, time and method, and marked for print by the same
 *     PrintSheet button as a single sheet.
 *
 * → ../lib/plot-queue.ts, ./PlotLookup.tsx, ./SpotResult.tsx, ./EvidenceSheet.tsx
 * → ../../scripts/plot-queue.test.mjs, ../../scripts/file-check-browser.mjs
 */
import { FILLED, FRAME, GREY, LINK } from "@/components/ui";
import { memo, useEffect, useRef, useState } from "react";
import { NotAvailable } from "@/components/NotAvailable";
import { PlotResult } from "@/components/PlotLookup";
import { SpotResult } from "@/components/SpotResult";
import { PrintSheet } from "@/components/EvidenceSheet";
import { SearchIcon, StopIcon } from "@/components/icons";
import { post } from "@/lib/send";
import { resultLabels } from "@/lib/labels";
import type { LookupAnswer, PlotAnswer } from "@/lib/lookup";
import { MAX_QUEUE_PLOTS, requestFor, runQueue, type Outcome, type Pacer, type Reply } from "@/lib/plot-queue";
import {
  LOOK_UP_EVERY_PLOT,
  NOT_AVAILABLE,
  NOT_LOOKED_UP,
  NOT_SENT,
  OPEN_RESULT,
  POINT_NOT_HANSEN,
  PRINT_ALL_SHEETS,
  QUEUE_PACE,
  STOP,
  TRY_AGAIN,
  WAITING,
  plotLabel,
  queueCount,
  queueForest,
  queueLoss,
  tooManyForQueue,
} from "@/lib/wording";


/* One for the page, so two tables, or a run and a retry, never send faster than the limit together (P4R-2). */
const PAGE_PACER: Pacer = { nextStart: 0 };

type Row = Outcome;

/* The one request helper every lookup uses (P4R-6). A request that never left throws, which the
 * queue counts as a timed-out try. */
async function lookup(request: Record<string, unknown>, signal: AbortSignal): Promise<Reply> {
  const { ok, status, body } = await post("/api/lookup", request, signal);
  /* A good status with no answer in it is no answer: the row says so and can be tried again (review CR4-5). */
  const answer = !!body && typeof body === "object" && ("point" in body || "gfc2020" in body);
  return { status: ok && !answer ? 502 : status, body };
}

const nameOf = (plot: unknown) => {
  const p = (plot as { properties?: Record<string, unknown> })?.properties ?? {};
  const name = [p.ProductionPlace, p.name, p.ProducerName].find((v) => typeof v === "string" && v.trim());
  return typeof name === "string" ? name : null;
};

/* The two map lines of a row, said short; the full result is one click away. */
function Lines({ body }: { body: unknown }) {
  if (body && typeof body === "object" && "point" in body) {
    const spot = body as LookupAnswer;
    return (
      <>
        <td className="py-1 pr-3">{spot.value === NOT_AVAILABLE ? <NotAvailable /> : resultLabels({ spot: spot.value }).gfc2020.text}</td>
        <td className="py-1 pr-3 text-muted">{POINT_NOT_HANSEN}</td>
      </>
    );
  }
  const { gfc2020, hansen } = body as PlotAnswer;
  return (
    <>
      <td className="py-1 pr-3">
        {gfc2020.value === NOT_AVAILABLE || gfc2020.value.notCovered >= 1 ? <NotAvailable /> : queueForest(gfc2020.value)}
      </td>
      <td className="py-1 pr-3">
        {hansen.value === NOT_AVAILABLE || hansen.value.notCovered >= 1 ? (
          <NotAvailable />
        ) : (
          queueLoss(hansen.value.years.reduce((sum, y) => sum + y.hectares, 0), hansen.value.notCovered)
        )}
      </td>
    </>
  );
}

/* Memoised by hand though the React Compiler compiles this file: the hidden print copies would
 * otherwise all redraw each time one more row answers (review CR4-9), and this keeps that true
 * whatever a later compiler does (owner, 2026-12-13, plan 13 Q6; review P13-D5). */
const Full = memo(function Full({ plot, row }: { plot: unknown; row: Row & { state: "answered" } }) {
  const request = requestFor(plot) ?? {};
  return "point" in (row.body as object) ? (
    <SpotResult answer={row.body as LookupAnswer} sheetName={nameOf(plot)} />
  ) : (
    <PlotResult answer={row.body as PlotAnswer} place={request} />
  );
});

export function PlotQueue({ plots, primary = false }: { plots: unknown[]; primary?: boolean }) {
  const [rows, setRows] = useState<(Row | null)[]>([]);
  const [running, setRunning] = useState(false);
  const [open, setOpen] = useState<number | null>(null);
  const stop = useRef(false);
  const sheets = useRef<HTMLDivElement>(null);
  /* A table that goes away, such as when another file is checked, stops its run (P4R-2). */
  useEffect(
    () => () => {
      stop.current = true;
    },
    [],
  );

  if (plots.length < 2) return null;
  if (plots.length > MAX_QUEUE_PLOTS) return <p className="text-13">{tooManyForQueue(plots.length, MAX_QUEUE_PLOTS)}</p>;

  async function go(indexes: number[]) {
    stop.current = false;
    setRunning(true);
    await runQueue({
      plots: indexes.map((i) => plots[i]),
      send: lookup,
      /* Stop marks every plot still to go "not looked up"; a row that already holds an answer keeps it (review RV4-6). */
      onOutcome: (k, outcome) =>
        setRows((now) =>
          outcome.state === "not-looked-up" && now[indexes[k]]?.state === "answered" ? now : Object.assign([...now], { [indexes[k]]: outcome }),
        ),
      stopped: () => stop.current,
      pacer: PAGE_PACER,
    });
    setRunning(false);
  }

  const answered = rows.flatMap((r, i) => (r?.state === "answered" ? [{ row: r, i }] : []));

  return (
    <section data-plot-queue className="flex flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" data-queue-start disabled={running} onClick={() => go(plots.map((_, i) => i))} className={primary ? FILLED : GREY}>
          <SearchIcon />{LOOK_UP_EVERY_PLOT}
        </button>
        {running && (
          <button type="button" data-queue-stop onClick={() => (stop.current = true)} className={GREY}>
            <StopIcon />{STOP}
          </button>
        )}
        {rows.length > 0 && <p data-queue-count className="text-13">{queueCount(answered.length, plots.length)}</p>}
        {answered.length > 0 && !running && (
          <span data-print-all>
            <PrintSheet target={sheets} label={PRINT_ALL_SHEETS} />
          </span>
        )}
      </div>
      <p className="text-13 text-muted">{QUEUE_PACE}</p>
      {rows.length > 0 && (
        <div tabIndex={0} role="region" aria-label="Every plot's lookup" className={FRAME}>
        <table className="w-full text-13">
          <thead className="sticky top-0 bg-surface">
            <tr className="text-left text-muted">
              <th className="py-1 pr-3 font-normal">Plot</th>
              <th className="py-1 pr-3 font-normal">GFC2020</th>
              <th className="py-1 pr-3 font-normal">Hansen tree cover loss</th>
              <th className="py-1 font-normal" />
            </tr>
          </thead>
          <tbody>
            {plots.map((plot, i) => {
              const row = rows[i];
              return (
                <tr key={i} data-queue-row={row?.state ?? "waiting"} className="border-t border-line align-top">
                  <th className="py-1 pr-3 text-left font-medium [overflow-wrap:anywhere]">{plotLabel(nameOf(plot), i)}</th>
                  {row?.state === "answered" ? (
                    <Lines body={row.body} />
                  ) : (
                    <td colSpan={2} className="py-1 pr-3">
                      {!row ? WAITING : row.state === "refused" ? row.error : row.state === "not-sent" ? NOT_SENT : NOT_LOOKED_UP}
                    </td>
                  )}
                  <td className="py-1">
                    {row?.state === "answered" && (
                      <button type="button" onClick={() => setOpen(i)} className={LINK}>
                        {OPEN_RESULT}
                      </button>
                    )}
                    {row?.state === "not-looked-up" && !running && (
                      <button type="button" onClick={() => go([i])} className={LINK}>
                        {TRY_AGAIN}
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        </div>
      )}
      {open !== null && rows[open]?.state === "answered" && <Full key={open} plot={plots[open]} row={rows[open] as Row & { state: "answered" }} />}
      <div ref={sheets} data-all-sheets>
        {answered.map(({ row, i }) => (
          <div key={i} className="break-after-page">
            <Full plot={plots[i]} row={row as Row & { state: "answered" }} />
          </div>
        ))}
      </div>
    </section>
  );
}

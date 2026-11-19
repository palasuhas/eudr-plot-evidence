"use client";

/**
 * PURPOSE
 *
 *   The form for one coordinate, and the answer under it: what JRC's 2020 forest map labels that
 *   spot, the map named with its version and year, and a reminder that one spot is not a plot.
 *
 * SUMMARY
 *
 *   - Sends only the two numbers typed; the server checks them and reads the map. The numbers
 *     stay in their boxes afterwards, and the map zooms to the spot and pins it (SPOT-1, SPOT-2).
 *   - A slow answer shows "Looking up…" from 0.4 s and counts the seconds from 3 s.
 *   - A refusal is shown in the server's own words. A lookup that never left, or that the server
 *     could not answer, says which.
 *   - A spot the map has no value for reads "Not available".
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Every figure shown comes from the server's answer or the source constant, never typed here.
 *   LookupAnswer is imported as a type only, so none of the server's code reaches the browser.
 *   The inputs are text with a decimal keyboard, since the server is the one that parses them.
 *
 * → ../lib/lookup.ts, ../lib/wording.ts, ./Waiting.tsx
 * → ../../scripts/lookup-browser.mjs
 */
import { FIELD, LABEL, LINK, STATUS, STRIP, TILE, TILES } from "@/components/ui";
import { TreeIcon } from "@/components/icons";
import { LookUp, ResultPane, keepTyped, useWorkspace } from "@/components/Workspace";
import { useRef, useState } from "react";
import { PrintSheet, SheetFooter, SheetHeader } from "@/components/EvidenceSheet";
import { useWaiting } from "@/components/Waiting";
import { NotAvailable } from "@/components/NotAvailable";
import { ResultLabel } from "@/components/ResultLabel";
import { resultLabels } from "@/lib/labels";
import type { LookupAnswer } from "@/lib/lookup";
import { send } from "@/lib/send";
import { GFC2020_WORDS, NOT_AVAILABLE, ONE_SPOT_ONLY } from "@/lib/wording";


export function PointLookup() {
  const { way, ask, setSpot } = useWorkspace();
  const { since, run } = useWaiting();
  const [answer, setAnswer] = useState<LookupAnswer | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(form: FormData) {
    setError(null);
    const claim = ask();
    await run(async () => {
      const sent = await send<LookupAnswer>("/api/lookup", {
        latitude: form.get("latitude"),
        longitude: form.get("longitude"),
      });
      setAnswer("answer" in sent ? sent.answer : null);
      setError("error" in sent ? sent.error : null);
      /* A refused spot takes its pin off the map with its result (review PR19-1). */
      setSpot("answer" in sent ? sent.answer.point : null);
      if ("answer" in sent) claim("spot");
    });
  }

  return (
    <div className="contents">
      <form hidden={way !== "spot"} onSubmit={(event) => keepTyped(event, submit)} className={STRIP}>
        <label className={LABEL}>
          Latitude
          <input name="latitude" inputMode="decimal" autoComplete="off" required placeholder="-4.5" className={FIELD} />
        </label>
        <label className={LABEL}>
          Longitude
          <input name="longitude" inputMode="decimal" autoComplete="off" required placeholder="-64.0" className={FIELD} />
        </label>
        <div className="ml-auto">
          <LookUp since={since} />
        </div>
      </form>

      {way === "spot" && error && (
        <p role="alert" className={STATUS}>
          {error}
        </p>
      )}

      <ResultPane id="spot">{answer && <SpotResult answer={answer} />}</ResultPane>
    </div>
  );
}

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
      <p className="text-17 font-medium">
        {answer.value === NOT_AVAILABLE ? (
          <>
            <NotAvailable />: the map has no value for this spot.
          </>
        ) : (
          GFC2020_WORDS[answer.value]
        )}
      </p>
      <p data-source className="text-13">
        Source:{" "}
        <a href={answer.source.link} className={LINK} target="_blank" rel="noreferrer">
          {answer.source.name}
        </a>
        , version {answer.source.version}, map year {answer.source.date}. © European Union, CC BY 4.0.
      </p>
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

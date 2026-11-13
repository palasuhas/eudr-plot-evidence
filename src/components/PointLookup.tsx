"use client";

/**
 * PURPOSE
 *
 *   The form for one coordinate, and the answer under it: what JRC's 2020 forest map labels that
 *   spot, the map named with its version and year, and a reminder that one spot is not a plot.
 *
 * SUMMARY
 *
 *   - Sends only the two numbers typed; the server checks them and reads the map.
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
import { useState } from "react";
import { Busy, useWaiting } from "@/components/Waiting";
import { NotAvailable } from "@/components/NotAvailable";
import type { LookupAnswer } from "@/lib/lookup";
import {
  GFC2020_WORDS,
  LOOKUP_NOT_SENT,
  NOT_AVAILABLE,
  ONE_SPOT_ONLY,
  SERVER_DID_NOT_ANSWER,
} from "@/lib/wording";

const FIELD = "w-full rounded-md border border-line bg-raised px-3 py-2";

export function PointLookup() {
  const { since, run } = useWaiting();
  const [answer, setAnswer] = useState<LookupAnswer | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(form: FormData) {
    setError(null);
    await run(async () => {
      const failed = (message: string) => {
        setAnswer(null);
        setError(message);
      };
      let response: Response;
      try {
        response = await fetch("/api/lookup", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ latitude: form.get("latitude"), longitude: form.get("longitude") }),
        });
      } catch {
        return failed(LOOKUP_NOT_SENT);
      }
      // A platform error page (a timeout, say) is not JSON: that is the server not answering.
      const body = await response.json().catch(() => null);
      if (!response.ok || !body) return failed(body?.error ?? SERVER_DID_NOT_ANSWER);
      setAnswer(body);
    });
  }

  return (
    <div className="mt-6 flex flex-col gap-4">
      <form action={submit} className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <label className="flex flex-col gap-1">
          <span className="text-sm text-muted">Latitude</span>
          <input name="latitude" inputMode="decimal" autoComplete="off" required placeholder="-4.5" className={FIELD} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm text-muted">Longitude</span>
          <input name="longitude" inputMode="decimal" autoComplete="off" required placeholder="-64.0" className={FIELD} />
        </label>
        <button type="submit" disabled={since !== null} className="rounded-md bg-overlay px-4 py-2 font-medium">
          <Busy since={since} idle="Look up" busy="Looking up…" />
        </button>
      </form>

      {error && (
        <p role="alert" className="rounded-md border border-line bg-raised px-3 py-2">
          {error}
        </p>
      )}

      {answer && (
        <section aria-live="polite" data-answer className="flex flex-col gap-2 rounded-md border border-line bg-raised p-4">
          <p className="text-sm text-muted">
            At latitude {answer.point.latitude}, longitude {answer.point.longitude}
          </p>
          <p className="text-lg font-medium">
            {answer.value === NOT_AVAILABLE ? (
              <>
                <NotAvailable />: the map has no value for this spot.
              </>
            ) : (
              GFC2020_WORDS[answer.value]
            )}
          </p>
          <p data-source className="text-sm">
            Source:{" "}
            <a href={answer.source.link} className="underline" target="_blank" rel="noreferrer">
              {answer.source.name}
            </a>
            , version {answer.source.version}, map year {answer.source.date}. © European Union, CC BY 4.0.
          </p>
          <p className="text-sm text-muted">{ONE_SPOT_ONLY}</p>
        </section>
      )}
    </div>
  );
}

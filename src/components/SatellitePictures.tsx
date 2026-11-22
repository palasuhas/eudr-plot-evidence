"use client";

/**
 * PURPOSE
 *
 *   A button that shows two satellite pictures of the plot's surroundings, one from late 2020 and
 *   one recent, each with its date, the cloud cover Copernicus reports and the source. Nothing is
 *   asked of Copernicus until the button is pressed, since each picture spends a free allowance.
 *
 * SUMMARY
 *
 *   - Sends the place it is given, as the lookup sends it; the server checks it again.
 *   - A picture Copernicus could not give reads "Not available"; the other one still shows.
 *   - On the lookup, pressing it widens the result to about two thirds of the page (plan 10,
 *     P10D-13; owner, 2026-11-22); on a saved
 *     plot or a phone nothing moves.
 *   - A refusal is shown in the server's own words. A request that never left, or that the
 *     server could not answer, says which.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Picture, Pictures
 *     The answer's shape lives here, not beside the Copernicus reader: scripts/secrets.test.mjs
 *     fails if a browser file imports that reader in any way, a type-only import included. The
 *     reader imports these types instead, which are erased before anything runs.
 *   Placed by PlotResult in PlotLookup.tsx, under each plot's result.
 *   The image is a data: URL, which the CSP's img-src already allows.
 *
 * → ../lib/sources/sentinel2.ts, ../lib/pictures.ts, ../lib/wording.ts
 */
import { ERROR, GREY, LINK } from "@/components/ui";
import { useState } from "react";
import { Busy, useWaiting } from "@/components/Waiting";
import { NotAvailable } from "@/components/NotAvailable";
import type { PlaceSent } from "@/components/PlotLookup";
import { Source } from "@/components/Source";
import { useWorkspace } from "@/components/Workspace";
import { send } from "@/lib/send";
import {
  BEFORE_PICTURE,
  NOT_AVAILABLE,
  PICTURE_WORDS,
  PICTURES_BUSY,
  RECENT_PICTURE,
  SHOW_PICTURES,
  cloudSentence,
  pictureAlt,
} from "@/lib/wording";

export type Picture = { image: string; date: string; cloudCover: number } | typeof NOT_AVAILABLE;
export type Pictures = {
  before: Picture;
  recent: Picture;
  source: { name: string; link: string; licence: string; terms: string };
};

export function SatellitePictures({ place }: { place: PlaceSent }) {
  const { since, run } = useWaiting();
  const [answer, setAnswer] = useState<Pictures | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { setExpanded } = useWorkspace();

  async function show() {
    /* On the lookup the result widens first, to about two thirds of the page, so the pictures
     * have room (plan 10, P10D-13; owner, 2026-11-22). */
    setExpanded("wide");
    setError(null);
    await run(async () => {
      const sent = await send<Pictures>("/api/pictures", place);
      setAnswer("answer" in sent ? sent.answer : null);
      setError("error" in sent ? sent.error : null);
    });
  }

  return (
    <div data-satellite-control className="flex flex-col gap-3">
      <button type="button" onClick={show} disabled={since !== null} className={`${GREY} self-start`}>
        <Busy since={since} idle={SHOW_PICTURES} busy={PICTURES_BUSY} />
      </button>

      {error && (
        <p role="alert" className={ERROR}>
          {error}
        </p>
      )}

      {answer && (
        <section aria-live="polite" data-pictures className="flex animate-rise flex-col gap-3 rounded-control border border-line bg-surface p-4">
          <p className="text-13 text-muted">{PICTURE_WORDS}</p>
          <div className="grid gap-4 sm:grid-cols-2">
            {([
              [BEFORE_PICTURE, answer.before],
              [RECENT_PICTURE, answer.recent],
            ] as const).map(([label, picture]) => (
              <figure key={label} className="flex flex-col gap-1">
                <figcaption className="font-medium">{label}</figcaption>
                {picture === NOT_AVAILABLE ? (
                  <p>
                    <NotAvailable />
                  </p>
                ) : (
                  <>
                    {/* eslint-disable-next-line @next/next/no-img-element -- a data: URL from our own server; next/image adds nothing here */}
                    <img src={picture.image} alt={pictureAlt(picture.date)} className="w-full rounded-control" />
                    <p className="text-13">{picture.date}</p>
                    <p className="text-13 text-muted">{cloudSentence(picture.cloudCover)}</p>
                  </>
                )}
              </figure>
            ))}
          </div>
          <Source kind="sentinel" name={answer.source.name} link={answer.source.link}>
            <a href={answer.source.terms} className={LINK} target="_blank" rel="noreferrer">
              {answer.source.licence}
            </a>
            .
          </Source>
        </section>
      )}
    </div>
  );
}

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
 *   - On the lookup it has a tab of its own, with its button in it; on a saved plot the button is
 *     in the row of actions and the pictures open in the result.
 *   - A refusal is shown in the server's own words. A request that never left, or that the
 *     server could not answer, says which.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Picture, Pictures
 *     The answer's shape lives here, not beside the Copernicus reader: scripts/secrets.test.mjs
 *     fails if a browser file imports that reader in any way, a type-only import included. The
 *     reader imports these types instead, which are erased before anything runs.
 *   Placed by PlotResult in PlotLookup.tsx. `utilitiesHost` is the saved plot's row of actions
 *   (plan 12); left out, the button is drawn here.
 *   The image is a data: URL, which the CSP's img-src already allows.
 *
 * → ../lib/sources/sentinel2.ts, ../lib/pictures.ts, ../lib/wording.ts
 */
import { ERROR, FILLED, LINK } from "@/components/ui";
import { useState } from "react";
import { createPortal } from "react-dom";
import { ImageIcon } from "@/components/icons";
import { Tooltip } from "@/components/Tooltip";
import { Busy, useReveal, useWaiting } from "@/components/Waiting";
import { NotAvailable } from "@/components/NotAvailable";
import type { PlaceSent } from "@/components/PlotLookup";
import { Source } from "@/components/Source";
import { send } from "@/lib/send";
import {
  BEFORE_PICTURE,
  GET_PICTURES,
  NOT_AVAILABLE,
  PICTURE_WORDS,
  PICTURES_ASK,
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

/** `utilitiesHost`, where given, is where the button goes: the result's one row of actions, while the
 *  pictures stay in the result (owner, 2026-11-23, plan 12, P12-11). Null until that row is drawn;
 *  left out under the lookup's own tab. */
export function SatellitePictures({ place, utilitiesHost }: { place: PlaceSent; utilitiesHost?: HTMLElement | null }) {
  const { since, run } = useWaiting();
  const [answer, setAnswer] = useState<Pictures | null>(null);
  const [error, setError] = useState<string | null>(null);
  /* The pictures, or the reason there are none, scroll into view as they first arrive; pressed
   * again with the pictures showing, the result stays put (plan 12, P12-8). */
  const inTab = utilitiesHost === undefined;
  const complete = answer && answer.before !== NOT_AVAILABLE && answer.recent !== NOT_AVAILABLE;
  const arrival = useReveal<HTMLDivElement>(answer ? "pictures" : error);

  async function show() {
    if (since !== null) return;
    setError(null);
    await run(async () => {
      const sent = await send<Pictures>("/api/pictures", place);
      setAnswer("answer" in sent ? sent.answer : null);
      setError("error" in sent ? sent.error : null);
    });
  }

  /* In a narrow result its words step aside for the picture glyph, named by the tooltip and still
   * read aloud, so the row of actions keeps one line (./LookupWorkspace.module.css). */
  const button = (
    <Tooltip text={SHOW_PICTURES} className="contents">
      {/* Switched off by aria-disabled, not disabled, so the keyboard stays on it while it waits
        * (owner, 2026-11-23, review PR12-D2). */}
      <button type="button" data-show-pictures onClick={show} aria-disabled={since !== null || undefined} className={FILLED}>
        <ImageIcon /><span data-word><Busy since={since} idle={inTab ? GET_PICTURES : SHOW_PICTURES} busy={PICTURES_BUSY} /></span>
      </button>
    </Tooltip>
  );
  return (
    <div ref={arrival} className="flex flex-col gap-3">
      {utilitiesHost && createPortal(button, utilitiesHost)}
      {/* Under its own tab the button goes once both pictures are in, and stays to try again. */}
      {inTab && !complete && (
        <div className="flex flex-col items-start gap-3 print:hidden">
          {!answer && <p className="text-13 text-body">{PICTURES_ASK}</p>}
          {button}
        </div>
      )}

      {error && (
        <p role="alert" className={ERROR}>
          {error}
        </p>
      )}

      {answer && (
        <section aria-live="polite" data-pictures className={`flex animate-rise flex-col gap-3 ${inTab ? "" : "rounded-control border border-line bg-surface p-4"}`}>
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

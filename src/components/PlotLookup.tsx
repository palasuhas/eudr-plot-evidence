"use client";

/**
 * PURPOSE
 *
 *   Where a person gives S3 a plot, as a circle around a point or as a GeoJSON file pasted or
 *   uploaded, and reads what each public map shows about it. Every line names its map and says it
 *   is evidence for this plot; nothing on it is a verdict.
 *
 * SUMMARY
 *
 *   - Three ways in: a shape drawn on the map, a point with a radius in metres, or a GeoJSON
 *     file's text, which the map shows before it is sent. All three go through the same `lookUp`.
 *   - A file with several plots shows them as a list; picking one looks that plot up.
 *   - The result: the plot's size, what GFC2020 labels it, Hansen's tree cover loss per year, each
 *     with its source, and a button for satellite pictures that loads nothing until pressed.
 *   - A map that could not be reached says so on its own line; the others still show.
 *   - "Print evidence sheet" prints the result alone, with the outline, the lookup's date and time,
 *     and the method page's address (task 14).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The answer types are imported as types only, so no server code reaches the browser. Every
 *   figure is the server's, formatted here; every sentence is from lib/wording.ts. An uploaded file
 *   is read as text in the browser and sent as text: the server's geometry door parses it.
 *
 * → ../lib/lookup.ts, ../lib/wording.ts, ./SatellitePictures.tsx
 */
import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Busy, useWaiting } from "@/components/Waiting";
import { NotAvailable } from "@/components/NotAvailable";
import { SatellitePictures } from "@/components/SatellitePictures";
import { OutlineSketch, PrintSheet } from "@/components/EvidenceSheet";
import { Label, Source } from "@/components/Source";
import type { PlotAnswer, PlotChoices } from "@/lib/lookup";
import { send } from "@/lib/send";
import {
  HANSEN_PLOT_WORDS,
  NOT_AVAILABLE,
  NO_VALUE_FOR_PLOT,
  SHEET_METHOD,
  SHEET_NOTE,
  SHEET_TITLE,
  lookedUpAt,
  ONE_PLOT_PER_LOOKUP,
  WHOLE_FILE_POINTER,
  gfc2020PlotSentence,
  mapUnreachable,
  notCoveredSentence,
  plotSize,
} from "@/lib/wording";

/* MapLibre needs `window`, so the map is never rendered on the server. */
const PlotMap = dynamic(() => import("@/components/PlotMap"), { ssr: false });

const FIELD = "w-full rounded-md border border-line bg-raised px-3 py-2";
const BUTTON = "rounded-md bg-overlay px-4 py-2 font-medium";

/* What the page sends: a drawn shape, a circle or a file, unparsed. Not geometry.ts's Place,
 * which is what the server makes of it (review RV3-3). */
export type PlaceSent = Record<string, unknown>;

function Missing({ unreachable, map }: { unreachable: boolean; map: string }) {
  return (
    <p>
      <NotAvailable />: {unreachable ? mapUnreachable(map) : NO_VALUE_FOR_PLOT}
    </p>
  );
}

export function PlotResult({ answer, place, at }: { answer: PlotAnswer; place: PlaceSent; at: Date }) {
  const { gfc2020, hansen } = answer;
  const sheet = useRef<HTMLElement>(null);
  return (
    <section ref={sheet} aria-live="polite" data-plot-answer className="flex flex-col gap-4 rounded-md border border-line bg-raised p-4">
      {/* The evidence sheet's own header, on paper only (task 14). */}
      <header data-sheet-header className="hidden flex-col gap-2 print:flex">
        <h2 className="text-lg font-semibold">{SHEET_TITLE}</h2>
        {answer.plot.name && <p className="font-medium">{answer.plot.name}</p>}
        <OutlineSketch polygons={answer.plot.polygons} />
        <p className="text-sm">{lookedUpAt(at)}</p>
      </header>
      <p className="text-sm text-muted">
        {answer.plot.name ? `${answer.plot.name}. ` : ""}
        {plotSize(answer.plot.hectares)}
      </p>

      <div data-line="gfc2020" className="flex flex-col gap-1">
        <Label text={gfc2020.label} />
        {gfc2020.value === NOT_AVAILABLE ? (
          <Missing unreachable={gfc2020.unreachable} map={gfc2020.source.name} />
        ) : (
          <p className="font-medium">{gfc2020PlotSentence(gfc2020.value)}</p>
        )}
        <Source name={gfc2020.source.name} link={gfc2020.source.link} detail={`version ${gfc2020.source.version}, ${gfc2020.source.date}`}>© European Union, CC BY 4.0.</Source>
      </div>

      <div data-line="hansen" className="flex flex-col gap-2">
        <Label text={hansen.label} />
        {hansen.value === NOT_AVAILABLE ? (
          <Missing unreachable={hansen.unreachable} map={hansen.source.name} />
        ) : (
          <>
            <p className="text-sm">{HANSEN_PLOT_WORDS}</p>
            <table className="w-full max-w-sm text-sm tabular-nums">
              <thead>
                <tr className="text-left text-muted">
                  <th className="py-1 pr-3 font-medium">Year</th>
                  <th className="py-1 font-medium">Tree cover loss, hectares</th>
                </tr>
              </thead>
              <tbody>
                {hansen.value.years.map(({ year, hectares }) => (
                  <tr key={year} className="border-t border-line">
                    <td className="py-1 pr-3">{year}</td>
                    <td className="py-1">{hectares.toLocaleString("en")}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {hansen.value.notCovered > 0 && <p className="text-sm">{notCoveredSentence(hansen.value.notCovered)}</p>}
          </>
        )}
        <Source name={hansen.source.name} link={hansen.source.link} detail={`version ${hansen.source.version}, ${hansen.source.date}`}>Credit: Hansen/UMD/Google/USGS/NASA, CC BY 4.0.</Source>
      </div>

      <SatellitePictures place={place} />
      <PrintSheet target={sheet} />
      <footer data-sheet-footer className="hidden flex-col gap-1 text-sm print:flex">
        <p>{SHEET_NOTE}</p>
        <p>
          {SHEET_METHOD} <a href={new URL("/method", window.location.origin).href}>{new URL("/method", window.location.origin).href}</a>
        </p>
      </footer>
    </section>
  );
}

export function PlotLookup() {
  const { since, run } = useWaiting();
  const [answer, setAnswer] = useState<{ result: PlotAnswer; place: PlaceSent; at: Date } | null>(null);
  const [choices, setChoices] = useState<PlotChoices["choices"] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState("");

  async function lookUp(place: PlaceSent) {
    setError(null);
    await run(async () => {
      const sent = await send<PlotAnswer | PlotChoices>("/api/lookup", place);
      const body = "answer" in sent ? sent.answer : null;
      setError("error" in sent ? sent.error : null);
      setChoices(body && "choices" in body ? body.choices : null);
      setAnswer(body && !("choices" in body) ? { result: body, place, at: new Date() } : null);
    });
  }

  return (
    <div className="mt-6 flex flex-col gap-6">
      <PlotMap file={text} since={since} onLookUp={(geojson) => lookUp({ geojson })} />

      <form
        action={(form) =>
          lookUp({
            latitude: form.get("circle-latitude"),
            longitude: form.get("circle-longitude"),
            radiusMetres: form.get("circle-radius"),
          })
        }
        className="grid gap-3 sm:grid-cols-[1fr_1fr_1fr_auto] sm:items-end"
      >
        <label className="flex flex-col gap-1">
          <span className="text-sm text-muted">Latitude</span>
          <input name="circle-latitude" inputMode="decimal" autoComplete="off" required placeholder="-9.9" className={FIELD} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm text-muted">Longitude</span>
          <input name="circle-longitude" inputMode="decimal" autoComplete="off" required placeholder="-63.0" className={FIELD} />
        </label>
        <label className="flex flex-col gap-1">
          <span className="text-sm text-muted">Radius, metres</span>
          <input name="circle-radius" inputMode="decimal" autoComplete="off" required placeholder="300" className={FIELD} />
        </label>
        <button type="submit" disabled={since !== null} className={BUTTON}>
          <Busy since={since} idle="Look up circle" busy="Looking up…" />
        </button>
      </form>

      <form action={() => lookUp({ geojson: text })} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-sm text-muted">Or paste a GeoJSON file, or choose one</span>
          <textarea
            name="geojson"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            spellCheck={false}
            placeholder='{"type": "Polygon", "coordinates": [[[-63.0, -9.9], ...]]}'
            className={`${FIELD} font-mono text-sm`}
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="file"
            accept=".geojson,.json,application/geo+json,application/json"
            onChange={async (e) => setText((await e.target.files?.[0]?.text()) ?? "")}
            className="text-sm"
          />
          <button type="submit" disabled={since !== null || !text.trim()} className={BUTTON}>
            <Busy since={since} idle="Look up file" busy="Looking up…" />
          </button>
        </div>
      </form>

      {error && (
        <p role="alert" className="rounded-md border border-line bg-raised px-3 py-2">
          {error}
        </p>
      )}

      {choices && (
        <section data-choices className="flex flex-col gap-2 rounded-md border border-line bg-raised p-4">
          <p>{ONE_PLOT_PER_LOOKUP}</p>
          <p data-whole-file-pointer className="text-sm text-muted">{WHOLE_FILE_POINTER}</p>
          <ul className="flex flex-col gap-2">
            {choices.map((choice, i) => (
              <li key={i}>
                {choice.polygons ? (
                  <button
                    type="button"
                    disabled={since !== null}
                    onClick={() =>
                      lookUp({
                        geojson: {
                          type: "Feature",
                          properties: { name: choice.name },
                          geometry: { type: "MultiPolygon", coordinates: choice.polygons },
                        },
                      })
                    }
                    className="underline"
                  >
                    {choice.name ?? `Plot ${i + 1}`}: {plotSize(choice.hectares ?? 0)}
                  </button>
                ) : (
                  <span>
                    {choice.name ?? `Plot ${i + 1}`}: {choice.error}
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Keyed by the place, so a new plot never shows the last plot's pictures (wrap-up, P3R-2). */}
      {answer && <PlotResult key={JSON.stringify(answer.place)} answer={answer.result} place={answer.place} at={answer.at} />}
    </div>
  );
}

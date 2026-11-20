"use client";

/**
 * PURPOSE
 *
 *   Where a person gives Deforest Lens a plot, as a circle around a point or as a GeoJSON file pasted or
 *   uploaded, and reads what each public map shows about it. Every reading names its map, and
 *   the result is headed as evidence for this plot; nothing on it is a verdict.
 *
 * SUMMARY
 *
 *   - Three ways in: a shape drawn on the map, a point with a radius in metres, or a GeoJSON
 *     file's text, which the map shows before it is sent. All three go through the same `lookUp`.
 *   - A file with several plots shows them as a list; picking one looks that plot up.
 *   - Its map is the page's one map: a looked-up spot is zoomed to and pinned on it too, while the
 *     spot's result holds the pane (review SPOT-1).
 *   - The result: the plot's name and size, then one box for each map holding its figure, its
 *     label naming the map and a button for its source; under them what GFC2020 labels the plot
 *     and Hansen's tree cover loss per year, and a button for satellite pictures that loads
 *     nothing until pressed. Nothing is said twice on screen (owner, 2026-11-20).
 *   - A map that could not be reached says so on its own line; the others still show.
 *   - "Print evidence sheet" prints the result alone, with the outline, the date and time the
 *     server stamped on the lookup, and the method page's address (task 14).
 *   - Signed in, "Save this plot" keeps it under My plots (task 8, ./SavePlot.tsx), and "Sum up in
 *     words" asks the AI to put code's reading of the two maps into sentences, labelled
 *     AI-generated, which print on the evidence sheet too (task 18, ./AiText.tsx).
 *   - Laid out from the mockups of plan 6, task 4, and the owner's Mockup B (2026-11-20): drawing
 *     tools with their glyphs, the map inset as a panel, the looked-up plot outlined on it with
 *     its area, and the result as one box per map with its source's button in the corner.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The answer types are imported as types only, so no server code reaches the browser. Every
 *   figure is the server's, formatted here; every sentence is from lib/wording.ts. An uploaded file
 *   is read as text in the browser and sent as text: the server's geometry door parses it.
 *
 * → ../lib/lookup.ts, ../lib/wording.ts, ./SatellitePictures.tsx
 */
import { BARE, CHOSEN, ERROR, FIELD, FILLED, GREY_SM, LABEL, LINK, STATUS, STRIP, TABLE, TABLE_HEAD, TABLE_ROW, TD, TH, TILE, TILES } from "@/components/ui";
import { ChartIcon, CircleIcon, EraserIcon, FinishIcon, OutlineIcon, PanIcon, PointerIcon, TreeIcon, UndoIcon } from "@/components/icons";
import { useMemo, useRef, useState, type ReactNode } from "react";
import { Tooltip } from "@/components/Tooltip";
import { Note } from "@/components/Note";
import { LookUp, ResultPane, keepTyped, useWorkspace } from "@/components/Workspace";
import { MODES, type BoundaryEditor, type Corner, type Drawn, type Mode } from "@/components/PlotMap";
import dynamic from "next/dynamic";
import { useWaiting } from "@/components/Waiting";
import { NotAvailable } from "@/components/NotAvailable";
import { ResultLabel } from "@/components/ResultLabel";
import { resultLabels } from "@/lib/labels";
import { SatellitePictures } from "@/components/SatellitePictures";
import { SavePlot } from "@/components/SavePlot";
import { PlotChat } from "./PlotChat";
import { AiText } from "@/components/AiText";
import { OutlineSketch, PrintSheet, SheetFooter, SheetHeader } from "@/components/EvidenceSheet";
import { Source, TileHead } from "@/components/Source";
import styles from "./LookupWorkspace.module.css";
import type { PlotAnswer, PlotChoices } from "@/lib/lookup";
import { send } from "@/lib/send";
import {
  CLEAR_SHAPE,
  GFC2020_CREDIT,
  HANSEN_PLOT_WORDS,
  LABEL_PART_NOT_COVERED,
  LOOKING_UP,
  MAP_HINT,
  NOT_AVAILABLE,
  NO_VALUE_FOR_PLOT,
  SUM_UP,
  plotCategories,
  ONE_PLOT_PER_LOOKUP,
  WHOLE_FILE_POINTER,
  gfc2020PlotSentence,
  mapUnreachable,
  notCoveredSentence,
  percent,
  STRIP_HEADING,
  lossSince2021,
  plotArea,
  plotSize,
} from "@/lib/wording";

/* MapLibre needs `window`, so the map is never rendered on the server. */
const PlotMap = dynamic(() => import("@/components/PlotMap"), { ssr: false });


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

/* `head` sits under the plot's size (a saved result's date and version); `actions` above the print
 * button ("Save this plot", or a saved plot's own buttons). */
export function PlotResult({ answer, place, head, actions }: { answer: PlotAnswer; place: PlaceSent; head?: ReactNode; actions?: ReactNode }) {
  const { gfc2020, hansen } = answer;
  const labels = resultLabels({ plot: answer });
  const sheet = useRef<HTMLElement>(null);
  const measuredLoss = hansen.value !== NOT_AVAILABLE && hansen.value.notCovered < 1 ? hansen.value.years : [];
  const forestShare = gfc2020.value === NOT_AVAILABLE || gfc2020.value.notCovered >= 1 ? NOT_AVAILABLE : percent(gfc2020.value.forest);
  const loss = lossSince2021(hansen.value);
  return (
    <section ref={sheet} data-plot-answer className={`${TILES} ${styles.plotResult}`}>
      {/* The evidence sheet's own header, on paper only (task 14). */}
      <SheetHeader name={answer.plot.name} at={answer.at}>
        <OutlineSketch polygons={answer.plot.polygons} />
      </SheetHeader>
      <div className={styles.summaryStrip}>
        <h2>{STRIP_HEADING}</h2>
        {answer.plot.name && <p>{answer.plot.name}</p>}
        <small>{plotArea(answer.plot.hectares)}</small>
      </div>
      <p className={styles.plotSize}>
        {answer.plot.name ? `${answer.plot.name}. ` : ""}
        {plotSize(answer.plot.hectares)}
      </p>
      {head}

      {/* On screen each map's box is its figure, its label and, in the corner, its source's note.
        * The "evidence" line is read aloud and printed but not drawn, since the result's title
        * says it on screen (review R35-W2); the figure is the screen's own, since paper prints the
        * reading in words. Paper puts the source back under the reading
        * (./LookupWorkspace.module.css). */}
      <div data-line="gfc2020" className={TILE}>
        <div className="sr-only print:not-sr-only"><TileHead icon={<TreeIcon />} text={gfc2020.label} /></div>
        <div className={styles.kpi} data-unnamed={unnamed(labels.gfc2020.text) || undefined}>
          <strong className="print:hidden" data-unavailable={forestShare === NOT_AVAILABLE || undefined}>{forestShare}</strong>
          <ResultLabel label={labels.gfc2020} />
          <Source kind="gfc" name={gfc2020.source.name} link={gfc2020.source.link} detail={`version ${gfc2020.source.version}, ${gfc2020.source.date}`}>{GFC2020_CREDIT}</Source>
        </div>
        {gfc2020.value === NOT_AVAILABLE ? (
          <Missing unreachable={gfc2020.unreachable} map={gfc2020.source.name} />
        ) : (
          <p className="font-medium">{gfc2020PlotSentence(gfc2020.value)}</p>
        )}
      </div>

      <div data-line="hansen" className={TILE}>
        <div className="sr-only print:not-sr-only"><TileHead icon={<ChartIcon />} text={hansen.label} /></div>
        <div className={styles.kpi} data-unnamed={unnamed(labels.hansen.text) || undefined}>
          <strong className="print:hidden" data-unavailable={loss === NOT_AVAILABLE || undefined}>{loss}</strong>
          <ResultLabel label={labels.hansen} />
          <Source kind="hansen" name={hansen.source.name} link={hansen.source.link} detail={`version ${hansen.source.version}, ${hansen.source.date}`}>Credit: Hansen/UMD/Google/USGS/NASA, CC BY 4.0.</Source>
        </div>
        {hansen.value === NOT_AVAILABLE ? (
          <Missing unreachable={hansen.unreachable} map={hansen.source.name} />
        ) : (
          <>
            <p className="text-13">{HANSEN_PLOT_WORDS}</p>
            {measuredLoss.length > 0 && <table className={TABLE}>
              <caption className={styles.annualCaption}>Tree-cover loss by year</caption>
              <thead>
                <tr className={TABLE_HEAD}>
                  <th className={`${TH} text-left`}>Year</th>
                  <th className={`${TH} text-right`}>Tree cover loss, hectares</th>
                </tr>
              </thead>
              <tbody>
                {hansen.value.years.map(({ year, hectares }) => (
                  <tr key={year} className={TABLE_ROW}>
                    <td className={TD}>{year}</td>
                    <td className={`${TD} text-right`}>{hectares.toLocaleString("en")}</td>
                  </tr>
                ))}
              </tbody>
            </table>}
            {hansen.value.notCovered > 0 && <p className="text-13">{notCoveredSentence(hansen.value.notCovered)}</p>}
          </>
        )}
      </div>

      {/* Code's categories only: no coordinate, area, share or year leaves for the AI (task 18).
        * Keyed by the lookup's time, so the saved result's new lookup clears a summary of the
        * first one, while the save line keeps its "Saved" (RVF-W6). */}
      <AiText key={answer.at} job="summary" input={plotCategories(answer)} label={SUM_UP} />
      <SatellitePictures place={place} />
      {actions}
      <PrintSheet target={sheet} />
      <SheetFooter />
    </section>
  );
}

/* A label that does not name its map: the map gave no answer, or covers only part of the plot.
 * Its box then shows the source's short name, so two such boxes can be told apart (review R35-W1). */
const unnamed = (text: string) => text === NOT_AVAILABLE || text === LABEL_PART_NOT_COVERED;

/* A tool in use looks chosen, as every chosen thing does (review P5D-5); Paper and moss fills it
 * with the main buttons' colour instead (../app/palettes.css). */
const TOOL = `${GREY_SM} ${CHOSEN}`;
const TOOL_ICONS = { polygon: <OutlineIcon />, pan: <PanIcon />, circle: <CircleIcon />, select: <PointerIcon /> };
/* The mockup's thin upright rule between the tools, Clear and the note. */
const DIVIDER = <span aria-hidden="true" className="mx-1 h-5 w-px bg-line" />;

export function PlotLookup() {
  const { way, ask, owner, spot } = useWorkspace();
  const { since, run } = useWaiting();
  /* `n` counts lookups, so each new answer gets a fresh result card even for the same place, and an
   * earlier save line or AI summary never shows under it (DR3-3); a save keeps the same `n`. */
  const [answer, setAnswer] = useState<{ result: PlotAnswer; place: PlaceSent; n: number } | null>(null);
  const [mobileChatHost, setMobileChatHost] = useState<HTMLDivElement | null>(null);
  const lookups = useRef(0);
  const [choices, setChoices] = useState<PlotChoices["choices"] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [mode, setMode] = useState<Mode>("polygon");
  const editor = useRef<BoundaryEditor>(null);
  const [corners, setCorners] = useState<Corner[]>([]);
  const [canReopen, setCanReopen] = useState(false);
  const [drawn, setDrawn] = useState<Drawn | null>(null);
  /* Its status line shows while one of its ways is chosen. A plot picked from the list under Spot
   * or Country says its refusal in the pane, beside the list, so two refusals never share the
   * status line (review P5R-5, P5D-3). */
  const mine = way === "draw" || way === "circle" || way === "file";
  const hint = mode === "pan" ? "Drag to pan. Use the wheel or the zoom buttons to zoom."
    : mode === "circle" ? "Click the centre, then click the edge of the circle."
    : mode === "select" ? "Select the shape, then drag it or its handles to adjust it."
    : "Click each corner. Finish the boundary with the button or by clicking the first corner again.";

  const phoneHint = mode === "polygon" ? "Tap each corner. Tap the first or Finish boundary to finish."
    : mode === "circle" ? "Tap the centre, then the edge."
    : mode === "select" ? "Tap a shape to edit it."
    : "Drag to pan. Pinch or use the buttons to zoom.";

  function clearDrawing() {
    editor.current?.clear();
    setDrawn(null);
    setCanReopen(false);
    setCorners([]);
  }

  function undoCorner() {
    if (corners.length) {
      setCorners(corners.slice(0, -1));
    } else if (canReopen && drawn) {
      const ring = (drawn.coordinates as Corner[][])[0];
      setCorners(ring.slice(0, -2));
    }
    setMode("polygon");
  }

  /* Made once per answer, so the map zooms to the plot when it arrives and not on every redraw, and
   * drawn only while this plot's result holds the pane (wrap-up, M1). */
  const shown = owner === "plot" ? answer : null;
  const looked = useMemo(
    () => (shown ? {
      polygons: shown.result.plot.polygons,
      area: plotArea(shown.result.plot.hectares),
      name: shown.result.plot.name,
    } : null),
    [shown],
  );

  /* A failed pick keeps the list, so another plot can be picked; a failed new file clears it. */
  async function lookUp(place: PlaceSent, pick = false) {
    setError(null);
    const claim = ask();
    await run(async () => {
      const sent = await send<PlotAnswer | PlotChoices>("/api/lookup", place);
      const body = "answer" in sent ? sent.answer : null;
      setError("error" in sent ? sent.error : null);
      if (body || !pick) setChoices(body && "choices" in body ? body.choices : null);
      setAnswer(body && !("choices" in body) ? { result: body, place, n: ++lookups.current } : null);
      if (body) claim("plot");
    });
  }

  return (
    <div className="contents">
      <div hidden={way !== "draw"} className={`${STRIP} ${styles.drawStrip}`}>
        <div className="relative flex flex-wrap items-center gap-2" role="toolbar" aria-label="Drawing tools">
          {/* Mockup B's rule between the method box and the tools, only where the two share a row.
            * Hung outside the row, so the tools stay centred (review R33-W6). */}
          <span aria-hidden="true" className="absolute top-1/2 right-full mr-3 hidden h-5 w-px -translate-y-1/2 bg-line lg:block" />
          <div className={styles.modeTools}>
            {MODES.map(([name, label]) => (
              <Tooltip key={name} text={label}>
                <button type="button" aria-label={label} aria-pressed={mode === name} disabled={corners.length > 0 && (name === "circle" || name === "select")} onClick={() => setMode(name)} className={TOOL}>
                  {TOOL_ICONS[name]}<span className={styles.toolLabel}>{label}</span>
                </button>
              </Tooltip>
            ))}
          </div>
          {DIVIDER}
          <Tooltip text="Undo corner">
            <button type="button" aria-label="Undo corner" disabled={!corners.length && !canReopen} onClick={undoCorner} className={`${BARE} ${styles.clearTool}`}>
              <UndoIcon /><span className={styles.toolLabel}>Undo corner</span>
            </button>
          </Tooltip>
          <Tooltip text="Clear drawing">
            <button type="button" aria-label="Clear drawing" disabled={!drawn && !corners.length} onClick={clearDrawing} className={`${BARE} ${styles.clearTool}`}>
              <EraserIcon />
              <span className={styles.toolLabel}>{CLEAR_SHAPE}</span>
            </button>
          </Tooltip>
          {DIVIDER}
          <Note name="How to draw">{MAP_HINT}</Note>
        </div>
      </div>

      <form
        hidden={way !== "circle"}
        onSubmit={(event) => keepTyped(event, (form) =>
          lookUp({
            latitude: form.get("circle-latitude"),
            longitude: form.get("circle-longitude"),
            radiusMetres: form.get("circle-radius"),
          }),
        )}
        className={STRIP}
      >
        <label className={LABEL}>
          Latitude
          <input name="circle-latitude" inputMode="decimal" autoComplete="off" required placeholder="-9.9" className={FIELD} />
        </label>
        <label className={LABEL}>
          Longitude
          <input name="circle-longitude" inputMode="decimal" autoComplete="off" required placeholder="-63.0" className={FIELD} />
        </label>
        <label className={LABEL}>
          Radius, metres
          <input name="circle-radius" inputMode="decimal" autoComplete="off" required placeholder="300" className={FIELD} />
        </label>
        {way === "circle" && (
          <div className="ml-auto">
            <LookUp since={since} />
          </div>
        )}
      </form>

      <form hidden={way !== "file"} onSubmit={(event) => keepTyped(event, () => lookUp({ geojson: text }))} className={STRIP}>
        <label className={`${LABEL} min-w-0 flex-1`}>
          {/* A span, so the name can shorten with an ellipsis where the row is short and the
            * box for the file's text keeps its room (review R35-W4). */}
          <span>Or paste a GeoJSON file, or choose one</span>
          <textarea
            name="geojson"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={1}
            spellCheck={false}
            placeholder='{"type": "Polygon", "coordinates": [[[-63.0, -9.9], ...]]}'
            className={`${FIELD} font-mono`}
          />
        </label>
        <input
          type="file"
          aria-label="Choose a GeoJSON plot file to look up"
          accept=".geojson,.json,application/geo+json,application/json"
          onChange={async (e) => setText((await e.target.files?.[0]?.text()) ?? "")}
        />
        {way === "file" && (
          <div className="ml-auto">
            <LookUp since={since} disabled={!text.trim()} />
          </div>
        )}
      </form>

      {mine && error && (
        <p role="alert" className={STATUS}>
          {error}
        </p>
      )}

      <div hidden={way === "country"} className={`area-map relative min-h-80 overflow-hidden ${styles.map}`}>
        <PlotMap
          file={text}
          /* Only Draw draws: under any other way a click on the map starts nothing (review P5D-2). */
          mode={way === "draw" ? mode : "static"}
          editor={editor}
          corners={corners}
          onCorner={(corner) => setCorners((previous) => [...previous, corner])}
          onCancel={() => setCorners([])}
          onFinish={() => editor.current?.finish()}
          plot={looked}
          drawn={drawn}
          /* The spot's lookup has no map of its own: it shares this one (review SPOT-1). */
          spot={owner === "spot" ? spot : null}
          onDrawn={(shape, completed) => {
            setDrawn(shape);
            if (completed) {
              setCorners([]);
              setCanReopen(completed === "polygon");
              setMode("pan");
            } else if (!shape) {
              setCanReopen(false);
            }
          }}
        />
        {way === "draw" && (
          <div className={styles.drawFooter}>
            <div>
              <p role="status" className="font-medium">{drawn && !corners.length ? "Boundary ready" : `${corners.length} ${corners.length === 1 ? "corner" : "corners"} placed`}</p>
              <p data-draw-hint className="text-13 text-muted">
                <span className="md:hidden">{phoneHint}</span>
                <span className="hidden md:inline">{hint}</span>
              </p>
            </div>
            {(corners.length > 0 || (!drawn && mode === "polygon")) ? (
              <button type="button" disabled={corners.length < 3} onClick={() => editor.current?.finish()} className={FILLED}>
                <FinishIcon /> Finish boundary
              </button>
            ) : (
              <LookUp since={since} disabled={!drawn} onClick={() => drawn && lookUp({ geojson: drawn })} />
            )}
          </div>
        )}
      </div>

      {shown && !choices && (
        <PlotChat key={`${shown.n}/${shown.result.at}`} answer={shown.result} hidden={way === "country"} mobileHost={mobileChatHost} />
      )}
      <ResultPane id="plot">
        {choices ? (
          <section data-choices className="flex flex-col gap-2">
            <p>{ONE_PLOT_PER_LOOKUP}</p>
            <p data-whole-file-pointer className="text-13 text-muted">{WHOLE_FILE_POINTER}</p>
            {/* The strip's "Looking up…" is out of sight under Spot or Country (P5R-5). */}
            {since !== null && <p role="status" className="text-13 text-muted">{LOOKING_UP}</p>}
            {!mine && error && (
              <p role="alert" className={ERROR}>
                {error}
              </p>
            )}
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
                        }, true)
                      }
                      className={LINK}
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
        ) : (
          /* Keyed per lookup, so a new answer never shows the last one's pictures, save line or
           * summary (wrap-up, P3R-2; DR3-3). */
          answer && (
            <>
              <PlotResult
                key={answer.n}
                answer={answer.result}
                place={answer.place}
                actions={
                  <SavePlot
                    place={answer.place}
                    name={answer.result.plot.name}
                    /* The kept result replaces the first, so the screen shows what was saved (task 8). */
                    onSaved={(result) => setAnswer((now) => (now?.n === answer.n ? { ...now, result } : now))}
                  />
                }
              />
              <div ref={setMobileChatHost} className="md:hidden print:hidden" />
            </>
          )
        )}
      </ResultPane>
    </div>
  );
}

"use client";

/**
 * PURPOSE
 *
 *   Where a person gives Deforest Lens a place, as coordinates typed or pasted, as a file dropped
 *   or chosen, or as a shape drawn on the map, and reads what each public map shows about it.
 *   Every reading names its map, and the result is headed as evidence for this plot; nothing on
 *   it is a verdict.
 *
 * SUMMARY
 *
 *   - Three ways in (owner, 2026-11-21): coordinates, a file, or a shape drawn on the map. All
 *     three go through the same `lookUp`.
 *   - Coordinates and a file share one box. Code reads what is in it as it is typed and says
 *     under the box what it found: one location, a circle, a plot's corners or a GeoJSON file.
 *     "Look up" works only once something was read.
 *   - Where code cannot read the text, a signed-in person may press "Read with AI". The AI only
 *     points at the coordinates; code keeps a number only if it is written in the text, and the
 *     person sees what was read before looking it up.
 *   - The map is not on the start page. It comes with a result, or with Draw on map.
 *   - On the start page an empty box shows its example lightly, and Tab puts the example in so a
 *     visitor can try the app; a note with a Tab key says so, where there is a keyboard. The radius
 *     box steps ten metres with its up and down buttons or the arrow keys (owner, 2026-11-23).
 *   - A file with several plots shows them as a list; picking one looks that plot up.
 *   - A single location is zoomed to and pinned on the map, and its result holds the pane
 *     (review SPOT-1).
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
 *   read, code, pointed
 *     `code` is lib/read-place.ts's reading of the box. `pointed` holds the AI's pairs for one
 *     exact text, so editing the text drops them. `read` is code's reading, or the AI's where
 *     code had none; either way the place still goes through the server's own checks.
 *   The spot's answer
 *     /api/lookup answers a lone coordinate, a place with no file and no radius, with a spot's
 *     answer and anything else with a plot's, so `lookUp` tells them apart by what it sent
 *     (../lib/lookup.ts). The answer's own shape is tested too, so the types know a plot's answer
 *     from a spot's (review PR36 L10).
 *
 * → ../lib/lookup.ts, ../lib/read-place.ts, ../lib/wording.ts, ./SatellitePictures.tsx
 */
import { BARE, CHOSEN, ERROR, FIELD, FILLED, GREY_SM, LABEL, LINK, STRIP, TABLE, TABLE_HEAD, TABLE_ROW, TD, TH, TILE, TILES } from "@/components/ui";
import { ChartIcon, CircleIcon, EraserIcon, FinishIcon, OutlineIcon, PanIcon, PointerIcon, TabIcon, TreeIcon, UndoIcon } from "@/components/icons";
import { useId, useMemo, useRef, useState, type ReactNode } from "react";
import { Tooltip } from "@/components/Tooltip";
import { Note } from "@/components/Note";
import { LookUp, ResultPane, useWorkspace, type Way } from "@/components/Workspace";
import { SpotResult } from "@/components/SpotResult";
import { BINARY_FILE, LOCATE_TEXT_LIMIT, RADIUS_STEP, placeIn, readPlace, steppedRadius, type Pair } from "@/lib/read-place";
import { MODES, type BoundaryEditor, type Drawn, type Mode } from "@/components/PlotMap";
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
import type { LookupAnswer, PlotAnswer, PlotChoices } from "@/lib/lookup";
import { send } from "@/lib/send";
import {
  AI_READ_DONE,
  AI_TEXT_TOO_LONG,
  FILE_TOO_LARGE,
  READ_WITH_AI,
  SWAP_ORDER,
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
  FINISH_BOUNDARY,
  TAB_TO_TRY,
  radiusDown,
  radiusUp,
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
      <AiText key={answer.at} job="summary" input={plotCategories(answer)} label={SUM_UP} menu={false} />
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
 * with the logo's rose-to-sage wash instead (../app/palettes.css). */
const TOOL = `${GREY_SM} ${CHOSEN}`;
const TOOL_ICONS = { polygon: <OutlineIcon />, pan: <PanIcon />, circle: <CircleIcon />, select: <PointerIcon /> };
const TOOL_NAMES = Object.fromEntries(MODES) as Record<Mode, string>;
/* Two switches (owner, P10D-8): what the mouse does to the map and what is on it, then what the
 * next click draws. One tool is chosen across both. */
const SWITCHES: [string, Mode[]][] = [["What the mouse does", ["pan", "select"]], ["What to draw", ["polygon", "circle"]]];
/* The mockup's thin upright rule between the tools, Clear and the note. */
const DIVIDER = <span aria-hidden="true" className="mx-1 h-5 w-px bg-line" />;

const FILE_BYTES = 4 * 1024 * 1024;
const PLACEHOLDER = {
  coordinates: "e.g. -9.9, -63.0\nor the corners of a plot, one on each line:\n-9.900, -63.000\n-9.900, -62.991\n-9.909, -62.991",
  file: 'Drop a file here, or paste what it holds\n\n{"type": "Polygon", "coordinates": [[[-63.0, -9.9], ...]]}',
};
/* What Tab puts in an empty box on the start page, so a visitor can try the app at once (owner,
 * 2026-11-23): the placeholder's own plot, whole, as text code reads. */
const EXAMPLE = {
  coordinates: "-9.900, -63.000\n-9.900, -62.991\n-9.909, -62.991",
  file: '{"type": "Polygon", "coordinates": [[[-63.0, -9.9], [-62.991, -9.9], [-62.991, -9.909], [-63.0, -9.9]]]}',
};

export function PlotLookup() {
  const { way, start, ask, owner, spot, setSpot, setExpanded } = useWorkspace();
  const { since, run } = useWaiting();
  const [spotAnswer, setSpotAnswer] = useState<LookupAnswer | null>(null);
  /* Each way keeps its own text, so switching between them loses nothing typed. */
  const [texts, setTexts] = useState({ coordinates: "", file: "" });
  const [radius, setRadius] = useState("");
  /* The swap belongs to the text it was pressed for, so a new text is read afresh (review PR36 M5). */
  const [swapped, setSwapped] = useState<string | null>(null);
  const [pointed, setPointed] = useState<{ text: string; pairs: Pair[] } | null>(null);
  /* `n` counts lookups, so each new answer gets a fresh result card even for the same place, and an
   * earlier save line or AI summary never shows under it (DR3-3); a save keeps the same `n`. */
  const [answer, setAnswer] = useState<{ result: PlotAnswer; place: PlaceSent; n: number } | null>(null);
  const [chatHost, setChatHost] = useState<HTMLDivElement | null>(null);
  /* Where the opened chat goes on a desktop: a card of its own under the result's (review R42). */
  const [chatPanelHost, setChatPanelHost] = useState<HTMLDivElement | null>(null);
  const lookups = useRef(0);
  const [choices, setChoices] = useState<PlotChoices["choices"] | null>(null);
  /* A refusal belongs to the way it was given under, so it never shows under another way's box
   * (review PR36 M6). */
  const [refusal, setRefusal] = useState<{ way: Way; says: string } | null>(null);
  const [mode, setMode] = useState<Mode>("polygon");
  const editor = useRef<BoundaryEditor>(null);
  /* Corners placed on the outline still open, as the map's drawing tool counts them. */
  const [corners, setCorners] = useState(0);
  const [canReopen, setCanReopen] = useState(false);
  const [drawn, setDrawn] = useState<Drawn | null>(null);
  /* A shape half drawn on the map, such as a circle with only its centre, which Clear must reach. */
  const [drawing, setDrawing] = useState(false);
  /* The lookup whose outline Clear took off the map: the result stays in the pane, but the map
   * shows only what is drawn now (owner's report, plan 10 task 4). */
  const [clearedLookup, setClearedLookup] = useState(-1);
  const [mapMade, setMapMade] = useState(!start);
  if (!start && !mapMade) setMapMade(true);

  const typed = way !== "draw";
  const text = typed ? texts[way] : "";
  /* An empty box on the start page offers its example to Tab (owner, 2026-11-23). */
  const tryable = start && typed && !text;
  const tabNote = useId();
  const boxRadius = way === "coordinates" ? radius : "";
  const swap = swapped === text;
  const code = useMemo(() => readPlace(text, boxRadius, swap), [text, boxRadius, swap]);
  /* The AI's pairs are read by the same rules as code's, so they too may be swapped where both
   * orders fit (review PR36 M3). */
  const read = "place" in code || pointed?.text !== text ? code
    : placeIn(pointed.pairs.map((pair) => ({ pair, known: false })), boxRadius, swap);
  /* Under Draw the map still shows the file in the File box, as it did before the box moved, so
   * a person can paste a plot and then draw beside it. Under the other two ways the box's own
   * reading is already that (review PR36 L10). */
  const fileRead = useMemo(() => (typed ? null : readPlace(texts.file)), [typed, texts.file]);
  const onMap = fileRead ?? read;
  const error = refusal?.way === way ? refusal.says : null;
  const setError = (says: string | null) => setRefusal(says === null ? null : { way, says });
  /* A refusal belongs to the text it was about, so a change to the text takes it away. */
  function setText(value: string) {
    setTexts((now) => ({ ...now, [way]: value }));
    setError(null);
  }
  async function takeFile(file?: File) {
    if (!file) return;
    if (file.size > FILE_BYTES) return setError(FILE_TOO_LARGE);
    setText(await file.text());
  }

  /* Each hint names the tool it is for, as the switch shows it only as a glyph (review PR38-2). */
  const hint = mode === "pan" ? "Hand: drag to pan. Use the wheel or the zoom buttons to zoom."
    : mode === "circle" ? "Circle: click the centre, then click the edge of the circle."
    : mode === "select" ? "Pointer: drag the shape or its handles to adjust it."
    : "Outline: click each corner, then the tick to finish or the cross to discard. Backspace takes back a corner.";

  const phoneHint = mode === "polygon" ? "Outline: tap each corner, then the tick to finish."
    : mode === "circle" ? "Circle: tap the centre, then the edge."
    : mode === "select" ? "Pointer: drag the shape or its handles to adjust it."
    : "Hand: drag to pan. Pinch or use the buttons to zoom.";

  function clearDrawing() {
    editor.current?.clear();
    setDrawing(false);
    if (shown) setClearedLookup(shown.n);
    setDrawn(null);
    setCanReopen(false);
    setCorners(0);
  }

  /* The open outline's last corner, or with none open, the finished outline reopened without its
   * last corner (./PlotMap.tsx). */
  function undoCorner() {
    editor.current?.undo();
    setMode("polygon");
  }

  /* Made once per answer, so the map zooms to the plot when it arrives and not on every redraw, and
   * drawn only while this plot's result holds the pane (wrap-up, M1). */
  const shown = owner === "plot" ? answer : null;
  const outlined = shown && shown.n !== clearedLookup ? shown : null;
  const looked = useMemo(
    () => (outlined ? {
      polygons: outlined.result.plot.polygons,
      area: plotArea(outlined.result.plot.hectares),
      name: outlined.result.plot.name,
    } : null),
    [outlined],
  );

  /* A failed pick keeps the list, so another plot can be picked; a failed new file clears it. */
  async function lookUp(place: PlaceSent, pick = false) {
    setError(null);
    const { claim, latest } = ask();
    /* A lone coordinate is a spot; the server answers it with a spot's answer. */
    const spotAsked = !("geojson" in place) && !("radiusMetres" in place);
    await run(async () => {
      const sent = await send<PlotAnswer | PlotChoices | LookupAnswer>("/api/lookup", place);
      /* A newer lookup, or a way chosen since, has the page now: this answer changes nothing
       * (review PR36 M6). */
      if (!latest()) return;
      const body = "answer" in sent ? sent.answer : null;
      setError("error" in sent ? sent.error : null);
      if (spotAsked || (body && "point" in body)) {
        const found = body && "point" in body ? body : null;
        /* A refused spot takes its pin off the map with its result (review PR19-1). */
        setSpotAnswer(found);
        setSpot(found?.point ?? null);
        if (found) claim("spot");
        return;
      }
      if (body || !pick) setChoices(body && "choices" in body ? body.choices : null);
      setAnswer(body && !("choices" in body) ? { result: body, place, n: ++lookups.current } : null);
      if (body) claim("plot");
      /* A refusal takes the result away, so an expanded pane gives its room back (review T10R-2). */
      else setExpanded(false, false);
    });
  }

  return (
    <div className="contents">
      <div hidden={way !== "draw"} className={`${STRIP} ${styles.drawStrip}`}>
        {/* Mockup B's rule before the tools went with their centring: at the row's right end it
          * stood against the method box instead (owner, 2026-11-21, review PR38-5). */}
        <div className="relative flex flex-wrap items-center gap-2" role="toolbar" aria-label="Drawing tools">
          {/* Glyphs only: the tooltip names each, so words beside it said it twice (owner,
            * 2026-11-21). The name is still read aloud. While an outline is open, Circle and Pointer
            * wait for it to be finished or dropped. */}
          {SWITCHES.map(([group, tools]) => (
            <div key={group} role="group" aria-label={group} className={styles.modeTools}>
              {tools.map((name) => (
                <Tooltip key={name} text={TOOL_NAMES[name]}>
                  <button type="button" aria-label={TOOL_NAMES[name]} aria-pressed={mode === name} disabled={corners > 0 && (name === "circle" || name === "select")} onClick={() => setMode(name)} className={TOOL}>
                    {TOOL_ICONS[name]}
                  </button>
                </Tooltip>
              ))}
            </div>
          ))}
          {/* The whole toolbar sits at the row's right end; what acts on the drawing follows the
            * tools' switch, glyphs only, each named by its tooltip (owner, 2026-11-21). */}
          <div className={styles.drawActions}>
            <Tooltip text="Undo corner">
              <button type="button" aria-label="Undo corner" disabled={!corners && !canReopen} onClick={undoCorner} className={`${BARE} ${styles.clearTool}`}>
                <UndoIcon />
              </button>
            </Tooltip>
            <Tooltip text="Clear drawing">
              <button type="button" aria-label="Clear drawing" disabled={!drawn && !corners && !drawing && !looked} onClick={clearDrawing} className={`${BARE} ${styles.clearTool}`}>
                <EraserIcon />
              </button>
            </Tooltip>
            {DIVIDER}
            <Note name="How to draw">{MAP_HINT}</Note>
          </div>
        </div>
      </div>

      {/* One box for coordinates or a file. On the start page it is the page's card; beside a result
        * it is the strip above the map (./LookupWorkspace.module.css). A file may be dropped
        * anywhere on it. */}
      <form
        hidden={!typed}
        data-intake={way}
        onSubmit={(event) => {
          event.preventDefault();
          if (!("place" in read)) return;
          /* The map's code is fetched while the maps are read, so it is ready with the result. */
          void import("@/components/PlotMap");
          void lookUp(read.place);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault();
          void takeFile(event.dataTransfer.files[0]);
        }}
        className={`${STRIP} ${styles.intake}`}
      >
        <label className={`${LABEL} min-w-0 flex-1`}>
          {/* The box's name is read aloud and not drawn: its grey example stands in for it, as
            * Odyss's fields do (owner, 2026-11-21). */}
          <span>{way === "file" ? "Plot file" : "Coordinates"}</span>
          <textarea
            name={way === "file" ? "geojson" : "coordinates"}
            value={text}
            onChange={(e) => setText(e.target.value)}
            onKeyDown={(e) => {
              /* Tab in the empty start box puts the example in, once; a second Tab moves on. */
              if (!tryable || e.key !== "Tab" || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return;
              e.preventDefault();
              setText(EXAMPLE[way]);
            }}
            aria-describedby={tryable ? tabNote : undefined}
            rows={1}
            spellCheck={false}
            placeholder={typed ? PLACEHOLDER[way] : undefined}
            className={FIELD}
          />
        </label>
        {way === "coordinates" && (
          <label className={`${LABEL} ${styles.radius}`}>
            <span>Radius, metres</span>
            <input name="radius" inputMode="decimal" autoComplete="off" value={radius} onChange={(e) => setRadius(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key !== "ArrowUp" && e.key !== "ArrowDown") return;
                  e.preventDefault();
                  setRadius(steppedRadius(radius, e.key === "ArrowUp" ? 1 : -1));
                }}
                placeholder="Radius in metres (optional)" className={FIELD} />
            {/* Out of the Tab order: the arrow keys step the box itself, as a number box's do. */}
            <span className={styles.steps}>
                <button type="button" tabIndex={-1} aria-label={radiusUp(RADIUS_STEP)} data-radius-step="up" onClick={() => setRadius(steppedRadius(radius, 1))}>
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m18 15-6-6-6 6" /></svg>
                </button>
                <button type="button" tabIndex={-1} aria-label={radiusDown(RADIUS_STEP)} data-radius-step="down" onClick={() => setRadius(steppedRadius(radius, -1))}>
                  <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                </button>
            </span>
          </label>
        )}
        {tryable && (
          <p id={tabNote} data-tab-note className={styles.tabNote}>
            <kbd><TabIcon /> Tab</kbd> {TAB_TO_TRY}
          </p>
        )}
        {/* The app's grey button over the browser's own file input, as on the file check, rather
          * than the browser's unstyled control and its "No file chosen". */}
        {way === "file" && (
          <label className={`${GREY_SM} relative ${styles.filePick}`}>
            Choose file
            <input
              type="file"
              accept=".geojson,.json,.csv,.txt,application/geo+json,application/json,text/csv,text/plain"
              onChange={(e) => void takeFile(e.target.files?.[0])}
              className="absolute inset-0 cursor-pointer opacity-0"
            />
          </label>
        )}
        <div className="ml-auto">
          <LookUp since={since} disabled={!("place" in read)} />
        </div>
      </form>

      {/* What code read from the box, or why it could not, as it is typed; a refusal from the
        * server takes its place until the text changes. */}
      <div className={`area-status self-center ${styles.reading}`}>
        {error ? (
          <p role="alert" className={ERROR}>{error}</p>
        ) : typed && text.trim() !== "" && (
          <>
            {"place" in read ? (
              <p data-reading="read" className="text-13 text-body">
                {read.found}{" "}
                {read.swappable && (
                  <button type="button" onClick={() => setSwapped(swap ? null : text)} className={`${LINK} text-13`}>{SWAP_ORDER}</button>
                )}
              </p>
            ) : (
              <p data-reading="unread" className="text-13 text-muted">{read.unread}</p>
            )}
            {/* Offered only where code could not read the text, and asked only when pressed.
              * Keyed by the text, so an answer about one text never sits under another. */}
            {!("place" in code) && code.unread !== BINARY_FILE && (
              text.length > LOCATE_TEXT_LIMIT ? (
                <p className="text-13 text-muted">{AI_TEXT_TOO_LONG}</p>
              ) : (
                <AiText<{ pairs: Pair[] }>
                  key={text}
                  job="locate"
                  input={{ text }}
                  label={READ_WITH_AI}
                  onAnswer={({ pairs }) => setPointed({ text, pairs })}
                  filled={AI_READ_DONE}
                />
              )
            )}
          </>
        )}
      </div>

      {/* The start page shows no map: it is made when a result or Draw on map first needs it, then
        * kept and only hidden, so where a person panned and zoomed survives a trip to the start
        * page (owner, 2026-11-21, review PR36 L5). */}
      {mapMade && <div hidden={start} className={`area-map relative min-h-80 overflow-hidden ${styles.map}`}>
        {/* The drawing's count and hint sit above the map, where the tools are (owner, 2026-11-21),
          * and come before it for the keyboard and a screen reader. */}
        {way === "draw" && (
          <div className={styles.drawBar}>
            <div>
              <p role="status" className="font-medium">{drawn && !corners ? "Boundary ready" : `${corners} ${corners === 1 ? "corner" : "corners"} placed`}</p>
              <p data-draw-hint className="text-13 text-muted">
                <span className="md:hidden">{phoneHint}</span>
                <span className="hidden md:inline">{hint}</span>
              </p>
            </div>
          </div>
        )}
        <PlotMap
          file={"place" in onMap ? onMap.preview : ""}
          /* Only Draw draws: under any other way a click on the map starts nothing (review P5D-2). */
          mode={way === "draw" ? mode : "static"}
          editor={editor}
          onCorners={setCorners}
          plot={looked}
          drawn={drawn}
          /* The spot's lookup has no map of its own: it shares this one (review SPOT-1). */
          spot={owner === "spot" ? spot : null}
          onDrawing={setDrawing}
          onDrawn={(shape, completed) => {
            setDrawn(shape);
            if (completed) {
              setCanReopen(completed === "polygon");
              /* The pointer, so the shape can be reshaped at once (owner, P10D-8). */
              setMode("select");
            } else if (!shape) {
              setCanReopen(false);
            }
          }}
        />
        {/* Its one button below the map, centred, the next step after the map (owner, 2026-11-22,
          * plan 10 task 14): Finish boundary, then the Look up that takes its place (Q5). */}
        {way === "draw" && (
          <div className={styles.drawFoot}>
            {(corners > 0 || (!drawn && mode === "polygon")) ? (
              <button type="button" disabled={corners < 3} onClick={() => editor.current?.finish()} className={FILLED}>
                <FinishIcon /> {FINISH_BOUNDARY}
              </button>
            ) : (
              <LookUp since={since} disabled={!drawn} onClick={() => drawn && lookUp({ geojson: drawn })} />
            )}
          </div>
        )}
      </div>}

      <ResultPane id="spot">{spotAnswer && <SpotResult answer={spotAnswer} />}</ResultPane>
      {/* The chat is drawn under the result, behind its button (plan 10, task 9), but lives here, so
        * it outlasts the pane turning into the phone's sheet; a new reading starts a new one. */}
      {shown && !choices && (
        <PlotChat key={`${shown.n}/${shown.result.at}`} answer={shown.result} host={chatHost} panelHost={chatPanelHost} />
      )}
      <ResultPane id="plot" foot={setChatHost} beside={setChatPanelHost}>
        {choices ? (
          <section data-choices className="flex flex-col gap-2">
            <p>{ONE_PLOT_PER_LOOKUP}</p>
            <p data-whole-file-pointer className="text-13 text-muted">{WHOLE_FILE_POINTER}</p>
            {/* Said beside the list too, since the strip's button may be out of sight (P5R-5). */}
            {since !== null && <p role="status" className="text-13 text-muted">{LOOKING_UP}</p>}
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
          )
        )}
      </ResultPane>
    </div>
  );
}

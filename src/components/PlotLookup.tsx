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
 *   - Coordinates and a file share one compact box. Code reads it as it is typed; only errors
 *     need a message, and an ambiguous coordinate order can be swapped beside Look up.
 *   - Look up reads the box with code first. Only where code finds no coordinates at all, a line
 *     under the box says Look up will send its lines with numbers or directions to the AI (review
 *     of PR #50, H1; plan 13); the AI then
 *     points at the coordinates, after sign-in if needed, with the text kept, and the person checks
 *     them before any map is searched.
 *   - The map is not on the start page. It comes with a result, or with Draw on map.
 *   - On the start page an empty box shows its example lightly, and Tab puts the example in so a
 *     visitor can try the app; the instruction above the box names the shortcut. The radius
 *     box names its default, 0 for the exact point, and steps ten metres with its − and + buttons
 *     or the arrow keys (owner, 2026-12-24).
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
 *   - On the lookup page the result is one box of four tabs, Overview, Loss by year, Satellite
 *     pictures and Ask, beside the map, and on a desktop the form is put away under a heading that
 *     says what was looked up (owner, 2026-12-24; ./ResultTabs.tsx, ./ResultHead.tsx).
 *   - Summarise is in the Overview; the AI model is picked under Ask, and
 *     Summarise uses that pick (owner, 2026-11-23, PR #52). Save plot opens a naming dialog for My plots. Sign-in preserves the requested action;
 *     summaries stay inside the printable evidence (plan 11, ./PlotConversation.tsx).
 *   - Laid out from the mockups of plan 6, task 4, and the owner's Mockup B (2026-11-20): drawing
 *     tools with their glyphs, the map inset as a panel, the looked-up plot outlined on it with
 *     its area, and the result as one box per map with its source's button in the corner.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The answer types are imported as types only, so no server code reaches the browser. Every
 *   figure is the server's, formatted here; every sentence is from lib/wording.ts. An uploaded file
 *   is read as text in the browser and sent as text: the server's geometry door parses it.
 *   useLookupIntake owns the input revision, extraction and confirmation.
 *   Code and AI readings both go through the server geometry checks.
 *   The spot's answer
 *     /api/lookup answers a lone coordinate, a place with no file and no radius, with a spot's
 *     answer and anything else with a plot's, so `lookUp` tells them apart by what it sent
 *     (../lib/lookup.ts). The answer's own shape is tested too, so the types know a plot's answer
 *     from a spot's (review PR36 L10).
 *
 * → ../lib/lookup.ts, ../lib/read-place.ts, ../lib/wording.ts, ./SatellitePictures.tsx
 */
import { BARE, CHOSEN, ERROR, FIELD, FILLED, GREY, LABEL, LINK, STRIP, TABLE, TABLE_HEAD, TABLE_ROW, TD, TH, TILE, TILES } from "@/components/ui";
import { ChartIcon, CircleIcon, EraserIcon, FinishIcon, MinimiseIcon, OutlineIcon, PlusIcon, SearchIcon, SwapIcon, TreeIcon, UndoIcon } from "@/components/icons";
import { Fragment, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Tooltip } from "@/components/Tooltip";
import { Note } from "@/components/Note";
import { LookUp, ResultPane, resultTitle, useNarrow, useWorkspace, type Way } from "@/components/Workspace";
import { ResultHead } from "@/components/ResultHead";
import { ResultTabs, type Tab } from "@/components/ResultTabs";
import { SpotResult } from "@/components/SpotResult";
import { BINARY_FILE, DEFAULT_RADIUS, RADIUS_STEP, readPlace, steppedRadius, swapPairs } from "@/lib/read-place";
import { MODES, type BoundaryEditor, type Drawn, type Mode } from "@/components/PlotMap";
import dynamic from "next/dynamic";
import { useWaiting } from "@/components/Waiting";
import { NotAvailable } from "@/components/NotAvailable";
import { ResultLabel } from "@/components/ResultLabel";
import { resultLabels } from "@/lib/labels";
import { SatellitePictures } from "@/components/SatellitePictures";
import { PlotFileButtons } from "./PlotFileButtons";
import { useLookupIntake } from "./useLookupIntake";
import { SavePlot } from "@/components/SavePlot";
import { PlotConversation } from "./PlotConversation";
import { OutlineSketch, PrintSheet, SheetFooter, SheetHeader } from "@/components/EvidenceSheet";
import { Source, TileHead } from "@/components/Source";
import styles from "./LookupWorkspace.module.css";
import type { LookupAnswer, PlotAnswer, PlotChoices } from "@/lib/lookup";
import { hectares, isTooLarge, type Polygon } from "@/lib/geometry";
import { send } from "@/lib/send";
import {
  CHANGE_LOCATION,
  CHANGE_PLOT,
  FILE_TOO_LARGE,
  SWAP_ORDER,
  GFC2020_CREDIT,
  HANSEN_PLOT_WORDS,
  LABEL_PART_NOT_COVERED,
  LOOKING_UP,
  MAP_HINT,
  NOT_AVAILABLE,
  NO_VALUE_FOR_PLOT,
  ONE_PLOT_PER_LOOKUP,
  WHOLE_FILE_POINTER,
  circleWords,
  gfc2020PlotSentence,
  mapUnreachable,
  notCoveredSentence,
  percent,
  lossSince2021,
  plotArea,
  plotSize,
  FINISH_BOUNDARY,
  radiusBox,
  radiusDown,
  radiusUp,
  AI_READING,
  AI_WILL_READ,
  CANCEL,
  CHECK_COORDINATES,
  CONFIRM_LOOK_UP,
  FILE_NOT_READ,
  SELECT_HINT,
} from "@/lib/wording";

/* MapLibre needs `window`, so the map is never rendered on the server. */
const PlotMap = dynamic(() => import("@/components/PlotMap"), { ssr: false });
/* Starts fetching the map's code on Look up, before the answer needs it. Outside the component: the
 * React Compiler cannot yet compile an import() inside one (owner, 2026-12-13, plan 13 Q3). */
const preloadMap = () => void import("@/components/PlotMap");


/* What the page sends: a drawn shape, a circle or a file, unparsed. Not geometry.ts's Place,
 * which is what the server makes of it (review RV3-3). */
export type PlaceSent = Record<string, unknown>;

function Missing({ unreachable, map, part }: { unreachable: boolean; map: string; part: string }) {
  return (
    <p data-part={part}>
      <NotAvailable />: {unreachable ? mapUnreachable(map) : NO_VALUE_FOR_PLOT}
    </p>
  );
}

/* What the heading over a plot's result says was looked up. */
function LookedUp({ result, place }: { result: PlotAnswer; place: PlaceSent }) {
  return [
    result.plot.name,
    plotArea(result.plot.hectares),
    "radiusMetres" in place && circleWords(place.latitude, place.longitude, place.radiusMetres),
  ].filter(Boolean).join(" · ");
}

/* `head` sits under the plot's size (a saved result's date and version). `tab` is the open tab on
 * the lookup page, which also hands in where the summary goes in its Overview and where Print goes,
 * as an icon in a phone's sheet (`glyph`). Without a tab, as on a saved plot and on paper, every
 * part shows, one under the other. A part says which tabs hold it in `data-part`, and the
 * stylesheet shows the open one's. */
export function PlotResult({ answer, place, head, tab, glyph = true, summarySlot, utilitiesHost }: { answer: PlotAnswer; place: PlaceSent; head?: ReactNode; tab?: Tab; glyph?: boolean; summarySlot?: (element: HTMLDivElement | null) => void; utilitiesHost?: HTMLElement | null }) {
  /* Satellite pictures and Print sit in the row of actions under the result (plan 12, P12-11):
   * a saved plot's page draws that row here and the host is its own. On the lookup page Print is in
   * the heading over the result and the pictures have a tab. */
  const [ownUtilitiesHost, setOwnUtilitiesHost] = useState<HTMLSpanElement | null>(null);
  const rowUtilitiesHost = tab ? utilitiesHost ?? null : ownUtilitiesHost;
  const { gfc2020, hansen } = answer;
  const labels = resultLabels({ plot: answer });
  const sheet = useRef<HTMLElement>(null);
  const measuredLoss = hansen.value !== NOT_AVAILABLE && hansen.value.notCovered < 1 ? hansen.value.years : [];
  const forestShare = gfc2020.value === NOT_AVAILABLE || gfc2020.value.notCovered >= 1 ? NOT_AVAILABLE : percent(gfc2020.value.forest);
  const loss = lossSince2021(hansen.value);
  const mostLoss = Math.max(...measuredLoss.map((year) => year.hectares));
  return (
    <section ref={sheet} data-plot-answer data-tab={tab} className={`${TILES} ${styles.plotResult}`}>
      {/* The evidence sheet's own header, on paper only (task 14). */}
      <SheetHeader name={answer.plot.name} at={answer.at}>
        <OutlineSketch polygons={answer.plot.polygons} />
      </SheetHeader>
      <div data-part="overview" className={styles.summaryStrip}>
        {answer.plot.name && <p>{answer.plot.name}</p>}
        <small>{plotArea(answer.plot.hectares)}</small>
      </div>
      {/* On screen the summary strip above says the size; paper says it here. */}
      <p className="hidden text-15 font-semibold text-ink print:block">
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
        <div data-part="overview" className={styles.kpi} data-unnamed={unnamed(labels.gfc2020.text) || undefined}>
          <strong className="print:hidden" data-unavailable={forestShare === NOT_AVAILABLE || undefined}>{forestShare}</strong>
          <ResultLabel label={labels.gfc2020} />
          <Source kind="gfc" name={gfc2020.source.name} link={gfc2020.source.link} detail={`version ${gfc2020.source.version}, ${gfc2020.source.date}`}>{GFC2020_CREDIT}</Source>
        </div>
        {gfc2020.value === NOT_AVAILABLE ? (
          <Missing part="overview" unreachable={gfc2020.unreachable} map={gfc2020.source.name} />
        ) : (
          <p data-part="overview" className="font-medium">{gfc2020PlotSentence(gfc2020.value)}</p>
        )}
      </div>

      <div data-line="hansen" className={TILE}>
        <div className="sr-only print:not-sr-only"><TileHead icon={<ChartIcon />} text={hansen.label} /></div>
        <div data-part="overview" className={styles.kpi} data-unnamed={unnamed(labels.hansen.text) || undefined}>
          <strong className="print:hidden" data-unavailable={loss === NOT_AVAILABLE || undefined}>{loss}</strong>
          <ResultLabel label={labels.hansen} />
          <Source kind="hansen" name={hansen.source.name} link={hansen.source.link} detail={`version ${hansen.source.version}, ${hansen.source.date}`}>Credit: Hansen/UMD/Google/USGS/NASA, CC BY 4.0.</Source>
        </div>
        {hansen.value === NOT_AVAILABLE ? (
          <Missing part="overview years" unreachable={hansen.unreachable} map={hansen.source.name} />
        ) : (
          <>
            <p data-part="overview years" className="text-13">{HANSEN_PLOT_WORDS}</p>
            {measuredLoss.length > 0 && <table data-part="years" className={TABLE}>
              <caption className="py-1 text-left text-13 font-semibold">Tree-cover loss by year</caption>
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
                    <td className={`${TD} text-right`}>
                      {/* A bar as long as the year's share of the worst year, on screen only; a
                        * year with no loss has none. */}
                      <span className="flex items-center justify-end gap-3">
                        <span aria-hidden="true" className="flex flex-1 print:hidden">
                          {hectares > 0 && <span data-bar className="h-3 min-w-0.5 rounded-tip bg-muted" style={{ width: `${(100 * hectares) / mostLoss}%` }} />}
                        </span>
                        <span className="min-w-12">{hectares.toLocaleString("en")}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>}
            {hansen.value.notCovered > 0 && <p data-part="overview years" className="text-13">{notCoveredSentence(hansen.value.notCovered)}</p>}
          </>
        )}
        {/* The figure's box, with its source, is in the Overview, so the yearly figures name it too. */}
        {tab && <div data-part="years" className="print:hidden"><Source kind="hansen" name={hansen.source.name} link={hansen.source.link} detail={`version ${hansen.source.version}, ${hansen.source.date}`}>Credit: Hansen/UMD/Google/USGS/NASA, CC BY 4.0.</Source></div>}
      </div>

      {/* The summary, the chat opener (./PlotConversation.tsx). On the lookup page they
        * live in PlotLookup and are only shown here, through the slot, so a resize that turns the
        * pane into the phone's sheet keeps them; a saved plot's page has no slot and draws them in place. */}
      {tab ? <div data-part="overview" data-summary-slot ref={summarySlot} /> : <PlotConversation answer={answer} utilitiesHost={setOwnUtilitiesHost} />}
      <div data-part="pictures" data-result-utilities className={styles.resultUtilities}><SatellitePictures place={place} utilitiesHost={tab ? undefined : rowUtilitiesHost} />{rowUtilitiesHost && createPortal(<PrintSheet target={sheet} glyph={glyph} short />, rowUtilitiesHost)}</div>
      <SheetFooter />
    </section>
  );
}

/* A label that does not name its map: the map gave no answer, or covers only part of the plot.
 * Its box then shows the source's short name, so two such boxes can be told apart (review R35-W1). */
const unnamed = (text: string) => text === NOT_AVAILABLE || text === LABEL_PART_NOT_COVERED;

/* A tool in use looks chosen, as every chosen thing does (review P5D-5); Paper and moss fills it
 * with the logo's rose-to-sage wash instead (../app/palettes.css). */
const TOOL = `${GREY} ${CHOSEN}`;
/** The radius box's − and + buttons, inside the box at the end of its row. */
const STEP =
  "grid h-[calc(var(--row)-8px)] w-[1.6rem] cursor-pointer place-items-center rounded-tip text-muted transition-colors " +
  "hover:bg-hover hover:text-ink active:bg-overlay pointer-coarse:size-(--control-standard)";
const TOOL_ICONS = { polygon: <OutlineIcon />, circle: <CircleIcon /> };
const TOOL_NAMES = Object.fromEntries(MODES) as Record<Mode, string>;
/* Two switches (owner, P10D-8): what the mouse does to the map and what is on it, then what the
 * next click draws. One tool is chosen across both. */
const SWITCHES: [string, ("polygon" | "circle")[]][] = [["What to draw", ["polygon", "circle"]]];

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

type Place = (element: HTMLSpanElement | null) => void;
const Places = ({ utilities, save }: { utilities: Place; save: Place }) => (
  <><span ref={utilities} data-utilities-slot className="contents" /><span ref={save} data-save-slot className="contents" /></>
);

export function PlotLookup() {
  const { way, start, ask, owner, setOwner, spot, setSpot, putAway, changing, setChanging } = useWorkspace();
  const narrow = useNarrow();
  const { since, run } = useWaiting();
  const [spotAnswer, setSpotAnswer] = useState<LookupAnswer | null>(null);
  /* Each way keeps its own text, so switching between them loses nothing typed. */
  const [texts, setTexts] = useState({ coordinates: "", file: "" });
  const fileRevision = useRef(0);
  const [fileRefusal, setFileRefusal] = useState<{ way: Way; says: string } | null>(null);
  const fileError = fileRefusal?.way === way ? fileRefusal.says : null;
  const setFileError = (says: string | null) => setFileRefusal(says ? { way, says } : null);
  useEffect(() => () => { fileRevision.current++; }, [way]);
  const [radius, setRadius] = useState("");
  /* `n` counts lookups, so each new answer gets a fresh result card even for the same place, and an
   * earlier save line or AI summary never shows under it (DR3-3); a save keeps the same `n`. */
  const [answer, setAnswer] = useState<{ result: PlotAnswer; place: PlaceSent; n: number } | null>(null);
  /* Where Print and Save draw their buttons: over the result, or in a phone's sheet. Each has its own
   * pair of places, since the heading and the sheet do not change over in one step: with a shared
   * pair the one leaving emptied what the other had just set, and both buttons vanished (PR88-R1). */
  const [headUtilities, setHeadUtilities] = useState<HTMLSpanElement | null>(null);
  const [headSave, setHeadSave] = useState<HTMLSpanElement | null>(null);
  const [sheetUtilities, setSheetUtilities] = useState<HTMLSpanElement | null>(null);
  const [sheetSave, setSheetSave] = useState<HTMLSpanElement | null>(null);
  const utilitiesHost = narrow ? sheetUtilities : headUtilities;
  const saveHost = narrow ? sheetSave : headSave;
  const [summaryHost, setSummaryHost] = useState<HTMLDivElement | null>(null);
  const [chatHost, setChatHost] = useState<HTMLDivElement | null>(null);
  /* The result's open tab, kept with its lookup, so a new result opens on its Overview. */
  const [picked, setPicked] = useState<{ n: number; tab: Tab }>({ n: 0, tab: "overview" });
  const lookups = useRef(0);
  /* The lookup of a drawing or of a plot picked from a file, which New lookup lets go of. */
  const sent = useRef<AbortController | null>(null);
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
  const boxRadius = way === "coordinates" ? radius : "";
  /* Swap rewrites the box itself (read-place.ts swapPairs), so the text is always read as written. */
  const code = readPlace(text, boxRadius);
  /* Only where Swap is offered: a pasted file may run to megabytes (review PR12-D9). */
  const swappedText = "place" in code && code.swappable ? swapPairs(text) : null;
  const read = code;
  const error = refusal?.way === way ? refusal.says : null;
  const setError = (says: string | null) => setRefusal(says === null ? null : { way, says });

  /* A failed pick keeps the list, so another plot can be picked; a failed new file clears it.
   * Declared before useLookupIntake, which is handed it: the React Compiler will not compile a
   * component that uses a function before its declaration (owner, 2026-12-13, plan 13 Q3). */
  async function lookUp(place: PlaceSent, pick = false, typedSignal?: AbortSignal) {
    setError(null);
    sent.current?.abort();
    const own = new AbortController();
    sent.current = own;
    const signal = typedSignal ?? own.signal;
    const { claim, latest } = ask();
    /* A lone coordinate is a spot; the server answers it with a spot's answer. */
    const spotAsked = !("geojson" in place) && !("radiusMetres" in place);
    await run(async () => {
      const reply = await send<PlotAnswer | PlotChoices | LookupAnswer>("/api/lookup", place, signal);
      /* A newer lookup, or a way chosen since, has the page now: this answer changes nothing
       * (review PR36 M6). */
      if (!latest() || signal.aborted) return;
      const body = "answer" in reply ? reply.answer : null;
      setError("error" in reply ? reply.error : null);
      if (spotAsked || (body && "point" in body)) {
        const found = body && "point" in body ? body : null;
        /* A refused spot takes its pin off the map with its result (review PR19-1). */
        setSpotAnswer(found);
        setSpot(found?.point ?? null);
        if (found) claim("spot");
        else setChanging(true);
        return;
      }
      if (body || !pick) setChoices(body && "choices" in body ? body.choices : null);
      setAnswer(body && !("choices" in body) ? { result: body, place, n: ++lookups.current } : null);
      if (body) claim("plot");
      /* A refusal takes the result away, so the form comes back to say why, a spot's too (PR88-R4). */
      else setChanging(true);
    });
  }

  const intake = useLookupIntake({ text, radius: boxRadius, way }, code, (place, signal) => lookUp(place, false, signal));
  /* Under Draw the map still shows the file in the File box, as it did before the box moved, so
   * a person can paste a plot and then draw beside it. Under the other two ways the box's own
   * reading is already that (review PR36 L10). */
  const fileRead = typed ? null : readPlace(texts.file);
  const onMap = fileRead ?? read;
  /* A refusal belongs to the text it was about, so a change to the text takes it away. */
  function setText(value: string) {
    fileRevision.current++;
    setFileError(null);
    setTexts((now) => ({ ...now, [way]: value }));
    setError(null);
  }
  async function takeFile(file?: File) {
    if (!file) return;
    intake.cancel();
    const revision = ++fileRevision.current;
    if (!/\.(geojson|json|csv|txt)$/i.test(file.name)) return setFileError(BINARY_FILE);
    if (file.size > FILE_BYTES) return setFileError(FILE_TOO_LARGE);
    try {
      const value = await file.text();
      if (revision === fileRevision.current) setText(value);
    } catch {
      if (revision === fileRevision.current) setFileError(FILE_NOT_READ);
    }
  }

  /* Each hint names the tool it is for, as the switch shows it only as a glyph (review PR38-2). */
  const hint = mode === "circle" ? "Circle: click the centre, then click the edge of the circle."
    : (mode === "select" || mode === "neutral") ? SELECT_HINT
    : "Outline: click each corner, then the tick to finish or the cross to discard. Backspace takes back a corner.";

  function clearDrawing() {
    editor.current?.clear();
    setMode("neutral");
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
   * drawn only while this plot's result holds the pane (wrap-up, M1). Kept by hand though the React
   * Compiler compiles this component: the map's zoom runs whenever this value changes, so it must
   * change only with the answer, whatever a later compiler does (owner, 2026-12-13, plan 13 Q6). */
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

  /* The lines under the box: why a lookup was refused, that Look up will send the text to the AI,
   * that the AI is reading it, and why code could not read it. All but the first are about the box's
   * text, so drawing shows none of them, and nor does a result that has
   * put the box away. */
  const boxShown = typed && !putAway;
  const refusedLine = typed ? fileError || error || intake.error : error;
  const willSend = boxShown && intake.willAskAi && !intake.error && intake.since === null && !intake.confirmation;
  const aiReading = boxShown && intake.since !== null;
  const codeUnread = boxShown && !("place" in code) && text.trim() && !intake.canSubmit && !intake.error && !error ? code.unread : null;

  /* The map says why beside the shape (./AreaCount.tsx); the server refuses it too. */
  const tooLarge = !!drawn && isTooLarge(hectares([drawn.coordinates as Polygon]));

  const tab = shown && picked.n === shown.n ? picked.tab : "overview";
  const openTab = (next: Tab) => shown && setPicked({ n: shown.n, tab: next });
  const line = owner === "spot"
    ? spotAnswer && `${spotAnswer.point.latitude}, ${spotAnswer.point.longitude}`
    : shown && !choices && <LookedUp result={shown.result} place={shown.place} />;
  const evidence = owner === "spot" ? !!spotAnswer : owner === "plot" && !!(answer || choices);
  /* New lookup starts again from an empty form; Change plot is the way back to what was typed. */
  function startAgain() {
    intake.cancel();
    /* An answer still on its way must not open its result over the empty form (PR88-R3). */
    sent.current?.abort();
    if (typed) {
      setText("");
      setRadius("");
    } else {
      clearDrawing();
      setMode("polygon");
    }
    setOwner(null);
  }
  /* Shutting the form while the AI reads its text, or waits for its coordinates to be confirmed,
   * stops that, so nothing waits where it cannot be seen (PR88-R4). */
  function toggleForm() {
    if (changing && (intake.since !== null || intake.confirmation)) intake.cancel();
    setChanging(!changing);
  }

  const toolbar = way === "draw" && !putAway ? (
      <div data-draw-toolbar className={styles.drawStrip}>
        {/* Mockup B's rule before the tools went with their centring: at the row's right end it
          * stood against the method box instead (owner, 2026-11-21, review PR38-5). */}
        <div className="relative flex flex-wrap items-center gap-2" role="toolbar" aria-label="Drawing tools">
          {/* Glyphs only: the tooltip names each, so words beside it said it twice (owner,
            * 2026-11-21). The name is still read aloud. Pressing the chosen tool again puts it down.
            * While an outline is open, Circle waits, and Outline cannot be put down, since that would
            * drop its corners: the tick or the cross ends it (review of PR #50, M3). */}
          {SWITCHES.map(([group, tools]) => (
            <div key={group} role="group" aria-label={group} className={styles.modeTools}>
              {tools.map((name) => (
                <Tooltip key={name} text={TOOL_NAMES[name]}>
                  <button type="button" aria-label={TOOL_NAMES[name]} aria-pressed={mode === name} disabled={corners > 0 && (name === "circle" || mode === name)} onClick={() => setMode(mode === name ? "neutral" : name)} className={TOOL}>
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
              <button type="button" aria-label="Clear drawing" disabled={!drawn && !corners && !drawing && !looked} onClick={clearDrawing} className={`${BARE} ${styles.clearTool} ${styles.eraseTool}`}>
                <EraserIcon />
              </button>
            </Tooltip>
            <Note name="How to draw"><p>{drawn && !corners ? "Boundary ready" : `${corners} corners placed`}</p><p>{hint}</p><p>{MAP_HINT}</p></Note>
            <p role="status" className="sr-only font-medium">{drawn && !corners ? "Boundary ready" : `${corners} ${corners === 1 ? "corner" : "corners"} placed`}</p>
          </div>
        </div>
      </div>
  ) : null;

  return (
    <div className="contents">
      {evidence && owner && !narrow && (
        <ResultHead title={resultTitle(owner)} line={line} change={owner === "spot" ? CHANGE_LOCATION : CHANGE_PLOT} changing={changing}
          onChange={toggleForm} onNew={startAgain}>
          {owner === "plot" && !choices && <Places utilities={setHeadUtilities} save={setHeadSave} />}
        </ResultHead>
      )}

      {/* One box for coordinates or a file. On the start page it is the page's card; beside a result
        * it is the strip above the map (./LookupWorkspace.module.css). A file may be dropped
        * anywhere on it. */}
      <form
        hidden={!typed || putAway}
        data-intake={way}
        onSubmit={(event) => {
          event.preventDefault();
          preloadMap();
          if (!fileError) void intake.submit();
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
            data-example-ready={tryable || undefined}
            aria-describedby={start ? "lookup-input-help" : undefined}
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
                /* Beside a result the box is only as wide as Swap and Look up (owner, 2026-11-23). */
                placeholder={radiusBox(DEFAULT_RADIUS, !start)} className={FIELD} />
            {/* Out of the Tab order: the arrow keys step the box itself, as a number box's do. At the
              * end of the box's row, in the glyph buttons' quiet grey with their hover step (owner,
              * 2026-11-23); side by side, so each is big enough to hit. Under a finger each is the
              * app's 32-pixel glyph square, not 36, which would cover the box's own edge (plan 13,
              * task 5; touch-size-browser.mjs). */}
            <span className="-me-1.5 flex gap-0.5">
                <button type="button" tabIndex={-1} aria-label={radiusDown(RADIUS_STEP)} data-radius-step="down" className={STEP} onClick={() => setRadius(steppedRadius(radius, -1))}>
                  <MinimiseIcon />
                </button>
                <button type="button" tabIndex={-1} aria-label={radiusUp(RADIUS_STEP)} data-radius-step="up" className={STEP} onClick={() => setRadius(steppedRadius(radius, 1))}>
                  <PlusIcon />
                </button>
            </span>
          </label>
        )}
        <div className={styles.intakeActions}>
          {"place" in read && read.swappable && swappedText !== null && (
            <Tooltip text={SWAP_ORDER}>
              <button type="button" data-swap-order aria-label={SWAP_ORDER}
                onClick={() => setText(swappedText)} className={GREY}>
                <SwapIcon />
                <span>Swap</span>
              </button>
            </Tooltip>
          )}
          {way === "file" && <PlotFileButtons takeFile={file => void takeFile(file)} offerSample={tryable} />}
          <LookUp since={since ?? intake.since} disabled={!!fileError || !intake.canSubmit || !!intake.confirmation} />
        </div>

        <div className={styles.reading}>
          {intake.confirmation && "place" in intake.confirmation && (
            <section data-extraction-confirmation aria-live="polite" aria-label={CHECK_COORDINATES} className="flex flex-col gap-3 rounded-control border border-line bg-raised p-4 [&_pre]:max-h-40 [&_pre]:overflow-auto [&_pre]:whitespace-pre-wrap [&_pre]:[font:inherit]">
              <p className="font-medium">{CHECK_COORDINATES}</p>
              <p className="text-muted">{intake.label}</p>
              <pre>{intake.pairs?.map(([lat, lon]) => `${lat}, ${lon}`).join("\n")}</pre>
              <div className="flex flex-wrap gap-2">
                {intake.confirmation.swappable && <button type="button" className={GREY} onClick={intake.swapConfirmation}><SwapIcon />{SWAP_ORDER}</button>}
                <button type="button" className={FILLED} onClick={() => void intake.confirm()}><SearchIcon />{CONFIRM_LOOK_UP}</button>
                <button type="button" className={GREY} onClick={() => { intake.cancel(); document.querySelector<HTMLTextAreaElement>('form[data-intake] textarea')?.focus(); }}>Edit</button>
                <button type="button" className={GREY} onClick={intake.cancel}>{CANCEL}</button>
              </div>
            </section>
          )}
        </div>

      </form>

      {/* Under the box, not in it, so no line makes the box taller as a person types or is refused
        * (owner, 2026-12-24). The AI's line stays beside a refusal, since Look up still sends then. */}
      {(refusedLine || willSend || aiReading || codeUnread) && (
        <div data-under-box className={`area-status text-13 ${styles.underBox}`}>
          {refusedLine && <p role="alert" data-refusal className={ERROR}>{refusedLine}</p>}
          {/* Said before Look up is pressed, so the text never leaves unannounced (review of PR #50, H1). */}
          {willSend && <p data-ai-notice role="status" className="text-muted">{AI_WILL_READ}</p>}
          {aiReading && <p data-ai-reading role="status">{AI_READING} <button type="button" className={LINK} onClick={intake.cancel}>{CANCEL}</button></p>}
          {codeUnread && <p data-code-unread role="status" className="text-muted">{codeUnread}</p>}
        </div>
      )}

      {/* The start page shows no map: it is made when a result or Draw on map first needs it, then
        * kept and only hidden, so where a person panned and zoomed survives a trip to the start
        * page (owner, 2026-11-21, review PR36 L5). */}
      {mapMade && <div hidden={start} className={`area-map relative min-h-80 overflow-hidden ${styles.map}`}>
        <PlotMap
          tools={toolbar}
          preferPreview={typed && "place" in read && JSON.stringify(read.place) !== JSON.stringify(owner === "plot" ? answer?.place : owner === "spot" ? spot : null)}
          onNeutral={() => setMode("neutral")}
          file={"place" in onMap ? onMap.preview : ""}
          /* Only Draw draws: under any other way a click on the map starts nothing (review P5D-2). */
          mode={way === "draw" && !putAway ? mode : "static"}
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
        {way === "draw" && !putAway && (
          <div className={styles.drawFoot}>
            {(corners > 0 || (!drawn && mode === "polygon")) ? (
              <button type="button" disabled={corners < 3} onClick={() => editor.current?.finish()} className={FILLED}>
                <FinishIcon /> {FINISH_BOUNDARY}
              </button>
            ) : (
              <LookUp since={since} disabled={!drawn || tooLarge} onClick={() => drawn && lookUp({ geojson: drawn })} />
            )}
          </div>
        )}
      </div>}

      <ResultPane id="spot">{spotAnswer && <SpotResult answer={spotAnswer} />}</ResultPane>
      {/* The chat is drawn in the result's Ask tab but lives here, so
        * it outlasts the pane turning into the phone's sheet; a new reading starts a new one. */}
      {shown && !choices && (
        <Fragment key={shown.n}><PlotConversation answer={shown.result} tabs={{ host: chatHost, summaryHost, asking: tab === "ask", onAsk: () => openTab("ask") }} />
        <SavePlot glyph={narrow} host={saveHost} place={shown.place} name={shown.result.plot.name} onSaved={result => setAnswer(now => now?.n === shown.n ? {...now, result} : now)} /></Fragment>
      )}
      <ResultPane id="plot" {...(shown && !choices && { foot: setChatHost, tools: <Places utilities={setSheetUtilities} save={setSheetSave} />, shown: tab, tabs: <ResultTabs tab={tab} onTab={openTab} /> })}>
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
                tab={tab}
                glyph={narrow}
                summarySlot={setSummaryHost}
                utilitiesHost={utilitiesHost}
              />
          )
        )}
      </ResultPane>
    </div>
  );
}

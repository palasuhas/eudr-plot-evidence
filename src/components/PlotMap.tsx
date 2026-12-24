"use client";

/**
 * PURPOSE
 *
 *   A map where a person draws their plot instead of typing it. They can draw an outline corner
 *   by corner, or drop a circle and pull it out to the size they want, then look that plot up. A
 *   file pasted or chosen below the map shows on it too, so the person sees what they are about
 *   to send before they send it.
 *
 * SUMMARY
 *
 *   - Three tools, chosen in the strip above the map: draw an outline, drop a circle, and move
 *     or reshape what is drawn. One plot at a time: finishing a new shape replaces the old one.
 *   - While an outline is open, each corner placed is a dot, and a tick and a cross beside the last
 *     one finish or discard it (owner, 2026-11-22).
 *   - While a shape is drawn or reshaped, its hectares count beside it, against the 10,000 one
 *     lookup can read (owner, 2026-12-24; ./AreaCount.tsx).
 *   - A bar under the zoom buttons zooms far in or out in one drag, and a drag of the map shows a
 *     closed hand whatever tool is chosen (owner, 2026-11-22).
 *   - The drawn shape is handed to the lookup, whose one "Look up" sends it through the same door
 *     as a pasted file.
 *   - The plot and its handles take the accent, so the plot reads as the person's own mark, drawn
 *     thicker than any line of the background map, whose pictures are greyed down a little so the
 *     plot is the loudest thing on it (plan 6, task 4).
 *   - Once a plot is looked up, the map zooms to it, draws its outline and shows its area beside
 *     it, whichever way it was given: drawn, a circle by numbers or a file (plan 6, task 4). A
 *     looked-up spot is zoomed to and pinned the same way (review SPOT-1).
 *   - The background map comes through Deforest Lens's own server, never straight from OpenFreeMap, and
 *     carries OpenFreeMap's, OpenMapTiles' and OpenStreetMap's credit in its corner. The credit
 *     is open when the map loads and folds behind its i button 5 seconds later, or at the first
 *     drag (OpenStreetMap's guidelines, 2026-11-25, replacing the owner's 3 seconds of P10D-11); the i button opens it again, and then it stays open.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Browser only
 *     MapLibre needs `window` and WebGL, so PlotLookup loads this file with `ssr: false`.
 *     → node_modules/next/dist/docs/01-app/02-guides/lazy-loading.md
 *   setWorkerUrl
 *     MapLibre 6 runs its tile work in a separate module file it finds next to itself, which a
 *     bundle does not have. `new URL(…, import.meta.url)` makes the bundler copy that file into
 *     the app's own static files, so it loads from 'self' (worker-src in src/proxy.ts).
 *   transformRequest
 *     The relay rewrites OpenFreeMap's addresses to paths; this adds the page's own origin, as
 *     MapLibre's worker cannot resolve a bare path.
 *   A circle
 *     Terra Draw draws a circle as a polygon of many corners, so it is sent as an outline; the
 *     server's area cap limits its radius. TapCircleMode lets two taps on a phone draw one.
 *     Picked up, a circle shows no dot on its corners, so it reads as one ring; its edge still
 *     resizes it, since Terra Draw finds a handle by the pointer's distance, not by the dot drawn,
 *     and the pointer turns to a resize arrow there (owner, 2026-11-23). Put back on a map rebuilt
 *     after the page returns, it keeps its circle mode, so it still picks up as one ring (PR48-R1).
 *   The file preview
 *     Shown read-only and parsed loosely: the server's geometry door is the one that judges the
 *     file, so a file the map cannot show may still be looked up.
 *
 *   accent
 *     The basemap, plot and drawing tools follow the current display mode in place.
 *   plot
 *     The looked-up plot's polygons, from the server's answer, so what is outlined is what was
 *     measured. Its area tag is a MapLibre marker pinned above the plot's northernmost corner.
 *   overviewStyle
 *     Reduces relief and local labels at world scale. The plot, its handles and
 *     the returned geometry are separate layers, added after the basemap. It also gives the
 *     icon sheet a full address, which MapLibre needs before it loads (../lib/sprite.ts).
 *
 * → ./PlotLookup.tsx, ../lib/basemap.ts, ../proxy.ts
 */
import { useEffect, useId, useImperativeHandle, useMemo, useRef, useState, type Ref, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Map as MapLibre, Marker, NavigationControl, setWorkerUrl, type GeoJSONSource, type IControl, type TransformStyleFunction } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { TerraDraw, TerraDrawCircleMode, TerraDrawPolygonMode, TerraDrawSelectMode, ValidateNotSelfIntersecting, type GeoJSONStoreFeatures, type TerraDrawMouseEvent } from "terra-draw";
import { TerraDrawMapLibreGLAdapter } from "terra-draw-maplibre-gl-adapter";
import type { Point, Polygon } from "@/lib/geometry";
import { focusBounds } from "@/lib/map-focus";
import { absoluteSprite } from "@/lib/sprite";
import { basemapMode } from "@/lib/map-appearance";
import { DISCARD_OUTLINE, DRAW_CIRCLE, DRAW_OUTLINE, EDIT_SHAPE, FINISH_BOUNDARY, SELECT_SHAPE, FILE_NOT_SHOWN, GFC2020_MAP_CREDIT, MAP_LABEL } from "@/lib/wording";
import { LINK, MAP_GLYPH, MAP_ROUND, MAP_ROUND_MAIN, RING } from "./ui";
import { CloseIcon, FinishIcon, TargetIcon, TreeIcon } from "./icons";
import { Tooltip } from "./Tooltip";
import { AreaCount } from "./AreaCount";
import { DrawGuide, markFinished, type GuideStep } from "./DrawGuide";

setWorkerUrl(new URL("../../node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href);

export const MODES = [
  ["polygon", DRAW_OUTLINE],
  ["circle", DRAW_CIRCLE],
  ["select", EDIT_SHAPE],
  ["neutral", SELECT_SHAPE],
] as const;
export type Mode = (typeof MODES)[number][0];
export type Drawn = { type: "Polygon"; coordinates: unknown };
export type BoundaryEditor = { finish: () => void; undo: () => void; clear: () => void };

const EMPTY: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: [] };

/** A pasted or chosen file as the map shows it: the parsed value, and its corners when every one is
 *  on the map. A corner off the map (swapped longitude and latitude, say) makes MapLibre throw, so
 *  such a file is not shown; the server's geometry door says what is wrong with it (review CR-1). */
function previewOf(file: string): { parsed: unknown; corners: [number, number][] } {
  let parsed: unknown = null;
  try {
    parsed = JSON.parse(file);
  } catch {}
  const corners = positions(parsed);
  const onMap = corners.every(([x, y]) => Math.abs(x) <= 180 && Math.abs(y) <= 90);
  return { parsed, corners: onMap ? corners : [] };
}

/** Every [longitude, latitude] pair anywhere in a GeoJSON value, for fitting the map to it. */
function positions(value: unknown): [number, number][] {
  if (!Array.isArray(value)) {
    if (!value || typeof value !== "object") return [];
    return Object.entries(value).flatMap(([key, inner]) =>
      key === "coordinates" || key === "geometry" || key === "features" || key === "geometries" ? positions(inner) : [],
    );
  }
  if (value.length >= 2 && typeof value[0] === "number" && typeof value[1] === "number") return [[value[0], value[1]]];
  return value.flatMap(positions);
}

/* A finished outline or circle. One still being drawn carries `currentlyDrawing` and is not yet a
 * plot, so it cannot be looked up (review CR-2). */
const isPlot = (f: { geometry: { type: string }; properties: Record<string, unknown> }) =>
  f.geometry.type === "Polygon" && !f.properties.currentlyDrawing;

/** The plot's outline, thicker than any line the background map draws. */
const PLOT_LINE = 3;

/** Terra Draw's circle takes its size from the pointer's movement between the two clicks, and a
 *  finger tapping a phone sends none, so a tapped circle finished about a centimetre wide (owner's
 *  report, plan 10 task 4). The second click now counts as a move to where it lands first. */
class TapCircleMode extends TerraDrawCircleMode {
  override onClick(event: TerraDrawMouseEvent) {
    this.onMouseMove(event);
    super.onClick(event);
  }
}

/* Terra Draw's own polygon mode, with what map and CAD tools also do (owner, P10D-7): a corner
 * placed can be dragged while the outline is still open, Finish boundary closes it, and a finished
 * outline can be reopened at its last corner. Terra Draw offers none of the three, so they use its
 * private parts; ponytail: pinned to terra-draw 1.39 by the lockfile, recheck on an upgrade.
 * → ../../docs/plans/10-lookup-layout/lookup-layout.md#the-shape */
type Inside = {
  close(): void;
  currentId?: string | number;
  currentCoordinate: number;
  pushHistorySnapshot(id: string | number, count: number): void;
  syncClosingPoints(coordinates: number[][][]): void;
};
class OutlineMode extends TerraDrawPolygonMode {
  private dragged: number | undefined;
  /* Each corner dragged while drawing, from where to where, so Undo of the move puts `placed`
   * back too (review DR-2). */
  private moves: { from: [number, number]; to: [number, number] }[] = [];
  private move: { from: [number, number]; to: [number, number] } | undefined;
  private get inside() { return this as unknown as Inside; }
  /** Closes the open outline, as a click on its first corner does. */
  finish() { this.inside.close(); }
  /** The outline's corners in the order they were placed, kept after it is finished. Terra Draw
   *  rewinds an outline's ring as it goes, so the ring does not say which corner came last. Each
   *  change is told to `onPlaced`, after Terra Draw's own change events, which come too early. */
  private corners: [number, number][] = [];
  onPlaced?: () => void;
  get placed() { return this.corners; }
  set placed(corners: [number, number][]) { this.corners = corners; this.onPlaced?.(); }
  /** The last finished outline's corners in the order placed, for Undo to reopen it, kept apart
   *  so a new outline begun and dropped does not overwrite them. */
  finishedOrder: [number, number][] = [];
  /** True while resume() replays corners, which the hand tool's click filter lets through. */
  resuming = false;
  /** Starts a new outline through these corners, as if each were clicked. With no screen point,
   *  so no replayed corner counts as a click on the first or last one, which would finish a plot
   *  drawn small on screen early (review DR-1). */
  resume(corners: [number, number][]) {
    this.resuming = true;
    for (const [lng, lat] of corners) {
      this.onClick({ lng, lat, containerX: NaN, containerY: NaN, button: "left", heldKeys: [], isContextMenu: false });
    }
    this.resuming = false;
  }
  /* Under the hand an open outline only waits: no line follows the pointer and no corner can be
   * dragged, so a drag pans the map (review DR-7). The click filter says which tool is chosen. */
  override onMouseMove(event: TerraDrawMouseEvent) {
    if (this.allowPointerEvent(this.pointerEvents.leftClick, event)) super.onMouseMove(event);
  }
  override onClick(event: TerraDrawMouseEvent) {
    const before = this.inside.currentCoordinate;
    super.onClick(event);
    const { currentId, currentCoordinate } = this.inside;
    if (this.state !== "drawing" || currentId === undefined || currentCoordinate !== before + 1) return;
    /* The corner as stored, snapped or rounded: the ring's point nearest the click. */
    const ring = (this.store.getGeometryCopy(currentId) as GeoJSON.Polygon).coordinates[0] as [number, number][];
    const corner = ring.reduce((best, point) => Math.hypot(point[0] - event.lng, point[1] - event.lat) < Math.hypot(best[0] - event.lng, best[1] - event.lat) ? point : best);
    if (before === 0) this.moves = [];
    this.placed = before === 0 ? [corner] : [...this.placed, corner];
  }
  override undo() {
    const before = this.inside.currentCoordinate;
    super.undo();
    if (this.inside.currentCoordinate === before - 1) this.placed = this.placed.slice(0, -1);
    else {
      /* A drag taken back, not a corner. */
      const move = this.moves.pop();
      if (move) this.placed = this.placed.map((corner) => (corner[0] === move.to[0] && corner[1] === move.to[1] ? move.from : corner));
    }
  }
  override onDragStart(event: TerraDrawMouseEvent, setDraggable: (enabled: boolean) => void) {
    const { currentId, currentCoordinate } = this.inside;
    if (this.state !== "drawing" || currentId === undefined || !this.allowPointerEvent(this.pointerEvents.leftClick, event)) return super.onDragStart(event, setDraggable);
    const ring = (this.store.getGeometryCopy(currentId) as GeoJSON.Polygon).coordinates[0];
    const near = ring.slice(0, currentCoordinate).findIndex(([lng, lat]) => {
      const { x, y } = this.project(lng, lat);
      return Math.hypot(x - event.containerX, y - event.containerY) <= this.pointerDistance;
    });
    if (near < 0) return;
    this.dragged = near;
    this.move = { from: ring[near] as [number, number], to: ring[near] as [number, number] };
    setDraggable(false);
  }
  override onDrag(event: TerraDrawMouseEvent, setDraggable: (enabled: boolean) => void) {
    const { currentId } = this.inside;
    if (this.dragged === undefined || currentId === undefined) return super.onDrag(event, setDraggable);
    const ring = (this.store.getGeometryCopy(currentId) as GeoJSON.Polygon).coordinates[0];
    const [x, y] = ring[this.dragged];
    this.placed = this.placed.map((corner) => (corner[0] === x && corner[1] === y ? [event.lng, event.lat] : corner));
    if (this.move) this.move.to = [event.lng, event.lat];
    ring[this.dragged] = [event.lng, event.lat];
    if (this.dragged === 0) ring[ring.length - 1] = [event.lng, event.lat];
    this.store.updateGeometry([{ id: currentId, geometry: { type: "Polygon", coordinates: [ring] } }]);
    this.inside.syncClosingPoints([ring]);
  }
  override onDragEnd(event: TerraDrawMouseEvent, setDraggable: (enabled: boolean) => void) {
    const { currentId, currentCoordinate } = this.inside;
    if (this.dragged === undefined || currentId === undefined) return super.onDragEnd(event, setDraggable);
    this.dragged = undefined;
    if (this.move) this.moves.push(this.move);
    this.move = undefined;
    /* So Undo takes back the move before it takes a corner. */
    this.inside.pushHistorySnapshot(currentId, currentCoordinate);
    setDraggable(true);
  }
}

/** A bar under the zoom buttons, dragged to zoom far in or out at once (owner, 2026-11-22). The
 *  browser's own range input, so arrow keys and a screen reader work with no code. It stops at
 *  street level: past that the basemap only enlarges, and the bar's travel would be wasted. */
const ZOOM_BAR_MAX = 18;
class ZoomBar implements IControl {
  private box = document.createElement("div");
  private stop?: () => void;
  onAdd(map: MapLibre) {
    const bar = document.createElement("input");
    Object.assign(bar, { type: "range", min: String(map.getMinZoom()), max: String(ZOOM_BAR_MAX), step: "0.1" });
    bar.setAttribute("aria-label", "Zoom");
    const show = () => { bar.value = String(map.getZoom()); };
    show();
    map.on("zoom", show);
    bar.addEventListener("input", () => map.jumpTo({ zoom: Number(bar.value) }));
    this.stop = () => map.off("zoom", show);
    this.box.className = "maplibregl-ctrl maplibregl-ctrl-group";
    this.box.dataset.zoomBar = "";
    this.box.append(bar);
    return this.box;
  }
  onRemove() {
    this.stop?.();
    this.box.remove();
  }
}

/** Where the tick and cross sit beside the outline's last corner, in pixels up and to the right,
 *  clear of the corner so a click near it still places one. */
const ACTIONS_OFFSET: [number, number] = [14, -14];
/* No open outline: one empty list, so a check for a change of corners can hold (review PR43-3). */
const NO_CORNERS: [number, number][] = [];

/** How long the map's credit stays open after the map loads, before it folds behind its i button.
 *  OpenStreetMap's attribution guidelines allow a credit to collapse by itself after five seconds,
 *  so the owner's earlier three (P10D-11) became five in the notice fix of 2026-11-25. */
const CREDIT_OPEN_MS = 5000;

/** How long the forest layer's panel stays open after it appears with a plot's result. It began
 *  as the credit's timing (plan 11) but is not a licence credit, so OpenStreetMap's five seconds
 *  do not apply and it keeps three (owner, 2026-11-25). */
const FOREST_PANEL_OPEN_MS = 3000;

/** A shape picked up by the pointer, in the plot's own colour like every other drawing state:
 *  Terra Draw's default is its own blue. Its corner and middle handles are white-ringed dots, except
 *  a circle's, which are hidden: a circle is one ring, resized from its edge. */
const selection = (color: `#${string}`, onCircle: (point: GeoJSONStoreFeatures) => boolean) => ({
  selectedPolygonColor: color, selectedPolygonFillOpacity: 0.15, selectedPolygonOutlineColor: color, selectedPolygonOutlineWidth: PLOT_LINE,
  selectionPointColor: color, selectionPointOutlineColor: "#ffffff" as const,
  /* A circle's handles are there but not drawn: one ring, still resized from its edge (owner, 2026-11-23). */
  selectionPointWidth: (point: GeoJSONStoreFeatures) => onCircle(point) ? 0 : 5,
  selectionPointOutlineWidth: (point: GeoJSONStoreFeatures) => onCircle(point) ? 0 : 2,
  selectionPointOpacity: (point: GeoJSONStoreFeatures) => onCircle(point) ? 0 : 1,
  selectionPointOutlineOpacity: (point: GeoJSONStoreFeatures) => onCircle(point) ? 0 : 1,
  midPointColor: color, midPointOutlineColor: "#ffffff" as const, midPointWidth: 3, midPointOutlineWidth: 1,
});

/** Over a circle's edge the pointer turns to a resize arrow, the cue its hidden handles no longer
 *  give. Passed on every options update: Terra Draw puts back its own cursors when one leaves
 *  them out. */
const SELECT_CURSORS = { pointerOverResizeHandle: "nwse-resize" } as const;

/** A spot has no size to fit, so the map shows it at street level, a little short of the plot's
 *  deepest zoom (16), so the roads round it give it a place. */
const SPOT_ZOOM = 14;

/** Keep the original geometry, language rules and attributions. At world scale
 * the country names and boundaries are the landmarks, as in the lookup mockup. */
const overviewStyle: TransformStyleFunction = (_previous, style) => ({
  ...style,
  sprite: absoluteSprite(style.sprite, window.location.origin),
  layers: style.layers.map((layer) => {
    if (layer.type === "background") {
      return { ...layer, paint: { ...layer.paint, "background-color": "#f1ece2" } };
    }
    if (layer.type === "fill" && layer["source-layer"] === "water") {
      return { ...layer, paint: { ...layer.paint, "fill-color": "#b6d1dc" } };
    }
    if (layer.type === "raster") {
      return { ...layer, paint: { ...layer.paint, "raster-saturation": -0.7, "raster-opacity": 0.13 } };
    }
    if (layer.type === "symbol" && /country/i.test(layer.id)) {
      return { ...layer, paint: { ...layer.paint, "text-color": "#313330", "text-halo-color": "#f5f1e9", "text-halo-width": 1.1 } };
    }
    if (layer.type === "symbol" && (layer.minzoom ?? 0) < 3) {
      return { ...layer, minzoom: 3 };
    }
    return layer;
  }),
});

/** The box round a set of corners, as [west, south, east, north]. A reduce, not Math.min(...),
 *  which overflows the stack on a large file. */
const box = (corners: [number, number][]) =>
  corners.reduce(
    ([w, s, e, n], [x, y]) => [Math.min(w, x), Math.min(s, y), Math.max(e, x), Math.max(n, y)],
    [Infinity, Infinity, -Infinity, -Infinity],
  ) as [number, number, number, number];

/** Public historical cartography. It is requested only while a returned plot is on screen. */
function ForestBaseline({ map }: { map: MapLibre }) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const pinned = useRef(false);
  const [expanded, setExpanded] = useState(false);
  useEffect(() => {
    /* On a phone the result's sheet covers the map, and this would open over the sheet's tabs. */
    if (!matchMedia("(width < 768px)").matches) panel.current?.showPopover();
    const fold = () => { if (!pinned.current) panel.current?.hidePopover(); };
    const timer = window.setTimeout(fold, FOREST_PANEL_OPEN_MS);
    const moved = map.on("dragstart", fold);
    return () => { clearTimeout(timer); moved.unsubscribe(); };
  }, [map]);
  const [shown, setShown] = useState(true);
  const [attempt, setAttempt] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const [far, setFar] = useState(() => map.getZoom() < 8);
  useEffect(() => {
    const zoom = map.on("zoomend", () => setFar(map.getZoom() < 8));
    return () => zoom.unsubscribe();
  }, [map]);
  useEffect(() => {
    if (!shown) return;
    const id = "jrc-forest-2020";
    map.addSource(id, {
      type: "raster", tiles: [window.location.origin + "/api/basemap/forest-2020/{z}/{x}/{y}.png"],
      tileSize: 256, minzoom: 8, maxzoom: 15,
      attribution: GFC2020_MAP_CREDIT,
    });
    let failed = false;
    const error = map.on("error", event => {
      if (!("sourceId" in event && event.sourceId === id) && !event.error.message.includes("/api/basemap/forest-2020/")) return;
      failed = true;
      if (map.getLayer(id)) map.setLayoutProperty(id, "visibility", "none");
      setStatus("unavailable");
    });
    let hasTile = false;
    // Only the first load is announced; later zooms load quietly, so a screen reader is not
    // told "Loading" on every move (review R33-S10).
    const loading = map.on("sourcedataloading", event => {
      if (!failed && !hasTile && event.sourceId === id && event.tile) setStatus("loading");
    });
    const loaded = map.on("sourcedata", event => {
      if (failed || event.sourceId !== id) return;
      if (event.tile?.state === "loaded") hasTile = true;
      if (hasTile && event.isSourceLoaded) setStatus("ready");
    });
    // Returning to cached tiles can cancel outstanding loads without another sourcedata event.
    const idle = map.on("idle", () => {
      if (!failed && hasTile && map.isSourceLoaded(id)) setStatus("ready");
    });
    // Liberty draws land cover first, then waterways, roads, places and the submitted outline.
    const before = map.getStyle().layers.find(layer => "source-layer" in layer &&
      ["waterway", "water", "transportation"].includes(layer["source-layer"] ?? ""))?.id ?? "file-line";
    map.addLayer({ id, type: "raster", source: id, minzoom: 8, paint: {
      "raster-opacity": 0.47, "raster-resampling": "nearest", "raster-fade-duration": 0,
    } }, before);
    return () => {
      error.unsubscribe();
      loading.unsubscribe();
      loaded.unsubscribe();
      idle.unsubscribe();
      if (map.getStyle()) {
        if (map.getLayer(id)) map.removeLayer(id);
        if (map.getSource(id)) map.removeSource(id);
      }
    };
  }, [map, shown, attempt]);
  return (
    <div data-forest-baseline={shown ? far ? "zoom-in" : status : "hidden"} onPointerDownCapture={() => { pinned.current = true; }} onFocusCapture={() => { pinned.current = true; }}>
      <Tooltip text={`JRC forest cover · 2020 (${shown ? "on" : "off"})`}>
        <button ref={button} type="button" popoverTarget={id} aria-label={`JRC forest cover · 2020 (${shown ? "on" : "off"})`} aria-expanded={expanded}
          className={`${MAP_GLYPH} ${shown ? "text-confirm" : "text-muted"}`} data-layer-toggle data-enabled={shown || undefined}>
          <TreeIcon />
        </button>
      </Tooltip>
      <div ref={panel} id={id} popover="auto" data-layer-panel className="fixed inset-auto m-0 max-w-[calc(100vw-16px)] rounded-control border border-line bg-surface px-3 py-2 text-12 text-ink shadow-float"
        onToggle={event => {
          setExpanded(event.newState === "open");
          if (event.newState !== "open" || !button.current) return;
          const at = button.current.getBoundingClientRect(), element = event.currentTarget;
          element.style.left = `${Math.max(8, Math.min(at.right - element.offsetWidth, innerWidth - element.offsetWidth - 8))}px`;
          element.style.top = `${Math.max(8, Math.min(at.bottom + 6, innerHeight - element.offsetHeight - 8))}px`;
        }}>
      {/* The swatch and the name first, the tick box at the row's right end (owner, 2026-11-22). */}
      <label className="flex cursor-pointer items-center gap-1.5">
        {/* Square, as the forest map's cells are (owner, 2026-12-14, plan 14 task 5). */}
        <span className="size-2.5 shrink-0 border border-ink/20 bg-(--map-jrc-forest)" aria-hidden="true" />
        JRC forest cover · 2020
        <input type="checkbox" className="ml-1" checked={shown} onChange={event => { setStatus("loading"); setShown(event.target.checked); }} />
      </label>
      {shown && <div role="status" className="text-muted">
        {far ? "Zoom in to see this layer." : status === "loading" ? <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className={`${RING} size-3`} />Loading baseline…</span> : status === "unavailable"
          ? <>Baseline unavailable. <button type="button" className={LINK} onClick={() => { setStatus("loading"); setAttempt(n => n + 1); }}>Retry</button></> : null}
      </div>}
      </div>
    </div>
  );
}

export default function PlotMap({
  tools, onNeutral, preferPreview = false,
  file,
  mode,
  editor, onCorners,
  onDrawn, onDrawing,
  drawn = null,
  plot = null,
  spot = null,
}: {
  preferPreview?: boolean;
  tools?: ReactNode;
  onNeutral?: () => void;
  file: string;
  /** The finished shape the lookup holds, put back on a map rebuilt after the page returns. */
  drawn?: Drawn | null;
  /** The plot the last lookup measured, and its area in words, or null before one. */
  plot?: { polygons: Polygon[]; area: string; name?: string | null } | null;
  /** The spot the last spot lookup read, while its result holds the pane. */
  spot?: Point | null;
  /** "static" draws nothing and leaves the drawn shape as it is. */
  mode: Mode | "static";
  editor: Ref<BoundaryEditor>;
  /** Told the number of corners placed on the outline still open, 0 when none is. */
  onCorners: (count: number) => void;
  onDrawn: (shape: Drawn | null, completed?: "polygon" | "circle") => void;
  /** Told when a shape starts and stops being drawn on the map, so Clear can reach one half drawn. */
  onDrawing: (drawing: boolean) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibre | null>(null);
  const draw = useRef<TerraDraw | null>(null);
  const outline = useRef<OutlineMode | null>(null);
  const circleMode = useRef<TapCircleMode | null>(null);
  /* The drawing's progress, a corner count and whether a shape is half drawn, so the guide
   * restarts its wait at each step. */
  const [placedCount, setPlacedCount] = useState(0);
  const [drawing, setDrawing] = useState(false);
  const [readyMap, setReadyMap] = useState<MapLibre | null>(null);
  /* The drawing tool, once it listens: the area count reads it (./AreaCount.tsx). */
  const [readyDraw, setReadyDraw] = useState<TerraDraw | null>(null);
  const ready = !!readyMap;
  /* An outline refused as it was closed, crossing itself: said until the next change to it. */
  const [refused, setRefused] = useState(false);
  /* The latest callback, read by Terra Draw's listeners, which are set once. */
  const report = useRef(onDrawn);
  const reportDrawing = useRef(onDrawing);
  const reportCorners = useRef(onCorners);
  const input = useRef({ mode, drawn });
  /* Which tool drew the shape last reported, so a map rebuilt after the page returns puts a circle
   * back as a circle, one ring resized from its edge, not an outline of many corners (review
   * PR48-R1). The lookup holds only the shape's GeoJSON, which is what it sends. */
  const drawnKind = useRef<"polygon" | "circle">("polygon");
  useEffect(() => {
    report.current = onDrawn;
    reportDrawing.current = onDrawing;
    reportCorners.current = onCorners;
    input.current = { mode, drawn };
  });
  /* The tick and cross beside the open outline's last corner: a MapLibre marker, so it follows the
   * map as it moves, holding buttons React draws into it. A marker sits beside the map's canvas,
   * where Terra Draw listens, so a click on them places no corner. */
  const [actions] = useState(() => document.createElement("div"));
  /* The forest layer's box, in the map's top-right corner above the zoom buttons (owner,
   * 2026-11-22): a MapLibre control, so the buttons stack under it, that React draws into. Empty
   * before a lookup, and then not drawn (globals.css). */
  const [layerBox] = useState(() => {
    const box = document.createElement("div");
    box.className = "maplibregl-ctrl";
    box.dataset.layerBox = "";
    return box;
  });
  useImperativeHandle(editor, () => ({
    clear() { draw.current?.clear(); },
    finish() { outline.current?.finish(); },
    /* The last corner of the outline still open goes; with none open, the finished outline opens
     * again as a copy without its last corner, as Undo did before (P10D-7). */
    undo() {
      const terra = draw.current, mode = outline.current;
      if (!terra || !mode) return;
      if (terra.getMode() === "polygon" && mode.state === "drawing") return mode.undo();
      const shape = terra.getSnapshot().find((f) => isPlot(f) && f.properties.mode === "polygon");
      if (!shape) return;
      /* In the order they were drawn, unless the outline was reshaped since. */
      const ring = (shape.geometry.coordinates as [number, number][][])[0].slice(0, -1);
      const order = mode.finishedOrder;
      const drawn = order.length === ring.length && order.every(([x, y]) => ring.some(([a, b]) => a === x && b === y));
      const corners = (drawn ? order : ring).slice(0, -1);
      /* The finished outline stays until the reopened one is finished, which replaces it, so
       * Escape gives it back as it was. */
      if (terra.getMode() !== "polygon") terra.setMode("polygon");
      mode.resume(corners);
    },
  }), []);

  useEffect(() => {
    const origin = window.location.origin;
    let stopAppearance: (() => void) | undefined;
    const created = new MapLibre({
      container: container.current!,
      style: `${origin}/api/basemap/styles/liberty`,
      transformStyle: overviewStyle,
      attributionControl: { compact: true },
      center: [5, 18],
      zoom: Math.max(1, Math.log2(container.current!.clientWidth / 512) + 0.03),
      transformRequest: (url) => ({ url: url.startsWith("/") ? origin + url : url }),
    });
    created.addControl({ onAdd: () => layerBox, onRemove: () => layerBox.remove() }, "top-right");
    created.addControl(new NavigationControl({ showCompass: false }), "top-right");
    created.addControl(new ZoomBar(), "top-right");
    /* While the map is dragged the pointer is a closed hand, whatever tool is chosen: a drawing
     * tool's crosshair is set on the canvas itself, so globals.css overrides it while this mark is
     * on (owner, 2026-11-22). */
    created.on("dragstart", () => { container.current?.setAttribute("data-panning", ""); });
    created.on("dragend", () => { container.current?.removeAttribute("data-panning"); });
    /* The credit opens with the map and folds behind its i button after a few seconds, or at the
     * first drag as MapLibre does. Once the person opens it themselves, the timer leaves it open. */
    let fold: number | undefined, creditKept = false;
    let undoKeys: ((event: KeyboardEvent) => void) | undefined;
    const box = container.current!;
    /* Pressed before the map has loaded, the timer is not set yet, so it is told not to fold. */
    const keepCredit = (event: MouseEvent) => {
      if (!(event.target as Element).closest(".maplibregl-ctrl-attrib-button")) return;
      creditKept = true;
      clearTimeout(fold);
    };
    container.current!.addEventListener("click", keepCredit);
    created.on("load", () => {
      if (!creditKept) fold = window.setTimeout(() => container.current?.querySelector(".maplibregl-compact-show")?.classList.remove("maplibregl-compact-show"), CREDIT_OPEN_MS);
      const setBasemapMode = basemapMode(created);
      created.addSource("file", { type: "geojson", data: EMPTY });
      created.addSource("plot", { type: "geojson", data: EMPTY });
      const accent = getComputedStyle(document.documentElement).getPropertyValue("--color-accent").trim() as `#${string}`;
      const mark = { fillColor: accent, fillOpacity: 0.15, outlineColor: accent, outlineWidth: PLOT_LINE };
      created.addLayer({ id: "file-line", type: "line", source: "file", paint: { "line-color": accent, "line-width": PLOT_LINE } });
      created.addLayer({ id: "plot-fill", type: "fill", source: "plot", paint: { "fill-color": accent, "fill-opacity": 0.12 } });
      created.addLayer({ id: "plot-line", type: "line", source: "plot", paint: { "line-color": accent, "line-width": PLOT_LINE } });
      const polygon: OutlineMode = new OutlineMode({
        styles: { ...mark, closingPointColor: accent, closingPointOutlineColor: accent, editedPointColor: accent },
        /* A new corner snaps to the open outline's own corners, and only to them: Terra Draw's own
         * coordinate snapping also reaches other shapes, and a corner placed on a finished
         * outline's corner was then lost. */
        snapping: {
          toCustom: (event) => polygon.state !== "drawing" ? undefined : polygon.placed.find(([lng, lat]) => {
            const { x, y } = created.project([lng, lat]);
            return Math.hypot(x - event.containerX, y - event.containerY) <= 8;
          }),
        },
        /* Under the hand tool an outline left open stays, and a click adds no corner to it. */
        pointerEvents: { leftClick: (): boolean => input.current.mode === "polygon" || polygon.resuming, rightClick: false, contextMenu: false, onDragStart: true, onDrag: true, onDragEnd: true },
        /* An outline crossing itself is not closed: the map says so instead. */
        validation: (feature, { updateType }) => {
          if (updateType !== "finish") return { valid: true };
          const result = ValidateNotSelfIntersecting(feature);
          if (!result.valid) setRefused(true);
          return result;
        },
      });
      outline.current = polygon;
      /* Whether a handle belongs to a circle: its shape's own mode. Read when Terra Draw paints, so
       * after `terra` exists. ponytail: one store read per handle per paint; cache by id if a
       * circle's drag ever stutters. */
      const onCircle = (point: GeoJSONStoreFeatures) => {
        const id = point.properties.selectionPointFeatureId;
        return typeof id === "string" && terra.getSnapshotFeature(id)?.properties.mode === "circle";
      };
      const terra: TerraDraw = new TerraDraw({
        adapter: new TerraDrawMapLibreGLAdapter({ map: created, coordinatePrecision: 9 }),
        modes: [
          polygon,
          (circleMode.current = new TapCircleMode({ styles: mark })),
          new TerraDrawSelectMode({
            styles: selection(accent, onCircle),
            cursors: SELECT_CURSORS,
            flags: {
              polygon: { feature: { draggable: true, coordinates: { draggable: true, midpoints: true, deletable: true } } },
              circle: { feature: { draggable: true, coordinates: { resizable: "center" } } },
            },
          }),
        ],
      });
      terra.start();
      terra.setMode("static");
      /* Every corner placed on the open outline is a dot, so the corners already fixed read apart
       * from the edge still following the pointer, which has none; Terra Draw marks only the first
       * and last (owner, 2026-11-22). Added after Terra Draw's layers, so the dots sit on top. */
      created.addSource("corners", { type: "geojson", data: EMPTY });
      created.addLayer({ id: "corners", type: "circle", source: "corners", paint: {
        "circle-radius": 5, "circle-color": accent, "circle-stroke-color": "#ffffff", "circle-stroke-width": 2,
      } });
      const actionsMarker = new Marker({ element: actions, anchor: "bottom-left", offset: ACTIONS_OFFSET });
      /* Redrawn only when the corners change: Terra Draw tells a change at every move of a drag
       * (review PR43-3), and the marker is moved, not taken off and put back (PR43-4). */
      let cornersShown = NO_CORNERS, actionsShown = false;
      const showCorners = () => {
        const now = polygon.state === "drawing" ? polygon.placed : NO_CORNERS;
        if (now === cornersShown) return;
        cornersShown = now;
        created.getSource<GeoJSONSource>("corners")?.setData({ type: "MultiPoint", coordinates: now });
        if (now.length) actionsMarker.setLngLat(now.at(-1)!);
        if (now.length && !actionsShown) actionsMarker.addTo(created);
        if (!now.length && actionsShown) actionsMarker.remove();
        actionsShown = now.length > 0;
      };
      polygon.onPlaced = showCorners;
      const preference = matchMedia("(prefers-color-scheme: dark)");
      const syncAppearance = () => {
        const style = getComputedStyle(document.documentElement);
        setBasemapMode(style.colorScheme === "dark");
        const color = style.getPropertyValue("--color-accent").trim() as `#${string}`;
        for (const id of ["file-line", "plot-line"]) created.setPaintProperty(id, "line-color", color);
        created.setPaintProperty("plot-fill", "fill-color", color);
        created.setPaintProperty("corners", "circle-color", color);
        const drawing = { ...mark, fillColor: color, outlineColor: color };
        terra.updateModeOptions<typeof TerraDrawCircleMode>("circle", { styles: drawing });
        terra.updateModeOptions<typeof TerraDrawPolygonMode>("polygon", {
          styles: { ...drawing, closingPointColor: color, closingPointOutlineColor: color, editedPointColor: color },
        });
        terra.updateModeOptions<typeof TerraDrawSelectMode>("select", { styles: selection(color, onCircle), cursors: SELECT_CURSORS });
      };
      syncAppearance();
      const observer = new MutationObserver(syncAppearance);
      observer.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-palette"] });
      preference.addEventListener("change", syncAppearance);
      stopAppearance = () => {
        observer.disconnect();
        preference.removeEventListener("change", syncAppearance);
      };
      /* A map rebuilt after the page returns starts empty, while the lookup still holds the shape
       * drawn before, so it is drawn again here: the map and "Boundary ready" agree, and Move or
       * reshape can still reach it (review PR21-1). Added, not finished, so nothing is reported. */
      const kept = input.current.drawn;
      if (kept) terra.addFeatures([{ type: "Feature", geometry: kept as GeoJSON.Polygon, properties: { mode: drawnKind.current } }]);
      /* One plot at a time: a finished shape replaces any earlier one. */
      terra.on("finish", (id, context) => {
        showCorners();
        if (context.action === "draw") markFinished(context.mode);
        if (context.action === "draw" && context.mode === "polygon") polygon.finishedOrder = polygon.placed;
        const others = terra.getSnapshot().filter((f) => f.id !== id && isPlot(f));
        if (others.length) terra.removeFeatures(others.map((f) => f.id!));
        tell(context.action === "draw" && (context.mode === "circle" || context.mode === "polygon") ? context.mode : undefined);
      });
      /* A drag ends in "finish" too, so of the shape itself "change" reports only a deletion;
       * reporting every change redrew the lookup on each mouse move (review P5R-10). Whether a
       * shape is half drawn, and how many corners an open outline has, are each told only when
       * they change. They are read from the shape that changed, which carries both before the
       * mode's own counters move, copying that one shape rather than all of them (review LL-R5). */
      let drawingNow = false, cornersNow = 0;
      terra.on("change", (ids, type) => {
        /* An outline finished, dropped or cleared takes its dots and its tick and cross with it. */
        showCorners();
        if (type === "delete") tell();
        const shape = type === "delete" ? undefined
          : ids.map((id) => terra.getSnapshotFeature(id)).find((f) => f?.geometry.type === "Polygon");
        if (!shape && type !== "delete") return;
        const now = shape ? !!shape.properties.currentlyDrawing : terra.getModeState() === "drawing";
        const count = now && shape?.properties.mode === "polygon" ? Number(shape.properties.committedCoordinateCount ?? 0) : now ? cornersNow : 0;
        if (count !== cornersNow) {
          reportCorners.current((cornersNow = count));
          setRefused(false);
        }
        if (now !== drawingNow) reportDrawing.current((drawingNow = now));
        setPlacedCount(cornersNow);
        setDrawing(drawingNow);
      });
      function tell(completed?: "circle" | "polygon") {
        const shape = terra.getSnapshot().find(isPlot);
        drawnKind.current = shape?.properties.mode === "circle" ? "circle" : "polygon";
        report.current(shape ? { type: "Polygon", coordinates: shape.geometry.coordinates } : null, completed);
      }
      /* Backspace or Ctrl+Z takes back the open outline's last corner, as in map and CAD tools. */
      undoKeys = (event: KeyboardEvent) => {
        if (terra.getMode() !== "polygon" || polygon.state !== "drawing") return;
        if (event.key === "Backspace" || ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "z")) {
          event.preventDefault();
          polygon.undo();
        }
      };
      box.addEventListener("keydown", undoKeys);
      draw.current = terra;
      setReadyDraw(terra);
      setReadyMap(created);
    });
    map.current = created;
    /* Next keeps a page you leave alive but hidden, and runs this effect again when you come back
     * (cacheComponents' <Activity>). So the cleanup forgets the map and the drawing tool too:
     * otherwise the next mode change reaches the stopped Terra Draw, which throws "Terra Draw is
     * not enabled" and takes the whole app to its error screen. `ready` returns to false, so the
     * effects below wait for the new map's load. → ../../scripts/rail-return-browser.mjs */
    return () => {
      /* The page's map box outlives this map under <Activity>, so its key listener goes with the map (review DR-6). */
      if (undoKeys) box.removeEventListener("keydown", undoKeys);
      clearTimeout(fold);
      box.removeEventListener("click", keepCredit);
      stopAppearance?.();
      draw.current?.stop();
      draw.current = null;
      outline.current = null;
      circleMode.current = null;
      /* The map rebuilt on return starts empty, so nothing is half drawn any more (review LL-R2). */
      reportDrawing.current(false);
      reportCorners.current(0);
      /* Here too, so no tick or guide step outlives the old map, and no closed hand a drag cut
       * short (review PR43-6). */
      setPlacedCount(0);
      setDrawing(false);
      box.removeAttribute("data-panning");
      /* Nor is anything refused: the old warning would stand over an empty map (review PR42-2). */
      setRefused(false);
      created.remove();
      map.current = null;
      setReadyMap(null);
      setReadyDraw(null);
    };
  }, [actions, layerBox]);

  /* A pasted or chosen file shows on the map as it is typed, before anything is sent. */
  /* Kept by hand though the React Compiler compiles this component: the effect below fits the map
   * whenever this value changes, so it must change only with the file, whatever a later compiler
   * does (owner, 2026-12-13, plan 13 Q6; review P13-D3). */
  const preview = useMemo(() => previewOf(file), [file]);
  const fileShown = !file.trim() || preview.corners.length > 0;

  useEffect(() => {
    const source = map.current?.getSource<GeoJSONSource>("file");
    if (!ready || !source) return;
    const { parsed, corners } = preview;
    if (!corners.length) return void source.setData(EMPTY);
    source.setData(parsed as GeoJSON.GeoJSON);
    map.current!.fitBounds(box(corners), { padding: 40, maxZoom: 16, duration: 0 });
  }, [preview, ready]);

  /* The looked-up plot: outlined, zoomed to, and its area centred above its bounds. */
  useEffect(() => {
    const source = map.current?.getSource<GeoJSONSource>("plot");
    if (!ready || !source) return;
    if (!plot) return void source.setData(EMPTY);
    source.setData({ type: "Feature", properties: {}, geometry: { type: "MultiPolygon", coordinates: plot.polygons } });
    const corners = plot.polygons.flat(2) as [number, number][];
    const bounds = box(corners);
    map.current!.fitBounds(bounds, { padding: 64, maxZoom: 15, duration: 0 });
    const top: [number, number] = [(bounds[0] + bounds[2]) / 2, bounds[3]];
    // The tag lets clicks through, so drawing near the plot's top edge still reaches the map (review R33-S5).
    const tag = document.createElement("span");
    tag.className = "pointer-events-none flex max-w-48 flex-col items-center rounded-tip border border-line bg-surface px-2 py-1 text-12 font-medium text-ink shadow-float";
    if (plot.name) {
      const name = document.createElement("span");
      name.className = "max-w-full truncate font-semibold";
      name.textContent = plot.name;
      tag.append(name);
    }
    const area = document.createElement("span");
    area.dataset.areaTag = "";
    area.textContent = plot.area;
    tag.append(area);
    const marker = new Marker({ element: tag, anchor: "bottom", offset: [0, -8] }).setLngLat(top).addTo(map.current!);
    return () => void marker.remove();
  }, [plot, ready]);

  /* The looked-up spot: zoomed to and pinned, like a plot (review SPOT-1). */
  useEffect(() => {
    if (!ready || !spot) return;
    const at: [number, number] = [spot.longitude, spot.latitude];
    map.current!.jumpTo({ center: at, zoom: SPOT_ZOOM });
    /* Coloured through the theme's class, not a colour read once, so it follows a switch between
     * light and dark (review PR19-5). */
    const pin = new Marker({ color: "currentColor", className: "text-accent" }).setLngLat(at).addTo(map.current!);
    pin.getElement().dataset.spotPin = "";
    return () => void pin.remove();
  }, [spot, ready]);

  const focusPoints = preferPreview ? preview.corners : mode !== "static" && drawn ? positions(drawn)
    : plot ? positions({ coordinates: plot.polygons })
    : spot ? [[spot.longitude, spot.latitude] as [number, number]] : preview.corners;
  const focus = focusBounds(focusPoints);
  function zoomToPlot() {
    if (!readyMap) return;
    const unfinished = mode !== "static" ? draw.current?.getSnapshot().find(feature => feature.properties.currentlyDrawing) : null;
    const openCorners = mode === "polygon" ? outline.current?.placed : undefined;
    const centre = mode === "circle" && circleMode.current?.state === "drawing"
      ? (circleMode.current as unknown as { center?: [number, number] }).center : undefined;
    const draft = unfinished ? positions(unfinished) : openCorners?.length ? openCorners : centre ? [centre] : [];
    const target = focusBounds(draft) ?? focus;
    if (!target) return;
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 350;
    if (target[0] === target[2] && target[1] === target[3]) {
      readyMap.easeTo({ center: [target[0], target[1]], zoom: SPOT_ZOOM, duration });
    } else {
      const size = readyMap.getContainer();
      const padding = Math.min(64, Math.max(24, Math.min(size.clientWidth, size.clientHeight) / 5));
      readyMap.fitBounds(target, { padding, maxZoom: 16, duration });
    }
  }

  /* Terra Draw's own mode for each tool; with no tool chosen ("neutral") a click picks up a shape
   * and a drag pans. A mode is set only when it changes, since setting it again drops what is half
   * drawn; PlotLookup keeps Outline from being put down while corners are placed (review of PR #50, M3). */
  useEffect(() => {
    const terra = draw.current;
    if (!ready || !terra) return;
    const wanted = mode === "neutral" ? "select" : mode;
    if (terra.getMode() !== wanted) {
      terra.setMode(wanted);
      /* The pointer picks up the shape at once, so a finished one can be reshaped straight away. */
      const shape = wanted === "select" && mode !== "neutral" ? terra.getSnapshot().find(isPlot) : undefined;
      if (shape) terra.selectFeature(shape.id!);
      /* A drawing mode keeps a double-click from zooming, so it can finish an outline, and Terra
       * Draw lets it zoom again the moment that mode stops. A finished outline switches the tool
       * at once, so zoom is held off a moment more, or the double-click that finished it zooms
       * in too. */
      if (wanted === "static" && map.current) {
        const held = map.current;
        held.doubleClickZoom.disable();
        const back = window.setTimeout(() => { if (draw.current === terra && terra.getMode() === "static") held.doubleClickZoom.enable(); }, 400);
        return () => clearTimeout(back);
      }
    }
  }, [mode, ready]);

  /* The open outline's last corner, where its tick and cross stand: the area count keeps clear. */
  const openCorner = () => (outline.current?.state === "drawing" ? outline.current.placed.at(-1) : undefined);

  /* What the guide would show now, read when it plays. */
  const where = (): GuideStep | null => {
    const polygon = outline.current, circle = circleMode.current;
    if (mode === "polygon" && polygon) {
      const placed = polygon.state === "drawing" ? polygon.placed : [];
      if (placed.length < 3) return !placed.length ? { kind: "first" } : { kind: "next", from: placed.at(-1)! };
      /* The tick's centre in the map's box, which this component draws, so the guide need not
       * know the markup (review PR43-15); the last corner if it is not drawn yet. */
      const tick = actions.querySelector("[data-draw-finish]")?.getBoundingClientRect(), frame = container.current!.getBoundingClientRect();
      const last = map.current!.project(placed.at(-1)!);
      return { kind: "close", at: tick ? [tick.left + tick.width / 2 - frame.left, tick.top + tick.height / 2 - frame.top] : [last.x, last.y] };
    }
    if (mode === "circle" && circle) {
      // ponytail: the circle's centre is Terra Draw's private state, pinned to 1.39 as OutlineMode is.
      const centre = circle.state === "drawing" ? (circle as unknown as { center?: [number, number] }).center : undefined;
      return centre ? { kind: "edge", centre } : { kind: "centre" };
    }
    return null;
  };

  return (
    <div className="relative h-full min-h-80" onKeyDown={event => { if (event.key === "Escape" && event.target instanceof Node && !!event.currentTarget.querySelector("[data-plot-map]")?.contains(event.target) && (mode === "polygon" || mode === "circle")) onNeutral?.(); }}>
      {tools}
      {/* Terra Draw takes Enter to finish an outline and Escape to drop it. */}
      {/* `data-map-ready` once the drawing tool listens, for the browser checks: a click before it is lost. */}
      <div ref={container} role="region" aria-label={MAP_LABEL} data-plot-map data-map-ready={ready || undefined} className="size-full min-h-80" />
      {/* The map's notes, one column in its top-left corner, so two never lie on one another;
        * what asks for something comes first. Clear of the zoom buttons on the right, and of the
        * forest layer's box above them once a plot is looked up (review PR43-2). */}
      <div data-map-notes className={`pointer-events-none absolute top-2 left-2 z-1 flex ${plot ? "max-w-[calc(100%-13rem)]" : "max-w-[calc(100%-4rem)]"} flex-col items-start gap-1.5 *:pointer-events-auto`}>
        {refused && (
          <p role="alert" className="rounded-tip bg-overlay px-2 py-1 text-13 text-body shadow-float">
            Undo a corner and adjust the boundary before finishing.
          </p>
        )}
        {readyMap && readyDraw && mode !== "static" && <AreaCount map={readyMap} draw={readyDraw} measured={plot?.area} corner={openCorner} />}
        {!fileShown && (
          <p className="rounded-tip bg-overlay px-2 py-1 text-12 text-body shadow-float">{FILE_NOT_SHOWN}</p>
        )}
      </div>
      {readyMap && createPortal(<div className="flex flex-col items-end gap-2">
        {plot && <ForestBaseline map={readyMap} />}
        <Tooltip text="Zoom to plot">
          <button type="button" aria-label="Zoom to plot" data-zoom-to-plot disabled={!focus && !(mode !== "static" && (placedCount > 0 || drawing))} onClick={zoomToPlot}
            className={`${MAP_GLYPH} text-ink`}>
            <TargetIcon />
          </button>
        </Tooltip>
      </div>, layerBox)}
      {readyMap && <DrawGuide map={readyMap} tool={mode === "polygon" || mode === "circle" ? mode : null} stepKey={`${placedCount}:${drawing}`} where={where} />}
      {/* The tick finishes the open outline once it has three corners; the cross drops it, as
        * Escape does, keeping any outline finished before. A person need not find the first
        * corner or know the keys (owner, 2026-11-22). */}
      {placedCount > 0 && createPortal(
        <div data-draw-actions className="flex gap-1.5">
          <Tooltip text={FINISH_BOUNDARY}>
            <button type="button" data-draw-finish aria-label={FINISH_BOUNDARY} disabled={placedCount < 3} onClick={() => outline.current?.finish()}
              className={MAP_ROUND_MAIN}>
              <FinishIcon />
            </button>
          </Tooltip>
          <Tooltip text={DISCARD_OUTLINE}>
            <button type="button" data-draw-discard aria-label={DISCARD_OUTLINE} onClick={() => outline.current?.cleanUp()}
              className={MAP_ROUND}>
              <CloseIcon />
            </button>
          </Tooltip>
        </div>,
        actions,
      )}
    </div>
  );
}

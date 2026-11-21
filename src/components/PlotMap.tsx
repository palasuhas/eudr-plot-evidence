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
 *   - The drawn shape is handed to the lookup, whose one "Look up" sends it through the same door
 *     as a pasted file.
 *   - The plot and its handles take the accent, so the plot reads as the person's own mark, drawn
 *     thicker than any line of the background map, whose pictures are greyed down a little so the
 *     plot is the loudest thing on it (plan 6, task 4).
 *   - Once a plot is looked up, the map zooms to it, draws its outline and shows its area beside
 *     it, whichever way it was given: drawn, a circle by numbers or a file (plan 6, task 4). A
 *     looked-up spot is zoomed to and pinned the same way (review SPOT-1).
 *   - The background map comes through Deforest Lens's own server, never straight from OpenFreeMap, and
 *     carries OpenFreeMap's, OpenMapTiles' and OpenStreetMap's credit in its corner.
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
 *     server's area cap limits its radius.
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
import { useEffect, useImperativeHandle, useMemo, useRef, useState, type Ref } from "react";
import { Map as MapLibre, Marker, NavigationControl, setWorkerUrl, type GeoJSONSource, type TransformStyleFunction } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { TerraDraw, TerraDrawCircleMode, TerraDrawPolygonMode, TerraDrawSelectMode } from "terra-draw";
import { TerraDrawMapLibreGLAdapter } from "terra-draw-maplibre-gl-adapter";
import type { Point, Polygon } from "@/lib/geometry";
import { absoluteSprite } from "@/lib/sprite";
import { basemapMode } from "@/lib/map-appearance";
import { DRAW_CIRCLE, DRAW_OUTLINE, EDIT_SHAPE, FILE_NOT_SHOWN, GFC2020_MAP_CREDIT, MAP_LABEL } from "@/lib/wording";
import { RING } from "./ui";

setWorkerUrl(new URL("../../node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href);

export const MODES = [
  ["polygon", DRAW_OUTLINE],
  ["pan", "Pan map"],
  ["circle", DRAW_CIRCLE],
  ["select", EDIT_SHAPE],
] as const;
export type Mode = (typeof MODES)[number][0];
export type Drawn = { type: "Polygon"; coordinates: unknown };
export type Corner = [number, number];
export type BoundaryEditor = { finish: () => void; clear: () => void };

const EMPTY: GeoJSON.FeatureCollection = { type: "FeatureCollection", features: [] };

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
    <div data-forest-baseline={shown ? far ? "zoom-in" : status : "hidden"} className="rounded-control border border-line bg-surface px-2 py-1 text-12 text-ink shadow-card">
      <label className="flex cursor-pointer items-center gap-1.5">
        <input type="checkbox" checked={shown} onChange={event => { setStatus("loading"); setShown(event.target.checked); }} />
        <span className="size-2.5 shrink-0 rounded-sm border border-ink/20 bg-[#4d9221]" aria-hidden="true" />
        JRC forest cover · 2020
      </label>
      {shown && <div role="status" className="text-muted">
        {far ? "Zoom in to see this layer." : status === "loading" ? <span className="inline-flex items-center gap-1.5"><span aria-hidden="true" className={`${RING} size-3`} />Loading baseline…</span> : status === "unavailable"
          ? <>Baseline unavailable. <button type="button" className="underline" onClick={() => { setStatus("loading"); setAttempt(n => n + 1); }}>Retry</button></> : null}
      </div>}
    </div>
  );
}

export default function PlotMap({
  file,
  mode,
  editor, corners, onCorner, onFinish, onCancel,
  onDrawn,
  drawn = null,
  plot = null,
  spot = null,
}: {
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
  corners: Corner[];
  onCorner: (corner: Corner) => void;
  onFinish: () => void;
  onCancel: () => void;
  onDrawn: (shape: Drawn | null, completed?: "polygon" | "circle") => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibre | null>(null);
  const draw = useRef<TerraDraw | null>(null);
  const [readyMap, setReadyMap] = useState<MapLibre | null>(null);
  const ready = !!readyMap;
  const [invalidDraft, setInvalidDraft] = useState<Corner[] | null>(null);
  /* The latest callback, read by Terra Draw's listeners, which are set once. */
  const report = useRef(onDrawn);
  const input = useRef({ mode, corners, onCorner, onFinish, drawn });
  useEffect(() => {
    report.current = onDrawn;
    input.current = { mode, corners, onCorner, onFinish, drawn };
  });
  useImperativeHandle(editor, () => ({
    clear() { draw.current?.clear(); },
    finish() {
      if (!draw.current || corners.length < 3) return;
      const geometry = { type: "Polygon" as const, coordinates: [[...corners, corners[0]]] };
      const previous = draw.current.getSnapshot().filter(isPlot);
      const [added] = draw.current.addFeatures([{ type: "Feature", geometry, properties: { mode: "polygon" } }]);
      if (added.valid) {
        if (previous.length) draw.current.removeFeatures(previous.map((feature) => feature.id!));
        report.current(geometry, "polygon");
      } else {
        setInvalidDraft(corners);
      }
    },
  }), [corners]);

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
    created.addControl(new NavigationControl({ showCompass: false }), "top-right");
    created.on("load", () => {
      const setBasemapMode = basemapMode(created);
      created.addSource("file", { type: "geojson", data: EMPTY });
      created.addSource("plot", { type: "geojson", data: EMPTY });
      created.addSource("draft", { type: "geojson", data: EMPTY });
      const accent = getComputedStyle(document.documentElement).getPropertyValue("--color-accent").trim() as `#${string}`;
      const mark = { fillColor: accent, fillOpacity: 0.15, outlineColor: accent, outlineWidth: PLOT_LINE };
      created.addLayer({ id: "file-line", type: "line", source: "file", paint: { "line-color": accent, "line-width": PLOT_LINE } });
      created.addLayer({ id: "plot-fill", type: "fill", source: "plot", paint: { "fill-color": accent, "fill-opacity": 0.12 } });
      created.addLayer({ id: "plot-line", type: "line", source: "plot", paint: { "line-color": accent, "line-width": PLOT_LINE } });
      created.addLayer({ id: "draft-line", type: "line", source: "draft", filter: ["==", "$type", "LineString"], paint: { "line-color": accent, "line-width": PLOT_LINE } });
      created.addLayer({ id: "draft-corners", type: "circle", source: "draft", filter: ["==", "$type", "Point"], paint: { "circle-color": accent, "circle-radius": 4, "circle-stroke-width": 1.5, "circle-stroke-color": "#fff" } });
      const terra = new TerraDraw({
        adapter: new TerraDrawMapLibreGLAdapter({ map: created, coordinatePrecision: 9 }),
        modes: [
          new TerraDrawPolygonMode({
            styles: { ...mark, closingPointColor: accent, closingPointOutlineColor: accent, editedPointColor: accent },
          }),
          new TerraDrawCircleMode({ styles: mark }),
          new TerraDrawSelectMode({
            flags: {
              polygon: { feature: { draggable: true, coordinates: { draggable: true, midpoints: true, deletable: true } } },
              circle: { feature: { draggable: true, coordinates: { resizable: "center" } } },
            },
          }),
        ],
      });
      terra.start();
      terra.setMode("static");
      const preference = matchMedia("(prefers-color-scheme: dark)");
      const syncAppearance = () => {
        const style = getComputedStyle(document.documentElement);
        setBasemapMode(style.colorScheme === "dark");
        const color = style.getPropertyValue("--color-accent").trim() as `#${string}`;
        for (const id of ["file-line", "plot-line", "draft-line"]) created.setPaintProperty(id, "line-color", color);
        created.setPaintProperty("plot-fill", "fill-color", color);
        created.setPaintProperty("draft-corners", "circle-color", color);
        const drawing = { ...mark, fillColor: color, outlineColor: color };
        terra.updateModeOptions<typeof TerraDrawCircleMode>("circle", { styles: drawing });
        terra.updateModeOptions<typeof TerraDrawPolygonMode>("polygon", {
          styles: { ...drawing, closingPointColor: color, closingPointOutlineColor: color, editedPointColor: color },
        });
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
      if (kept) terra.addFeatures([{ type: "Feature", geometry: kept as GeoJSON.Polygon, properties: { mode: "polygon" } }]);
      created.on("click", (event) => {
        const current = input.current;
        if (current.mode !== "polygon") return;
        if (current.corners.length >= 3 && created.project(current.corners[0]).dist(event.point) <= 10) {
          current.onFinish();
        } else {
          const { lng, lat } = event.lngLat.wrap();
          current.onCorner([Number(lng.toFixed(9)), Number(lat.toFixed(9))]);
        }
      });
      /* One plot at a time: a finished shape replaces any earlier one. */
      terra.on("finish", (id, context) => {
        const others = terra.getSnapshot().filter((f) => f.id !== id && isPlot(f));
        if (others.length) terra.removeFeatures(others.map((f) => f.id!));
        tell(context.action === "draw" && context.mode === "circle" ? "circle" : undefined);
      });
      /* A drag ends in "finish" too, so "change" is needed only for a deleted shape; reporting
       * every change redrew the lookup on each mouse move (review P5R-10). */
      terra.on("change", (_ids, type) => type === "delete" && tell());
      function tell(completed?: "circle") {
        const shape = terra.getSnapshot().find(isPlot);
        report.current(shape ? { type: "Polygon", coordinates: shape.geometry.coordinates } : null, completed);
      }
      draw.current = terra;
      setReadyMap(created);
    });
    map.current = created;
    /* Next keeps a page you leave alive but hidden, and runs this effect again when you come back
     * (cacheComponents' <Activity>). So the cleanup forgets the map and the drawing tool too:
     * otherwise the next mode change reaches the stopped Terra Draw, which throws "Terra Draw is
     * not enabled" and takes the whole app to its error screen. `ready` returns to false, so the
     * effects below wait for the new map's load. → ../../scripts/rail-return-browser.mjs */
    return () => {
      stopAppearance?.();
      draw.current?.stop();
      draw.current = null;
      created.remove();
      map.current = null;
      setReadyMap(null);
    };
  }, []);

  /* A pasted or chosen file shows on the map as it is typed, before anything is sent. */
  const preview = useMemo(() => {
    let parsed: unknown = null;
    try {
      parsed = JSON.parse(file);
    } catch {}
    const corners = positions(parsed);
    /* A corner off the map (swapped longitude and latitude, say) makes MapLibre throw, so such a
     * file is not shown; the server's geometry door says what is wrong with it (review CR-1). */
    const onMap = corners.every(([x, y]) => Math.abs(x) <= 180 && Math.abs(y) <= 90);
    return { parsed, corners: onMap ? corners : [] };
  }, [file]);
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

  useEffect(() => {
    if (!ready) return;
    draw.current?.setMode(mode === "polygon" || mode === "pan" ? "static" : mode);
    if (map.current && (mode === "polygon" || mode === "pan")) {
      map.current.getCanvas().style.cursor = mode === "polygon" ? "crosshair" : "grab";
    }
  }, [mode, ready]);

  useEffect(() => {
    if (!ready) return;
    const features: GeoJSON.Feature[] = [];
    if (mode === "polygon" || mode === "pan") {
      if (corners.length > 1) features.push({ type: "Feature", properties: {}, geometry: { type: "LineString", coordinates: corners } });
      for (const corner of corners) features.push({ type: "Feature", properties: {}, geometry: { type: "Point", coordinates: corner } });
    }
    map.current?.getSource<GeoJSONSource>("draft")?.setData({ type: "FeatureCollection", features });
  }, [mode, corners, ready]);

  return (
    <div className="relative h-full min-h-80">
      <div
        ref={container} role="region" aria-label={MAP_LABEL} data-plot-map className="size-full min-h-80"
        onKeyUp={(event) => {
          if (mode !== "polygon" || event.target !== map.current?.getCanvas() || !corners.length) return;
          if (event.key === "Escape") onCancel();
          if (event.key === "Enter") onFinish();
        }}
      />
      {/* The map's notes, one column in its top-left corner, so two never lie on one another;
        * what asks for something comes first. Clear of the zoom buttons on the right. */}
      <div data-map-notes className="pointer-events-none absolute top-2 left-2 z-1 flex max-w-[calc(100%-4rem)] flex-col items-start gap-1.5 *:pointer-events-auto">
        {(mode === "polygon" || mode === "pan") && invalidDraft === corners && (
          <p role="alert" className="rounded-tip bg-overlay px-2 py-1 text-13 text-body shadow-card">
            Undo a corner and adjust the boundary before finishing.
          </p>
        )}
        {!fileShown && (
          <p className="rounded-tip bg-overlay px-2 py-1 text-12 text-body shadow-card">{FILE_NOT_SHOWN}</p>
        )}
        {plot && readyMap && <ForestBaseline map={readyMap} />}
      </div>
    </div>
  );
}

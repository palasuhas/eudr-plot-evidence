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
 *     MapLibre and Terra Draw paint with a value, not a CSS variable, so the token is read once
 *     when the map loads; a theme change shows the other mode's accent after a reload.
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
import { DRAW_CIRCLE, DRAW_OUTLINE, EDIT_SHAPE, FILE_NOT_SHOWN, MAP_LABEL } from "@/lib/wording";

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
  plot?: { polygons: Polygon[]; area: string } | null;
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
  const [ready, setReady] = useState(false);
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
    const created = new MapLibre({
      container: container.current!,
      style: `${origin}/api/basemap/styles/liberty`,
      transformStyle: overviewStyle,
      center: [5, 18],
      zoom: Math.max(1, Math.log2(container.current!.clientWidth / 512) + 0.03),
      transformRequest: (url) => ({ url: url.startsWith("/") ? origin + url : url }),
    });
    created.addControl(new NavigationControl({ showCompass: false }), "top-right");
    created.on("load", () => {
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
      setReady(true);
    });
    map.current = created;
    /* Next keeps a page you leave alive but hidden, and runs this effect again when you come back
     * (cacheComponents' <Activity>). So the cleanup forgets the map and the drawing tool too:
     * otherwise the next mode change reaches the stopped Terra Draw, which throws "Terra Draw is
     * not enabled" and takes the whole app to its error screen. `ready` returns to false, so the
     * effects below wait for the new map's load. → ../../scripts/rail-return-browser.mjs */
    return () => {
      draw.current?.stop();
      draw.current = null;
      created.remove();
      map.current = null;
      setReady(false);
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
    map.current!.fitBounds(bounds, { padding: 64, maxZoom: 16, duration: 0 });
    const top: [number, number] = [(bounds[0] + bounds[2]) / 2, bounds[3]];
    const tag = document.createElement("span");
    tag.dataset.areaTag = "";
    tag.className = "pointer-events-none rounded-tip bg-overlay px-2 py-1 text-12 font-medium text-ink shadow-float";
    tag.textContent = plot.area;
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
      {!fileShown && (
        <p className="absolute top-2 left-2 rounded-tip bg-overlay px-2 py-1 text-12 text-body shadow-float">{FILE_NOT_SHOWN}</p>
      )}
      {(mode === "polygon" || mode === "pan") && invalidDraft === corners && (
        <p role="alert" className="absolute top-2 left-2 rounded-tip bg-overlay px-2 py-1 text-13 text-body">
          Undo a corner and adjust the boundary before finishing.
        </p>
      )}
    </div>
  );
}

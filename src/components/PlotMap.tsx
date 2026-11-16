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
 *   - The plot and its handles take the accent, so the plot reads as the person's own mark.
 *   - The background map comes through S3's own server, never straight from OpenFreeMap, and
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
 *
 * → ./PlotLookup.tsx, ../lib/basemap.ts, ../proxy.ts
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Map as MapLibre, NavigationControl, setWorkerUrl, type GeoJSONSource } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { TerraDraw, TerraDrawCircleMode, TerraDrawPolygonMode, TerraDrawSelectMode } from "terra-draw";
import { TerraDrawMapLibreGLAdapter } from "terra-draw-maplibre-gl-adapter";
import { DRAW_CIRCLE, DRAW_OUTLINE, EDIT_SHAPE, FILE_NOT_SHOWN, MAP_LABEL } from "@/lib/wording";

setWorkerUrl(new URL("../../node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href);

export const MODES = [
  ["polygon", DRAW_OUTLINE],
  ["circle", DRAW_CIRCLE],
  ["select", EDIT_SHAPE],
] as const;
export type Mode = (typeof MODES)[number][0];
export type Drawn = { type: "Polygon"; coordinates: unknown };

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

export default function PlotMap({
  file,
  mode,
  clear,
  onDrawn,
}: {
  file: string;
  /** "static" draws nothing and leaves the drawn shape as it is. */
  mode: Mode | "static";
  /** Counts presses of Clear: each new number wipes the drawing. */
  clear: number;
  onDrawn: (shape: Drawn | null) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibre | null>(null);
  const draw = useRef<TerraDraw | null>(null);
  const [ready, setReady] = useState(false);
  /* The latest callback, read by Terra Draw's listeners, which are set once. */
  const report = useRef(onDrawn);
  useEffect(() => {
    report.current = onDrawn;
  });

  useEffect(() => {
    const origin = window.location.origin;
    const created = new MapLibre({
      container: container.current!,
      style: `${origin}/api/basemap/styles/liberty`,
      center: [-20, 0],
      zoom: 1,
      transformRequest: (url) => ({ url: url.startsWith("/") ? origin + url : url }),
    });
    created.addControl(new NavigationControl({ showCompass: false }), "top-right");
    created.on("load", () => {
      created.addSource("file", { type: "geojson", data: EMPTY });
      const accent = getComputedStyle(document.documentElement).getPropertyValue("--color-accent").trim() as `#${string}`;
      const mark = { fillColor: accent, fillOpacity: 0.15, outlineColor: accent, outlineWidth: 2 };
      created.addLayer({ id: "file-line", type: "line", source: "file", paint: { "line-color": accent, "line-width": 2 } });
      const terra = new TerraDraw({
        adapter: new TerraDrawMapLibreGLAdapter({ map: created }),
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
      terra.setMode("polygon");
      /* One plot at a time: a finished shape replaces any earlier one. */
      terra.on("finish", (id) => {
        const others = terra.getSnapshot().filter((f) => f.id !== id && isPlot(f));
        if (others.length) terra.removeFeatures(others.map((f) => f.id!));
        tell();
      });
      /* A drag ends in "finish" too, so "change" is needed only for a deleted shape; reporting
       * every change redrew the lookup on each mouse move (review P5R-10). */
      terra.on("change", (_ids, type) => type === "delete" && tell());
      function tell() {
        const shape = terra.getSnapshot().find(isPlot);
        report.current(shape ? { type: "Polygon", coordinates: shape.geometry.coordinates } : null);
      }
      draw.current = terra;
      setReady(true);
    });
    map.current = created;
    return () => {
      draw.current?.stop();
      created.remove();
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
    /* A reduce, not Math.min(...), which overflows the stack on a large file. */
    const box = corners.reduce(
      ([w, s, e, n], [x, y]) => [Math.min(w, x), Math.min(s, y), Math.max(e, x), Math.max(n, y)],
      [Infinity, Infinity, -Infinity, -Infinity],
    ) as [number, number, number, number];
    map.current!.fitBounds(box, { padding: 40, maxZoom: 16, duration: 0 });
  }, [preview, ready]);

  useEffect(() => {
    if (ready) draw.current?.setMode(mode);
  }, [mode, ready]);

  useEffect(() => {
    if (!clear) return;
    draw.current?.clear();
    report.current(null);
  }, [clear]);

  return (
    <div className="relative h-full min-h-80">
      <div ref={container} role="region" aria-label={MAP_LABEL} data-plot-map className="size-full min-h-80" />
      {!fileShown && (
        <p className="absolute top-2 left-2 rounded-tip bg-overlay px-2 py-1 text-12 text-body shadow-float">{FILE_NOT_SHOWN}</p>
      )}
    </div>
  );
}

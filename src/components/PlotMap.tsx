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
 *   - Three tools: draw an outline, drop a circle, and move or reshape what is drawn. One plot at
 *     a time: finishing a new shape replaces the old one.
 *   - "Look up this plot" sends the drawn shape through the same lookup as a pasted file.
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
 * → ./PlotLookup.tsx, ../lib/basemap.ts, ../proxy.ts
 */
import { useEffect, useMemo, useRef, useState } from "react";
import { Map as MapLibre, NavigationControl, setWorkerUrl, type GeoJSONSource } from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { TerraDraw, TerraDrawCircleMode, TerraDrawPolygonMode, TerraDrawSelectMode } from "terra-draw";
import { TerraDrawMapLibreGLAdapter } from "terra-draw-maplibre-gl-adapter";
import { Busy } from "@/components/Waiting";
import {
  CLEAR_SHAPE,
  DRAW_CIRCLE,
  DRAW_OUTLINE,
  EDIT_SHAPE,
  FILE_NOT_SHOWN,
  LOOK_UP_PLOT,
  MAP_HINT,
  MAP_LABEL,
} from "@/lib/wording";

setWorkerUrl(new URL("../../node_modules/maplibre-gl/dist/maplibre-gl-worker.mjs", import.meta.url).href);

const BUTTON = "rounded-md bg-overlay px-3 py-1.5 text-sm font-medium aria-pressed:outline aria-pressed:outline-2";
const MODES = [
  ["polygon", DRAW_OUTLINE],
  ["circle", DRAW_CIRCLE],
  ["select", EDIT_SHAPE],
] as const;
type Mode = (typeof MODES)[number][0];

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
  since,
  onLookUp,
}: {
  file: string;
  since: number | null;
  onLookUp: (geojson: { type: "Polygon"; coordinates: unknown }) => void;
}) {
  const container = useRef<HTMLDivElement>(null);
  const map = useRef<MapLibre | null>(null);
  const draw = useRef<TerraDraw | null>(null);
  const [ready, setReady] = useState(false);
  const [mode, setMode] = useState<Mode>("polygon");
  const [drawn, setDrawn] = useState(false);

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
      created.addLayer({ id: "file-line", type: "line", source: "file", paint: { "line-color": "#b4462b", "line-width": 2 } });
      const terra = new TerraDraw({
        adapter: new TerraDrawMapLibreGLAdapter({ map: created }),
        modes: [
          new TerraDrawPolygonMode(),
          new TerraDrawCircleMode(),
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
        setDrawn(true);
      });
      terra.on("change", () => setDrawn(terra.getSnapshot().some(isPlot)));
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

  function choose(next: Mode) {
    draw.current?.setMode(next);
    setMode(next);
  }

  function lookUp() {
    const shape = draw.current?.getSnapshot().find(isPlot);
    if (shape) onLookUp({ type: "Polygon", coordinates: shape.geometry.coordinates });
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm text-muted">{MAP_HINT}</p>
      <div className="flex flex-wrap gap-2" role="toolbar" aria-label={MAP_LABEL}>
        {MODES.map(([name, label]) => (
          <button
            key={name}
            type="button"
            disabled={!ready}
            aria-pressed={mode === name}
            onClick={() => choose(name)}
            className={BUTTON}
          >
            {label}
          </button>
        ))}
        <button
          type="button"
          disabled={!drawn}
          onClick={() => {
            draw.current?.clear();
            setDrawn(false);
          }}
          className={BUTTON}
        >
          {CLEAR_SHAPE}
        </button>
      </div>
      <div ref={container} role="region" aria-label={MAP_LABEL} data-plot-map className="h-80 w-full overflow-hidden rounded-md border border-line" />
      {!fileShown && <p className="text-sm">{FILE_NOT_SHOWN}</p>}
      <button
        type="button"
        disabled={!drawn || since !== null}
        onClick={lookUp}
        className="self-start rounded-md bg-overlay px-4 py-2 font-medium"
      >
        <Busy since={since} idle={LOOK_UP_PLOT} busy="Looking up…" />
      </button>
    </div>
  );
}

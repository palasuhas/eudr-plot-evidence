"use client";
/**
 * PURPOSE
 *
 *   One lookup reads at most 10,000 hectares, and a person drawing on a map cannot see how large
 *   their shape is. This note on the map counts its hectares while they draw, beside the limit, so
 *   a shape that is too large is seen before it is sent, not refused after.
 *
 * SUMMARY
 *
 *   - Before anything is drawn it says the limit, in the map's corner. Then the shape's area sits
 *     just above the shape and follows it as the pointer moves (owner, 2026-12-24).
 *   - It goes below the shape when there is no room above, when the outline's tick and cross are
 *     up there, or when a looked-up plot's own tag may be. A shape filling the map keeps its count
 *     inside the map's top edge.
 *   - Over the limit it says so, and what to do; Look up waits until the shape is smaller
 *     (./PlotLookup.tsx).
 *   - Silent while the map already shows the same area beside the looked-up plot.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Its own component, listening to Terra Draw and the map itself, so a mouse move redraws this
 *   line and not the map or the lookup (review P5R-10). The area is ../lib/geometry.ts `hectares`,
 *   the sum the server holds a plot to. Only the over-limit line is read aloud: a count that
 *   changes with every move of the pointer would never stop talking.
 *   Placed in pixels, not as a MapLibre marker, so it can be kept inside the map.
 *
 * → ./PlotMap.tsx, ../lib/geometry.ts, ../../scripts/area-count.test.mjs
 */
import type { Map as MapLibre } from "maplibre-gl";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { TerraDraw } from "terra-draw";
import { hectares, isTooLarge, type Polygon } from "@/lib/geometry";
import { AREA_LIMIT, AREA_TOO_LARGE, areaOfLimit, plotArea } from "@/lib/wording";

/* Room the count needs: half its width, its height with the warning line, its gap from the shape,
 * and what the zoom buttons (right) and the drawing tools (bottom) take. */
const HALF = 140, TALL = 56, GAP = 10, BUTTONS = 56, TOOLS = 64;

type Shown = { area: number; left: number; top: number; above: boolean; inView: boolean };

/* The shape being drawn before any finished one, which stays on the map until it is replaced. */
function shapeOn(map: MapLibre, draw: TerraDraw, tagged: boolean, corner: () => [number, number] | undefined): Shown | null {
  const shapes = draw.getSnapshot().filter((f) => f.geometry.type === "Polygon");
  const shape = shapes.find((f) => f.properties.currentlyDrawing) ?? shapes[0];
  if (!shape) return null;
  const polygon = shape.geometry.coordinates as Polygon;
  const area = hectares([polygon]);
  if (!area) return null;
  const points = polygon[0].map((at) => map.project(at));
  const xs = points.map((p) => p.x), ys = points.map((p) => p.y);
  const [west, east, north, south] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const { clientWidth: width, clientHeight: height } = map.getContainer();
  const last = corner();
  const busy = tagged || (!!last && map.project(last).y < (north + south) / 2);
  const fitsAbove = north - GAP - TALL >= 0, fitsBelow = south + GAP + TALL <= height - TOOLS;
  const above = fitsAbove && !(busy && fitsBelow);
  const top = above ? north - GAP : fitsBelow ? south + GAP : GAP;
  const left = Math.max(HALF, Math.min(width - HALF - BUTTONS, (west + east) / 2));
  return { area, left: width < 2 * HALF + BUTTONS ? (width - BUTTONS) / 2 : left, top, above, inView: east > 0 && west < width && south > 0 && north < height };
}

/** `measured` is the area the map already shows for the looked-up plot, in words; `corner` reads
 *  the open outline's last corner, where its tick and cross are. */
export function AreaCount({ map, draw, measured, corner }: { map: MapLibre; draw: TerraDraw; measured?: string; corner: () => [number, number] | undefined }) {
  const [shown, setShown] = useState<Shown | null>(null);
  const tagged = measured !== undefined;
  useEffect(() => {
    const count = () => setShown(shapeOn(map, draw, tagged, corner));
    /* A shape kept from before the page was left is on the map already. */
    const first = requestAnimationFrame(count);
    draw.on("change", count);
    const moved = map.on("move", count);
    return () => {
      cancelAnimationFrame(first);
      draw.off("change", count);
      moved.unsubscribe();
    };
  }, [map, draw, tagged, corner]);

  const look = "rounded-tip bg-overlay px-2 py-1 text-13 text-body shadow-float";
  if (!shown) return <p data-area-count className={`${look} font-semibold text-ink`}>{AREA_LIMIT}</p>;
  if (!shown.inView || measured === plotArea(shown.area)) return null;
  const over = isTooLarge(shown.area);
  return createPortal(
    <div data-area-count data-over={over || undefined} data-side={shown.above ? "above" : "below"}
      className={`${look} pointer-events-none absolute top-0 left-0 z-1 w-max max-w-[calc(100%-4rem)] text-center`}
      style={{ transform: `translate(${shown.left}px, ${shown.top}px) translate(-50%, ${shown.above ? "-100%" : "0"})` }}>
      <p className={`font-semibold tabular-nums ${over ? "text-error" : "text-ink"}`}>{areaOfLimit(shown.area)}</p>
      <p role="status">{over ? AREA_TOO_LARGE : ""}</p>
    </div>,
    map.getContainer(),
  );
}

/**
 * PURPOSE
 *
 *   Makes the background map follow the app's display mode: a dark map in dark mode, the provider's
 *   own day colours in light mode, switched in place without reloading the map or losing a
 *   half-drawn plot.
 *
 * SUMMARY
 *
 *   - Repaints only colours, and dims the provider's raster layers: every road, river, label and
 *     line width stays the provider's own.
 *   - Remembers each layer's day colour once, so switching back restores exactly what was there.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   nightPaint(layer)
 *     The dark colour for each kind of layer, chosen by its source layer (water, land cover,
 *     buildings), with one fallback per kind. Kinds it does not name, such as circles, are left
 *     alone.
 *   basemapMode(map)
 *     Captures the day paints after the style loads and returns a switch; a repeat call with the
 *     same mode does nothing, so the page's observer can call it freely.
 *
 * → ../components/PlotMap.tsx
 * → ../../scripts/map-appearance.test.mjs
 */
import type { LayerSpecification, Map as MapLibre } from "maplibre-gl";

type PaintKey = Parameters<MapLibre["getPaintProperty"]>[1];

/** Change the basemap's ink, preserving each layer's real features, filtering, line widths and labels. */
export function nightPaint(layer: LayerSpecification): [PaintKey, string | number][] {
  const source = "source-layer" in layer ? layer["source-layer"] : undefined;
  switch (layer.type) {
    case "background": return [["background-color", "#343b34"]];
    case "raster": return [["raster-opacity", 0.08], ["raster-brightness-max", 0.45]];
    case "fill": {
      const color = source === "water" ? "#344f61"
        : source === "building" ? "#575954"
        : layer.id === "landcover_wood" ? "#263f32"
        : source === "landcover" || source === "park" ? "#455544" : "#424740";
      return [["fill-color", color], ["fill-outline-color", color]];
    }
    case "fill-extrusion": return [["fill-extrusion-color", "#565a53"]];
    case "line": {
      const color = source === "waterway" ? "#507383" : source === "boundary" ? "#878e82"
        : layer.id.includes("casing") ? "#343b36" : "#71776a";
      return [["line-color", color]];
    }
    case "symbol": return [["text-color", "#e4e8dc"], ["text-halo-color", "#29302c"]];
    default: return [];
  }
}

/** Capture the provider's day paints once. Changing display mode never reloads the tiles or drawing editor. */
export function basemapMode(map: MapLibre) {
  const paints = map.getStyle().layers.flatMap((layer) =>
    nightPaint(layer).map(([property, night]) => ({
      layer: layer.id, property, night, day: map.getPaintProperty(layer.id, property),
    })),
  );
  let dark = false;
  return (next: boolean) => {
    if (dark === next) return;
    dark = next;
    for (const paint of paints) {
      map.setPaintProperty(paint.layer, paint.property, dark ? paint.night : paint.day);
    }
  };
}

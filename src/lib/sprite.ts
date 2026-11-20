/**
 * PURPOSE
 *
 *   The background map draws small pictures, such as road-number badges, from one sheet of
 *   icons. The map library will only fetch that sheet from a full web address, but this app's
 *   map server hands it a short one. Without this, the icons never load and the browser logs
 *   an error on every map.
 *
 * SUMMARY
 *
 *   - Turns the icon sheet's short address into a full one on this site, before the map loads it.
 *   - Leaves a full address, or a style with no icon sheet, as it is.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   absoluteSprite
 *     lib/basemap.ts rewrites OpenFreeMap's addresses to paths on purpose, so a page under any
 *     host asks that host. transformRequest adds the origin to tiles and fonts, but MapLibre 6
 *     checks the sprite with `new URL(url)` before any request is made, and throws on a path.
 *     PlotMap's transformStyle runs first, so the origin is added there. Pure, so it is tested
 *     without a browser. → ../../scripts/sprite.test.mjs
 *
 * → ../components/PlotMap.tsx, ./basemap.ts
 */
import type { StyleSpecification } from "maplibre-gl";

type Sprite = StyleSpecification["sprite"];

export function absoluteSprite(sprite: Sprite, origin: string): Sprite {
  if (typeof sprite === "string") return new URL(sprite, origin).href;
  return sprite?.map(({ id, url }) => ({ id, url: new URL(url, origin).href }));
}

/**
 * PURPOSE
 *
 *   The map's "Zoom to plot" button brings the plot back into view after a person has panned or
 *   zoomed away. This works out the box the plot fits in, so the map can frame it.
 *
 * SUMMARY
 *
 *   - Takes the plot's corners, or a single location, and returns the box around them.
 *   - Skips any position that is not a real place.
 *   - A plot that crosses the line where east meets west, in the Pacific, gets the narrow box across
 *     that line, not one round the whole world.
 *   - It never asks for the device's own location.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Returns [west, south, east, north], or null with no valid position. Longitudes are sorted on a
 *   0–360 circle and the box starts after the largest gap between them; east may then pass 180,
 *   which MapLibre's fitBounds takes as it is.
 *
 * → ../components/PlotMap.tsx
 * → ../../scripts/map-focus.test.mjs
 */
export function focusBounds(points: [number, number][]): [number, number, number, number] | null {
  const valid = points.filter(([x, y]) => Number.isFinite(x) && Number.isFinite(y) && Math.abs(y) <= 90);
  if (!valid.length) return null;
  const longitudes = valid.map(([x]) => ((x % 360) + 360) % 360).sort((a, b) => a - b);
  let largest = -1, after = 0;
  for (let i = 0; i < longitudes.length; i++) {
    const gap = (longitudes[(i + 1) % longitudes.length] + (i === longitudes.length - 1 ? 360 : 0)) - longitudes[i];
    if (gap > largest) { largest = gap; after = (i + 1) % longitudes.length; }
  }
  let west = longitudes[after], east = longitudes[(after + longitudes.length - 1) % longitudes.length];
  if (east < west) east += 360;
  if (west > 180) { west -= 360; east -= 360; }
  let south = 90, north = -90;
  for (const [, y] of valid) { south = Math.min(south, y); north = Math.max(north, y); }
  return [west, south, east, north];
}

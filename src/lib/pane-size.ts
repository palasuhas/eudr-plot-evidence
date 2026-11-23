/**
 * PURPOSE
 *
 *   The sidebar, the result pane and the chat can each be made wider or taller by dragging a
 *   divider. This keeps every one of them usable when the window gets smaller: a pane never grows
 *   so wide that its neighbour has no room, and never shrinks below a size that can still be read.
 *
 * SUMMARY
 *
 *   - clampSize: a size kept between its smallest and largest.
 *   - paneLimits: the smallest and largest a pane may be, given the room there is and how much its
 *     neighbour needs. When there is too little room for both, the neighbour's need wins.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Sizes are CSS pixels, measured from the pane's container, not the screen. The caller keeps the
 *   size the person dragged to and clamps only what it shows, so widening the window again brings
 *   that size back. A size that is not a number falls to the smallest.
 *
 * → ../components/Splitter.tsx, ../components/Rail.tsx, ../components/Workspace.tsx
 * → ../../scripts/pane-size.test.mjs
 */

export const clampSize = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, Number.isFinite(value) ? value : min));

/** `total` is the room there is, `reserve` what the neighbour needs, `minimum` and `maximum` this pane's own limits. */
export function paneLimits(total: number, reserve: number, minimum: number, maximum = Infinity) {
  const max = Math.max(0, Math.min(maximum, total - reserve));
  return { min: Math.min(minimum, max), max };
}

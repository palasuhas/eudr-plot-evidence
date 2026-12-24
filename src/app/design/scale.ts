/**
 * PURPOSE
 *
 *   The list the design reference page draws: every text size, corner, gap, weight, colour and
 *   shadow the app may use, each with a line on when to use it. A check holds it to the styles,
 *   so a value added to the styles and left off this list fails the tests.
 *
 * SUMMARY
 *
 *   - Each entry names a value and says, in a line, where it belongs.
 *   - The values themselves are not typed here: the page measures each one from the app's own
 *     styles as it draws it.
 *   - The lines follow the owner's choices of 2026-12-13 (plan 14, DS-Q1 to DS-Q8) and the type
 *     steps of plan 5.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Class names in full
 *     Tailwind builds a class only if it finds the whole name in the source, so each sample's class
 *     is written out here (`text-display-lg`, never `text-${name}`).
 *   Colours by short name
 *     A colour is listed without its `--color-` prefix and the page adds it. The result-colour
 *     check fails on the result green's or red's full class or token name outside a result's label,
 *     and a reference swatch is not a result.
 *   Kept in step
 *     ../../../scripts/design-page.test.mjs fails if globals.css, palettes.css, the scale check's
 *     gaps and weights, or ui.ts's shared looks hold anything this list or the page leaves out.
 *
 * → ./page.tsx
 * → ../../../docs/decisions/screens.md#one-scale-for-type-corners-gaps-weights-colours-and-shadows
 */

export type Entry = { name: string; className: string; use: string };

export const TEXT: Entry[] = [
  { name: "display-lg", className: "text-display-lg font-bold", use: "The landing page's hero title only. Grows with its column, from 36 to 88 pixels." },
  { name: "display", className: "text-display font-bold", use: "The lookup's title. Grows with the window, from 28 to 40." },
  { name: "32", className: "text-32 font-bold", use: "A page's title." },
  { name: "24", className: "text-24 font-semibold", use: "A section's title on a page." },
  { name: "17", className: "text-17 font-semibold", use: "A small title: a card's or a step's heading." },
  { name: "15", className: "text-15", use: "Large text: a reading page's paragraphs and a fold's title." },
  { name: "13", className: "text-13", use: "Ordinary text: buttons, fields, results, tables." },
  { name: "12", className: "text-12", use: "Captions, a field's label, a chip, small print." },
];

export const RADIUS: Entry[] = [
  { name: "tip", className: "rounded-tip", use: "Small marks: a tooltip, a segmented choice's option, a table head's ends." },
  { name: "control", className: "rounded-control", use: "Buttons, fields and the segmented choice's box." },
  { name: "panel", className: "rounded-panel", use: "Cards, tiles, folds and panes." },
  { name: "main", className: "rounded-main", use: "A page's main object: the lookup box and the result card." },
  { name: "full", className: "rounded-full", use: "Chips, the waiting ring, a slider's track, a colour swatch." },
];

/* In pixels: the scale check's list, ../../../scripts/design-reader.mjs GAPS. */
export const GAPS: (Entry & { px: number })[] = [
  { px: 2, name: "0.5", className: "gap-0.5", use: "Inside small controls only: between a segmented choice's options." },
  { px: 4, name: "1", className: "gap-1", use: "Tight: a chip's icon and its words." },
  { px: 6, name: "1.5", className: "gap-1.5", use: "Inside small controls only: a field's label and its box." },
  { px: 8, name: "2", className: "gap-2", use: "A button's icon and its words; lines inside a tile." },
  { px: 12, name: "3", className: "gap-3", use: "Fields in a row; a facts row's columns." },
  { px: 16, name: "4", className: "gap-4", use: "Tiles in a column; a tile's padding." },
  { px: 20, name: "5", className: "gap-5", use: "Between groups inside a card." },
  { px: 24, name: "6", className: "gap-6", use: "A page's side padding; steps side by side." },
  { px: 32, name: "8", className: "gap-8", use: "Between a page's sections." },
  { px: 40, name: "10", className: "gap-10", use: "Between a reading page's sections." },
  { px: 48, name: "12", className: "gap-12", use: "Between the landing page's blocks." },
  { px: 64, name: "16", className: "gap-16", use: "Between the landing page's sections, the widest step." },
];

/* The scale check's list, ../../../scripts/design-reader.mjs WEIGHT_SCALE. */
export const WEIGHTS: (Entry & { weight: number })[] = [
  { weight: 400, name: "normal", className: "font-normal", use: "Reading text, and what a field holds." },
  { weight: 500, name: "medium", className: "font-medium", use: "Buttons, labels, and a chosen thing." },
  { weight: 600, name: "semibold", className: "font-semibold", use: "Titles: a section, a card, a tile, a table's head." },
  { weight: 700, name: "bold", className: "font-bold", use: "A page's title and the two display sizes." },
];

export const SHADOWS: Entry[] = [
  { name: "card", className: "shadow-card", use: "Things that rest on the page: cards, tiles, the chosen option. Off in dark mode." },
  { name: "float", className: "shadow-float", use: "Things that lie over something: menus, tooltips, and everything over the map." },
  { name: "float-shape", className: "filter-(--shadow-float-shape)", use: "Float's version for a shape rather than a box, such as the draw guide's cursor; the shape's own outline is its rim." },
];

/** Each colour's full custom property, and the line on its use. Grouped as the page shows them. */
export const COLOURS: { group: string; prefix: string; colours: { name: string; use: string }[] }[] = [
  {
    group: "Layers, back to front",
    prefix: "--color-",
    colours: [
      { name: "rail", use: "The sidebar." },
      { name: "canvas", use: "The page behind everything." },
      { name: "surface", use: "A card, or a pane on the page." },
      { name: "raised", use: "A tile inside a pane, a disabled field, a switch's track." },
      { name: "overlay", use: "A chosen thing, and a menu's layer." },
      { name: "hover", use: "The wash under a pointer." },
      { name: "scrim", use: "The shade behind a dialog or the draw guide's spotlight." },
    ],
  },
  {
    group: "Words",
    prefix: "--color-",
    colours: [
      { name: "ink", use: "Titles and anything chosen." },
      { name: "body", use: "Ordinary text." },
      { name: "muted", use: "Secondary text: a label, a caption." },
      { name: "faint", use: "A placeholder, a disabled control's words." },
    ],
  },
  {
    group: "Lines",
    prefix: "--color-",
    colours: [
      { name: "line", use: "A hairline between rows, a quiet border." },
      { name: "card-edge", use: "A card's or tile's edge, a step brighter in dark mode." },
      { name: "outline", use: "A field's or grey button's border." },
      { name: "rim", use: "The float shadow's ring." },
    ],
  },
  {
    group: "Meaning",
    prefix: "--color-",
    colours: [
      { name: "accent", use: "Links and the keyboard's focus ring." },
      { name: "accent-soft", use: "A faint accent wash behind a mark, or a small chat button." },
      { name: "accent-soft-hover", use: "That wash on a chat button pointed at." },
      { name: "on-accent", use: "Words on the accent." },
      { name: "error", use: "A refusal or a failure." },
      { name: "confirm", use: "A step that worked, such as a saved plot." },
      { name: "result-green", use: "A result label's green, on that label only." },
      { name: "result-red", use: "A result label's red, on that label only." },
    ],
  },
  {
    group: "The main button and the second button",
    prefix: "--color-",
    colours: [
      { name: "gradient-from", use: "The main button's fill, left end." },
      { name: "gradient-to", use: "The main button's fill, right end." },
      { name: "on-gradient", use: "Words on the main button." },
      { name: "edge-from", use: "The second button's edge, left end." },
      { name: "edge-to", use: "The second button's edge, right end." },
    ],
  },
  {
    group: "The sidebar",
    prefix: "--nav-",
    colours: [
      { name: "ink", use: "The sidebar's titles." },
      { name: "body", use: "The sidebar's words." },
      { name: "muted", use: "The sidebar's secondary words and icons." },
      { name: "line", use: "The sidebar's hairlines." },
      { name: "hover", use: "The sidebar's wash under a pointer." },
      { name: "selected", use: "The sidebar's chosen row in palettes other than Paper and moss." },
      { name: "focus", use: "The sidebar's focus ring." },
    ],
  },
  {
    group: "A chosen thing, in Paper and moss",
    prefix: "--",
    colours: [
      { name: "knob-from", use: "The chosen wash's rose end." },
      { name: "knob-mid", use: "The chosen wash's middle." },
      { name: "knob-to", use: "The chosen wash's sage end." },
      { name: "knob-edge", use: "The chosen wash's edge." },
      { name: "on-knob", use: "Words on the chosen wash." },
    ],
  },
  {
    group: "Figures and maps",
    prefix: "--",
    colours: [
      { name: "figure-wash-from", use: "The result's headline figures' wash, rose end." },
      { name: "figure-wash-to", use: "The result's headline figures' wash, sage end." },
      { name: "map-jrc-forest", use: "The JRC forest map's legend green, the same in every palette and theme." },
      { name: "map-hover", use: "A button on the map under a pointer: solid, so the map never shows through it." },
      { name: "map-hover-raised", use: "The same step for a map button resting on the raised layer: Undo and Clear." },
    ],
  },
];

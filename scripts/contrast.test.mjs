/**
 * PURPOSE
 *
 *   Text that is too faint for its background is hard or impossible to read, and the fault is
 *   invisible to whoever picked the colours on a good screen. This check holds every
 *   text-and-background pair to the WCAG AA floor in both themes, so a colour change cannot
 *   quietly make the app harder to read.
 *
 * SUMMARY
 *
 *   - Reads the colour tokens out of the stylesheets themselves, never out of a copy.
 *   - Asserts the contrast floor for each pair the project lists, light and dark, and again for
 *     each of the four palettes as palettes.css paints them, the sidebar included.
 *   - Checks the rail, page, card and interaction fills in both themes.
 *   - Measures declared tokens, not painted pixels: a translucent layer still needs a browser.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   CONFIGURE, PAIRS, FILLS, EXEMPT
 *     The project's to write when this is ported. The lists are the deliverable; the maths, the
 *     parser and the reporting are done. A second list of hex codes is the bug this prevents.
 *   *.test.mjs
 *     The name a `node --test scripts/*.test.mjs` glob picks up, with no change to package.json.
 *
 * → ../docs/decisions/code.md#every-non-trivial-step-leaves-a-check
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { contrast, luminance, over, parseColour } from "./colour.mjs";

// ============================ CONFIGURE ====================================================

/** Where the colour tokens are declared. One file, or this test is measuring a copy. */
const STYLESHEET = "../src/app/globals.css";

/** The three blocks the tokens live in. Adjust the markers to this project's stylesheet:
 *  the light block, and the dark theme written twice — once under the media query and once
 *  under the attribute selector the theme toggle sets. */
const LIGHT_BLOCK = "@theme";
/** The plain root block after it, which holds the light values no class is built from: the
 *  motion lengths and, since plan 14's task 3, the shadows' values (`--shadow-card-value`). */
const LIGHT_ROOT_BLOCK = "\n:root {";
const DARK_MEDIA_BLOCK = "@media (prefers-color-scheme: dark)";
const DARK_ATTR_BLOCK = ':root[data-theme="dark"]';

/** Token naming. `colour("ink")` reads `--color-ink`; change the prefix if this project's
 *  tokens are spelled differently. */
const TOKEN_PREFIX = "--color-";

// ===========================================================================================

const CSS = readFileSync(
  fileURLToPath(new URL(STYLESHEET, import.meta.url)),
  "utf8",
).replace(/\/\*[\s\S]*?\*\//g, ""); // comments hold hex codes in prose; they are not tokens

// --- the maths ------------------------------------------------------------------------
// WCAG 2.1 contrast, shared with the palette browser check so both measure alike.

// --- reading the stylesheet ------------------------------------------------------------

/** The text between the first `{` after `marker` and its matching `}`. */
function block(css, marker) {
  const at = css.indexOf(marker);
  assert.notEqual(at, -1, `the stylesheet no longer contains ${marker}`);
  const open = css.indexOf("{", at);
  let depth = 0;
  for (let i = open; i < css.length; i++) {
    if (css[i] === "{") depth++;
    else if (css[i] === "}" && --depth === 0) return css.slice(open + 1, i);
  }
  throw new Error(`unclosed block after ${marker}`);
}

/** Every `--name: value;` in a block, as a plain object. Nested blocks come along too,
 *  which is what we want for the media query: its one child holds the tokens. */
const declarations = (text) =>
  Object.fromEntries(
    [...text.matchAll(/(--[a-z0-9-]+)\s*:\s*([^;]+);/gi)].map(([, k, v]) => [k, v.trim()]),
  );

const LIGHT = { ...declarations(block(CSS, LIGHT_BLOCK)), ...declarations(block(CSS, LIGHT_ROOT_BLOCK)) };
const DARK_MEDIA = declarations(block(CSS, DARK_MEDIA_BLOCK));
const DARK_ATTR = declarations(block(CSS, DARK_ATTR_BLOCK));

/** Dark tokens fall back to the light block, because the dark blocks only override. */
const themes = { light: LIGHT, dark: { ...LIGHT, ...DARK_ATTR } };

// --- the palettes ------------------------------------------------------------------------
// palettes.css overrides most tokens on screen, for every visitor, the default palette included.
// So each palette in each mode is measured as its own scenario, built the way the browser builds
// it: globals.css, then palettes.css's on-screen block, with `var()` and `light-dark()` resolved
// (review R33-W1). The sidebar is its own scenario, as it repaints its text in nav colours.

const PALETTE_CSS = readFileSync(fileURLToPath(new URL("../src/app/palettes.css", import.meta.url)), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "");
const SCREEN = block(PALETTE_CSS, "@media screen");
const paletteBlock = (marker) => declarations(block(SCREEN, marker));
const PALETTE_BASE = paletteBlock(":where(:root, [data-palette-swatch])");
const PALETTE_SETS = {
  moss: PALETTE_BASE,
  eucalyptus: { ...PALETTE_BASE, ...paletteBlock('[data-palette="eucalyptus"]') },
  pine: { ...PALETTE_BASE, ...paletteBlock('[data-palette="pine"]') },
  fog: { ...PALETTE_BASE, ...paletteBlock('[data-palette="fog"]') },
};
const ON_SCREEN = paletteBlock("html:root:not([data-printing])");
const ON_SIDEBAR = paletteBlock(":is(.rail-shell, .app-mobile-nav, [data-palette-rail])");

/** A palettes.css value as a colour string, for one palette and one mode. */
function paletteValue(value, set, mode, tokens) {
  const mixed = /^light-dark\(\s*([^,]+?)\s*,\s*(.+?)\s*\)$/.exec(value);
  if (mixed) return paletteValue(mode === "light" ? mixed[1] : mixed[2], set, mode, tokens);
  const named = /^var\((--[a-z0-9-]+)\)$/.exec(value);
  if (named) return paletteValue(set[named[1]] ?? tokens[named[1]], set, mode, tokens);
  return value;
}
const applied = (overrides, set, mode, tokens) => ({
  ...tokens,
  ...Object.fromEntries(Object.entries(overrides)
    .filter(([key]) => key.startsWith(TOKEN_PREFIX))
    .map(([key, value]) => [key, paletteValue(value, set, mode, tokens)])),
});
const SCENARIOS = Object.keys(PALETTE_SETS).flatMap((palette) => ["light", "dark"].map((mode) => `${palette} ${mode}`));
for (const scenario of SCENARIOS) {
  const [palette, mode] = scenario.split(" ");
  themes[scenario] = applied(ON_SCREEN, PALETTE_SETS[palette], mode, themes[mode]);
  themes[`${scenario} sidebar`] = applied(ON_SIDEBAR, PALETTE_SETS[palette], mode, themes[scenario]);
}

const colour = (theme, name) => {
  const raw = themes[theme][`${TOKEN_PREFIX}${name}`];
  assert.ok(raw, `${TOKEN_PREFIX}${name} is not defined in the ${theme} theme`);
  return parseColour(raw);
};

/** A token over a ground, flattened to something opaque we can measure.
 *
 *  A ground is a token name, or `[token, alpha, under]` for the ones a component paints at
 *  an opacity — measuring text against a full-strength surface when the component paints it
 *  at 50% is measuring a colour that is never on screen. */
function flat(theme, name, ground) {
  const under = ground === undefined ? [255, 255, 255] : resolve(theme, ground);
  return over(colour(theme, name), under);
}

const resolve = (theme, ground) =>
  Array.isArray(ground)
    ? over([...colour(theme, ground[0]).slice(0, 3), ground[1] ?? colour(theme, ground[0])[3] ?? 1], resolve(theme, ground[2]))
    : flat(theme, ground);

// --- the pair list, which is the actual deliverable --------------------------------------
//
// Written by hand, because only a person knows which ground a given piece of text actually
// lands on. `on` is that ground; where a token is translucent it is composited over the
// ground before it is measured.
//
// Floors: 4.5 for body text, 3.0 for large text (≥ 24px, or ≥ 19px bold) and for non-text
// UI — a glyph, an icon, a control's outline.

const AA = 4.5;
/** A missing value, a placeholder, a glyph, and a field's outline (WCAG's 3 for a control's edge). */
const NON_TEXT = 3;

/** The five layers, the sidebar first, then the page and what sits on it. */
const LAYERS = ["rail", "canvas", "surface", "raised", "overlay"];
/** The text tiers and the colours that may carry words. Every one sits on every layer. */
const TEXT = ["ink", "body", "muted", "faint", "accent", "error", "confirm", "result-green", "result-red"];
/** The second-choice button's two edge colours (plan 6, task 1). */
const EDGE = ["edge-from", "edge-to"];

// CONFIGURE: [foreground token, ground, floor, what it is on screen].
// The fourth field is not decoration — it is what a failure message reads as, and it is the
// only record of why a pair is in the list at all. A ground written `[token, null, under]` is a
// translucent token at its own opacity, over `under`.
const PAIRS = [
  ...TEXT.flatMap((fg) => LAYERS.map((bg) => [fg, bg, AA, `${fg} words on the ${bg} layer`])),
  ...LAYERS.map((bg) => ["ink", ["accent-soft", null, bg], AA, `words on the accent's tint over ${bg}`]),
  ...LAYERS.map((bg) => ["ink", ["accent-soft-hover", null, bg], AA, `words on the accent's hovered tint over ${bg}`]),
  ["error", ["hover", null, "surface"], AA, "the delete button's words, hovered, in the dialog"],
  ...LAYERS.map((bg) => ["ink", ["hover", null, bg], AA, `words on a hovered row over ${bg}`]),
  ["on-accent", "accent", AA, "words on a chosen, accent-filled option"],
  ["on-gradient", "gradient-from", AA, "white words on the main button's first gradient stop"],
  ["on-gradient", "gradient-to", AA, "white words on the main button's last gradient stop"],
  // The edge sits on whatever layer the button does, at rest and with the hover's wash over it.
  ...EDGE.flatMap((fg) => LAYERS.map((bg) => [fg, bg, NON_TEXT, `the second-choice button's ${fg} on ${bg}`])),
  ...EDGE.flatMap((fg) => LAYERS.map((bg) => [fg, ["hover", null, bg], NON_TEXT, `the second-choice button's ${fg}, hovered, on ${bg}`])),
  ...LAYERS.map((bg) => ["faint", bg, NON_TEXT, `a missing value or a glyph on ${bg}`]),
  ...LAYERS.map((bg) => ["outline", bg, NON_TEXT, `a field's outline on ${bg}`]),
];

// Two fills that sit against each other. Odyss's floors, held by plan 5:
//
//   layer       a layer on the one under it                    1.05
//   state       a hover or chosen thing on its ground           1.1, in the right direction
//   hairline    the line drawn between two planes               1.12

const NEST = 1.05;
const STATE = 1.1;
const HAIRLINE = 1.12;

// CONFIGURE: same shape as PAIRS.
const FILLS = [
  ...LAYERS.slice(1).map((fg, i) => [fg, LAYERS[i], NEST, `the ${fg} layer held off ${LAYERS[i]}`]),
  ...LAYERS.map((bg) => ["hover", bg, STATE, `a hover inside ${bg}`]),
  ...LAYERS.map((bg) => ["accent-soft", bg, STATE, `the accent's tint, a chosen thing, on ${bg}`]),
  ["line", "surface", HAIRLINE, "a panel's edge"],
  ["line", "canvas", HAIRLINE, "a hairline on the page"],
];


// The pairs the app knowingly fails, each on an explicit decision — a brand colour a floor
// would overrule, a logotype, a gradient stop. **Measured, not deleted.** The floor here is
// not AA, it is "no worse than the decision that was taken", so drifting further down breaks
// the suite and has to be a decision too.
//
// CONFIGURE: empty is the right starting state. An entry here needs a line in
// `docs/decisions/` naming the trade, or it is just a disabled test.
const EXEMPT = [];

// --- the tests ---------------------------------------------------------------------------
//
// Every shortfall in a list is reported at once. A floor that moves usually moves several
// pairs, and finding them one failed run at a time is how a token gets nudged four times.

const name = (ground) =>
  Array.isArray(ground) ? `${ground[0]}/${ground[1] * 100} over ${name(ground[2])}` : ground;

const shortfalls = (theme, list) =>
  list
    .map(([fg, bg, floor, why]) => ({
      ratio: contrast(flat(theme, fg, bg), resolve(theme, bg)),
      line: (r) => `${fg} on ${name(bg)}: ${r} < ${floor} — ${why}`,
      floor,
    }))
    .filter(({ ratio, floor }) => ratio < floor)
    .map(({ ratio, line }) => line(ratio.toFixed(2)));

for (const theme of ["light", "dark"]) {
  test(`${theme}: every text pair clears its floor`, () => {
    assert.deepEqual(shortfalls(theme, PAIRS), [], "text pairs under their floor");
  });

  test(`${theme}: adjacent fills are far enough apart to be two things`, () => {
    assert.deepEqual(shortfalls(theme, FILLS), [], "fills too close to read as two");
  });

  test(`${theme}: the knowing AA failures are no worse than they were decided to be`, () => {
    assert.deepEqual(shortfalls(theme, EXEMPT), [], "an exempt pair has drifted further down");
  });
}

// In both themes the rail sits below the page and cards sit above it.
// Interaction fills deepen in light mode and brighten in dark mode.
test("rail, page, card and state fills follow the theme hierarchy", () => {
  const wrong = []
  for (let i = 1; i < LAYERS.length; i++) {
    const [under, over] = [LAYERS[i - 1], LAYERS[i]]
    const lighter = luminance(colour("light", over)) > luminance(colour("light", under))
    if (lighter !== (over === "canvas" || over === "surface")) wrong.push(`light: ${over} steps the wrong way from ${under}`)
    if (!(luminance(colour("dark", over)) > luminance(colour("dark", under)))) wrong.push(`dark: ${over} is not lighter than ${under}`)
  }
  // A hover steps one further the same way, on every layer (plan 5: "in the right direction").
  for (const layer of LAYERS) {
    for (const theme of ["light", "dark"]) {
      const hovered = luminance(flat(theme, "hover", layer))
      const ground = luminance(colour(theme, layer))
      if (theme === "light" ? !(hovered < ground) : !(hovered > ground)) wrong.push(`${theme}: a hover on ${layer} steps the wrong way`)
    }
  }
  assert.deepEqual(wrong, [], "layers stepping the wrong way")
})

// A tinted button pointed at replaces its tint with a stronger one, so the two are measured side by
// side on one ground, not one over the other (review PR83-F1).
test("a hovered tint is a step past the tint at rest, in every theme and palette", () => {
  const wrong = []
  for (const theme of ["light", "dark", ...SCENARIOS]) {
    const [rest, hovered] = ["accent-soft", "accent-soft-hover"].map((t) => flat(theme, t, "surface"))
    const ground = luminance(colour(theme, "surface"))
    const away = Math.abs(luminance(hovered) - ground) > Math.abs(luminance(rest) - ground)
    if (!away || contrast(hovered, rest) < STATE) wrong.push(`${theme}: ${contrast(hovered, rest).toFixed(2)}`)
  }
  assert.deepEqual(wrong, [])
})

// Each palette, as painted. The page's words are measured on every layer but the sidebar,
// which the sidebar scenario measures with its own nav colours (review R33-W1).
const onSidebar = (ground) => JSON.stringify(ground).includes('"rail"');
const SIDEBAR_PAIRS = [
  ...["ink", "body", "muted", "faint"].map((fg) => [fg, "rail", AA, `${fg} sidebar words on the sidebar`]),
  ["ink", "overlay", AA, "the chosen sidebar link's words on its fill"],
  ["ink", ["hover", null, "rail"], AA, "sidebar words on a hovered link"],
  ["accent", "rail", NON_TEXT, "the sidebar's focus ring"],
];
const SIDEBAR_FILLS = [
  ["hover", "rail", STATE, "a hovered sidebar link"],
  ["overlay", "rail", STATE, "the chosen sidebar link"],
];
/* The page's hover and tint never sit on the sidebar; the sidebar's own are in SIDEBAR_FILLS. */
const PAGE_FILLS = FILLS.filter(([fg, bg]) => !(bg === "rail" && (fg === "hover" || fg === "accent-soft")));
for (const scenario of SCENARIOS) {
  test(`${scenario} palette: every text pair clears its floor`, () => {
    assert.deepEqual(shortfalls(scenario, PAIRS.filter(([, bg]) => !onSidebar(bg))), [], "text pairs under their floor");
    assert.deepEqual(shortfalls(`${scenario} sidebar`, SIDEBAR_PAIRS), [], "sidebar pairs under their floor");
  });
  test(`${scenario} palette: adjacent fills are far enough apart to be two things`, () => {
    assert.deepEqual(shortfalls(scenario, PAGE_FILLS), [], "fills too close to read as two");
    assert.deepEqual(shortfalls(`${scenario} sidebar`, SIDEBAR_FILLS), [], "sidebar fills too close to read as two");
  });
}

// Paper and moss fills the sidebar's current page and the lookup's chosen method and drawing tool
// with the logo's colours (owner, 2026-11-21). Their words clear the floor on every stop.
for (const mode of ["light", "dark"]) {
  test(`moss ${mode} palette: the words on the current page, chosen method and tool clear their floor on every stop`, () => {
    const words = parseColour(paletteValue(PALETTE_BASE["--on-knob"], PALETTE_BASE, mode, {}));
    for (const stop of ["--knob-from", "--knob-mid", "--knob-to"]) {
      const fill = parseColour(paletteValue(PALETTE_BASE[stop], PALETTE_BASE, mode, {}));
      assert.ok(contrast(words, fill) >= AA, `${mode} ${stop}: ${contrast(words, fill).toFixed(2)}`);
    }
  });
}

// The result's headline figures sit on their own wash (plan 14, DS-Q5): the figure in ink, its
// label in the result green, the result red or muted, the label's words in body, the source's
// note in muted. Each clears text's floor on both ends of the wash, in every palette and mode.
const ON_FIGURE_WASH = ["ink", "body", "muted", "result-green", "result-red"];
for (const scenario of SCENARIOS) {
  const [palette, mode] = scenario.split(" ");
  test(`${scenario} palette: the words on the result figures' wash clear their floor on both ends`, () => {
    const short = [];
    for (const stop of ["--figure-wash-from", "--figure-wash-to"]) {
      const raw = PALETTE_SETS[palette][stop];
      assert.ok(raw, `${stop} is not named for ${palette}`);
      const fill = parseColour(paletteValue(raw, PALETTE_SETS[palette], mode, {}));
      for (const word of ON_FIGURE_WASH) {
        const ratio = contrast(colour(scenario, word), fill);
        if (ratio < AA) short.push(`${word} on ${stop}: ${ratio.toFixed(2)} < ${AA}`);
      }
    }
    assert.deepEqual(short, [], "words under their floor on the figures' wash");
  });
}

// The lookup's start box (owner, 2026-11-21, review PR38-10). In dark mode its fill and edge are
// each palette's card and line mixed toward white, and it stands about 1.2 to 1 off the page (Odyss's
// is 1.15) with its edge about 2 to 1 against it. Its example text is the faint tier, held to text's
// 4.5 on the box in both modes (review PR38-3). The mixes and the example's colour are read from the
// stylesheet, so the check measures what the page paints.
const LOOKUP_CSS = readFileSync(fileURLToPath(new URL("../src/components/LookupWorkspace.module.css", import.meta.url)), "utf8")
  .replace(/\/\*[\s\S]*?\*\//g, "");
const START_BOX = block(LOOKUP_CSS, ".workspace[data-start] .intake {");
// Its edge is every card's and tile's since 2026-11-23: globals.css `--color-card-edge`.
const CARD_EDGE_MIX = /--color-card-edge:\s*light-dark\(var\(--color-line\),\s*([^;]+)\);/.exec(CSS)?.[1] ?? "";
const towardWhite = (name, source) => {
  const mix = new RegExp(`color-mix\\(in srgb, var\\(--color-${name}\\), white (\\d+(?:\\.\\d+)?)%\\)`).exec(source);
  assert.ok(mix, `the ${name} is no longer mixed toward white`);
  return (theme) => colour(theme, name).slice(0, 3).map((c) => c + (255 - c) * Number(mix[1]) / 100);
};
const [boxFill, boxEdge] = [towardWhite("surface", START_BOX), towardWhite("line", CARD_EDGE_MIX)];
assert.match(START_BOX, /border:\s*1px solid var\(--color-card-edge\)/, "the start box no longer wears the card edge");
// The example is the faint tier mixed toward the box, as light as 4.5 allows (owner, 2026-11-23).
const EXAMPLE_RULE = /\.workspace\[data-start\] form\.intake > label textarea::placeholder\s*\{([^}]*)\}/.exec(LOOKUP_CSS)?.[1] ?? "";
const EXAMPLE_MIX = /color:\s*color-mix\(in srgb, var\(--color-([a-z-]+)\), var\(--color-surface\) (\d+(?:\.\d+)?)%\)/.exec(EXAMPLE_RULE);
const EXAMPLE = EXAMPLE_MIX?.[1];
const exampleOn = (scenario, box) => {
  const share = Number(EXAMPLE_MIX[2]) / 100;
  return colour(scenario, EXAMPLE).slice(0, 3).map((c, i) => c * (1 - share) + box[i] * share);
};
for (const scenario of SCENARIOS) {
  const dark = scenario.endsWith("dark");
  test(`${scenario} palette: the start box's example text clears 4.5${dark ? ", and the box steps off the page" : ""}`, () => {
    assert.ok(EXAMPLE, "the start box's example takes no palette token");
    const box = dark ? boxFill(scenario) : colour(scenario, "surface");
    const example = contrast(exampleOn(scenario, colour(scenario, "surface")), box);
    assert.ok(example >= AA, `example ${example.toFixed(2)}`);
    if (!dark) return;
    const step = contrast(box, colour(scenario, "canvas")), edge = contrast(boxEdge(scenario), box);
    assert.ok(step >= 1.15, `box on the page ${step.toFixed(3)}`);
    // "About 2": Pine and stone's dark edge is 1.87, the lowest of the four.
    assert.ok(edge >= 1.8, `edge on the box ${edge.toFixed(2)}`);
  });
}

// The result red says what a map shows; the error red says the app refused or failed. Two
// meanings, so never one value (plan 6, task 1).
test("the result red is not the error red, in either theme", () => {
  for (const theme of ["light", "dark"]) assert.notDeepEqual(colour(theme, "result-red"), colour(theme, "error"), theme);
});

// The dark theme is written twice — once under `prefers-color-scheme` and once under the
// attribute selector — because CSS has no way to say "these two selectors, same body" without
// a preprocessor. Two copies drift, so this is the check that they have not.
test("the two dark blocks are the same block", () => {
  assert.deepEqual(
    DARK_MEDIA,
    DARK_ATTR,
    "the @media dark block and the [data-theme=dark] block have diverged",
  );
});

// A token that nothing reads is a decision nobody made. This catches the reverse of the pair
// list: a colour defined in dark that light has never heard of, which is how a theme ends up
// with a value the other one silently falls back to white for.
test("the dark theme overrides only tokens the light theme defines", () => {
  for (const token of Object.keys(DARK_ATTR)) {
    assert.ok(
      token in LIGHT,
      `${token} exists only in the dark theme — the light theme has no value for it`,
    );
  }
});

// --- two checks worth keeping if this project has a scrim and a popover --------------------
//
// The scrim check runs since the app has one scrim (2026-11-21); the popover check stays
// commented out, since this app names no `--shadow-pop`. A scrim's job differs by theme.

test("the scrim removes the page from consideration, in both themes", () => {
  // Light: a bright page has to be darkened a long way, and there is room to.
  const ratio = contrast(flat("light", "scrim", "canvas"), flat("light", "canvas"));
  assert.ok(ratio >= 2.5, `light: the scrim is ${ratio.toFixed(2)} over the page, under 2.5`);
  // Dark: there is nothing to darken. Even a fully opaque black scrim barely moves a near-black
  // page, so a contrast floor here would be measuring the page rather than the scrim. The
  // question that means something is whether it is near-opaque.
  const alpha = parseColour(themes.dark[`${TOKEN_PREFIX}scrim`])[3];
  assert.ok(alpha >= 0.6, `dark: the scrim is ${alpha} opaque — it is a wash, not a scrim`);
});

// test("the popover floats by a rim, in both themes", () => {
//   // A darker rim in light and a lighter one in dark — the one edge treatment that flips.
//   // What must not happen is a light popover carried by a blur alone.
//   for (const theme of ["light", "dark"]) {
//     assert.match(themes[theme]["--shadow-pop"], /0 0 0 1px/, `${theme}: rim missing`);
//   }
// });

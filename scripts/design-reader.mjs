/**
 * PURPOSE
 *
 *   Two tools look at the app's look from the code: the design inventory, which draws every text
 *   size, corner, gap, weight, shadow and colour on one page, and the scale check, which fails when
 *   a new value strays off the scale. If each read the code its own way they could disagree about
 *   what is there. This file is the one reader both use.
 *
 * SUMMARY
 *
 *   - Reads every style file and every component under src/.
 *   - Finds each text size, corner, gap, weight, shadow and colour, with the file and line it is on.
 *   - Sorts each find as the inventory always has: on the app's own scale, the right size but typed
 *     by hand, off the scale, worked out from the window or a variable, or a class that does nothing.
 *   - Keeps how each value was written, so the scale check can judge it against plan 14's scale.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   readDesign(root, { built })
 *     `built` is the production build's CSS as one string, or null. With it, a Tailwind class
 *     missing from the build is marked "dead". The scale check passes null, because the tests run
 *     before the build on GitHub, and judges a class by its name alone.
 *   A text search, not a parser
 *     String literals in .ts/.tsx are split on whitespace, and only tokens shaped like a size,
 *     corner, gap, weight, shadow or colour utility are counted. CSS declarations are read one at a
 *     time; custom-property lines are definitions, not uses, and are skipped. A gap that uses a
 *     custom property its own file defines takes the values the file gives it: on the scale when
 *     each is a step. Inline `style={{}}` objects are not read.
 *   uses
 *     One record per find: { cat, value, status, where, file, raw, px, form }. `raw` is the value as
 *     written, `px` its pixels where it has a fixed size, and `form` one of "token" (a named value
 *     from globals.css), "typed" (a number written by hand), "calc" (worked out) or "class".
 *
 * → ./design-inventory.mjs, ./design-scale.test.mjs
 * → ../docs/plans/14-design-system/design-system.md#the-check-early-and-shrinking
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative, extname } from "node:path";

const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

/** A length in pixels, or null when it has no fixed size (a percentage, a window unit, a calc). */
export const toPx = (v) => {
  const m = /^(-?[\d.]+)(px|rem|em)?$/.exec(v.trim());
  if (!m) return null;
  const n = parseFloat(m[1]);
  return m[2] === "rem" || m[2] === "em" ? n * 16 : m[2] === "px" || n === 0 ? n : null;
};
export const fmt = (n) => (Math.round(n * 100) / 100).toString();

/* The line a character is on, found by halving a list of where each line starts: counting from
 * the top for every value made a read of src/ take seconds. */
const lineFinder = (text) => {
  const starts = [0];
  for (let i = text.indexOf("\n"); i !== -1; i = text.indexOf("\n", i + 1)) starts.push(i + 1);
  return (i) => { let lo = 0, hi = starts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (starts[mid] <= i) lo = mid; else hi = mid - 1; } return lo + 1; };
};
// Split a CSS value on top-level spaces, keeping calc(), clamp() and friends whole.
const parts = (v) => { const out = []; let depth = 0, cur = ""; for (const ch of v) { if (ch === "(") depth++; if (ch === ")") depth--; if (/\s/.test(ch) && depth === 0) { if (cur) out.push(cur); cur = ""; } else cur += ch; } if (cur) out.push(cur); return out; };
// "The larger of a step and the device's safe area", as round a phone's notch or home bar: the
// step is what was chosen, so it is what is judged; the safe area is the device's (owner,
// 2026-12-14, plan 14, task 10). Anything else inside max() stays a calculation.
const SAFE_AREA = /^max\(\s*([^,()]+?)\s*,\s*env\(safe-area-inset-(?:top|right|bottom|left)\)\s*\)$/;
// A length as written, with its pixels beside it when it was not written in pixels.
const shown = (raw, px) => /px$/.test(raw) || px === 0 ? `${fmt(px)}px` : `${fmt(px)}px (${raw})`;
const RAW_COLOR = /#[0-9a-fA-F]{3,8}\b|\b(?:rgba?|hsla?|oklch|oklab|lab|lch)\([^)]*\)/g;
const stripComments = (t) => t.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " ")).replace(/(^|[^:"'`\\])\/\/[^\n]*/g, (c, p) => p + " ".repeat(c.length - p.length));
const splitVariants = (tok) => { let depth = 0, last = 0; const parts = []; for (let i = 0; i < tok.length; i++) { const ch = tok[i]; if (ch === "[" || ch === "(") depth++; else if (ch === "]" || ch === ")") depth--; else if (ch === ":" && depth === 0) { parts.push(tok.slice(last, i)); last = i + 1; } } parts.push(tok.slice(last)); return parts; };
const TW_SPACE = /^-?(gap-x|gap-y|space-x|space-y|gap|px|py|pt|pr|pb|pl|ps|pe|p|mx|my|mt|mr|mb|ml|ms|me|m)-(.+)$/;
const COLOR_PREFIX = /^(bg|text|border(?:-[trblxyse])?|outline|ring|fill|stroke|decoration|divide|placeholder|accent|caret|from|to|via)-(.+)$/;
const WEIGHTS = { thin: 100, extralight: 200, light: 300, normal: 400, medium: 500, semibold: 600, bold: 700, extrabold: 800, black: 900 };

export function readDesign(root, { built = null } = {}) {
  const files = walk(join(root, "src")).map((p) => ({ path: relative(root, p).replaceAll("\\", "/"), text: readFileSync(p, "utf8") }));
  const cssFiles = files.filter((f) => extname(f.path) === ".css");
  const codeFiles = files.filter((f) => /\.(tsx?|mjs)$/.test(f.path));

  const esc = (s) => s.replace(/[^a-zA-Z0-9_-]/g, (c) => "\\" + c);
  const inBuilt = (cls) => built === null || built.includes("." + esc(cls));

  // ---------- scales, read from globals.css ----------
  const globals = readFileSync(join(root, "src/app/globals.css"), "utf8");
  const themeBlock = globals.slice(globals.indexOf("@theme {"), globals.indexOf("\n}", globals.indexOf("@theme {")));
  const scale = (re) => [...themeBlock.matchAll(re)].map((m) => ({ name: m[1], px: parseFloat(m[2]) }));
  const TEXT = scale(/--text-(\d+):\s*([\d.]+)px;/g);
  /* The display sizes grow with the window, so they have names but no fixed pixels (plan 14). */
  const DISPLAY = [...themeBlock.matchAll(/--text-(display[a-z-]*):\s*[^;]+;/g)].map((m) => m[1]).filter((n) => !n.includes("--"));
  const RADIUS = scale(/--radius-([a-z]+):\s*([\d.]+)px;/g);
  const COLORS = [...themeBlock.matchAll(/--color-([a-z0-9-]+):\s*([^;]+);/g)].map((m) => m[1]).filter((n) => n !== "*");
  /* The control heights, named spacing a class may use (`p-control`), judged by name like a size. */
  const SPACING = [...themeBlock.matchAll(/--spacing-([a-z0-9-]+):/g)].map((m) => m[1]);
  const textPx = new Set(TEXT.map((t) => t.px));
  const radiusPx = new Set(RADIUS.map((r) => r.px));

  // One bag per category: value -> { status, where: [file:line] }; and every find, one by one.
  const bags = {};
  const uses = [];
  const add = (cat, value, status, where, detail) => {
    const bag = (bags[cat] ??= new Map());
    const key = `${value}|${status}`;
    const e = bag.get(key) ?? { value, status, where: [] };
    e.where.push(where);
    bag.set(key, e);
    uses.push({ cat, value, status, where, file: where.replace(/:\d+$/, ""), ...detail });
  };

  // ---------- CSS declarations ----------
  /* A text size as a style file writes it. A token must name a size the scale has: a misspelt one
   * draws nothing and fails (review DS10-R4). */
  const textSize = (v, where) => {
    const tok = /^var\(--text-(\d+)\)$/.exec(v), display = /^var\(--text-(display[a-z-]*)\)$/.exec(v);
    if (tok) add("text", `${tok[1]}px`, TEXT.some((t) => t.name === tok[1]) ? "on" : "dead", where, { raw: v, px: Number(tok[1]), form: "token" });
    else if (display) add("text", display[1], DISPLAY.includes(display[1]) ? "on" : "dead", where, { raw: v, px: null, form: "token" });
    else if (/^(inherit|1em|100%|smaller|larger)$/.test(v)) return;
    else { const px = toPx(v); if (px === null) add("text", v, "calc", where, { raw: v, px, form: "calc" }); else add("text", shown(v, px), textPx.has(px) ? "raw" : "off", where, { raw: v, px, form: "typed" }); }
  };
  for (const f of cssFiles) {
    const text = f.text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "));
    const lineOf = lineFinder(text);
    /* A spacing the file names for itself (`--map-inset: 1.25rem`, set again at each width) is
     * judged by every value the file gives it, the last in a block too, with or without its
     * semicolon: on the scale only if each is a step (review DS10-R6, PR74-R2). */
    const own = new Map();
    for (const d of text.matchAll(/(?:^|[;{\s])(--[a-z0-9-]+)\s*:\s*([^;{}]+)(?=[;}])/g)) own.set(d[1], [...(own.get(d[1]) ?? []), d[2].trim()]);
    const ownStep = (part) => {
      const values = own.get(/^var\((--[a-z0-9-]+)\)$/.exec(part)?.[1]);
      return values?.every((v) => GAPS.includes(toPx(v))) ? values : null;
    };
    for (const m of text.matchAll(/(^|[;{\s])([a-z-]+)\s*:\s*([^;{}]+);/g)) {
      const [, , prop, value] = m;
      const where = `${f.path}:${lineOf(m.index + m[1].length)}`;
      if (prop.startsWith("--")) continue; // a definition, not a use
      const v = value.replace(/\s*!important/, "").trim();
      if (prop === "font-size") textSize(v, where);
      /* The `font` shorthand carries a size, before any `/line-height`, and may carry a weight;
       * each is judged as its own property would be (review DS10-R4, PR72-F3). */
      if (prop === "font" && !/^(inherit|initial|unset|revert)$/.test(v)) {
        const words = parts(v).map((p) => p.split("/")[0]);
        const size = words.find((p) => /^var\(--text-/.test(p) || /^(clamp|calc|min|max)\(/.test(p) || toPx(p) !== null || /^(1em|100%|smaller|larger)$/.test(p));
        if (size) textSize(size, where);
        else add("text", v, "calc", where, { raw: v, px: null, form: "calc" });
        const weight = words.find((p) => /^([1-9]00|[1-9]\d{2}|bold|bolder|lighter)$/.test(p) && p !== size);
        if (weight) add("weight", weight, "on", where, { raw: weight, px: null, form: "typed" });
      }
      if (prop === "border-radius" || /^border-(top|bottom|start|end)-(left|right|start|end)-radius$/.test(prop)) {
        for (const part of parts(v)) {
          const tok = /var\(--radius-([a-z]+)\)/.exec(part);
          if (tok) { const px = RADIUS.find((r) => r.name === tok[1])?.px; add("radius", px === undefined ? part : px + "px", px === undefined ? "dead" : "on", where, { raw: part, px: px ?? null, form: "token" }); continue; }
          const px = toPx(part);
          if (/^(50%|999+px|9999px|100vmax|calc\(infinity.*)$/.test(part)) add("radius", "pill", "on", where, { raw: part, px: null, form: "token" });
          else if (px === 0) continue;
          else if (px === null) add("radius", part, "calc", where, { raw: part, px, form: "calc" });
          else add("radius", shown(part, px), radiusPx.has(px) ? "raw" : "off", where, { raw: part, px, form: "typed" });
        }
      }
      if (/^(padding|margin|gap|row-gap|column-gap)(-(top|right|bottom|left|inline|block)(-(start|end))?)?$/.test(prop)) {
        for (const part of parts(v)) {
          if (/^(0|auto|inherit|initial)$/.test(part)) continue;
          /* A spacing variable must be one the theme names; the bare `--spacing` step is Tailwind's
           * (review PR72-F1). */
          if (/var\(--spacing/.test(part)) { const named = [...part.matchAll(/var\(--spacing-([a-z0-9-]+)\)/g)].every((m) => SPACING.includes(m[1])); add("space", part, named ? "on" : "dead", where, { raw: part, px: null, form: "token" }); continue; }
          if (ownStep(part)) { add("space", part, "on", where, { raw: part, px: null, form: "token" }); continue; }
          const px = toPx(SAFE_AREA.exec(part)?.[1] ?? part);
          if (px === null) add("space", part, "calc", where, { raw: part, px, form: "calc" });
          else add("space", shown(part.replace(/^-/, ""), Math.abs(px)), Math.abs(px) % 4 === 0 ? "raw" : "off", where, { raw: part, px: Math.abs(px), form: "typed" });
        }
      }
      if (prop === "font-weight") add("weight", v, "on", where, { raw: v, px: null, form: "typed" });
      if (prop === "box-shadow" && v !== "none") add("shadow", v.length > 60 ? v.slice(0, 57) + "…" : v, /^var\(--shadow-(card|float)\)$/.test(v) ? "on" : "off", where, { raw: v, px: null, form: /^var\(/.test(v) ? "token" : "typed" });
      for (const c of v.matchAll(RAW_COLOR)) add("color", c[0].replace(/\s+/g, " "), "off", where, { raw: c[0], px: null, form: "typed", prop });
      for (const c of v.matchAll(/var\(--color-([a-z0-9-]+)/g)) add("token", c[1], COLORS.includes(c[1]) ? "on" : "dead", where, { raw: c[0], px: null, form: "token" });
    }
  }

  // ---------- Tailwind classes in code ----------
  const deadClasses = new Map();
  const classUses = [];
  for (const f of codeFiles) {
    if (f.path.endsWith(".test.mjs")) continue;
    const text = stripComments(f.text);
    const lineOf = lineFinder(text);
    for (const m of text.matchAll(/(["'`])((?:\\.|(?!\1)[^\\])*?)\1/gs)) {
      const body = m[2].replace(/\$\{[^}]*\}/g, " ");
      for (const t of body.matchAll(/\S+/g)) {
        const tok = t[0].replace(/[,;]$/, "").replace(/^!|!$/g, ""); // a word in a sentence may end in a comma; a class never does
        if (!/^[a-z@\[-]/.test(tok) || tok.length > 80) continue;
        const util = splitVariants(tok).pop();
        const where = `${f.path}:${lineOf(m.index + 1 + t.index)}`;
        let cat = null, value = null, status = "on", px = null;
        let mm;
        if ((mm = /^text-(\d+|xs|sm|base|lg|xl|[2-9]xl)$/.exec(util))) { cat = "text"; value = /^\d+$/.test(mm[1]) ? `${mm[1]}px` : `text-${mm[1]}`; px = /^\d+$/.test(mm[1]) ? Number(mm[1]) : null; status = TEXT.some((x) => x.name === mm[1]) ? "on" : "dead"; }
        else if ((mm = /^text-(display[a-z-]*)$/.exec(util))) { cat = "text"; value = mm[1]; status = DISPLAY.includes(mm[1]) ? "on" : "dead"; }
        else if ((mm = /^text-\[([\d.]+(?:px|rem|em))\]$/.exec(util))) { cat = "text"; px = toPx(mm[1]); value = `${fmt(px)}px`; status = textPx.has(px) ? "raw" : "off"; }
        else if ((mm = /^rounded(?:-(?:[trblse]|tl|tr|bl|br|ss|se|es|ee))?(?:-(.+))?$/.exec(util))) {
          cat = "radius"; const v = mm[1] ?? "";
          if (v === "full") value = "pill";
          else if (v === "none") continue;
          else if (RADIUS.some((r) => r.name === v)) { px = RADIUS.find((r) => r.name === v).px; value = px + "px"; }
          else if (/^\[(.+)\]$/.test(v)) { px = toPx(v.slice(1, -1)); value = px === null ? v : `${fmt(px)}px`; status = px !== null && radiusPx.has(px) ? "raw" : "off"; }
          else { value = `rounded${v ? "-" + v : ""}`; status = "dead"; }
        }
        else if ((mm = TW_SPACE.exec(util))) {
          cat = "space"; const v = mm[2];
          if (/^[\d.]+$/.test(v)) { px = parseFloat(v) * 4; if (px === 0) continue; value = `${fmt(px)}px`; status = px % 4 === 0 ? "on" : "off"; }
          else if (v === "px") { px = 1; value = "1px"; status = "off"; }
          else if (/^\[(.+)\]$/.test(v)) { px = toPx(v.slice(1, -1)); value = px === null ? v : `${fmt(px)}px`; status = px !== null && px % 4 === 0 ? "raw" : "off"; }
          else if (v === "auto") continue;
          /* Anything else must be a named spacing or a variable naming one; a misspelt word or another
           * variable is off the scale (review PR72-R8). */
          else { value = v; status = SPACING.includes(v) || SPACING.includes(/^\(--spacing-([a-z0-9-]+)\)$/.exec(v)?.[1]) ? "on" : "dead"; }
        }
        else if ((mm = /^font-(thin|extralight|light|normal|medium|semibold|bold|extrabold|black)$/.exec(util))) { cat = "weight"; value = WEIGHTS[mm[1]] + ""; }
        /* A weight typed as a number in a class is judged by that number (review DS10-R4). */
        else if ((mm = /^font-\[(\d+)\]$/.exec(util))) { cat = "weight"; value = mm[1]; }
        else if ((mm = /^shadow(?:-(.+))?$/.exec(util)) && !/^(inner)$/.test(mm[1] ?? "")) { cat = "shadow"; const v = mm[1] ?? ""; value = /^\(--shadow-(card|float)\)$/.test(v) ? `var(--shadow-${v.match(/card|float/)[0]})` : `shadow${v ? "-" + v : ""}`; status = /^(card|float|none|\(--shadow-(card|float)\))$/.test(v) ? "on" : "dead"; if (v === "none") continue; }
        else if ((mm = COLOR_PREFIX.exec(util))) {
          const v = mm[2].split("/")[0];
          if (/^\[(#|rgb|hsl|oklch)/.test(v)) { cat = "color"; value = v.slice(1, -1); status = "off"; }
          else if (COLORS.includes(v)) { cat = "token"; value = v; }
          else if (/^\(--color-([a-z0-9-]+)\)$/.test(v)) { cat = "token"; value = v.slice(9, -1); }
        }
        if (!cat) continue;
        if (!inBuilt(tok) && !inBuilt(util) && !/^\[/.test(util)) { status = "dead"; deadClasses.set(tok, [...(deadClasses.get(tok) ?? []), where]); }
        add(cat, value, status, where, { raw: tok, px, form: "class" });
        classUses.push(f.path);
      }
    }
  }

  return { files, cssFiles, codeFiles, TEXT, DISPLAY, RADIUS, COLORS, bags, uses, deadClasses, classUses };
}

// ---------- plan 14's scale ----------
// The gaps and weights have no names in globals.css, so their lists live here; the reasons are in
// ../docs/decisions/screens.md#one-scale-for-type-corners-gaps-weights-colours-and-shadows.
export const GAPS = [2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64];

/** The scale's named exceptions, read by the scale check and the inventory page alike: file, category, value as written, how many, and why. */
export const EXCEPTIONS = [
  ["src/app/globals.css", "text", "16px", 1, "a dropdown under a finger: smaller, and an iPhone zooms the page in (DS-Q1)"],
  ["src/components/LookupWorkspace.module.css", "text", "16px", 1, "the lookup's text box under a finger, for the same reason (DS-Q1)"],
  ["src/app/globals.css", "text", "10pt", 1, "the print page's size, in points (DS-Q1)"],
  ["src/components/PlotChat.tsx", "text", "text-[.75em]", 1, "the chat's source number, set relative to the text it follows (DS-Q1)"],
  ["src/app/globals.css", "space", "-5px", 1, "the map zoom bar's knob centred on its line, half their widths' difference: a position, not a gap (owner, 2026-12-14, task 5)"],
  ["src/app/globals.css", "space", "6.5rem", 1, "the phone's top bar keeps room on its right for the floating theme switch: a place, not a gap (owner, 2026-12-14, task 10)"],
  ["src/app/page.tsx", "space", "pr-[6.5rem]", 1, "the landing header keeps the same room for the switch, which under a finger is 90 wide (task 10's review, by the owner's ruling for the phone bar)"],
  ["src/app/globals.css", "space", "5.5rem", 1, "a page pane's title keeps room each side for the floating theme switch: a place, not a gap (owner, 2026-12-14, task 10)"],
];
/** Whether one find is one of the named exceptions above. */
export const isException = (use) => EXCEPTIONS.some(([file, cat, raw]) => use.file === file && use.cat === cat && use.raw === raw);
export const WEIGHT_SCALE = [400, 500, 600, 700];
const WEIGHT_OK = new Set([...WEIGHT_SCALE.map(String), "normal", "bold", "inherit"]);

/**
 * Whether one find is on plan 14's scale. A style file uses named values only (P14D-8): a text
 * size, corner or shadow typed by hand is off the scale even when its number is right. A gap has
 * no name, so it is judged by its pixels. Every colour typed by hand is off.
 */
export function onScale(use) {
  switch (use.cat) {
    case "text": case "radius": case "shadow":
      return use.status === "on";
    case "space":
      return use.px !== null ? GAPS.includes(use.px) : use.status === "on";
    case "weight":
      return WEIGHT_OK.has(use.value);
    case "color":
      return false;
    default:
      return true;
  }
}

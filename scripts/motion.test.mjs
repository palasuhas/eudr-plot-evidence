/**
 * PURPOSE
 *
 *   Animation that drifts from one consistent set of timings makes an app feel uneven, and a
 *   dialog animation that silently fails to run is invisible to every test. This check keeps
 *   every duration and curve in one place, and catches the two ways an overlay animation quietly
 *   does nothing.
 *
 * SUMMARY
 *
 *   - Every duration and every curve is a token in the stylesheet, and nowhere else.
 *   - Only the durations and keyframes this project has chosen may be declared.
 *   - The last two tests catch the overlay-animation traps and keep a reduced-motion floor.
 *   - It does not test how motion feels. That is a browser question.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   CONFIGURE
 *     Names the project's fixed set of durations and its one curve. Keep the file only if the
 *     project settles on such a set. The last two tests apply to any app with a dialog.
 *   *.test.mjs
 *     The name a `node --test scripts/*.test.mjs` glob picks up.
 *
 * → ../docs/decisions/code.md#one-way-to-do-each-thing
 * → ../docs/plans/5-interface/odyss-design.md#motion
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

// ============================ CONFIGURE ====================================================

const STYLESHEET = "../src/app/globals.css";
const SOURCE_DIR = "../src";
const SOURCE_EXT = /\.(tsx?|jsx?)$/;

/** The motion tokens that must exist. */
const REQUIRED_TOKENS = [
  "--default-transition-duration",
  "--duration-state",
  "--duration-enter",
  "--duration-exit",
  "--duration-screen",
  "--ease-out",
  "--ease-travel",
];

/** Every `--duration-*` token the stylesheet is allowed to declare, sorted. A duration that is
 *  not on this list is a decision made without a reason. (`--default-transition-duration` is
 *  a framework name and is matched apart by the regex below.) */
const ALLOWED_DURATIONS = ["--duration-enter", "--duration-exit", "--duration-screen", "--duration-state"];

/** The lengths themselves, in milliseconds (plan 5): a hover or press, a small surface arriving,
 *  the same surface leaving, anything that travels. A fifth length fails. */
const ALLOWED_LENGTHS = { "--duration-state": "120ms", "--duration-enter": "240ms", "--duration-exit": "160ms", "--duration-screen": "480ms" };

/** The keyframes the stylesheet is allowed to declare, in order, and the token that uses the
 *  first of them. One entrance shape for the whole app: a second keyframe is the point at
 *  which "motion says a thing appeared" has become "motion decorates", so it should cost a
 *  decision entry rather than an edit. The second, `turn`, is the waiting ring's, the one loop
 *  (owner, 2026-11-21; ../docs/decisions/screens.md#one-loading-look-a-ring-and-a-line). */
const ALLOWED_KEYFRAMES = ["rise", "turn"];
const ENTRANCE_TOKEN = /--animate-rise:\s*rise\s/;

// ===========================================================================================

const root = (p) => fileURLToPath(new URL(p, import.meta.url));

const RAW_CSS = readFileSync(root(STYLESHEET), "utf8");
// Comments describe durations in prose ("120ms is the state change…"), and prose is not a
// declaration. Stripped for the same reason contrast.test.mjs strips them for hex codes.
const CSS = RAW_CSS.replace(/\/\*[\s\S]*?\*\//g, "");

/** Every source file, which is every place a utility class can be written. */
function sources(dir = root(SOURCE_DIR)) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const p = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return sources(p);
    return SOURCE_EXT.test(entry.name) ? [{ path: p, text: readFileSync(p, "utf8") }] : [];
  });
}

const base = (p) => p.split(/[/\\]/).pop();

// --- the tokens exist ---------------------------------------------------------------------

test("the motion tokens are declared", () => {
  for (const token of REQUIRED_TOKENS) {
    assert.match(CSS, new RegExp(`${token}:\\s*[^;]+;`), `${token} is not declared`);
  }
});

test("there is no duration outside the allowed set", () => {
  const durations = [...CSS.matchAll(/--duration-[\w-]+(?=:)/g)].map((m) => m[0]);
  assert.deepEqual([...new Set(durations)].sort(), [...ALLOWED_DURATIONS].sort());
});

test("the four lengths are the plan's, and no other length is written in the stylesheet", () => {
  for (const [token, length] of Object.entries(ALLOWED_LENGTHS)) {
    assert.ok(CSS.includes(`${token}: ${length};`), `${token} is not ${length}`);
  }
  // Outside the reduced-motion floor, a length is written only as one of the four tokens. Only
  // that block is cut out, so everything after it is still read (review P5R-20).
  const start = CSS.lastIndexOf("@media", CSS.indexOf("prefers-reduced-motion"));
  let end = CSS.indexOf("{", start);
  for (let depth = 0; end < CSS.length; end++) {
    if (CSS[end] === "{") depth++;
    else if (CSS[end] === "}" && --depth === 0) break;
  }
  const outside = CSS.slice(0, start) + CSS.slice(end + 1);
  const lengths = [...outside.matchAll(/(?<![\w-])(\d+(?:\.\d+)?)m?s\b/g)].map((m) => m[0]);
  const allowed = Object.values(ALLOWED_LENGTHS);
  assert.deepEqual(lengths.filter((l) => !allowed.includes(l)), [], "a fifth length");
});

// --- nothing declares motion outside the stylesheet ----------------------------------------

test("no component writes a raw duration, delay or easing curve", () => {
  // Utility frameworks take a bracketed arbitrary value when they are given a raw one —
  // `duration-[200ms]`, `ease-[cubic-bezier(...)]`, `delay-[80ms]` — and a bare step like
  // `duration-200` is the framework's own scale, which is the same bug as a bare `text-[15px]`:
  // a value chosen off a palette this app has replaced.
  const offences = [];
  for (const { path, text } of sources()) {
    for (const [match] of text.matchAll(/\b(?:duration|delay|ease)-(?:\[[^\]]*\]|\d+)/g)) {
      offences.push(`${base(path)}: ${match}`);
    }
    // A raw CSS duration in an inline style object reaches the same place by another road.
    for (const [match] of text.matchAll(/\b(?:transition|animation)(?:Duration|Delay)\s*:/g)) {
      offences.push(`${base(path)}: ${match}`);
    }
  }
  assert.deepEqual(offences, [], "motion is declared in the stylesheet and nowhere else");
});

test("no component defines its own keyframes", () => {
  const offences = sources()
    .filter(({ text }) => /@keyframes|\banimate-\[/.test(text))
    .map(({ path }) => base(path));
  assert.deepEqual(offences, [], "a keyframe is a token in the stylesheet, not a component's");
});

test("the stylesheet declares only the allowed keyframes, and a token uses the first", () => {
  const names = [...CSS.matchAll(/@keyframes\s+([\w-]+)/g)].map((m) => m[1]);
  assert.deepEqual(names, ALLOWED_KEYFRAMES);
  assert.match(CSS, ENTRANCE_TOKEN);
});

test("every page transition starts in one file", () => {
  // Two places starting view transitions can start two over each other; Odyss keeps one, and so
  // does this app (plan 5, task 8).
  const starters = sources()
    .filter(({ text }) => /startViewTransition\s*\(/.test(text))
    .map(({ path }) => base(path));
  assert.deepEqual(starters, ["transition.ts"], "a view transition started outside src/lib/transition.ts");
});

// --- the two ways a CSS-only overlay animation silently does nothing -----------------------
// Worth keeping in any app with a <dialog> or a popover, whatever its motion rules are.

test("the overlay transitions carry allow-discrete and a @starting-style", () => {
  // Without `transition-behavior: allow-discrete` the close is invisible: `display` flips on
  // frame zero and the fade plays on an element that is already gone. Without
  // `@starting-style` the open is instant, because a newly-displayed element has no previous
  // computed value to transition from. Both failures look like "the animation just doesn't
  // work", and neither shows up anywhere but a browser.
  assert.match(CSS, /transition-behavior:\s*allow-discrete/);
  assert.ok(
    (CSS.match(/@starting-style/g) ?? []).length >= 1,
    "each overlay — dialog, drawer, backdrop — needs its own entry state",
  );
  // `overlay` in the transition list is what keeps a closing dialog in the top layer for the
  // whole animation instead of dropping it behind its own backdrop half way out.
  assert.match(CSS, /transition-property:[^;]*\boverlay\b/);
});

test("dialogs are matched by [open], not by the much newer :open", () => {
  // `:open` on a <dialog> is far younger than the attribute. The attribute is what
  // `showModal()` sets and what every browser supporting <dialog> at all has always matched.
  const stripped = CSS.replace(/:popover-open/g, "");
  assert.ok(!/dialog[^{;]*:open\b/.test(stripped), "use dialog[open], not dialog:open");
});

// --- the accessibility floor ---------------------------------------------------------------

test("reduced motion is honoured, and not with a zero that never fires transitionend", () => {
  assert.match(CSS, /@media\s*\(prefers-reduced-motion:\s*reduce\)/);
  const block = CSS.slice(CSS.indexOf("prefers-reduced-motion"));
  // 0s never fires `transitionend`, and the discrete `display` transition above needs that
  // event to hand the element back to `display: none`. A zero here leaves a reduced-motion
  // visitor with a dialog that will not close.
  assert.ok(
    /transition-duration:\s*0\.01ms\s*!important/.test(block),
    "reduced motion must use a near-zero duration, not 0",
  );
  assert.ok(
    /animation-duration:\s*0\.01ms\s*!important/.test(block),
    "reduced motion must flatten animations too, not only transitions",
  );
});

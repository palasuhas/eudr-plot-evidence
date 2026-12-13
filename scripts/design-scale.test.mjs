/**
 * PURPOSE
 *
 *   Plan 14 gives the app one scale of text sizes, corners, gaps, weights, shadows and colours.
 *   Without a guard, the next hand-typed value starts the drift again, one screen at a time. This
 *   check fails the moment a new value off the scale appears in a style file or a class, so the
 *   drift stops now, while each screen is moved onto the scale in turn.
 *
 * SUMMARY
 *
 *   - Reads the code with the design inventory's own reader, so the two never read it differently.
 *   - Fails on any text size, corner, gap, weight, shadow or hand-typed colour off the scale,
 *     unless it is one of today's strays, listed with its file in design-scale-strays.json.
 *   - Fails too when the list holds a stray the code no longer has, so each screen task that
 *     fixes a value takes it off the list, and it cannot come back.
 *   - Keeps the scale's few named exceptions apart, each with its reason.
 *   - Shows itself catching a new stray: on a copy of the code with one added, it fails, naming the
 *     file and the value; on the same copy without it, it passes.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   design-scale-strays.json
 *     { file: { category: { value as written: how many times } } }. A value is counted, so a
 *     second copy of a listed stray in the same file still fails. Plan 14's screen tasks delete
 *     their file's entries; task 10 deletes the empty list.
 *   EXCEPTIONS
 *     Plan 14's DS-Q1 and DS-Q6 named these, and the owner one more in task 5. They stay after
 *     the list is gone.
 *   No build needed
 *     The reader is passed no built CSS, since GitHub runs the tests before the build. A class is
 *     judged by its name.
 *
 * → ./design-reader.mjs, ./design-inventory.mjs
 * → ../docs/plans/14-design-system/design-system-tasks.md#2-the-scale-check-with-todays-strays-listed
 * → ../docs/decisions/screens.md#one-scale-for-type-corners-gaps-weights-colours-and-shadows
 */
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, mkdtempSync, cpSync, appendFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { readDesign, onScale } from "./design-reader.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));
const STRAYS = JSON.parse(readFileSync(new URL("./design-scale-strays.json", import.meta.url), "utf8"));

/** The scale's named exceptions: file, category, value as written, how many, and why. */
const EXCEPTIONS = [
  ["src/app/globals.css", "text", "16px", 1, "a dropdown under a finger: smaller, and an iPhone zooms the page in (DS-Q1)"],
  ["src/components/LookupWorkspace.module.css", "text", "16px", 1, "the lookup's text box under a finger, for the same reason (DS-Q1)"],
  ["src/app/globals.css", "text", "10pt", 1, "the print page's size, in points (DS-Q1)"],
  ["src/components/PlotChat.module.css", "text", ".75em", 1, "the chat's source number, set relative to the text it follows (DS-Q1)"],
  ["src/components/PlotChat.module.css", "color", "#000", 1, "the chat's fade is a mask, not a colour on screen (DS-Q6)"],
  ["src/app/globals.css", "space", "-5px", 1, "the map zoom bar's knob centred on its line, half their widths' difference: a position, not a gap (owner, 2026-12-14, task 5)"],
];

const tally = (rows) => {
  const out = {};
  for (const [file, cat, raw, n = 1] of rows) {
    const byCat = (out[file] ??= {});
    const byValue = (byCat[cat] ??= {});
    byValue[raw] = (byValue[raw] ?? 0) + n;
  }
  return out;
};
const ALLOWED = tally(EXCEPTIONS);

/** Every way the code under `root` and the list disagree, one line each. */
function problems(root, strays) {
  const off = readDesign(root, { built: null }).uses.filter((u) => !onScale(u));
  const lines = new Map();
  for (const u of off) {
    const key = `${u.file}|${u.cat}|${u.raw}`;
    lines.set(key, [...(lines.get(key) ?? []), u.where.split(":").pop()]);
  }
  const found = tally(off.map((u) => [u.file, u.cat, u.raw]));
  const out = [];
  for (const [file, byCat] of Object.entries(found)) {
    for (const [cat, byValue] of Object.entries(byCat)) {
      for (const [raw, n] of Object.entries(byValue)) {
        const allowed = (ALLOWED[file]?.[cat]?.[raw] ?? 0) + (strays[file]?.[cat]?.[raw] ?? 0);
        if (n > allowed) out.push(`new ${cat} off the scale in ${file}: ${raw} (line ${lines.get(`${file}|${cat}|${raw}`).join(", ")}; ${n} found, ${allowed} allowed)`);
      }
    }
  }
  for (const [file, byCat] of Object.entries(strays)) {
    for (const [cat, byValue] of Object.entries(byCat)) {
      for (const [raw, listed] of Object.entries(byValue)) {
        const n = (found[file]?.[cat]?.[raw] ?? 0) - (ALLOWED[file]?.[cat]?.[raw] ?? 0);
        if (n < listed) out.push(`fixed, so take it off design-scale-strays.json: ${file} ${cat} ${raw} (${listed} listed, ${Math.max(n, 0)} left)`);
      }
    }
  }
  return out;
}

test("nothing new is off the scale, and the list of today's strays holds nothing already fixed", () => {
  assert.deepEqual(problems(ROOT, STRAYS), []);
});

test("each named exception is still in the code, so none outlives its reason", () => {
  const off = readDesign(ROOT, { built: null }).uses.filter((u) => !onScale(u));
  const missing = EXCEPTIONS.filter(([file, cat, raw, n]) => off.filter((u) => u.file === file && u.cat === cat && u.raw === raw).length < n);
  assert.deepEqual(missing.map(([file, cat, raw]) => `${file} ${cat} ${raw}`), []);
});

// A check that a stray is refused proves nothing unless the same run passes without it.
test("on a copy of the code, a new stray in a style file and in a class fails, and the copy without them passes", () => {
  const copy = mkdtempSync(join(tmpdir(), "design-scale-"));
  try {
    cpSync(join(ROOT, "src"), join(copy, "src"), { recursive: true });
    assert.deepEqual(problems(copy, STRAYS), [], "the untouched copy should pass");

    appendFileSync(join(copy, "src/app/check/check.module.css"), "\n.strayForTheCheck { font-size: 14px; }\n");
    writeFileSync(join(copy, "src/components/StrayForTheCheck.tsx"), 'export const STRAY = "rounded-[5px]";\n');
    const found = problems(copy, STRAYS);
    assert.equal(found.length, 2, found.join("\n"));
    assert.ok(found.some((p) => p.includes("src/app/check/check.module.css") && p.includes("14px")), found.join("\n"));
    assert.ok(found.some((p) => p.includes("src/components/StrayForTheCheck.tsx") && p.includes("rounded-[5px]")), found.join("\n"));
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
});

// The list only shrinks if a fix is noticed: a stray brought onto the scale must leave the list.
test("on a copy of the code, a listed stray brought onto the scale is reported as fixed, to be taken off the list", () => {
  const copy = mkdtempSync(join(tmpdir(), "design-scale-"));
  try {
    cpSync(join(ROOT, "src"), join(copy, "src"), { recursive: true });
    // The lookup's file is folded last (plan 14, task 9), so its strays stay listed longest.
    const file = join(copy, "src/components/LookupWorkspace.module.css");
    const before = readFileSync(file, "utf8");
    assert.equal(STRAYS["src/components/LookupWorkspace.module.css"]?.space?.[".45rem"], 2, "the example stray is no longer listed twice; pick another");
    writeFileSync(file, before.replace(".drawFoot button { display: inline-flex; align-items: center; gap: .45rem; }", ".drawFoot button { display: inline-flex; align-items: center; gap: .5rem; }"));
    assert.deepEqual(problems(copy, STRAYS), [
      "fixed, so take it off design-scale-strays.json: src/components/LookupWorkspace.module.css space .45rem (2 listed, 1 left)",
    ]);
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
});

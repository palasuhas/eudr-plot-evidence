/**
 * PURPOSE
 *
 *   Plan 14 gives the app one scale of text sizes, corners, gaps, weights, shadows and colours.
 *   Without a guard, the next hand-typed value starts the drift again, one screen at a time. This
 *   check fails the moment a value off the scale appears in a style file or a class.
 *
 * SUMMARY
 *
 *   - Reads the code with the design inventory's own reader, so the two never read it differently.
 *   - Fails on any text size, corner, gap, weight, shadow or hand-typed colour off the scale, other
 *     than the scale's few named exceptions, each kept with its reason and its count.
 *   - Fails too when a named exception is no longer in the code, so none outlives its reason.
 *   - Shows itself catching a new stray: on a copy of the code with one added, it fails, naming the
 *     file and the value; on the same copy without it, it passes. The same for a padding that is
 *     the larger of a step and a phone's safe area, which is judged by its step.
 *   - Shows the same for a spacing a style file names for itself, which is judged by every value
 *     the file gives it (review DS10-R6).
 *   - Shows the same for the slips the plan's reviews found (DS10-R4, PR72-R8): a misspelt size or
 *     corner token, a weight typed as a number, a size or weight inside the `font` shorthand, and
 *     a spacing class or variable with no name on the scale.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The list of strays
 *     Plan 14 started this check with a list of the strays the code already had, and each screen
 *     task took its own off. Task 10 deleted the empty list (2026-12-14).
 *   EXCEPTIONS
 *     In ./design-reader.mjs, so the inventory page names the same ones. Plan 14's DS-Q1 named
 *     these, and the owner one more in task 5 and two in task 10. Each is counted, so a second copy
 *     of an exception in the same file still fails.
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
import { mkdtempSync, cpSync, appendFileSync, writeFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { readDesign, onScale, EXCEPTIONS } from "./design-reader.mjs";

const ROOT = fileURLToPath(new URL("..", import.meta.url));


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

/** Every value off the scale under `root` beyond the named exceptions, one line each. */
function problems(root) {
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
        const allowed = ALLOWED[file]?.[cat]?.[raw] ?? 0;
        if (n > allowed) out.push(`new ${cat} off the scale in ${file}: ${raw} (line ${lines.get(`${file}|${cat}|${raw}`).join(", ")}; ${n} found, ${allowed} allowed)`);
      }
    }
  }
  return out;
}

test("nothing is off the scale but the named exceptions", () => {
  assert.deepEqual(problems(ROOT), []);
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
    assert.deepEqual(problems(copy), [], "the untouched copy should pass");

    appendFileSync(join(copy, "src/app/check/check.module.css"), "\n.strayForTheCheck { font-size: 14px; }\n");
    writeFileSync(join(copy, "src/components/StrayForTheCheck.tsx"), 'export const STRAY = "rounded-[5px]";\n');
    const found = problems(copy);
    assert.equal(found.length, 2, found.join("\n"));
    assert.ok(found.some((p) => p.includes("src/app/check/check.module.css") && p.includes("14px")), found.join("\n"));
    assert.ok(found.some((p) => p.includes("src/components/StrayForTheCheck.tsx") && p.includes("rounded-[5px]")), found.join("\n"));
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
});

// A padding round a phone's notch is the larger of a step and the safe area: the step is judged.
test("on a copy of the code, a safe-area padding passes with a step on the scale and fails with one off it", () => {
  const copy = mkdtempSync(join(tmpdir(), "design-scale-"));
  try {
    cpSync(join(ROOT, "src"), join(copy, "src"), { recursive: true });
    const css = join(copy, "src/app/check/check.module.css");
    appendFileSync(css, "\n.safeForTheCheck { padding-bottom: max(1rem, env(safe-area-inset-bottom)); }\n");
    assert.deepEqual(problems(copy), [], "a 16-pixel step beside the safe area is on the scale");
    appendFileSync(css, "\n.unsafeForTheCheck { padding-bottom: max(1.1rem, env(safe-area-inset-bottom)); }\n");
    const found = problems(copy);
    assert.equal(found.length, 1, found.join("\n"));
    assert.ok(found[0].includes("src/app/check/check.module.css") && found[0].includes("1.1rem"), found[0]);
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
});

// A file's own name for a spacing, such as the lookup's `--map-inset`, is judged by each value it is given.
test("on a copy of the code, a spacing named in its file passes when every value it is given is a step, and fails when one is not", () => {
  const copy = mkdtempSync(join(tmpdir(), "design-scale-"));
  try {
    cpSync(join(ROOT, "src"), join(copy, "src"), { recursive: true });
    const css = join(copy, "src/app/check/check.module.css");
    appendFileSync(css, "\n.namedForTheCheck { --check-inset: 1.25rem; margin: 0 var(--check-inset); }\n@media (width < 768px) { .namedForTheCheck { --check-inset: .75rem; } }\n");
    assert.deepEqual(problems(copy), [], "20 and 12 are both steps");
    appendFileSync(css, "\n@media (width < 400px) { .namedForTheCheck { --check-inset: .7rem; } }\n");
    const found = problems(copy);
    assert.equal(found.length, 1, found.join("\n"));
    assert.ok(found[0].includes("src/app/check/check.module.css") && found[0].includes("var(--check-inset)"), found[0]);
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
});

// The gaps review DS10-R4 and PR72-R8 found: each slip now fails, and its right spelling passes.
test("on a copy of the code, a misspelt token, a numbered weight, a size or weight in the font shorthand and an unnamed spacing fail, and their right spellings pass", () => {
  const copy = mkdtempSync(join(tmpdir(), "design-scale-"));
  try {
    cpSync(join(ROOT, "src"), join(copy, "src"), { recursive: true });
    const css = join(copy, "src/app/check/check.module.css");
    const tsx = join(copy, "src/components/StrayForTheCheck.tsx");
    appendFileSync(css, "\n.rightForTheCheck { font-size: var(--text-13); border-radius: var(--radius-panel); font: 600 var(--text-15)/1.3 serif; }\n");
    writeFileSync(tsx, 'export const RIGHT = "font-[600] p-control gap-(--spacing-control-sm)";\n');
    assert.deepEqual(problems(copy), [], "the right spellings are on the scale");

    appendFileSync(css, "\n.wrongForTheCheck { font-size: var(--text-14); border-radius: var(--radius-pannel); font: 650 1.3rem/1.2 serif; padding: var(--spacing-contrl); }\n");
    writeFileSync(tsx, 'export const RIGHT = "font-[600] p-control gap-(--spacing-control-sm)";\nexport const WRONG = "font-[650] p-(--inset) gap-foo gap-(--spacing-contrl)";\n');
    const found = problems(copy);
    const wrong = ["var(--text-14)", "var(--radius-pannel)", "1.3rem", ": 650 ", "var(--spacing-contrl)", "font-[650]", "p-(--inset)", "gap-foo", "gap-(--spacing-contrl)"];
    for (const value of wrong) {
      assert.ok(found.some((p) => p.includes(value)), `${value} should fail:\n${found.join("\n")}`);
    }
    assert.equal(found.length, wrong.length, found.join("\n"));
  } finally {
    rmSync(copy, { recursive: true, force: true });
  }
});

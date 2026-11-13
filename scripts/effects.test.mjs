/**
 * PURPOSE
 *
 *   A page in Odyss, the app this check comes from, once went blank with "This page couldn't load" every time a saved lookup
 *   opened, because one line handed React something to run later that could not be run. This
 *   check keeps that kind of line out of the app, so the page does not fall over again the next
 *   time a browser changes what one of its own functions gives back.
 *
 * SUMMARY
 *
 *   - Reads every component and hook in the app.
 *   - Fails on any effect written as a one-line arrow that calls something, since whatever that
 *     call gives back becomes the effect's clean-up.
 *   - Names the file and line, so the fix is to add braces there.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   EFFECTS
 *     `useEffect`, `useLayoutEffect`, `useInsertionEffect`. React keeps a non-undefined return
 *     as the clean-up and calls it on the next run or the unmount. Chrome's `scrollIntoView`
 *     now returns a Promise, so `() => el.scrollIntoView()` crashed AskPanel in production.
 *   allowed
 *     A braced body, or a bare arrow whose body is itself a function or a name (`() => cancel`),
 *     both of which are clean-ups on purpose. Syntax, not types: a type check would pass a call
 *     typed `void` that a browser has since changed.
 *
 * → Odyss's private repository, src/components/AskPanel.tsx, where the crash happened
 */

import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";
import ts from "typescript";

const root = (path) => fileURLToPath(new URL(`../${path}`, import.meta.url));

function sources(dir = root("src")) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) return sources(path);
    return /\.tsx?$/.test(entry.name) && !/\.test\./.test(entry.name) ? [path] : [];
  });
}

const EFFECTS = new Set(["useEffect", "useLayoutEffect", "useInsertionEffect"]);

function bareCalls(path, text = readFileSync(path, "utf8")) {
  const file = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  const found = [];
  const visit = (node) => {
    const fn = ts.isCallExpression(node) && EFFECTS.has(node.expression.getText(file)) ? node.arguments[0] : undefined;
    if (fn && ts.isArrowFunction(fn) && !ts.isBlock(fn.body)) {
      const body = fn.body;
      const cleanUp = ts.isArrowFunction(body) || ts.isFunctionExpression(body) || ts.isIdentifier(body);
      if (!cleanUp) found.push(`${path}:${file.getLineAndCharacterOfPosition(body.getStart(file)).line + 1}`);
    }
    ts.forEachChild(node, visit);
  };
  visit(file);
  return found;
}

test("no effect returns what a call gives back", () => {
  const found = sources().flatMap((path) => bareCalls(path));
  assert.deepEqual(found, [], `brace these effects so nothing is returned:\n${found.join("\n")}`);
});

test("the check catches the line that crashed AskPanel, and passes a clean-up", () => {
  const text =
    'useEffect(() => end.current?.scrollIntoView({ block: "end" }), [x]);\n' +
    "useEffect(() => cancel, [cancel]);";
  assert.deepEqual(bareCalls("sample.tsx", text), ["sample.tsx:1"]);
});

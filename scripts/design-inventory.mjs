/**
 * PURPOSE
 *
 *   Before the app's look can be tidied into one design system, everyone needs to see how untidy
 *   it is: every text size, corner, gap, colour and button the code uses, side by side, with where
 *   each one lives. This script reads the code and draws that picture as one page.
 *
 * SUMMARY
 *
 *   - Reads every style file and every component under src/.
 *   - Sorts each value it finds as on the app's own scale, on the scale but written by hand, off
 *     the scale, one of the scale's named exceptions, or a class that does nothing (it is missing
 *     from the built styles). Text sizes, corners, gaps and weights are judged as the scale check
 *     judges them.
 *   - Draws the buttons and fields the app actually uses with the app's real built styles, so they
 *     look as they do in the app, in light and dark.
 *   - Writes one self-contained page, stamped with the commit it read.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Run `npm run build` first: the page inlines .next/static/css/*.css, and a Tailwind class is
 *   "does nothing" when its escaped selector is absent from that CSS. Then:
 *     node scripts/design-inventory.mjs [out.html]
 *   The reading is ./design-reader.mjs, shared with the scale check so the two read the code
 *   alike. ui.ts is imported directly (Node strips its types) so its class strings are the real ones.
 *
 * → ./design-reader.mjs, ./design-scale.test.mjs
 */
import { readFileSync, writeFileSync, readdirSync, statSync, existsSync } from "node:fs";
import { join } from "node:path";
import { execSync } from "node:child_process";
import { pathToFileURL } from "node:url";
import { readDesign, onScale, isException, GAPS, WEIGHT_SCALE } from "./design-reader.mjs";

const ROOT = process.cwd();
const OUT = process.argv[2] ?? "docs/plans/14-design-system/inventory.html";
const commit = execSync("git rev-parse --short HEAD").toString().trim();

const walk = (dir) => readdirSync(dir).flatMap((n) => {
  const p = join(dir, n);
  return statSync(p).isDirectory() ? walk(p) : [p];
});

// ---------- built CSS ----------
const cssDir = join(ROOT, ".next/static/css");
const chunksDir = join(ROOT, ".next/static/chunks");
const builtFiles = [cssDir, chunksDir].filter(existsSync).flatMap(walk).filter((p) => p.endsWith(".css"));
if (!builtFiles.length) throw new Error("No built CSS. Run `npm run build` first.");
const built = builtFiles.map((p) => readFileSync(p, "utf8")).join("\n");

// ---------- every value the code uses, read by the shared reader ----------
const { files, codeFiles, TEXT, RADIUS, COLORS, bags, uses, deadClasses } = readDesign(ROOT, { built });

// Text sizes, corners, gaps and weights are judged by plan 14's finished scale, as the scale check
// judges them: a gap on its twelve steps is the right size even if typed by hand, a size typed by
// hand in a style file is off it (P14D-8), a weight is one of four, and the named exceptions are
// marked as such (review DS10-R8).
const judged = (u) => isException(u) ? "named" : onScale(u) ? (u.status === "off" ? "raw" : u.status) : u.status === "dead" ? "dead" : u.status === "calc" && u.cat === "space" ? "calc" : "off";
for (const cat of ["text", "radius", "space", "weight"]) {
  const bag = new Map();
  for (const u of uses.filter((x) => x.cat === cat)) {
    const status = judged(u), key = `${u.value}|${status}`;
    const e = bag.get(key) ?? { value: u.value, status, where: [] };
    e.where.push(u.where);
    bag.set(key, e);
  }
  bags[cat] = bag;
}
const lineOf = (text, i) => text.slice(0, i).split("\n").length;

// ---------- styling methods per component file ----------
const ui = await import(pathToFileURL(join(ROOT, "src/components/ui.ts")).href);
const UI_NAMES = Object.keys(ui).filter((k) => typeof ui[k] === "string");
const tsx = codeFiles.filter((f) => f.path.endsWith(".tsx"));
const methods = tsx.map((f) => ({
  path: f.path,
  module: /\.module\.css["']/.test(f.text),
  shared: /from ["'][./@a-z/]*ui["']/.test(f.text),
  tailwind: /className=["`{]/.test(f.text),
  inline: /style=\{\{/.test(f.text),
}));
const usage = Object.fromEntries(UI_NAMES.map((n) => [n, codeFiles.filter((f) => !f.path.endsWith("ui.ts")).reduce((s, f) => s + (f.text.match(new RegExp(`\\b${n}\\b`, "g"))?.length ?? 0), 0)]));

// ---------- buttons and links, as written ----------
// Read each opening tag to its real end, skipping over {…} and quotes, so `=>` inside a handler
// does not end the tag early.
const openTag = (text, i) => {
  let depth = 0, q = null;
  for (let j = i; j < text.length; j++) {
    const ch = text[j];
    if (q) { if (ch === q && text[j - 1] !== "\\") q = null; continue; }
    if (ch === '"' || ch === "'" || ch === "`") { q = ch; continue; }
    if (ch === "{") depth++; else if (ch === "}") depth--;
    else if (ch === ">" && depth === 0) return j;
  }
  return -1;
};
const attr = (tag, name) => {
  const k = tag.search(new RegExp(`\\s${name}=`));
  if (k < 0) return null;
  let i = k + name.length + 2, depth = 0, q = null;
  if (tag[i] === '"') return { kind: "text", value: tag.slice(i + 1, tag.indexOf('"', i + 1)) };
  for (let j = i; j < tag.length; j++) {
    const ch = tag[j];
    if (q) { if (ch === q) q = null; continue; }
    if (ch === '"' || ch === "'" || ch === "`") { q = ch; continue; }
    if (ch === "{") depth++; else if (ch === "}" && --depth === 0) return { kind: "expr", value: tag.slice(i + 1, j).trim() };
  }
  return null;
};
const controls = [];
for (const f of tsx) {
  const text = f.text;
  for (const m of text.matchAll(/<(button|a|Link|summary)(?=[\s>])/g)) {
    const end = openTag(text, m.index + 1);
    if (end < 0) continue;
    const tag = text.slice(m.index, end + 1);
    const cn = attr(tag, "className");
    if (!cn) continue;
    const after = text.slice(end + 1, end + 400);
    const label = (after.split(new RegExp(`</${m[1]}>`))[0].replace(/<[^>]*>/g, " ").replace(/\{[^{}]*\}/g, " ").replace(/\s+/g, " ").trim().slice(0, 28));
    const shownLabel = !label || /[{}<>]/.test(label) ? "(no plain text)" : label;
    let how, cls = "";
    const shared = UI_NAMES.find((n) => new RegExp(`\\b${n}\\b`).test(cn.value));
    if (cn.kind === "text") { how = "hand-made"; cls = cn.value; }
    else if (shared) { how = `shared: ${shared}`; }
    else if (/styles\./.test(cn.value)) how = "page style file";
    else if (/^`[^`]*`$/.test(cn.value) && !/\$\{(?![A-Z_]+\})/.test(cn.value)) { how = "hand-made"; cls = cn.value.slice(1, -1).replace(/\$\{([A-Z_]+)\}/g, (_, n) => ui[n] ?? ""); }
    else how = "passed in from outside";
    controls.push({ where: `${f.path}:${lineOf(text, m.index)}`, tag: m[1], label: shownLabel, how, cls: cls.replace(/\s+/g, " ").trim(), shared: !!shared, expr: cn.value });
  }
}

// ---------- page ----------
const h = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const len = (e, fallback) => /^[\d.]+px/.test(e.value) ? parseFloat(e.value) + "px" : e.status === "calc" && !/var\(|env\(/.test(e.value) ? e.value : fallback;
const sorted = (cat) => [...(bags[cat]?.values() ?? [])].sort((a, b) => (parseFloat(a.value) || 999) - (parseFloat(b.value) || 999) || a.value.localeCompare(b.value));
const counts = (cat) => { const s = { on: 0, raw: 0, off: 0, calc: 0, dead: 0, named: 0 }; for (const e of bags[cat]?.values() ?? []) s[e.status]++; return s; };
const TAG = { on: "On the scale", raw: "Right size, typed by hand", off: "Off the scale", calc: "Worked out from the window or a variable", dead: "Does nothing", named: "Named exception" };
const where = (e) => `<details><summary>${e.where.length} use${e.where.length === 1 ? "" : "s"}</summary><ul>${[...new Set(e.where)].slice(0, 40).map((w) => `<li><code>${h(w)}</code></li>`).join("")}${e.where.length > 40 ? `<li>and ${e.where.length - 40} more</li>` : ""}</ul></details>`;
const row = (e, swatch) => `<li class="v ${e.status}">${swatch}<span class="val">${h(e.value)}</span><span class="tag">${TAG[e.status]}</span>${where(e)}</li>`;
const section = (id, title, line, cat, swatch) => {
  const c = counts(cat);
  return `<section id="${id}"><h2>${title}</h2><p class="lede">${line}</p><p class="tally"><b>${c.on}</b> on the scale · <b>${c.raw}</b> right size, typed by hand · <b>${c.off}</b> off the scale${c.calc ? ` · <b>${c.calc}</b> worked out` : ""}${c.dead ? ` · <b>${c.dead}</b> do nothing` : ""}${c.named ? ` · <b>${c.named}</b> named exception${c.named === 1 ? "" : "s"}` : ""}</p><ul class="vals">${sorted(cat).map((e) => row(e, swatch(e))).join("")}</ul></section>`;
};

const cc = bags.color?.size ?? 0;
const distinct = (cat, ...st) => new Set([...(bags[cat]?.values() ?? [])].filter((e) => st.includes(e.status)).map((e) => e.value)).size;
const off = distinct("text", "off", "dead") + distinct("radius", "off", "dead") + distinct("space", "off", "dead") + distinct("weight", "off", "dead");
const valuesIn = (cat) => new Set([...(bags[cat]?.values() ?? [])].map((e) => e.value)).size;
const summary = [
  ["Text sizes", valuesIn("text"), `different values · the scale has ${TEXT.length}`, "#text"],
  ["Corners", valuesIn("radius"), `different values · the scale has ${RADIUS.length + 1}`, "#corners"],
  ["Gaps and padding", valuesIn("space"), `different values · the scale has ${GAPS.length}`, "#space"],
  ["Hand-typed colours", cc, `outside the palette's ${COLORS.length}`, "#colours"],
  ["Buttons and links", controls.filter((c) => !c.shared).length, `of ${controls.length} not on a shared look`, "#controls"],
];
const methodCounts = {
  "Shared styles only": methods.filter((m) => m.shared && !m.module).length,
  "Shared styles and a page style file": methods.filter((m) => m.shared && m.module).length,
  "Page style file, no shared styles": methods.filter((m) => !m.shared && m.module).length,
  "Classes typed in place only": methods.filter((m) => !m.shared && !m.module && m.tailwind).length,
};
const unusedTokens = COLORS.filter((c) => !files.some((f) => f.text.split("\n").some((l) => new RegExp(`(--color-|[a-z]-)${c}\\b`).test(l) && !new RegExp(`--color-${c}:`).test(l))));

const handMade = controls.filter((c) => c.how === "hand-made" && c.cls);
const DRAWN = ["FILLED", "OUTLINE", "OUTLINE_ICON", "GREY", "OUTLINE_DELETE", "PILL", "BARE", "GLYPH", "MAP_GLYPH", "MAP_ROUND", "MAP_ROUND_MAIN", "LINK", "LINK_DELETE", "CHIP", "FIELD", "FIELD_AREA", "FIELD_QUIET", "SEGMENTED"];
const looks = new Map();
for (const c of handMade) { const k = c.cls; looks.set(k, [...(looks.get(k) ?? []), c]); }

const builtCss = built.replace(/<\/style/gi, "<\\/style");
const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Deforest Lens design inventory</title>
<meta name="claude:search" content="An inventory of every text size, corner rounding, gap, colour and button the Deforest Lens app's code uses, sorted into on its own scale or off it, with where each one is used. A design audit or style inventory, drawn in the app's own styles in light and dark, to prepare a design system.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Public+Sans:wght@400;500;600;700&display=swap" rel="stylesheet">
<style>${builtCss}</style>
<style>
:root{--font-public-sans:"Public Sans";color-scheme:light dark}
*{box-sizing:border-box;min-width:0}
body{margin:0;background:var(--color-canvas);color:var(--color-body);font:15px/1.55 var(--font-sans);overflow-x:clip}
main{max-width:1240px;margin:0 auto;padding:32px 20px 80px}
h1{font-size:clamp(28px,4vw,44px);line-height:1.08;color:var(--color-ink);margin:0 0 8px;font-weight:650;max-width:22ch}
h2{font-size:24px;color:var(--color-ink);margin:0 0 4px}
.meta{color:var(--color-muted);font-size:13px;margin:0 0 28px}
.lede{max-width:70ch;margin:0 0 6px}
.tally{color:var(--color-muted);font-size:13px;margin:0 0 14px}.tally b{color:var(--color-ink)}
section{margin-top:56px;scroll-margin-top:24px}
.hero{display:grid;grid-template-columns:repeat(auto-fit,minmax(190px,1fr));gap:12px}
.stat{display:block;background:var(--color-surface);border:1px solid var(--color-card-edge);border-radius:12px;padding:18px;color:inherit;text-decoration:none}
.stat:hover{background:color-mix(in srgb,var(--color-surface),var(--color-ink) 4%)}
.stat .n{font-size:52px;line-height:1;color:var(--color-ink);font-weight:650;font-variant-numeric:tabular-nums}
.stat .of{font-size:13px;color:var(--color-muted);margin-top:6px}
.stat .k{font-weight:600;color:var(--color-ink);margin-top:10px}
.bar{display:flex;height:10px;border-radius:5px;overflow:hidden;background:var(--color-raised);margin-top:12px}
.bar i{display:block}.bar .on{background:var(--color-result-green)}.bar .raw{background:var(--color-outline)}.bar .off{background:var(--color-result-red)}.bar .dead{background:var(--color-ink)}.bar .calc{background:var(--color-accent)}
.key{display:flex;flex-wrap:wrap;gap:6px 16px;font-size:13px;margin:14px 0 0;color:var(--color-muted)}.key span::before{content:"";display:inline-block;width:10px;height:10px;border-radius:3px;margin-right:6px;vertical-align:-1px;background:var(--c)}
.vals{list-style:none;margin:0;padding:0;display:grid;gap:6px}
.v{display:grid;grid-template-columns:minmax(0,1fr) 8em 12em 6em;align-items:center;gap:12px;background:var(--color-surface);border:1px solid var(--color-card-edge);border-left:4px solid var(--c);border-radius:8px;padding:10px 14px}
.v.on{--c:var(--color-result-green)}.v.raw{--c:var(--color-outline)}.v.off{--c:var(--color-result-red)}.v.calc{--c:var(--color-accent)}.v.dead{--c:var(--color-ink)}.v.named{--c:var(--color-muted)}
.val{font-variant-numeric:tabular-nums;color:var(--color-ink);font-weight:500;overflow-wrap:anywhere}
.tag{font-size:13px;color:var(--color-muted)}
.v details{grid-column:1/-1;font-size:13px}.v details summary{cursor:pointer;color:var(--color-accent);min-height:28px;display:flex;align-items:center}
.v details ul{margin:4px 0 0;padding-left:18px;columns:2 320px}
.v > details{grid-column:auto}.v > details[open]{grid-column:1/-1}
.sw{color:var(--color-ink);overflow:hidden;white-space:nowrap;text-overflow:ellipsis;line-height:1.2}
.box{width:56px;height:36px;background:var(--color-raised);border:1.5px solid var(--color-outline)}
.gapbar{height:14px;background:var(--color-accent-soft);border-left:2px solid var(--color-accent);border-right:2px solid var(--color-accent);max-width:100%}
.chip{width:36px;height:24px;border-radius:6px;border:1px solid var(--color-line)}
.methods{display:grid;gap:8px;max-width:760px}
.mrow{display:grid;grid-template-columns:minmax(0,15em) minmax(0,1fr) 3em;gap:12px;align-items:center}
.mrow .track{height:22px;background:var(--color-raised);border-radius:4px;overflow:hidden}.mrow .track i{display:block;height:100%;background:var(--color-accent)}
.looks{display:grid;grid-template-columns:repeat(auto-fill,minmax(260px,1fr));gap:12px}
.look{background:var(--color-surface);border:1px solid var(--color-card-edge);border-radius:12px;padding:16px;display:grid;gap:10px;align-content:start}
.look .stage{min-height:52px;display:flex;align-items:center;flex-wrap:wrap;gap:8px;padding:10px;background:var(--color-canvas);border-radius:8px}
.look h3{font-size:15px;margin:0;color:var(--color-ink)}
.look p{margin:0;font-size:13px;color:var(--color-muted)}
.look code{font-size:12px;overflow-wrap:anywhere;color:var(--color-body)}
.dead-list{columns:2 340px;font-size:13px}
nav.jump{display:flex;gap:4px 16px;flex-wrap:wrap;margin:24px 0 0;font-size:14px}nav.jump a{color:var(--color-accent);min-height:32px;display:inline-flex;align-items:center}
@media(max-width:700px){.v{grid-template-columns:minmax(0,1fr) auto}.v .tag{grid-column:1/-1;order:3}.mrow{grid-template-columns:minmax(0,1fr) 3em}.mrow .track{grid-column:1/-1;order:3}}
</style>
</head>
<body>
<main>
<h1>${off} sizes, corners, gaps and weights sit off the app's own scale</h1>
<p class="meta">Read from the code at commit <code>${commit}</code> on ${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })}. ${distinct("text", "named") + distinct("radius", "named") + distinct("space", "named")} more are the scale's named exceptions, each with its reason in the scale check. A text search of <code>src/</code>, not the running app.</p>
<div class="hero">${summary.map(([k, n, of, href]) => `<a class="stat" href="${href}"><div class="n">${n}</div><div class="of">${of}</div><div class="k">${k}</div></a>`).join("")}</div>
<div class="key"><span style="--c:var(--color-result-green)">On the scale</span><span style="--c:var(--color-outline)">Right size, typed by hand</span><span style="--c:var(--color-result-red)">Off the scale</span><span style="--c:var(--color-accent)">Worked out from the window or a variable</span><span style="--c:var(--color-ink)">Does nothing</span><span style="--c:var(--color-muted)">Named exception</span></div>
<nav class="jump"><a href="#text">Text sizes</a><a href="#corners">Corners</a><a href="#space">Gaps and padding</a><a href="#weights">Weights</a><a href="#shadows">Shadows</a><a href="#colours">Colours</a><a href="#controls">Buttons and links</a><a href="#methods">Ways of styling</a><a href="#dead">Classes that do nothing</a></nav>

${section("text", "Text sizes", `The scale has ${TEXT.length} sizes: ${TEXT.map((t) => t.px + "px").join(", ")}, each one step larger on a phone. Each row shows a value at its real size.`, "text", (e) => `<span class="sw" style="font-size:${h(len(e, "15px"))}">Tree-cover loss</span>`)}
${section("corners", "Corners", `The scale has ${RADIUS.map((r) => `${r.name} ${r.px}px`).join(", ")}, plus fully round (pill).`, "radius", (e) => `<span class="box" style="border-radius:${e.value === "pill" ? "999px" : h(len(e, "0"))}"></span>`)}
${section("space", "Gaps and padding", `The scale has ${GAPS.length} steps: ${GAPS.map((g) => g + "px").join(", ")}, for gaps, padding and margins alike. Each bar is the gap at its real width.`, "space", (e) => `<span class="gapbar" style="width:${h(len(e, "0"))}"></span>`)}
${section("weights", "Weights", `How heavy text is. The scale has ${WEIGHT_SCALE.length}: ${WEIGHT_SCALE.join(", ")}.`, "weight", (e) => `<span class="sw" style="font-weight:${h(e.value)}">Tree-cover loss</span>`)}
${section("shadows", "Shadows", "The scale has two: card and float.", "shadow", () => `<span class="box" style="border:0;background:var(--color-surface)"></span>`)}
<section id="colours"><h2>Colours</h2><p class="lede">The palette names ${COLORS.length} colours. ${bags.color?.size ?? 0} colours are typed by hand outside the palette, and ${unusedTokens.length} palette colours are never used: ${unusedTokens.map(h).join(", ") || "none"}.</p>
<ul class="vals">${sorted("color").map((e) => row(e, `<span class="chip" style="background:${h(e.value)}"></span>`)).join("")}</ul>
<h3 style="margin:24px 0 8px;color:var(--color-ink);font-size:17px">Palette colours, by how often they are used</h3>
<ul class="vals">${[...(bags.token?.values() ?? [])].sort((a, b) => b.where.length - a.where.length).map((e) => row(e, `<span class="chip" style="background:var(--color-${h(e.value)})"></span>`)).join("")}</ul></section>

<section id="controls"><h2>Buttons and links</h2><p class="lede">The shared styles file names ${DRAWN.length} looks for buttons, links and fields. ${controls.filter((c) => c.shared).length} of ${controls.length} buttons and links found use one. Drawn here with the app's real styles: first the shared looks, then the ones typed in place.</p>
<div class="looks">${DRAWN.map((n) => `<div class="look"><h3>${n}</h3><div class="stage">${n === "FIELD" ? `<input class="${h(ui[n])}" placeholder="Plot name">` : n === "FIELD_AREA" ? `<textarea class="${h(ui[n])}" placeholder="GeoJSON or CSV"></textarea>` : n === "FIELD_QUIET" ? `<select class="${h(ui[n])}"><option>Gemma 4</option></select>` : n === "SEGMENTED" ? `<div class="${h(ui[n])}"><label class="${h(ui.SEGMENTED_OPTION)}" data-chosen><input type="radio" class="sr-only" name="s" checked>Draw</label><label class="${h(ui.SEGMENTED_OPTION)}"><input type="radio" class="sr-only" name="s">Upload</label></div>` : n === "CHIP" ? `<span class="${h(ui[n])}">Brazil</span>` : n === "LINK" ? `<a class="${h(ui[n])}">Sources and method</a>` : n === "LINK_DELETE" ? `<a class="${h(ui[n])}">Delete account</a>` : `<button class="${h(ui[n])}">${/ICON|GLYPH|ROUND/.test(n) ? "⎙" : "Look up"}</button>`}</div><p>Shared look · used ${usage[n]} times</p></div>`).join("")}
${[...looks.entries()].sort((a, b) => b[1].length - a[1].length).map(([cls, list]) => `<div class="look"><h3>${h(list[0].where.split("/").pop())}</h3><div class="stage"><${list[0].tag === "summary" ? "span" : "button"} class="${h(cls.replace(/\bsr-only\b/, "px-3 py-1.5"))}">${list[0].label === "(no plain text)" ? "◎" : h(list[0].label)}</${list[0].tag === "summary" ? "span" : "button"}></div><p>Styled in place · ${list.length} place${list.length === 1 ? "" : "s"}${/\bsr-only\b/.test(cls) ? " · hidden until a keyboard reaches it" : ""}</p><details><summary>Where, and its classes</summary><ul>${list.map((c) => `<li><code>${h(c.where)}</code></li>`).join("")}</ul><code>${h(cls)}</code></details></div>`).join("")}
</div>
<p class="tally" style="margin-top:14px">Not drawn here. Styled by a page style file: ${controls.filter((c) => c.how === "page style file").map((c) => `<code>${h(c.where)}</code>`).join(", ") || "none"}. Given their look by the component that uses them: ${controls.filter((c) => c.how === "passed in from outside").map((c) => `<code>${h(c.where)}</code>`).join(", ") || "none"}.</p></section>

<section id="methods"><h2>Ways of styling</h2><p class="lede">How each of the ${methods.length} component and page files gets its look. A file that mixes ways is harder to bring onto one system.</p>
<div class="methods">${Object.entries(methodCounts).map(([k, n]) => `<div class="mrow"><span>${k}</span><span class="track"><i style="width:${(100 * n) / methods.length}%"></i></span><b>${n}</b></div>`).join("")}</div>
<p class="tally" style="margin-top:12px">${methods.filter((m) => m.inline).length} files also set styles inline in the code.</p></section>

<section id="dead"><h2>Classes that do nothing</h2><p class="lede">These class names are in the code but missing from the built styles, so they change nothing on screen. Some may be built from parts at run time, which this search cannot see.</p>
<ul class="dead-list">${[...deadClasses.entries()].sort().map(([c, w]) => `<li><code>${h(c)}</code> · ${[...new Set(w)].map(h).join(", ")}</li>`).join("") || "<li>None.</li>"}</ul></section>
</main>
</body>
</html>`;
writeFileSync(join(ROOT, OUT), html);
console.log(JSON.stringify({ out: OUT, commit, text: counts("text"), radius: counts("radius"), space: counts("space"), colours: bags.color?.size ?? 0, controls: controls.length, sharedControls: controls.filter((c) => c.shared).length, handMadeLooks: looks.size, dead: deadClasses.size, methodCounts, unusedTokens, cssKB: Math.round(built.length / 1024) }, null, 1));

/**
 * PURPOSE
 *
 *   A colour on a map result reads as a verdict: green as "safe", red as "risky". `CLAUDE.md`
 *   allows exactly one kind: a label or tick that says what one named map shows, set by code from
 *   a written rule (owner, 2026-11-16, P6D-21). This check fails if a result line, a number in a
 *   result or "Not available" is given any colour but the four text greys, or if the result green
 *   or red appears anywhere but on such a label, so a later restyle cannot add one by accident.
 *
 * SUMMARY
 *
 *   - Reads the source of every part that draws a map result, and every class name inside it.
 *   - A class that paints with a colour token other than ink, body, muted or faint fails, as does
 *     a colour written in an inline style. The layers and lines are neutral and allowed.
 *   - The result green and red are allowed inside an element marked `data-label` and nowhere
 *     else in the app; any other colour inside a label still fails.
 *   - It is seen failing on a planted green line beside passing on the real source, and on a
 *     planted third colour in a label beside the two allowed ones passing.
 *   - The file check's result is covered too: a colour there would read as a verdict on the file.
 *     Any colour for it waits for the owner's yes (owner, 2026-11-16, review P5D-8).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   RESULT_MARKERS
 *     The attribute on each result's outermost element. Everything between that element's
 *     opening and its closing tag is in scope.
 *   WHOLE_FILES
 *     Parts drawn only inside results, so all of their source is in scope.
 *   shared
 *     A result that takes a class string from ui.ts by name (`className={GREY}`) is checked
 *     against that string's classes too, followed through the names it uses (review P5R-7).
 *   FURNITURE
 *     Shared strings let through: LINK's accent marks a link, not a reading, so a source link may
 *     sit in a result (P6D-14). OUTLINE, let through in plan 5, is scanned again since plan 6: its
 *     gradient edge is drawn by `edge-gradient`, which paints with no class token (review P5D-8).
 *   LABEL_MARKER, LABEL_COLOURS
 *     The attribute a label or tick carries, and the two colours it alone may use. A label's
 *     region is checked on its own and cut out of the result around it.
 *   region
 *     An element's source from its opening tag to its closing one, from ./jsx-region.mjs, which
 *     the shared-pieces check uses too.
 *
 * → ../src/app/globals.css
 * → ../docs/plans/5-interface/interface-tasks.md#2-tokens-typeface-and-the-two-checks
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'
import { region } from './jsx-region.mjs'

const ROOT = path.resolve(import.meta.dirname, '..')
const COMPONENTS = path.join(ROOT, 'src/components')
const RESULT_MARKERS = ['data-plot-answer', 'data-answer', 'data-country', 'data-queue-row', 'data-pictures', 'data-file-check']
const WHOLE_FILES = ['NotAvailable.tsx', 'Source.tsx']
/** Each `const NAME = …;` in ui.ts, by name, so a shared class string is read where it is used. */
const SHARED = new Map(
  [...readFileSync(path.join(COMPONENTS, 'ui.ts'), 'utf8').matchAll(/^(?:export )?const ([A-Z][A-Z_]*) =([\s\S]*?);$/gm)].map((m) => [m[1], m[2]]),
)

const FURNITURE = new Set(['LINK'])
const SCANNED = new Map([...SHARED].filter(([name]) => !FURNITURE.has(name)))

/** `text` with every shared string it names, and every one those name, appended. */
export function shared(text, strings = SHARED) {
  const seen = new Set()
  let out = text
  for (let grew = true; grew; ) {
    grew = false
    for (const [name, value] of strings)
      if (!seen.has(name) && new RegExp(`\\b${name}\\b`).test(out)) {
        seen.add(name)
        out += `
${value}`
        grew = true
      }
  }
  return out
}

const ALLOWED = new Set(['ink', 'body', 'muted', 'faint', 'canvas', 'surface', 'raised', 'overlay', 'line', 'card-edge', 'outline', 'hover'])
const LABEL_MARKER = 'data-label'
const LABEL_COLOURS = ['result-green', 'result-red']
const ON_LABEL = new Set([...ALLOWED, ...LABEL_COLOURS])

/** Every colour token the stylesheet declares, so a class is matched against real names. */
const TOKENS = [...readFileSync(path.join(ROOT, 'src/app/globals.css'), 'utf8').matchAll(/--color-([a-z-]+):/g)].map((m) => m[1])
const PAINT = new RegExp(`\\b(?:text|bg|border(?:-[trblxy])?|decoration|outline|ring|fill|stroke|from|via|to|shadow)-(${[...new Set(TOKENS)].sort((a, b) => b.length - a.length).join('|')})\\b`, 'g')


/** `text` with every label's region cut out, and those regions apart. */
export function splitLabels(text) {
  const labels = region(text, LABEL_MARKER)
  return { rest: labels.reduce((left, label) => left.replace(label, ''), text), labels }
}

/** Every colour in `text` that is not one of the neutrals, as "file: class". A label inside it
 *  is held to the neutrals and the two result colours instead. */
export function colouredIn(name, text, allowed = ALLOWED) {
  const { rest, labels } = allowed === ALLOWED ? splitLabels(text) : { rest: text, labels: [] }
  const found = labels.flatMap((label) => colouredIn(`${name} [${LABEL_MARKER}]`, label, ON_LABEL))
  found.push(...[...rest.matchAll(PAINT)].filter((m) => !allowed.has(m[1])).map((m) => `${name}: ${m[0]}`))
  for (const m of rest.matchAll(/\b(?:color|background(?:Color)?|borderColor)\s*:/g)) found.push(`${name}: inline ${m[0]}`)
  return found
}

const RESULT_PAINT = new RegExp(`\\b[a-z-]+-(?:${LABEL_COLOURS.join('|')})\\b`, 'g')

/** Every use of the result green or red in `text` outside a label's region. */
export function resultColourOutsideLabels(name, text) {
  return [...splitLabels(text).rest.matchAll(RESULT_PAINT)].map((m) => `${name}: ${m[0]}`)
}

function scopes() {
  const out = []
  for (const file of readdirSync(COMPONENTS).filter((f) => f.endsWith('.tsx'))) {
    const source = readFileSync(path.join(COMPONENTS, file), 'utf8')
    if (WHOLE_FILES.includes(file)) out.push([file, source])
    for (const marker of RESULT_MARKERS) for (const r of region(source, marker)) out.push([`${file} [${marker}]`, shared(r, SCANNED)])
  }
  return out
}

test('every result marker is still found, so the check is not looking at nothing', () => {
  const seen = new Set(scopes().map(([name]) => /\[(.+)\]/.exec(name)?.[1]).filter(Boolean))
  assert.deepEqual([...seen].sort(), [...RESULT_MARKERS].sort())
})

test('no result line, number or "Not available" carries a colour but the text greys', () => {
  assert.deepEqual(scopes().flatMap(([name, text]) => colouredIn(name, text)), [])
})

test('a planted green line in a result fails, beside the same line in grey passing', () => {
  const planted = '<section data-plot-answer className="bg-raised"><p className="text-confirm">x</p><img src="a" /></section>'
  const grey = planted.replace('text-confirm', 'text-muted')
  assert.deepEqual(colouredIn('planted', region(planted, 'data-plot-answer')[0]), ['planted: text-confirm'])
  assert.deepEqual(colouredIn('grey', region(grey, 'data-plot-answer')[0]), [])
})

test('a shared class string used in a result is read, beside a neutral one passing', () => {
  const strings = new Map([['TINT', ' "text-confirm"'], ['WRAP', ' `${TINT} p-2`'], ['PLAIN', ' "text-muted"']])
  const coloured = '<section data-answer><p className={WRAP}>x</p></section>'
  assert.deepEqual(colouredIn('shared', shared(region(coloured, 'data-answer')[0], strings)), ['shared: text-confirm'])
  assert.deepEqual(colouredIn('plain', shared(coloured.replace('WRAP', 'PLAIN'), strings)), [])
})

test("the outline button's edge is let through in a result, beside an accent line failing", () => {
  const button = '<section data-file-check><button className={OUTLINE}>x</button></section>'
  assert.deepEqual(colouredIn('outline', shared(region(button, 'data-file-check')[0], SCANNED)), [])
  const line = button.replace('className={OUTLINE}', 'className="text-accent"')
  assert.deepEqual(colouredIn('accent', shared(region(line, 'data-file-check')[0], SCANNED)), ['accent: text-accent'])
})

test('the result green and red appear on a label and nowhere else in the app', () => {
  /* The pages too: the country list draws its own labels (review PR37-2). */
  const files = ['src/components', 'src/app'].flatMap((dir) =>
    readdirSync(path.join(ROOT, dir), { recursive: true }).filter((f) => /\.tsx?$/.test(f)).map((f) => path.join(dir, f)))
  assert.ok(files.some((f) => f.endsWith(path.join('countries', 'page.tsx'))), 'the country list is not read')
  /* Only a file that names a result colour is split into labels; the rest have nothing to find. */
  const painted = files.map((f) => [f, readFileSync(path.join(ROOT, f), 'utf8')]).filter(([, text]) => text.match(RESULT_PAINT))
  assert.deepEqual(painted.flatMap(([f, text]) => resultColourOutsideLabels(f, text)), [])
})

test('a label may take the result green or red, beside a planted third colour failing', () => {
  const label = (cls) => `<section data-plot-answer><p>x</p><span data-label className="${cls}">Tree-cover loss detected</span></section>`
  assert.deepEqual(colouredIn('red', region(label('text-result-red'), 'data-plot-answer')[0]), [])
  assert.deepEqual(colouredIn('green', region(label('text-result-green'), 'data-plot-answer')[0]), [])
  assert.deepEqual(colouredIn('third', region(label('text-confirm'), 'data-plot-answer')[0]), ['third [data-label]: text-confirm'])
})

test('the result red outside a label fails, beside the same inside one passing', () => {
  const outside = '<section data-answer><p className="text-result-red">x</p></section>'
  assert.deepEqual(colouredIn('outside', region(outside, 'data-answer')[0]), ['outside: text-result-red'])
  assert.deepEqual(resultColourOutsideLabels('outside', outside), ['outside: text-result-red'])
  const inside = outside.replace('<p className', '<p data-label className')
  assert.deepEqual(resultColourOutsideLabels('inside', inside), [])
})

test('ui.ts is read: its shared strings are found by name', () => {
  assert.ok(SHARED.has('GREY') && SHARED.has('GREY_SM') && SHARED.has('CHIP'), [...SHARED.keys()].join(', '))
})

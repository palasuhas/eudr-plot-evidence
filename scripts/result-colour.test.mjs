/**
 * PURPOSE
 *
 *   A colour on a map result reads as a verdict: green as "safe", red as "risky". `CLAUDE.md`
 *   forbids any result from showing one. This check fails if a result line, a number in a result
 *   or "Not available" is given any colour but the four text greys, so a later restyle cannot add
 *   one by accident.
 *
 * SUMMARY
 *
 *   - Reads the source of every part that draws a map result, and every class name inside it.
 *   - A class that paints with a colour token other than ink, body, muted or faint fails, as does
 *     a colour written in an inline style. The layers and lines are neutral and allowed.
 *   - It is seen failing on a planted green line beside passing on the real source.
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
 *     Shared strings let through: OUTLINE's accent edge marks a button, not a reading, so a
 *     download or print button may sit in a result (owner, 2026-11-16, review P5D-8).
 *   region
 *     Finds an element's closing tag by counting same-named tags, skipping self-closed ones. It
 *     reads source text, not a parsed tree, which is enough for this app's JSX.
 *
 * → ../src/app/globals.css
 * → ../docs/plans/5-interface/interface-tasks.md#2-tokens-typeface-and-the-two-checks
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'

const ROOT = path.resolve(import.meta.dirname, '..')
const COMPONENTS = path.join(ROOT, 'src/components')
const RESULT_MARKERS = ['data-plot-answer', 'data-answer', 'data-country', 'data-queue-row', 'data-pictures', 'data-file-check']
const WHOLE_FILES = ['NotAvailable.tsx', 'Source.tsx']
/** Each `const NAME = …;` in ui.ts, by name, so a shared class string is read where it is used. */
const SHARED = new Map(
  [...readFileSync(path.join(COMPONENTS, 'ui.ts'), 'utf8').matchAll(/^(?:export )?const ([A-Z][A-Z_]*) =([\s\S]*?);$/gm)].map((m) => [m[1], m[2]]),
)

const FURNITURE = new Set(['OUTLINE'])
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

const ALLOWED = new Set(['ink', 'body', 'muted', 'faint', 'canvas', 'surface', 'raised', 'overlay', 'line', 'outline', 'hover'])

/** Every colour token the stylesheet declares, so a class is matched against real names. */
const TOKENS = [...readFileSync(path.join(ROOT, 'src/app/globals.css'), 'utf8').matchAll(/--color-([a-z-]+):/g)].map((m) => m[1])
const PAINT = new RegExp(`\\b(?:text|bg|border(?:-[trblxy])?|decoration|outline|ring|fill|stroke|from|via|to|shadow)-(${[...new Set(TOKENS)].sort((a, b) => b.length - a.length).join('|')})\\b`, 'g')

/** The source of the element carrying `marker`, from its opening tag to its closing one. */
export function region(source, marker) {
  const out = []
  let at = source.indexOf(marker)
  while (at !== -1) {
    const open = source.lastIndexOf('<', at)
    const tag = /^<([A-Za-z][\w.]*)/.exec(source.slice(open))[1]
    const tags = new RegExp(`<(/?)${tag}\\b[^>]*?(/?)>`, 'g')
    tags.lastIndex = open
    let depth = 0
    let end = source.length
    for (let m = tags.exec(source); m; m = tags.exec(source)) {
      if (m[2]) {
        if (depth === 0) {
          end = tags.lastIndex
          break
        }
        continue
      }
      depth += m[1] ? -1 : 1
      if (depth === 0) {
        end = tags.lastIndex
        break
      }
    }
    out.push(source.slice(open, end))
    at = source.indexOf(marker, end)
  }
  return out
}

/** Every colour in `text` that is not one of the neutrals, as "file: class". */
export function colouredIn(name, text) {
  const found = [...text.matchAll(PAINT)].filter((m) => !ALLOWED.has(m[1])).map((m) => `${name}: ${m[0]}`)
  for (const m of text.matchAll(/\b(?:color|background(?:Color)?|borderColor)\s*:/g)) found.push(`${name}: inline ${m[0]}`)
  return found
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

test("the outline button's accent edge is let through in a result, beside an accent line failing", () => {
  const button = '<section data-file-check><button className={OUTLINE}>x</button></section>'
  assert.deepEqual(colouredIn('outline', shared(region(button, 'data-file-check')[0], SCANNED)), [])
  const line = button.replace('className={OUTLINE}', 'className="text-accent"')
  assert.deepEqual(colouredIn('accent', shared(region(line, 'data-file-check')[0], SCANNED)), ['accent: text-accent'])
})

test('ui.ts is read: its shared strings are found by name', () => {
  assert.ok(SHARED.has('GREY') && SHARED.has('GREY_SM') && SHARED.has('CHIP'), [...SHARED.keys()].join(', '))
})

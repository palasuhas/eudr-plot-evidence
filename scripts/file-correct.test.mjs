/**
 * PURPOSE
 *
 *   A corrected file is only worth downloading if each change does what it says, nothing else
 *   moves, and the result no longer breaks the rules it was corrected for. This plants every fault
 *   the corrector can fix in one file, beside one it must leave to the person, and checks each
 *   change alone, all of them together, and none.
 *
 * SUMMARY
 *
 *   - The listed changes are exactly the fixable faults, and none for a point plot over 4 ha.
 *   - Each change on its own clears its fault and leaves every other fault where it was.
 *   - All changes together leave only the fault that needs the person, by task 11's check.
 *   - Nothing ticked changes nothing, and the person's own file is never touched.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   faults
 *     Task 11's own check, so "fixed" means what the file check says, not what the corrector thinks.
 *
 * → ../src/lib/file-correct.ts
 * → ../src/lib/file-check.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { corrections, applyCorrections } from '@/lib/file-correct'
import { checkFile } from '@/lib/file-check'

const file = JSON.parse(readFileSync(new URL('fixtures/eu/many-producers.geojson', import.meta.url), 'utf8'))
const [open, doubled, renamed, multi] = file.features
open.geometry.coordinates[0].pop() // no longer closes
doubled.geometry.coordinates[0].splice(2, 0, [17.2169494, -12.5264123]) // the next corner, once cut to six decimals
renamed.properties = { productionplace: 'Cocoa Farm 03', Area: '9551.97', ProducerCountry: 'cm' }
multi.geometry = { type: 'multipolygon', coordinates: [multi.geometry.coordinates] }
file.features.push({ type: 'Feature', properties: { Area: 5, ProducerCountry: 'CI' }, geometry: { type: 'Point', coordinates: [-5.5, 7.5] } })
const original = structuredClone(file)

const faults = (f) => checkFile(f).plots.map((p) => p.faults.map((x) => x.code).sort())

test('the changes listed are exactly the fixable faults, and none for the point over 4 ha', () => {
  const byPlot = file.features.map((_, i) => corrections(file).filter((c) => c.plot === i).map((c) => c.code).sort())
  assert.deepEqual(byPlot, [
    ['polygon-not-closed'],
    ['duplicate-after-truncation'],
    ['area-not-number', 'producer-country-not-iso2', 'property-name-case'],
    ['too-few-members', 'unknown-geometry-type'],
    [],
  ])
  assert.deepEqual(faults(file)[4], ['point-area-over-4ha'])
  for (const c of corrections(file)) assert.match(c.change, /\.$/, c.id)
})

test('each change alone clears its fault and leaves every other fault where it was', () => {
  const before = faults(file)
  for (const c of corrections(file)) {
    const after = faults(applyCorrections(file, new Set([c.id])))
    assert.ok(!after[c.plot].includes(c.code), `${c.id}: ${c.code} still there`)
    after.forEach((codes, i) => {
      if (i !== c.plot) assert.deepEqual(codes, before[i], `${c.id} moved plot ${i}`)
    })
  }
})

test("all changes together leave only the fault that needs the person, by task 11's check", () => {
  const all = new Set(corrections(file).map((c) => c.id))
  assert.deepEqual(faults(applyCorrections(file, all)), [[], [], [], [], ['point-area-over-4ha']])
})

test('an outline closed only at six decimals is closed without a new fault, and two spellings of one name are left alone', () => {
  const ring = [[10, 5], [10.01, 5], [10.01, 5.01], [10.0000001, 5]]
  const nearly = { type: 'Feature', properties: { area: 2, AREA: 5 }, geometry: { type: 'Polygon', coordinates: [ring] } }
  assert.deepEqual(faults(nearly), [['polygon-not-closed', 'property-name-case']])
  assert.deepEqual(corrections(nearly).map((c) => c.code), ['polygon-not-closed'], 'neither spelling of Area is offered')
  const fixed = applyCorrections(nearly, new Set(corrections(nearly).map((c) => c.id)))
  assert.deepEqual(faults(fixed), [['property-name-case']])
  assert.deepEqual(fixed.geometry.coordinates[0], [...ring.slice(0, 3), [10, 5]])
})

test("nothing ticked changes nothing, and the person's own file is never touched", () => {
  assert.deepEqual(applyCorrections(file, new Set()), original)
  applyCorrections(file, new Set(corrections(file).map((c) => c.id)))
  assert.deepEqual(file, original)
})

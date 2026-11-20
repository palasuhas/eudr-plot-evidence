/**
 * PURPOSE
 * Exercise the real readers against the agreed shipment and ambiguous or damaged inputs.
 * SUMMARY
 * Check the source location as well as each suggestion and refusal.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { extractShipment } from '../src/lib/intake-readers.ts'
const dir = new URL('../docs/plans/9-evidence-intake/cocoa/', import.meta.url)
const read = (name, text, kind = 'file') => extractShipment(Buffer.from(text), name, kind)
test('the agreed shipment produces the expected candidates at their original locations', () => {
  const example = JSON.parse(readFileSync(new URL('review.json', dir)))
  for (const item of example.items) {
    const output = extractShipment(readFileSync(new URL(item.clientKey, dir)), item.clientKey,
      item.clientKey === 'paste.txt' ? 'paste' : 'file')
    assert.equal(output.state, item.state, item.clientKey)
    if (item.reason) assert.equal(output.reason, item.reason)
    for (const ref of example.fragments.filter(f => f.source === item.id)) {
      const {id, source, ...locator} = ref
      const fragment = output.fragments.find(f => Object.entries(locator).every(([k,v]) => f.locator[k] === v))
      assert.ok(fragment, source)
      const expected = example.candidates.find(c => c.fragment === id)
      assert.ok(fragment.candidates.some(c => c.kind === expected.kind && c.farm === expected.farm && c.code === expected.code))
    }
  }
})
test('CSV preserves good rows alongside ambiguous or inconsistent records', () => {
  const result = read('x.csv', 'latitude,longitude\n130,5\n6,-1')
  assert.equal(result.fragments[0].reason, 'confirm_coordinates')
  assert.equal(result.fragments[1].candidates[0].longitude, -1)
  assert.equal(read('x.csv','axis1,axis2\n6,-1').fragments[0].reason, 'confirm_columns')
})
test('country conflicts and coordinate errors remain visible for review', () => {
  const f = read('note.txt','Ghana or Brazil. lat: 6, lon: -1').fragments[0]
  assert.equal(f.reason, 'confirm_country')
  assert.deepEqual(f.candidates.map(c => c.kind), ['country_mention','country_mention','visit_point'])
  assert.equal(read('note.txt','Ghana. lat: 102, lon: 6').fragments[0].reason,'confirm_coordinates')
  assert.equal(read('note.txt','Ghana, 6.02, -1.52').fragments[0].reason,'confirm_coordinates')
  assert.deepEqual(read('note.txt','lat: 6, lon: -1\n\nGhana').fragments.map(f => f.locator.paragraph), [1,2])
})
test("a note finds the country page's own spellings (task 9, review PR29-C1)", () => {
  const codes = text => read('note.txt', text).fragments[0].candidates.map(c => c.code)
  for (const [text, code] of [['Cocoa from Ivory Coast.','CIV'], ["Lot from Cote d'Ivoire",'CIV'],
    ['Beans, Côte d’Ivoire','CIV'], ['Shipped from DR Congo','COD'], ['Origin: DRC','COD'],
    ['Democratic Republic of the Congo','COD'], ['Republic of the Congo','COG'], ['Nigeria','NGA'],
    ['Sent via the UK','GBR'], ['GHANA','GHA']])
    assert.deepEqual(codes(text), [code], text)
  // A code that is also a word is not a country: "and", "can", "per".
  assert.equal(read('note.txt','You AND us CAN ship PER lot').fragments[0].reason, 'no_recognised_place')
})
test('a name needs a capital, an abbreviation all capitals, beside the same words found (PR34-D2, D3)', () => {
  const codes = text => read('note.txt', text).fragments[0].candidates.map(c => c.code)
  for (const text of ['we ship cocos and turkey', 'cocoa from ghana', 'sent via the uk, drc or usa', 'Uk'])
    assert.deepEqual(codes(text), [], text)
  assert.deepEqual(codes('Cocos, Turkey, Ghana, UK, DRC, USA'), ['CCK','TUR','GHA','GBR','COD','USA'])
})
test('a bare Congo offers both Congos for the person to choose (PR34-D1)', () => {
  for (const text of ['Origin Congo', 'D.R. Congo', 'Congo (Kinshasa)', 'Dem. Rep. Congo', 'Congo, DR']) {
    const f = read('note.txt', text).fragments[0]
    assert.deepEqual(f.candidates.map(c => c.code), ['COG','COD'], text)
    assert.equal(f.reason, 'confirm_country', text)
  }
  assert.equal(read('note.txt','DR Congo').fragments[0].reason, undefined)
})
test('a letter the pattern and the index read differently gives no empty code (PR34-SEC-3)', () => {
  const f = read('note.txt','Cocoa from Ruſſia and Ghana').fragments[0]
  assert.deepEqual(f.candidates.map(c => c.code), ['GHA'])
  assert.deepEqual(read('note.txt','Cocoa from Russia').fragments[0].candidates.map(c => c.code), ['RUS'])
})
test('a long run of spaces after a latitude is read in milliseconds (review PR29-S1)', () => {
  for (const sep of [', ', ' ; ', '  '])
    assert.deepEqual(read('note.txt',`lat: 6${sep}lon: -1`).fragments[0].candidates.map(c => c.kind), ['visit_point'])
  const started = performance.now()
  const f = read('note.txt','lat:1' + ' '.repeat(60000) + 'x').fragments[0]
  assert.ok(performance.now() - started < 1000, `took ${Math.round(performance.now() - started)} ms`)
  assert.equal(f.reason, 'confirm_coordinates')
})
test('a damaged polygon keeps its own review reason beside a valid feature', () => {
  const feature = geometry => ({ type: 'Feature', geometry })
  const result = read('places.geojson', JSON.stringify({ type: 'FeatureCollection', features: [
    feature({ type: 'Point', coordinates: [-1,6] }), feature({ type: 'Polygon', coordinates: null }),
  ] }))
  assert.equal(result.fragments[0].candidates[0].kind,'visit_point')
  assert.equal(result.fragments[1].reason,'invalid_geometry')
})
test('the reader recognises contents and bounds work before extraction', () => {
  assert.equal(read('anything.dat','{"type":"Point","coordinates":[-1,6]}').fragments[0].candidates[0].latitude,6)
  assert.equal(read('x.geojson','{broken').reason,'invalid_geojson')
  assert.equal(read('x.txt','%PDF-1.4').reason,'unsupported_format')
  assert.equal(read('x.dat',Buffer.from([0,255,4])).reason,'unsupported_format')
  assert.equal(read('x.txt',Buffer.alloc(4*1024*1024+1)).reason,'too_large')
})

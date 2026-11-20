/**
 * PURPOSE
 * Keep the synthetic shipment and its expected citations consistent as the API grows.
 *
 * SUMMARY
 * Every receipt identifies a supplied item. The cited visit belongs to the selected farm.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import test from 'node:test'

const directory = new URL('../docs/plans/9-evidence-intake/cocoa/', import.meta.url)
const read = name => readFileSync(new URL(name, directory), 'utf8')
const review = JSON.parse(read('review.json'))
const turn = JSON.parse(read('follow-up.json'))

test('mixed review accounts for each item and locates each suggestion', () => {
  assert.deepEqual(review.items.map(item => item.clientKey).sort(),
    ['attachment.pdf', 'boundary.geojson', 'paste.txt', 'visits.csv'])
  const contents = new Map(review.items.map(item => [item.id, read(item.clientKey)]))
  const locate = kind => {
    const candidate = review.candidates.find(item => item.kind === kind)
    const fragment = review.fragments.find(item => item.id === candidate.fragment)
    return { candidate, fragment, text: contents.get(fragment.source) }
  }
  const boundary = locate('boundary')
  const feature = JSON.parse(boundary.text)
  assert.equal(feature.id, boundary.fragment.featureId)
  assert.equal(feature.properties.farm, boundary.candidate.farm)
  const point = locate('visit_point')
  assert.equal(point.text.split(/\r?\n/)[point.fragment.row - 1].split(',')[0], point.candidate.farm)
  const country = locate('country_mention')
  assert.match(country.text.split(/\r?\n\s*\r?\n/)[country.fragment.paragraph - 1], /Ghana/)
  assert.equal(country.candidate.code, 'GHA')
  assert.equal(review.items.find(item => item.state === 'needs_review').reason, 'unsupported_format')
})

test('follow-up cites the selected visit and supplier note for the missing boundary', () => {
  assert.equal(turn.request.batchId, review.batchId)
  assert.equal(turn.request.revision, review.revision)
  const visit = review.candidates.find(item => item.id === turn.request.selectedCandidateId)
  assert.equal(visit.kind, 'visit_point')
  const country = review.candidates.find(item => item.kind === 'country_mention')
  const note = review.fragments.find(item => item.id === country.fragment)
  const source = review.items.find(item => item.id === note.source)
  assert.ok(read(source.clientKey).includes(visit.farm))
  assert.deepEqual(turn.response.citations.map(item => item.fragment), [visit.fragment, note.id])
  assert.deepEqual(turn.response.missing, ['confirmed_plot_boundary'])
  assert.ok(review.candidates.every(item => item.kind !== 'boundary' || item.farm !== visit.farm))
})

/**
 * PURPOSE
 *   A saved plot's page shows one result at a time. Only that one should reach the browser: the
 *   others are fetched when the person opens them, so a page never carries every reading of a plot
 *   it does not show (review PR12-S1).
 * SUMMARY
 *   - The shown result arrives in full, and every result's date arrives to open in turn.
 *   - No other result's answer is in what the page hands the browser.
 *   - The asked-for result is shown; with none asked, or one that is not this plot's, the newest.
 *   - The page hands the browser shownPlot's output, not the whole plot.
 * THE DETAIL, FOR DEVELOPERS
 *   Each result's answer carries a marker no other result has, and the check looks for the markers
 *   in the JSON the page would serialise, so a field added later that leaks an answer is caught too.
 * → ../src/lib/saved.ts, ../src/app/plots/[id]/page.tsx, ../src/components/SavedPlot.tsx
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { shownPlot } from '@/lib/saved'

const result = (id, at) => ({
  id,
  at,
  commit: 'abc1234',
  hasFile: false,
  answer: { at, plot: { name: 'Plot', hectares: 1, polygons: [] }, gfc2020: { marker: `answer-of-${id}` }, hansen: {} },
})
const plot = { id: 'p1', name: 'Plot', results: [result('r3', '2026-11-03'), result('r2', '2026-11-02'), result('r1', '2026-11-01')] }

test('the shown result arrives, and no other result does (PR12-S1)', () => {
  const sent = JSON.stringify(shownPlot(plot, 'r2'))
  assert.match(sent, /answer-of-r2/, 'the control: the shown result arrives')
  assert.doesNotMatch(sent, /answer-of-r1|answer-of-r3/, 'another result reached the page')
  assert.deepEqual(shownPlot(plot, 'r2').dates, [
    { id: 'r3', at: '2026-11-03' },
    { id: 'r2', at: '2026-11-02' },
    { id: 'r1', at: '2026-11-01' },
  ])
})

test('with no result asked for, or one not of this plot, the newest is shown', () => {
  assert.equal(shownPlot(plot, undefined).result.id, 'r3')
  assert.equal(shownPlot(plot, 'someone-elses').result.id, 'r3')
  assert.equal(shownPlot(plot, ['r1', 'r2']).result.id, 'r3')
  assert.equal(shownPlot({ ...plot, results: [] }, 'r1').result, null)
})

test("the page hands the browser shownPlot's output, not the whole plot", () => {
  const page = readFileSync(new URL('../src/app/plots/[id]/page.tsx', import.meta.url), 'utf8')
  assert.match(page, /<SavedPlot plot=\{shownPlot\(plot, result\)\} \/>/)
  assert.doesNotMatch(page, /<SavedPlot plot=\{plot\}/)
})

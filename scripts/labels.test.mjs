/**
 * PURPOSE
 *
 *   A coloured label on a result must say exactly what the owner's written rule says, for every
 *   kind of result: red only on loss the map saw, green only when the whole plot was read and
 *   shows none, and grey otherwise. This runs the rule on every row of plan 6's label table.
 *
 * SUMMARY
 *
 *   - One case per row of task 17's table: plot, spot and country.
 *   - Each red case sits beside the same input with no loss turning green, so a rule that always
 *     says red, or always green, fails.
 *   - No label holds a legal conclusion's words.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   plot
 *     Builds a PlotAnswer's two lines with only the fields the rule reads.
 *
 * → ../src/lib/labels.ts
 * → ../docs/plans/6-redesign/redesign-tasks.md#17-the-result-labels
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { resultLabels } from '@/lib/labels'
import { NOT_AVAILABLE } from '@/lib/wording'

const LOSS = 'Tree-cover loss since 2021: Hansen map'
const NO_LOSS = 'No tree-cover loss since 2021: Hansen map'
const years = (...hectares) => hectares.map((h, i) => ({ year: 2021 + i, hectares: h }))
const plot = (gfc2020, hansen) => ({ gfc2020: { value: gfc2020 }, hansen: { value: hansen } })
const SOME_FOREST = { forest: 0.4, notForest: 0.6, notCovered: 0 }

test('plot, Hansen: any loss from 2021 is red with its hectares, beside none turning green', () => {
  assert.deepEqual(resultLabels({ plot: plot(SOME_FOREST, { years: years(0, 0.03, 0, 1.2), notCovered: 0 }) }).hansen, { text: LOSS, colour: 'red', hectares: 1.23 })
  assert.deepEqual(resultLabels({ plot: plot(SOME_FOREST, { years: years(0, 0, 0, 0), notCovered: 0 }) }).hansen, { text: NO_LOSS, colour: 'green' })
})

test('plot, Hansen: loss on the part read is red even with part not covered (P6D-31)', () => {
  assert.equal(resultLabels({ plot: plot(SOME_FOREST, { years: years(0.5), notCovered: 0.3 }) }).hansen.colour, 'red')
})

test('plot, Hansen: no loss with part not covered is grey, never green (P6D-25)', () => {
  assert.deepEqual(resultLabels({ plot: plot(SOME_FOREST, { years: years(0, 0), notCovered: 0.3 }) }).hansen, { text: 'Part of the plot not covered', colour: 'grey' })
})

test('plot, Hansen: map unreachable or no value is grey Not available', () => {
  assert.deepEqual(resultLabels({ plot: plot(SOME_FOREST, NOT_AVAILABLE) }).hansen, { text: NOT_AVAILABLE, colour: 'grey' })
})

test('plot, JRC 2020: forest, no forest and otherwise, all grey', () => {
  const g = (gfc) => resultLabels({ plot: plot(gfc, NOT_AVAILABLE) }).gfc2020
  assert.deepEqual(g({ forest: 0.01, notForest: 0.5, notCovered: 0.49 }), { text: 'Forest at the end of 2020: JRC map', colour: 'grey' })
  assert.deepEqual(g({ forest: 0, notForest: 1, notCovered: 0 }), { text: 'No forest at the end of 2020: JRC map', colour: 'grey' })
  assert.deepEqual(g({ forest: 0, notForest: 0.7, notCovered: 0.3 }), { text: NOT_AVAILABLE, colour: 'grey' })
  assert.deepEqual(g(NOT_AVAILABLE), { text: NOT_AVAILABLE, colour: 'grey' })
})

test('spot: the JRC tag, grey', () => {
  assert.deepEqual(resultLabels({ spot: 'forest' }).gfc2020, { text: 'Forest at the end of 2020: JRC map', colour: 'grey' })
  assert.deepEqual(resultLabels({ spot: 'not forest' }).gfc2020, { text: 'Not forest at the end of 2020: JRC map', colour: 'grey' })
  assert.deepEqual(resultLabels({ spot: NOT_AVAILABLE }).gfc2020, { text: NOT_AVAILABLE, colour: 'grey' })
})

test("country: a plot's red on any loss from 2021, beside none turning green; no figures grey", () => {
  assert.deepEqual(resultLabels({ country: [{ year: 2021, loss: 0 }, { year: 2022, loss: 150 }] }).hansen, { text: LOSS, colour: 'red', hectares: 150 })
  assert.deepEqual(resultLabels({ country: [{ year: 2021, loss: 0 }, { year: 2022, loss: 0 }] }).hansen, { text: NO_LOSS, colour: 'green' })
  assert.deepEqual(resultLabels({ country: NOT_AVAILABLE }).hansen, { text: 'Hansen tree-cover loss: Not available', colour: 'grey' })
})

test('no label states a legal conclusion', () => {
  const texts = [LOSS, NO_LOSS, ...['forest', 'not forest'].map((v) => resultLabels({ spot: v }).gfc2020.text)]
  for (const t of texts) assert.doesNotMatch(t, /compliant|deforestation-free|risk|pass|fail|grade|score/i)
})

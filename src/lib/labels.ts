/**
 * PURPOSE
 *
 *   A result may carry a short coloured label saying what one named map shows, such as "Tree-cover
 *   loss since 2021: Hansen map". This file is the one written rule that decides every label, so a
 *   plot, a spot and a country can never be labelled two different ways, and no label ever says
 *   more than its map does.
 *
 * SUMMARY
 *
 *   - A plot is red on any Hansen loss from 2021 on, green only when the whole plot was read and
 *     shows none, and grey when part was not covered or the map gave no answer.
 *   - JRC's 2020 forest map only ever gets a grey tag: forest in 2020 is neither good nor bad.
 *   - A country takes a plot's red or green from its Hansen country figures, or grey with none.
 *   - The pages draw what this returns and decide nothing themselves.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   resultLabels
 *     The one function. A plot's two lines reuse plotCategories from wording.ts, the same rule the
 *     AI summary is given, so the label and the summary cannot disagree.
 *   hectares
 *     Set on a red label only (P6D-24): the yearly figures as the page shows them, summed. A loss
 *     too small to show as 0.01 hectares in the table is not seen here either.
 *
 * → ../../scripts/labels.test.mjs
 * → ../../docs/plans/6-redesign/redesign-tasks.md#17-the-result-labels
 */
import {
  LABEL_FOREST_2020,
  LABEL_LOSS,
  LABEL_NO_FOREST_2020,
  LABEL_NO_LOSS,
  LABEL_NOT_FOREST_2020,
  LABEL_PART_NOT_COVERED,
  NOT_AVAILABLE,
  plotCategories,
} from './wording'

export type ResultLabel = { text: string; colour: 'red' | 'green' | 'grey'; hectares?: number }

type PlotInput = Parameters<typeof plotCategories>[0]
type Result =
  | { plot: PlotInput }
  | { spot: 'forest' | 'not forest' | typeof NOT_AVAILABLE }
  | { country: { year: number; loss: number }[] | typeof NOT_AVAILABLE }

const grey = (text: string): ResultLabel => ({ text, colour: 'grey' })
const loss = (hectares: number): ResultLabel => ({ text: LABEL_LOSS, colour: 'red', hectares: Math.round(hectares * 100) / 100 })
const NO_LOSS: ResultLabel = { text: LABEL_NO_LOSS, colour: 'green' }

export function resultLabels(result: { plot: PlotInput }): { gfc2020: ResultLabel; hansen: ResultLabel }
export function resultLabels(result: { spot: 'forest' | 'not forest' | typeof NOT_AVAILABLE }): { gfc2020: ResultLabel }
export function resultLabels(result: { country: { year: number; loss: number }[] | typeof NOT_AVAILABLE }): { hansen: ResultLabel }
export function resultLabels(result: Result): { gfc2020?: ResultLabel; hansen?: ResultLabel } {
  if ('spot' in result) {
    const v = result.spot
    return { gfc2020: grey(v === 'forest' ? LABEL_FOREST_2020 : v === 'not forest' ? LABEL_NOT_FOREST_2020 : NOT_AVAILABLE) }
  }
  if ('country' in result) {
    const rows = result.country
    if (rows === NOT_AVAILABLE || !rows.some((r) => r.year >= 2021)) return { hansen: grey(`Hansen tree-cover loss: ${NOT_AVAILABLE}`) }
    const lost = rows.filter((r) => r.year >= 2021).reduce((sum, r) => sum + r.loss, 0)
    return { hansen: lost > 0 ? loss(lost) : NO_LOSS }
  }
  const { gfc2020, hansen } = plotCategories(result.plot)
  const h = result.plot.hansen.value
  return {
    gfc2020: grey(gfc2020 === 'forest' ? LABEL_FOREST_2020 : gfc2020 === 'no-forest' ? LABEL_NO_FOREST_2020 : NOT_AVAILABLE),
    hansen:
      hansen === 'loss' && h !== NOT_AVAILABLE
        ? loss(h.years.reduce((sum, y) => sum + y.hectares, 0))
        : hansen === 'no-loss'
          ? NO_LOSS
          : hansen === 'part-no-loss'
            ? grey(LABEL_PART_NOT_COVERED)
            : grey(NOT_AVAILABLE),
  }
}

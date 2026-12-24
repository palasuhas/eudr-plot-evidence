/**
 * PURPOSE
 *
 *   Answers a question typed about the open plot, such as "how much loss in 2022?", from the
 *   result already on screen. Every figure in the reply comes from that result and links to its map,
 *   so the chat can never say something the maps did not show. Nothing typed leaves the browser.
 *
 * SUMMARY
 *
 *   - Reads the question's topic (forest in 2020, loss, coverage, area or sources), its years and
 *     its period, and remembers the last topic for follow-ups such as "and the next year?".
 *   - Writes the reply from fixed sentences in ./wording.ts, filled with the result's own figures.
 *     A reading the map does not have says "Not available".
 *   - A question about compliance, risk or legality gets no verdict. It gets the EUDR's cut-off
 *     date, both maps' readings against it, Hansen's own label, and a line on what no map can show
 *     (owner, 2026-11-23).
 *   - Names a few fixed evidence notes per reply. Those keys are all the AI ever receives, and only
 *     when a signed-in person presses Explain. A reply in which no map gave a reading names none, so
 *     it offers no Explain (owner, 2026-12-24).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   CHAT_NOTES
 *     The only text the `plot-chat` AI job may send (../lib/ai.ts checks each key). Fixed, so a
 *     question can never steer the model or put a figure in front of it. None is about a missing
 *     reading: code's own line says "Not available", and told of one, the AI called the loss unknown
 *     on a plot where Hansen had mapped it (owner, 2026-12-24). An incomplete map is named, so its
 *     gap never puts the other map's reading in doubt (owner, 2026-12-24, review CF-2).
 *   focusFor
 *     A single year takes a period only from a word right before it ("since 2022", "up to 2023"),
 *     so "what happened to the plot in 2023" stays that one year (review CR-1).
 *   answerPlotQuestion
 *     Pure, so scripts/plot-chat.test.mjs runs every phrasing without a browser.
 *
 * → ../components/PlotChat.tsx
 * → ../../scripts/plot-chat.test.mjs
 */
import { resultLabels, type ResultLabel } from './labels'
import type { PlotAnswer } from './lookup'
import {
  CHAT_EUDR_CUTOFF, CHAT_GFC_SOURCE, CHAT_GUIDANCE, CHAT_HANSEN_SOURCE, CHAT_LOSS_PERIOD_MISSING, CHAT_NOT_LEGAL,
  chatCoverage, chatForestMissing, chatForestYear, chatLoss, chatLossMissing, chatLossPeak, chatLossYear,
  chatPlotArea, gfc2020PlotSentence, lossFigure, NOT_AVAILABLE, notCoveredSentence,
} from './wording'

export const CHAT_NOTES = {
  baseline: 'The forest map describes land cover at its reference date. It does not measure later loss.',
  loss: 'Hansen mapped tree cover loss on this plot in the period the person asked about. The map does not identify its cause.',
  no_loss: 'Hansen recorded no tree cover loss in the measured area. That holds only for the years it reported within the request.',
  partial_forest: 'The forest map covers only part of this plot. It cannot show what stood on the part it does not cover. This gap applies to the forest map only.',
  partial_loss: 'Hansen covers only part of this plot. It cannot show whether tree cover was lost on the part it does not cover. This gap applies to Hansen only.',
  coverage: 'Map coverage describes where the source could supply a reading for the requested plot.',
} as const
export type ChatNote = keyof typeof CHAT_NOTES
type Source = 'gfc' | 'hansen'
type EvidenceTopic = 'overview' | 'forest' | 'loss'
type Topic = EvidenceTopic | 'coverage' | 'area'
type Period = 'between' | 'before' | 'through' | 'after' | 'since'
export type ChatFocus = { topic: Topic; years: number[]; period?: Period }
export type PlotReply = { lines: string[]; sources: Source[]; notes: ChatNote[]; focus?: ChatFocus; label?: ResultLabel }


function evidenceTopic(question: string): EvidenceTopic | undefined {
  const jrc = /\bjrc\b/i.test(question)
  const hansen = /\bhansen\b/i.test(question)
  const loss = /\b(loss|lost|losses|change[ds]?|clearing|cleared|decline|peak|deforestation)\b/i.test(question)
  // “Forest cover loss” names one measurement. Remove that phrase before looking for
  // a separate request for forest cover, such as “baseline and forest cover loss”.
  const otherWords = question
    .replace(/\b(?:forest|tree)(?:[- ]cover)?[- ]+(?:(?:was|were|has been|had been)\s+)?(?:loss(?:es)?|lost|decline)\b/gi, '')
    .replace(/\b(?:loss(?:es)?|decline)\s+(?:of|in)\s+(?:the\s+)?(?:forest|tree)(?:[- ]cover)?\b/gi, '')
  const forest = /\b(baseline|forest(?:ed)?|non[- ]forest)\b/i.test(otherWords)
  // “And” can join dates in a single dataset, independently of joining two datasets.
  const withoutYearLists = question.replace(/\b(?:19|20)\d{2}(?:\s*(?:,|and|versus|vs)\s*(?:in\s+)?(?:19|20)\d{2})+\b/gi, '')
  const joined = /\b(and|both|versus|vs|plus|alongside|as well as)\b|[,;]/i.test(withoutYearLists)
  if ((jrc && hansen) || (/\bbaseline\b/i.test(otherWords) && (hansen || loss)) ||
      (joined && (jrc || forest) && (hansen || loss))) return 'overview'
  if (jrc) return 'forest'
  if (hansen || loss) return 'loss'
  if (forest) return 'forest'
}

function focusFor(question: string, wantsSource: boolean, previous?: ChatFocus): ChatFocus | null {
  const years = [...new Set(Array.from(question.matchAll(/\b(?:19|20)\d{2}\b/g), match => Number(match[0])))]
  const named = evidenceTopic(question)
  const priorMap = previous?.topic === 'forest' || previous?.topic === 'loss' ? previous.topic : undefined
  const yearQuestion = /^(?:(?:and|what about|how about|how much|what happened|what was mapped|compare|in|during|the year|versus|vs|between|to|through|from|since|until|after|before)\s*|(?:19|20)\d{2}|[\s,–—?!.-])+$/i.test(question)
  const relative = /\b(next|following|previous|prior) year\b/i.exec(question)
  if (relative && previous?.years.length) {
    const direction = /next|following/i.test(relative[1]) ? 1 : -1
    const year = previous.years[previous.years.length - 1] + direction
    return { topic: named ?? priorMap ?? (year === 2020 ? 'forest' : 'loss'), years: [year] }
  }
  let topic: Topic
  if (wantsSource) topic = named ?? previous?.topic ?? 'overview'
  else if (/\b(coverage|uncovered|unavailable|missing|no data|not covered|reliab\w*|uncertain\w*)\b/i.test(question)) topic = 'coverage'
  else if (!named && /\b(size|large|big|plot area|area of|how many hectares is)\b/i.test(question)) topic = 'area'
  else if (named) topic = named
  else if (yearQuestion && years.length) {
    if (priorMap) topic = priorMap
    else if (years.includes(2020)) topic = years.length > 1 ? 'overview' : 'forest'
    else topic = 'loss'
  }
  else if (/\b(summari[sz]e|overview|evidence|summary|maps? show|about (?:this|the) plot)\b/i.test(question)) topic = 'overview'
  else if (previous && /^(?:why|how so|explain(?: that| more)?|tell me more|what does (?:that|it) mean)[\s?.!]*$/i.test(question)) return previous
  else return null
  if (wantsSource && !years.length && previous) return { ...previous, topic }
  let period: Period | undefined
  // Only a word right before a year sets a period, so "happened to the plot in 2021 and 2023" reads
  // those two years, and "compared to 2023" never opens a range (reviews CR-1, R33F-1, R33F-7).
  const before = (words: string) =>
    new RegExp(String.raw`(?<!\b(?:compared|relative|close)\s)\b(?:${words})\s+(?:(?:the\s+)?end\s+of\s+)?(?:19|20)\d{2}\b`, 'i').test(question)
  if (years.length >= 2 && (/\d{4}\s*[-–—]\s*\d{4}/.test(question) || before('from|between|through|until|till|up to|to'))) period = 'between'
  if (years.length === 1) {
    if (before('before')) period = 'before'
    else if (before('through|until|till|up to|to')) period = 'through'
    else if (before('after')) period = 'after'
    else if (before('since|from')) period = 'since'
  }
  return { topic, years, period }
}

/** All figures and links are taken from the answer that is open, never from model output. */
export function answerPlotQuestion(question: string, answer: PlotAnswer, previous?: ChatFocus): PlotReply {
  const reply: PlotReply = { lines: [], sources: [], notes: [] }
  /* A legal question: both maps' readings against the EUDR's cut-off, framed by the law's date and
   * what no map shows. Never a verdict (CLAUDE.md, Correctness). */
  const legal = /\b(compliant|compliance|risk|legal|certif\w*|safe to sell|deforestation[- ]free|eudr)\b/i.test(question)
  const wantsSource = !legal && /\b(sources?|citations?|datasets?|where.*(?:data|come|from)|who.*(?:made|map))\b/i.test(question)
  const focus: ChatFocus | null = legal ? { topic: 'overview', years: [] } : focusFor(question.trim(), wantsSource, previous)
  if (!focus) { reply.lines.push(CHAT_GUIDANCE); return reply }
  reply.focus = focus
  const { topic, years, period } = focus
  const { gfc2020: forest, hansen: loss } = answer
  if (topic === 'area') {
    reply.lines.push(chatPlotArea(answer.plot.hectares))
    return reply
  }
  if (wantsSource) {
    if (topic !== 'loss') { reply.lines.push(CHAT_GFC_SOURCE); reply.sources.push('gfc') }
    if (topic !== 'forest') { reply.lines.push(CHAT_HANSEN_SOURCE); reply.sources.push('hansen') }
    return reply
  }
  if (topic === 'forest' || topic === 'overview' || topic === 'coverage') {
    reply.sources.push('gfc')
    if (topic === 'forest') {
      for (const year of years.filter(year => year !== 2020)) {
        reply.lines.push(chatForestYear(year))
      }
    }
    if (forest.value === NOT_AVAILABLE || forest.value.notCovered >= 1) {
      reply.lines.push(chatForestMissing(forest.unreachable))
    } else if (topic === 'coverage') {
      reply.lines.push(chatCoverage('JRC', 1 - forest.value.notCovered))
      reply.notes.push(forest.value.notCovered > 0 ? 'partial_forest' : 'coverage')
    } else {
      reply.lines.push(gfc2020PlotSentence(forest.value))
      reply.notes.push('baseline')
      if (forest.value.notCovered > 0) reply.notes.push('partial_forest')
    }
  }
  if (topic === 'loss' || topic === 'overview' || topic === 'coverage') {
    reply.sources.push('hansen')
    if (loss.value === NOT_AVAILABLE || loss.value.notCovered >= 1 || !loss.value.years.length) {
      reply.lines.push(chatLossMissing(loss.unreachable))
    } else if (topic === 'coverage') {
      reply.lines.push(chatCoverage('Hansen', 1 - loss.value.notCovered))
      reply.notes.push(loss.value.notCovered > 0 ? 'partial_loss' : 'coverage')
    } else {
      const rows = loss.value.years
      let selected = rows
      if (period) {
        const earliest = Math.min(...years), latest = Math.max(...years)
        selected = rows.filter(({ year }) => {
          switch (period) {
            case 'between': return year >= earliest && year <= latest
            case 'before': return year < earliest
            case 'through': return year <= latest
            case 'after': return year > earliest
            case 'since': return year >= earliest
          }
        })
      } else if (years.length) {
        selected = rows.filter(({ year }) => years.includes(year))
        for (const year of years.filter(year => !(year === 2020 && topic === 'overview') && !rows.some(row => row.year === year))) {
          reply.lines.push(chatLossYear(year))
        }
      }
      if (selected.length) {
        if (!period && years.length) {
          for (const row of selected) reply.lines.push(chatLoss(lossFigure(row.hectares), `in ${row.year}`))
        } else {
          const total = selected.reduce((sum, row) => sum + row.hectares, 0)
          const span = selected.length === 1 ? `in ${selected[0].year}` : `across the reported years ${selected[0].year}–${selected.at(-1)!.year}`
          reply.lines.push(chatLoss(lossFigure(total), span))
          if (total > 0 && selected.length > 1) {
            const peak = Math.max(...selected.map(row => row.hectares))
            reply.lines.push(chatLossPeak(lossFigure(peak), selected.filter(row => row.hectares === peak).map(row => row.year)))
          }
        }
        reply.notes.push(selected.some(row => row.hectares > 0) ? 'loss' : 'no_loss')
      } else if (period) reply.lines.push(CHAT_LOSS_PERIOD_MISSING)
      if (loss.value.notCovered > 0) {
        reply.lines.push(notCoveredSentence(loss.value.notCovered))
        if (selected.length) reply.notes.push('partial_loss')
      }
    }
  }
  reply.notes = [...new Set(reply.notes)]
  if (legal) {
    reply.lines.unshift(CHAT_EUDR_CUTOFF)
    reply.lines.push(CHAT_NOT_LEGAL)
    reply.label = resultLabels({ plot: answer }).hansen
    delete reply.focus
    /* No Explain under a legal question: the AI's words there could read as a verdict (review S46-1). */
    reply.notes = []
  }
  return reply
}

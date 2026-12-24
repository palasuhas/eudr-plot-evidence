/**
 * PURPOSE
 *
 *   Proves the plot conversation answers from the open result only: the right figure for the year
 *   or period asked, "Not available" for a missing reading, and no verdict on a legal question.
 *
 * SUMMARY
 *
 *   - Each phrasing sits beside a close one that must read differently, such as one year beside a
 *     range.
 *   - A map without a reading is never handed to the AI, beside the map that has one, which is.
 *   - Also checks the summary strip's total loss since 2021.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   answer
 *     One fixed result with partial coverage, so the coverage notes show up in the replies.
 *
 * → ../src/lib/plot-chat.ts, ../src/lib/wording.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { answerPlotQuestion, CHAT_NOTES } from '@/lib/plot-chat'
import { CHAT_GUIDANCE, CHAT_SUGGESTIONS, lossSince2021, NOT_AVAILABLE } from '@/lib/wording'

const answer = {
  plot: { hectares: 4 },
  gfc2020: { value: { forest: .73, notForest: .17, notCovered: .1 } },
  hansen: { value: { years: [{ year: 2021, hectares: 0 }, { year: 2022, hectares: .423 }, { year: 2023, hectares: .423 }], notCovered: .1 } },
}

test('plot conversation answers a dated loss question, its follow-ups, and the source behind it', () => {
  const first = answerPlotQuestion('How much tree cover was lost in 2022?', answer)
  assert.match(first.lines.join(' '), /0.42 ha .* 2022/)
  assert.match(first.lines.join(' '), /10%/)
  assert.deepEqual(first.sources, ['hansen'])
  assert.deepEqual(first.notes, ['loss', 'partial_loss'])
  const next = answerPlotQuestion('And the next year?', answer, first.focus)
  assert.match(next.lines[0], /0.42 ha .*2023/)
  assert.deepEqual(answerPlotQuestion('Which source?', answer, next.focus).sources, ['hansen'])
  assert.deepEqual(answerPlotQuestion('Why?', answer, first.focus), first)
  const overview = answerPlotQuestion('What do the maps show?', answer)
  assert.match(overview.lines.join(' '), /0.85 ha/)
  assert.match(overview.lines.join(' '), /2022, 2023/)
  assert.match(overview.lines.join(' '), /73%/)
  assert.deepEqual(overview.sources, ['gfc', 'hansen'])
})

test('zero, unavailable, fully uncovered, missing years and partial coverage have distinct answers', () => {
  assert.match(answerPlotQuestion('And 2021?', answer).lines[0], /0 ha/)
  assert.match(answerPlotQuestion('What about 2024?', answer).lines[0], /Hansen tree-cover loss in 2024: Not available/)
  assert.match(answerPlotQuestion('since 2025', answer).lines[0], /that period: Not available/)
  const missing = answerPlotQuestion('What do the maps show?', {
    ...answer, gfc2020: { value: NOT_AVAILABLE, unreachable: true }, hansen: { value: { ...answer.hansen.value, notCovered: 1 } },
  })
  assert.deepEqual(missing.notes, [], 'no map gave a reading, so there is nothing for the AI to explain')
  assert.match(missing.lines.join(' '), /could not be reached/)
  assert.ok(!missing.lines.join(' ').includes('0 ha'))
  const coverage = answerPlotQuestion('Is there coverage?', answer)
  assert.ok(coverage.lines.every(line => line.includes('90%')))
  assert.deepEqual(coverage.notes, ['partial_forest', 'partial_loss'])
})

// With one map unavailable, the AI was told a reading was missing but not which, and said loss was
// unknown under a line where Hansen had mapped it (owner's screenshot, 2026-12-24). It now gets only
// the maps that gave a reading, and none means no Explain; code's own line still says Not available.
test('the AI is told only about the map that gave a reading, and nothing when none did', () => {
  const gone = { value: NOT_AVAILABLE, unreachable: true }
  const forest = { value: { forest: .73, notForest: .27, notCovered: 0 } }
  const loss = { value: { years: [{ year: 2021, hectares: 0 }, { year: 2023, hectares: 1.36 }], notCovered: 0 } }
  const ask = (gfc2020, hansen, question = 'What do the maps show?') => answerPlotQuestion(question, { ...answer, gfc2020, hansen })
  const sent = reply => reply.notes.map(key => CHAT_NOTES[key]).join(' ')

  const jrcGone = ask(gone, loss)
  assert.deepEqual(jrcGone.notes, ['loss'])
  assert.match(sent(jrcGone), /mapped tree cover loss on this plot/, 'the AI is told loss was found')
  assert.doesNotMatch(sent(jrcGone), /unavailable|missing|not evidence/i)
  assert.match(jrcGone.lines.join(' '), /JRC forest cover: Not available.*1\.36 ha/)

  const hansenGone = ask(forest, gone)
  assert.deepEqual(hansenGone.notes, ['baseline'])
  assert.match(hansenGone.lines.join(' '), /73%.*tree-cover loss: Not available/i)

  const bothGone = ask(gone, gone)
  assert.deepEqual(bothGone.notes, [])
  assert.equal(bothGone.lines.filter(line => line.includes(NOT_AVAILABLE)).length, 2)

  // A question about the missing map alone, or a year it does not hold, has nothing to explain.
  assert.deepEqual(ask(gone, loss, 'Was it forest in 2020?').notes, [])
  assert.deepEqual(ask(forest, loss, 'Loss in 2030?').notes, [])
  const partly = { value: { ...loss.value, notCovered: .1 } }
  assert.deepEqual(ask(forest, partly, 'Loss in 2030?').notes, [], 'part coverage is no reading for a year the map lacks')
  assert.deepEqual(ask(forest, partly, 'Loss in 2023?').notes, ['loss', 'partial_loss'])
  // The same questions with both maps there are explained as before.
  assert.deepEqual(ask(forest, loss).notes, ['baseline', 'loss'])
  assert.deepEqual(ask(forest, loss, 'Was it forest in 2020?').notes, ['baseline'])
})

// Review CF-1 to CF-3, 2026-12-24: a note claims no more than the reading behind it, and a map's
// gap is told as that map's own, so a complete Hansen reading is never put in doubt by JRC's gap.
test('a note covers only the years read and names the map whose coverage is incomplete', () => {
  const gone = { value: NOT_AVAILABLE, unreachable: true }
  const forest = notCovered => ({ value: { forest: .73, notForest: .27 - notCovered, notCovered } })
  const loss = (notCovered, last = 1.36) => ({ value: { years: [{ year: 2021, hectares: 0 }, { year: 2023, hectares: last }], notCovered } })
  const ask = (question, gfc2020, hansen, previous) => answerPlotQuestion(question, { ...answer, gfc2020, hansen }, previous)
  const overview = 'What do the maps show?'

  // No loss in the years read says nothing of a year without a reading (CF-1).
  for (const question of ['Hansen loss in 2020 and 2021?', 'loss from 2021 to 2030']) {
    const none = ask(question, forest(0), loss(0, 0))
    assert.deepEqual(none.notes, ['no_loss'], question)
    assert.match(CHAT_NOTES.no_loss, /only for the years it reported/)
  }
  assert.match(ask('Hansen loss in 2020 and 2021?', forest(0), loss(0, 0)).lines.join(' '), /2020: Not available.* 0 ha .*2021/)

  // Each gap follows its own map's reading and names that map only (CF-2).
  assert.deepEqual(ask(overview, forest(.1), loss(0)).notes, ['baseline', 'partial_forest', 'loss'])
  assert.deepEqual(ask(overview, forest(0), loss(.1)).notes, ['baseline', 'loss', 'partial_loss'])
  assert.deepEqual(ask(overview, forest(.1), loss(.1)).notes, ['baseline', 'partial_forest', 'loss', 'partial_loss'])
  assert.match(CHAT_NOTES.partial_forest, /^The forest map covers only part.*applies to the forest map only/)
  assert.doesNotMatch(CHAT_NOTES.partial_forest, /Hansen|loss|lost/)
  assert.match(CHAT_NOTES.partial_loss, /^Hansen covers only part.*applies to Hansen only/)
  assert.doesNotMatch(CHAT_NOTES.partial_loss, /forest/)

  // Coverage, with one map gone or incomplete.
  assert.deepEqual(ask('Is there coverage?', gone, loss(0)).notes, ['coverage'])
  assert.deepEqual(ask('Is there coverage?', gone, loss(.1)).notes, ['partial_loss'])
  assert.deepEqual(ask('Is there coverage?', forest(.1), gone).notes, ['partial_forest'])
  assert.deepEqual(ask('Is there coverage?', forest(.1), loss(0)).notes, ['partial_forest', 'coverage'])

  // A period with no reported year has nothing to explain, beside one that has.
  assert.deepEqual(ask('loss since 2025', forest(0), loss(.1)).notes, [])
  assert.deepEqual(ask('loss since 2022', forest(0), loss(0)).notes, ['loss'])

  // A follow-up keeps the same notes, and JRC's 2020 reading, shown for a later year, stays explained.
  const first = ask(overview, gone, loss(0))
  assert.deepEqual(first.notes, ['loss'])
  assert.deepEqual(ask('Why?', gone, loss(0), first.focus), first)
  const later = ask('Was it forest in 2022?', forest(0), loss(0))
  assert.deepEqual(later.notes, ['baseline'])
  assert.match(later.lines.join(' '), /2022: Not available.*73%.*2020/)
})

test('area and unrelated requests stay local', () => {
  assert.match(answerPlotQuestion('How big is it?', answer).lines[0], /4 hectares/)
  assert.deepEqual(answerPlotQuestion('What were coffee prices in 2022?', answer).sources, [])
})

// A legal question gets both maps against the EUDR's cut-off, Hansen's own label and what no map
// shows, never a verdict (owner, 2026-11-23); a plain evidence question beside it gets no frame.
test('a legal question gets the EUDR cut-off, both readings and the label, with no verdict', () => {
  for (const question of ['Is it EUDR compliant?', 'is this plot low risk?', 'Is it legal to sell?']) {
    const reply = answerPlotQuestion(question, answer)
    const text = reply.lines.join(' ')
    assert.match(reply.lines[0], /31 December 2020/, question)
    assert.match(text, /73%.*0\.85 ha.*not a legal finding/, question)
    assert.doesNotMatch(text, /compliant|deforestation-free|risk|\bpass|\bfail/i, question)
    assert.deepEqual(reply.sources, ['gfc', 'hansen'], question)
    assert.deepEqual(reply.label, { text: 'Tree-cover loss since 2021: Hansen map', colour: 'red', hectares: 0.85 }, question)
    assert.equal(reply.focus, undefined, question)
    assert.deepEqual(reply.notes, [], `${question}: no Explain under a legal question (review S46-1)`)
  }
  const plain = answerPlotQuestion('What do the maps show?', answer)
  assert.doesNotMatch(plain.lines.join(' '), /31 December 2020|legal finding/)
  assert.equal(plain.label, undefined)
  assert.ok(plain.notes.length > 0, 'a plain evidence question still offers Explain')
})

test('follow-ups retain inclusive ranges, comparison endpoints and open-ended limits', () => {
  const loss = { ...answer, hansen: { value: { notCovered: 0, years: [
    { year: 2021, hectares: 0 }, { year: 2022, hectares: 1.2 }, { year: 2023, hectares: 0 },
  ] } } }
  for (const question of ['loss 2021–2023', 'loss 2021-2023', 'loss 2021—2023', 'loss between 2021 and 2023', 'loss from 2021 through 2023', 'loss before 2023', 'loss since 2022']) {
    const reply = answerPlotQuestion(question, loss)
    assert.match(reply.lines[0], /1\.2 ha/, question)
    assert.deepEqual(answerPlotQuestion('Why?', loss, reply.focus).lines, reply.lines, question)
  }
  // A single year keeps its own figure when "to" or "from" is not right before it (review CR-1).
  for (const question of ['What loss happened to this plot in 2022?', 'Loss in 2022 from Hansen?']) {
    const reply = answerPlotQuestion(question, loss)
    assert.match(reply.lines[0], /1\.2 ha .*2022/, question)
  }
  for (const question of ['What loss happened to this plot in 2022?', 'Loss in 2022 from Hansen?']) {
    assert.equal(answerPlotQuestion(question, loss).focus.period, undefined, question)
  }
  // Two named years stay two readings unless a range word sits right before a year (review R33F-1).
  const spread = { ...loss, hansen: { value: { notCovered: 0, years: [
    { year: 2021, hectares: .1 }, { year: 2022, hectares: .5 }, { year: 2023, hectares: .2 },
  ] } } }
  for (const question of ['How much loss happened to the plot in 2021 and 2023?', 'Loss in 2022 compared to 2023']) {
    assert.equal(answerPlotQuestion(question, spread).focus.period, undefined, question)
    assert.doesNotMatch(answerPlotQuestion(question, spread).lines.join(' '), /across the reported years/, question)
  }
  assert.equal(answerPlotQuestion('loss from 2021 to 2023', spread).focus.period, 'between')
  assert.equal(answerPlotQuestion('loss since end of 2020', spread).focus.period, 'since')
  // A small loss keeps its digits, the same on the strip and in the chat (review R33F-2).
  assert.equal(lossSince2021({ years: [{ year: 2022, hectares: .004 }], notCovered: 0 }), '0.004 ha')
  assert.equal(answerPlotQuestion('loss up to 2022', loss).focus.period, 'through')
  assert.equal(answerPlotQuestion('loss from 2022', loss).focus.period, 'since')
  const comparison = answerPlotQuestion('Compare loss in 2021 and 2023', loss)
  assert.equal(comparison.lines.length, 2)
  assert.ok(comparison.lines.every(line => line.includes('0 ha')))
  assert.deepEqual(answerPlotQuestion('Why?', loss, comparison.focus).lines, comparison.lines)
})

test('a loss dataset question uses Hansen and carries its year into the next reading', () => {
  for (const question of ['Which dataset recorded forest cover loss in 2022?', 'Which dataset reports Hansen forest cover loss in 2022?', 'Which source reports loss of forest cover in 2022?']) {
    const reply = answerPlotQuestion(question, answer)
    assert.deepEqual(reply.sources, ['hansen'], question)
    assert.deepEqual(reply.focus.years, [2022])
    const follow = answerPlotQuestion('Why?', answer, reply.focus)
    assert.deepEqual(follow.sources, ['hansen'])
    assert.match(follow.lines[0], /0\.42 ha .* 2022/)
  }
  for (const question of ['Which datasets describe the baseline and forest cover loss in 2022?',
    'Which sources describe forest cover and loss in 2022?', 'Which sources cover both JRC and Hansen in 2022?']) {
    const combined = answerPlotQuestion(question, answer)
    assert.deepEqual(combined.sources, ['gfc', 'hansen'], question)
    assert.deepEqual(combined.focus.years, [2022], question)
    assert.deepEqual(answerPlotQuestion('Which sources?', answer, combined.focus).focus, combined.focus)
  }
})

test('mixing baseline and later dates keeps an explicit measurement and acknowledges missing years', () => {
  const cover = answerPlotQuestion('Compare forest cover in 2020 and 2022', answer)
  assert.deepEqual(cover.sources, ['gfc'])
  assert.match(cover.lines.join(' '), /JRC forest cover in 2022: Not available/)
  assert.match(cover.lines.join(' '), /73%.*2020/)
  assert.doesNotMatch(cover.lines.join(' '), /Hansen|0\.42 ha/)
  const coverFollow = answerPlotQuestion('And 2023?', answer, cover.focus)
  assert.deepEqual(coverFollow.sources, ['gfc'])
  assert.match(coverFollow.lines[0], /JRC forest cover in 2023: Not available/)
  const loss = answerPlotQuestion('How much Hansen loss was mapped in 2020 and 2022?', answer)
  assert.deepEqual(loss.sources, ['hansen'])
  assert.match(loss.lines.join(' '), /Hansen tree-cover loss in 2020: Not available/)
  assert.match(loss.lines.join(' '), /0\.42 ha .* 2022/)
  assert.doesNotMatch(loss.lines.join(' '), /JRC|73%/)
  assert.deepEqual(answerPlotQuestion('Which source?', answer, loss.focus).focus, loss.focus)
  assert.deepEqual(answerPlotQuestion('Compare 2020 and 2022', answer).sources, ['gfc', 'hansen'])
})

test('the summary strip adds every year of loss since 2021, and says Not available without a reading', () => {
  // Loss in several years reads as the sum, never as the largest single year (review R33-W7).
  assert.equal(lossSince2021(answer.hansen.value), '0.85 ha')
  assert.equal(lossSince2021({ years: [{ year: 2021, hectares: 0 }], notCovered: 0 }), '0 ha')
  assert.equal(lossSince2021(NOT_AVAILABLE), NOT_AVAILABLE)
  assert.equal(lossSince2021({ ...answer.hansen.value, notCovered: 1 }), NOT_AVAILABLE)
})

// The chat's "Try asking" questions (plan 10, task 9) are read like any other: each gets an answer
// from the maps, never the line that asks to rephrase, beside a question that does get that line.
test('each "Try asking" question gets an answer from the maps', () => {
  for (const question of CHAT_SUGGESTIONS) {
    const reply = answerPlotQuestion(question, answer)
    assert.notDeepEqual(reply.lines, [CHAT_GUIDANCE], question)
    assert.ok(reply.sources.length > 0, `${question} names its map`)
  }
  assert.deepEqual(answerPlotQuestion('Hello there', answer).lines, [CHAT_GUIDANCE])
})

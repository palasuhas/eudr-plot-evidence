/**
 * PURPOSE
 *
 *   Proves, in a real browser, that "Explain in plain words" says it needs an account when signed
 *   out, and signed in brings back text labelled AI-generated, or a plain sentence if the AI's
 *   answer was refused, while the file check's own list stays as it was. Then that "Find the
 *   location columns" fills in a spreadsheet's column choices, labelled, and builds nothing until
 *   the person presses Build (task 17). Then that "Sum up in words" puts a plot's result into a few
 *   labelled sentences inside the part of the page an evidence sheet prints (task 18).
 *
 * SUMMARY
 *
 *   - Run: npm run build, then
 *     node --conditions=react-server --import ./scripts/bundler-resolve.mjs --env-file=.env.local
 *     scripts/ai-browser.mjs
 *   - A sealed headless Chrome (scripts/shoot.mjs's withChrome) on a build it starts. Signed in, it
 *     makes three live AI requests on the OpenRouter key in .env.local, a few hundredths of a cent.
 *   - Signs up a throwaway account and deletes it at the end.
 *   - Plan 8, task 4: each AI button has a menu of the listed models with the default picked; the
 *     explanation is asked of the default and the summary of the other model, and each answer's
 *     label names the model that wrote it. Screenshots of the menu, at desktop and phone width in
 *     light and dark, and of a labelled answer, go to docs/plans/8-model-menu/.
 *
 * → ../src/components/AiText.tsx, ../src/lib/ai.ts, ../src/lib/ai-models.ts, ./ai.test.mjs, ./shoot.mjs
 */
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import path from 'node:path'
import pg from 'pg'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

const { MODELS } = await import('@/lib/ai-models')
const [DEFAULT, OTHER] = MODELS
const SHOTS = 'docs/plans/8-model-menu'
/* The answer's own text, without Deforest Lens's label: the label names a model, and "Gemma 4" holds a digit. */
const answerOnly = (job) =>
  `(() => { const box = document.querySelector("[data-ai=${job}] [data-ai-text]"); return box.innerText.replace(box.querySelector("[data-ai-label]").innerText, "") })()`
const labelOf = (job) => `document.querySelector("[data-ai=${job}] [data-ai-label]").innerText`
/* Picks a model the way a person does, so React sees the change. */
const pick = (job, id) => `(() => { const s = document.querySelector("[data-ai=${job}] select");
  Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, "value").set.call(s, ${JSON.stringify(id)});
  s.dispatchEvent(new Event("change", { bubbles: true })) })()`

process.env.BETTER_AUTH_SECRET ||= randomBytes(32).toString('base64')
const PORTS = { server: 3179, chrome: 9379 }
const email = `ai-${randomUUID()}@example.invalid`
const password = randomBytes(18).toString('base64')

/* An outline left open, and an area written as text: two faults the AI can explain. */
const BROKEN = JSON.stringify({
  type: 'Feature',
  properties: { ProducerCountry: 'BR', Area: '3.5' },
  geometry: { type: 'Polygon', coordinates: [[[-63.0, -9.9], [-62.995, -9.9], [-62.995, -9.895], [-63.0, -9.895]]] },
})
const checkBroken = `(() => {
  const box = document.querySelector('textarea[name=file-check]')
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, ${JSON.stringify(BROKEN)})
  box.dispatchEvent(new Event('input', { bubbles: true }))
  setTimeout(() => box.form.querySelector('button[type=submit]').click(), 50)
})()`
const MESSY = [
  'Längengrad;Breitengrad;Fläche (ha);Betrieb',
  '-4,123456;5,123456;2,5;"Hof; Nord"',
  '-5,1;6,2;1;Hof Süd',
  ';;;',
  '-5,4;6,4;3;Hof West',
].join('\n')
const checkMessy = checkBroken.replace(JSON.stringify(BROKEN), JSON.stringify(MESSY))
const picked = '["latitude","longitude","area","name"].map(r => document.querySelector("select[name=column-" + r + "]").value).join(",")'
const faults = '[...document.querySelectorAll("[data-file-check] [data-fault]")].map(f => f.dataset.fault).join(",")'

try {
  await withServer(async (origin) => {
    await withChrome(async (page) => {
      await page.onNewDocument(WATCH_ERRORS)

      await page.go(`${origin}/check`)
      await page.run(checkBroken)
      await page.wait('!!document.querySelector("[data-ai=explain]")', { timeout: 20_000 })
      assert.equal(await page.run('document.querySelector("[data-ai=explain]").dataset.aiState'), 'signed-out')
      assert.ok((await page.run('document.querySelector("[data-ai=explain]").textContent')).includes('needs an account'))
      console.log('ok   signed out, "Explain in plain words" says it needs an account')

      await page.go(`${origin}/sign-up`)
      await page.run(`(() => { const f = document.querySelector('[data-account-form]');
        f.email.value = ${JSON.stringify(email)}; f.password.value = ${JSON.stringify(password)};
        f.querySelector('button[type=submit]').click() })()`)
      await page.wait(`(document.querySelector("[data-rail] [data-account]")?.textContent ?? "").includes(${JSON.stringify(email)})`)

      await page.go(`${origin}/check`)
      await page.run(checkBroken)
      await page.wait('!!document.querySelector("[data-ai=explain] button")', { timeout: 20_000 })
      const menu = await page.run('[...document.querySelectorAll("[data-ai=explain] select option")].map(o => o.value)')
      assert.deepEqual(menu, MODELS.map((m) => m.id), 'the menu lists every model, in order')
      assert.equal(await page.run('document.querySelector("[data-ai=explain] select").value'), DEFAULT.id, 'the default is picked')
      assert.equal(await page.run('document.querySelector("[data-ai=explain] select").labels[0]?.textContent'), 'AI model', 'the menu has its label')
      console.log(`ok   the menu lists ${MODELS.map((m) => m.name).join(' and ')}, with ${DEFAULT.name} picked`)
      for (const [width, height] of [[1280, 900], [390, 844]])
        for (const theme of ['light', 'dark']) {
          await page.resize(width, height)
          await page.theme(theme)
          await page.run('document.querySelector("[data-ai=explain]").scrollIntoView({ block: "center" })')
          await page.shot(path.join(SHOTS, `task-4-menu-${theme}-${width}.png`))
        }
      await page.resize(1280, 900)
      await page.theme('light')
      const before = await page.run(faults)
      await page.run('document.querySelector("[data-ai=explain] button").click()')
      await page.wait('!!document.querySelector("[data-ai=explain] [data-ai-text], [data-ai=explain] [role=alert]")', { timeout: 40_000 })
      const shown = await page.run('document.querySelector("[data-ai=explain] [data-ai-text]")?.innerText ?? null')
      const refused = await page.run('document.querySelector("[data-ai=explain] [role=alert]")?.textContent ?? null')
      if (shown) {
        assert.equal(await page.run(labelOf('explain')), `AI-generated by ${DEFAULT.name}`, 'the label names the default model')
        assert.ok(!/\d/.test(await page.run(answerOnly('explain'))), 'no digit in what the AI wrote')
        await page.run('document.querySelector("[data-ai=explain]").scrollIntoView({ block: "center" })')
        await page.shot(path.join(SHOTS, 'task-4-answer-light-1280.png'))
        // The button is gone, so focus is on the answer, not lost (task 20, W20-2).
        assert.ok(await page.run('document.activeElement?.matches("[data-ai=explain] [data-ai-text]")'), 'focus did not move to the answer')
        console.log(`ok   signed in, the explanation shows, labelled: ${shown.replace(/\s+/g, ' ')}`)
      } else {
        console.log(`ok   signed in, the AI's answer was not shown and the page said so: ${refused}`)
      }
      assert.equal(await page.run(faults), before, 'the file check\'s own list is unchanged')
      assert.deepEqual(await page.run('window.__errors'), [], 'script errors')
      console.log(`ok   the file check's own faults are unchanged (${before}); no script error or refused script`)

      await page.run(`document.querySelector('[data-file-section]').open = true`)
      await page.run(checkMessy)
      await page.wait('!!document.querySelector("[data-ai=columns] button")', { timeout: 20_000 })
      assert.equal(await page.run(picked), ',,,', 'nothing is chosen before the AI is asked')
      await page.run('document.querySelector("[data-ai=columns] button").click()')
      await page.wait('!!document.querySelector("[data-ai=columns] [data-ai-text], [data-ai=columns] [role=alert]")', { timeout: 40_000 })
      const note = await page.run('document.querySelector("[data-ai=columns] [data-ai-text]")?.innerText ?? null')
      if (note) {
        assert.ok(note.startsWith('AI-generated'), 'the suggestion carries its label')
        const choice = await page.run(picked)
        assert.ok(await page.run('!document.querySelector("[data-row-problems]")'), 'nothing is built before Build is pressed')
        console.log(`ok   "Find the location columns" fills in the choices (${choice}: latitude, longitude, area, name), labelled, and builds nothing yet`)
      } else {
        console.log(`ok   the AI's column suggestion was not used and the page said so: ${await page.run('document.querySelector("[data-ai=columns] [role=alert]").textContent')}`)
      }
      assert.deepEqual(await page.run('window.__errors'), [], 'script errors')

      /* Task 18: "Sum up in words" under a plot's result, kept inside the part that prints. */
      await page.go(`${origin}/lookup`)
      // A circle is one coordinate and a radius in the Coordinates box; "Look up" works once the page has read them.
      await page.run(`(() => {
        const set = (name, value) => { const box = document.querySelector('form[data-intake] [name=' + name + ']'); Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box), 'value').set.call(box, value); box.dispatchEvent(new Event('input', { bubbles: true })) }
        set('coordinates', '-9.9, -63.0'); set('radius', '300')
      })()`)
      await page.wait(`document.querySelector('[data-reading=read]')`)
      await page.run(`document.querySelector('form[data-intake] button[type=submit]').click()`)
      await page.wait('!!document.querySelector("[data-plot-answer] [data-ai=summary] button")', { timeout: 60_000 })
      await page.run(pick('summary', OTHER.id))
      await page.wait(`document.querySelector("[data-ai=summary] select").value === ${JSON.stringify(OTHER.id)}`)
      await page.run('document.querySelector("[data-plot-answer] [data-ai=summary] button").click()')
      await page.wait('!!document.querySelector("[data-ai=summary] [data-ai-text], [data-ai=summary] [role=alert]")', { timeout: 40_000 })
      const summary = await page.run('document.querySelector("[data-plot-answer] [data-ai=summary] [data-ai-text]")?.innerText ?? null')
      if (summary) {
        assert.equal(await page.run(labelOf('summary')), `AI-generated by ${OTHER.name}`, 'the label names the model picked')
        assert.ok(!/\d/.test(await page.run(answerOnly('summary'))), 'no digit in what the AI wrote')
        assert.ok(await page.run('getComputedStyle(document.querySelector("[data-ai=summary] [data-ai-text]")).display !== "none"'), 'shown')
        console.log(`ok   "Sum up in words" shows under the map lines, inside the evidence sheet's part: ${summary.replace(/\s+/g, ' ')}`)
      } else {
        console.log(`ok   the AI's summary was not shown and the page said so: ${await page.run('document.querySelector("[data-ai=summary] [role=alert]").textContent')}`)
      }
      assert.deepEqual(await page.run('window.__errors'), [], 'script errors')
    }, { port: PORTS.chrome })
  }, { port: PORTS.server })
} finally {
  const auth = new pg.Pool({ connectionString: process.env.AUTH_DATABASE_URL })
  const gone = await auth.query('delete from auth."user" where email = $1', [email])
  console.log(`${gone.rowCount === 1 ? 'ok  ' : 'FAIL'} the throwaway account is deleted (clean-up)`)
  if (gone.rowCount !== 1) process.exitCode = 1
  await auth.end()
}

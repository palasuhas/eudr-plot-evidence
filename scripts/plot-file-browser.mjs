/**
 * PURPOSE
 *
 *   Checks, in a real browser, the File way's two buttons: "Choose file" opens the file picker at
 *   once, "Try a sample" shows on the start page only while the box is empty, the sample goes in
 *   exactly as the same file uploaded would, the same file can be picked twice, a kind of file the
 *   app cannot read is refused, and a slow file read that finishes after the person typed something
 *   else never overwrites what they typed. None of it asks the server.
 *
 * SUMMARY
 *
 *   - At 1440, 390 and 320 pixels wide the buttons stay inside the box; one row down to 390.
 *   - Run after `npm run build`: node scripts/plot-file-browser.mjs
 *   - Nothing needs .env.local; every request to /api/ is counted and must be none,
 *     until the last step, whose one lookup is answered by ./fixtures/plot-answer.mjs.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Uploads are made by setting the hidden input's files from a DataTransfer. The slow read swaps
 *   File.prototype.text for one that waits for `window.__finishFile`. Not in `npm test`: it needs a
 *   build and Chrome.
 *
 * → ../src/components/PlotFileButtons.tsx, ../src/components/PlotLookup.tsx takeFile, ../src/data/sample-plot.json
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { withServer, withChrome } from './shoot.mjs'
import { fakeAnswers } from './fixtures/plot-answer.mjs'

const sample = readFileSync(new URL('../src/data/sample-plot.json', import.meta.url), 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n')
const SAMPLE = `[...document.querySelectorAll('form[data-intake=file] button')].find((b) => b.textContent === 'Try a sample')`
const BOX = `document.querySelector('textarea').value`
const upload = (name, text, slow = false) => `(() => {
  const input = document.querySelector('input[type=file]')
  const files = new DataTransfer()
  ${slow ? `const original = File.prototype.text
  File.prototype.text = function () { return this.name === 'slow.txt' ? new Promise((done) => { window.__finishFile = () => done(${JSON.stringify(text)}) }) : original.call(this) }` : ''}
  files.items.add(new File([${JSON.stringify(text)}], ${JSON.stringify(name)}))
  input.files = files.files
  input.dispatchEvent(new Event('change', { bubbles: true }))
})()`

await withServer((origin) => withChrome(async (page) => {
  await page.onNewDocument(`window.__calls = []
    const original = window.fetch
    window.fetch = (...args) => { if (String(args[0]).includes('/api/')) window.__calls.push(String(args[0])); return original(...args) }`)
  await page.go(origin + '/lookup')
  await page.run(`document.querySelector('input[name=way][value=file]').click()`)
  await page.wait(`document.querySelector('form[data-intake=file]')`)

  /* Every button is in plain sight, inside the box, and on one row down to a 390-pixel phone. */
  for (const width of [1440, 390, 320]) {
    await page.resize(width, 844)
    const row = await page.run(`(() => {
      const box = document.querySelector('form[data-intake=file]').getBoundingClientRect()
      const buttons = [${SAMPLE}, document.querySelector('[data-choose-file]'), document.querySelector('[data-look-up]')].map((b) => b.getBoundingClientRect())
      return { inside: buttons.every((b) => b.width > 0 && b.left >= box.left && b.right <= box.right && b.bottom <= box.bottom), rows: new Set(buttons.map((b) => Math.round(b.top))).size, spills: document.documentElement.scrollWidth > innerWidth }
    })()`)
    assert.equal(row.inside, true, `${width}: a button leaves the box`)
    assert.equal(row.spills, false, `${width}: the page spills sideways`)
    if (width >= 390) assert.equal(row.rows, 1, `${width}: the buttons are not on one row`)
  }
  await page.resize(1280, 900)

  /* Choose file opens the file picker itself, at one real click. */
  let pickers = 0
  page.on(({ method }) => { if (method === 'Page.fileChooserOpened') pickers++ })
  await page.cdp('Page.setInterceptFileChooserDialog', { enabled: true })
  const at = await page.run(`(() => { const r = document.querySelector('[data-choose-file]').getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2] })()`)
  await page.press(...at)
  for (let tries = 0; !pickers && tries < 30; tries++) await new Promise((resolve) => setTimeout(resolve, 100))
  assert.equal(pickers, 1, 'Choose file opens the file picker')

  /* The sample goes in as the file it is. */
  await page.run(`${SAMPLE}.click()`)
  await page.wait(`${BOX}.includes('demonstration')`)
  assert.deepEqual(JSON.parse(await page.run(BOX)), JSON.parse(sample))
  /* With text in the box the sample is gone, and the focus is on Choose file, not lost. */
  assert.equal(await page.run(`!!${SAMPLE}`), false, 'the sample is offered over text')
  assert.equal(await page.run(`document.activeElement.matches('[data-choose-file]')`), true, 'the focus is lost')
  assert.deepEqual(await page.run('window.__calls'), [])

  /* The same file uploaded reads the same, and can be picked twice. */
  await page.run(upload('same.geojson', sample))
  await page.wait(`${BOX} === ${JSON.stringify(sample)}`)
  await page.run(upload('same.geojson', sample))
  assert.equal(await page.run(`document.querySelector('input[type=file]').value`), '')

  /* A PDF is refused, Look up stays off, and the box keeps what it held. */
  await page.run(upload('bad.pdf', '%PDF Farm at 9 south, 63 west'))
  await page.wait(`!!document.querySelector('[role=alert]')`)
  assert.equal(await page.run(`document.querySelector('[data-look-up]').disabled`), true)
  assert.equal(await page.run(BOX), sample)

  /* A slow read that finishes after typing does not overwrite what was typed. */
  await page.run(upload('slow.txt', 'old contents', true))
  await page.run(`(() => {
    const box = document.querySelector('textarea')
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, '-8, -62')
    box.dispatchEvent(new Event('input', { bubbles: true }))
    window.__finishFile()
  })()`)
  await page.wait(`${BOX} === '-8, -62'`)
  assert.deepEqual(await page.run('window.__calls'), [])

  /* Beside a result the sample is gone and Choose file stays. */
  await fakeAnswers(page)
  await page.run(upload('same.geojson', sample))
  /* The box still held the last step's text, so wait for the file's own (review PR80-R5). */
  await page.wait(`${BOX} === ${JSON.stringify(sample)} && !document.querySelector('[data-look-up]').disabled`)
  await page.run(`document.querySelector('[data-look-up]').click()`)
  await page.wait(`!document.querySelector('main[data-start]') && document.querySelector('[data-plot-answer]')`, { timeout: 20_000 })
  assert.equal(await page.run(`!!${SAMPLE}`), false)
  assert.equal(await page.run(`!!document.querySelector('[data-choose-file]').offsetParent`), true)
  console.log('PASS buttons in sight at three widths, file picker, sample only on an empty start page, sample/upload equivalence, no requests, repeated file, unsupported file, stale read')
}, { port: 9464 }), { port: 3264 })

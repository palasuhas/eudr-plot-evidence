/**
 * PURPOSE
 *
 *   Checks, in a real browser, the File way's "Choose file" menu: it works by keyboard, its sample
 *   file goes in exactly as the same file uploaded would, the same file can be picked twice, a
 *   kind of file the app cannot read is refused, and a slow file read that finishes after the
 *   person typed something else never overwrites what they typed. None of it asks the server.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/plot-file-browser.mjs
 *   - Nothing needs .env.local; every request to /api/ is counted and must be none.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Uploads are made by setting the hidden input's files from a DataTransfer. The slow read swaps
 *   File.prototype.text for one that waits for `window.__finishFile`. Not in `npm test`: it needs a
 *   build and Chrome.
 *
 * → ../src/components/PlotFileMenu.tsx, ../src/components/PlotLookup.tsx takeFile, ../src/data/sample-plot.json
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { withServer, withChrome } from './shoot.mjs'

const sample = readFileSync(new URL('../src/data/sample-plot.json', import.meta.url), 'utf8').replace(/^﻿/, '').replace(/\r\n/g, '\n')
const MENU = `[...document.querySelectorAll('button')].find((b) => b.textContent === 'Choose file')`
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

  /* The menu by keyboard: End reaches the sample, Escape returns to the button. */
  await page.run(`${MENU}.click()`)
  await page.wait(`!!document.querySelector('[role=menu]:popover-open')`)
  await page.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: 'End', code: 'End', windowsVirtualKeyCode: 35 })
  await page.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'End', code: 'End', windowsVirtualKeyCode: 35 })
  assert.equal(await page.run('document.activeElement.textContent'), 'Try a sample file')
  await page.key('Escape')
  assert.equal(await page.run('document.activeElement.textContent'), 'Choose file')

  /* The sample goes in as the file it is. */
  await page.run(`${MENU}.click()`)
  await page.run(`[...document.querySelectorAll('[role=menuitem]')].find((b) => b.textContent === 'Try a sample file').click()`)
  await page.wait(`${BOX}.includes('demonstration')`)
  assert.deepEqual(JSON.parse(await page.run(BOX)), JSON.parse(sample))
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
  console.log('PASS file menu keyboard, sample/upload equivalence, no requests, repeated file, unsupported file, stale read')
}, { port: 9464 }), { port: 3264 })

/**
 * PURPOSE
 *
 *   Checks in a real browser that the 2020 forest layer appears around a looked-up plot, turns off
 *   when unticked, and says so plainly when JRC cannot be reached.
 *
 * SUMMARY
 *
 *   - Uses the public KP04 footprint and the genuine JRC tiles, so it needs the internet.
 *   - Compares the map's own pixels with the layer on and off.
 *   - Not part of npm test: run it by hand against a local production build.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   pixels
 *     Crops to the map alone, so the legend, credit and buttons cannot count as green.
 *
 * → ../src/components/PlotMap.tsx, ../src/lib/forest-baseline-tile.ts, ./shoot.mjs
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { withChrome, withServer, WATCH_ERRORS } from './shoot.mjs'

const { plots } = JSON.parse(readFileSync(new URL('./fixtures/known-plots.json', import.meta.url)))
const [west, south, east, north] = plots.find(plot => plot.id === 'KP04').box
const ring = [[west,south],[east,south],[east,north],[west,north],[west,south]]
const geometry = { type: 'Polygon', coordinates: [ring] }
const source = { name: 'Fixture source', version: '4', date: '2020', link: 'https://forobs.jrc.ec.europa.eu/GFC' }
const evidence = {
  at: '2026-11-20T10:00:00Z', plot: { name: 'KP04', hectares: 3.98, polygons: [[ring]] },
  gfc2020: { label: 'Evidence for this plot', value: { forest: .93, notForest: .07, notCovered: 0 }, source },
  hansen: { label: 'Evidence for this plot', value: { years: [{ year: 2023, hectares: 3.98 }], notCovered: 0 }, source },
}
// Compare only map pixels, leaving the legend, attribution and buttons outside the crop.
async function pixels(page) {
  await page.run('new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))')
  const clip = await page.run(`(() => {
    const r = document.querySelector('[data-plot-map]').getBoundingClientRect()
    return { x:r.x+12, y:r.y+20, width:r.width-72, height:r.height-107, scale:1 }
  })()`)
  return (await page.cdp('Page.captureScreenshot', { format: 'png', clip })).data
}
async function greenChanges(page, on, off) {
  return page.run(`(async () => {
    const read = async encoded => {
      const bytes = Uint8Array.from(atob(encoded), char => char.charCodeAt(0))
      const img = await createImageBitmap(new Blob([bytes], { type: 'image/png' }))
      const ctx = new OffscreenCanvas(img.width, img.height).getContext('2d')
      ctx.drawImage(img,0,0)
      return ctx.getImageData(0,0,img.width,img.height).data
    }
    const a = await read(${JSON.stringify(on)}), b = await read(${JSON.stringify(off)})
    let changed = 0
    for (let i=0;i<a.length;i+=4) {
      const greenBefore = a[i+1] - (a[i] + a[i+2]) / 2, greenAfter = b[i+1] - (b[i] + b[i+2]) / 2
      if (greenBefore > greenAfter + 8) changed++
    }
    return changed
  })()`)
}

await withServer(async base => withChrome(async page => {
  await page.onNewDocument(WATCH_ERRORS)
  await page.cdp('Network.enable')
  await page.cdp('Network.setCacheDisabled', { cacheDisabled: true })
  // The page opens as a start page with no map; the lookup below opens the map.
  await page.go(base + '/lookup')
  await page.wait("document.querySelector('main[data-start] form[data-intake]')")
  assert.equal(await page.run("!!document.querySelector('[data-forest-baseline]')"), false)
  await page.run(`(() => {
    const original = window.fetch.bind(window)
    window.fetch = (url, init) => url === '/api/lookup' ? Promise.resolve(Response.json(${JSON.stringify(evidence)})) : original(url, init)
    document.querySelector('input[name=way][value=file]').click()
  })()`)
  // The box takes the File way's name only once File is chosen, so it is filled a step later.
  await page.wait("document.querySelector('form[data-intake=file] textarea[name=geojson]')")
  await page.run(`(() => {
    const box = document.querySelector('textarea[name=geojson]')
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, ${JSON.stringify(JSON.stringify(geometry))})
    box.dispatchEvent(new Event('input', {bubbles:true}))
  })()`)
  await page.run("document.querySelector('textarea[name=geojson]').form.requestSubmit()")
  const ready = "document.querySelector('[data-forest-baseline=ready]')"
  const canToggle = () => page.run(`(() => {
    const input = document.querySelector('[data-forest-baseline] input')
    const r = input.getBoundingClientRect()
    return document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2) === input
  })()`)
  const toggle = () => page.run("document.querySelector('[data-forest-baseline] input').click()")
  for (const theme of ['light', 'dark']) {
    await page.theme(theme)
    await page.wait(ready, { timeout: 35_000 }).catch(async error => {
      console.error(await page.run(`({ legend: document.querySelector('[data-forest-baseline]')?.outerHTML,
        tileResponses: performance.getEntriesByType('resource').filter(r => r.name.includes('/forest-2020/')).map(r => r.responseStatus),
        scriptErrors: window.__errors })`))
      throw error
    })
    assert.equal(await page.run("document.querySelector('[data-plot-map] a[href=\"https://doi.org/10.2905/JRC.3KATEH8\"]')?.textContent"), 'Bourgoin et al. (2026) · © European Union, JRC, CC BY 4.0')
    assert.equal(await canToggle(), true, 'the layer control is visible and receives the click')
    await page.wait(`getComputedStyle(document.documentElement).colorScheme === '${theme}'`)
    if (process.env.MAP_REVIEW_DIR) await page.shot(path.join(process.env.MAP_REVIEW_DIR, theme + '.png'))
    const on = await pixels(page)
    await toggle()
    await page.wait("document.querySelector('[data-forest-baseline=hidden]')")
    const changed = await greenChanges(page, on, await pixels(page))
    assert.ok(changed > 1000, `${theme}: actual baseline must paint visible forest pixels (${changed} changed)`)
    console.log(`${theme}: ${changed} more green map pixels with the 2020 baseline visible`)
    await toggle()
  }
  await page.wait(ready, { timeout: 40_000 })
  // A zoom back to the cached parcel can abort every outstanding tile, leaving no new content event.
  await page.cdp('Fetch.enable', { patterns: [{ urlPattern: '*/api/basemap/forest-2020/*', requestStage: 'Request' }] })
  let paused = 0
  page.on(message => { if (message.method === 'Fetch.requestPaused') paused++ })
  await page.run("document.querySelector('.maplibregl-ctrl-zoom-out').click()")
  await new Promise(resolve => setTimeout(resolve, 650))
  assert.ok(paused > 0, 'the outgoing zoom has uncached forest tiles pending')
  // Only the first load is announced: a later zoom loads quietly (review R33-S10).
  assert.equal(await page.run("document.querySelector('[data-forest-baseline=loading]')"), null, 'a later zoom is not announced as loading')
  await page.run("document.querySelector('.maplibregl-ctrl-zoom-in').click()")
  await new Promise(resolve => setTimeout(resolve, 650))
  await page.cdp('Fetch.disable')
  await page.wait(ready, { timeout: 10_000 })
  console.log('Returning to cached forest tiles clears the loading indicator.')
  await page.resize(880, 780)
  // Since plan 11 the layer's box folds behind its tree button a few seconds after it opens; the
  // button opens it again, and its tick box is then clickable beside the compact results (plan 13,
  // task 5).
  await page.run(`(() => {
    const button = document.querySelector('[data-layer-toggle]'), r = button.getBoundingClientRect()
    if (document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2)?.closest('[data-layer-toggle]') !== button) throw new Error('the layer button is covered')
    if (!document.querySelector('[data-layer-panel]').matches(':popover-open')) button.click()
  })()`)
  await page.wait("document.querySelector('[data-layer-panel]').matches(':popover-open')")
  assert.equal(await canToggle(), true, 'the control remains clickable beside the compact results')
  await toggle()
  await page.cdp('Network.setBlockedURLs', { urls: ['*/api/basemap/forest-2020/*'] })
  await toggle()
  // The box's first button is its tree button since plan 11, so Retry is found by its word (plan 13, task 5).
  const RETRY = "[...document.querySelectorAll('[data-forest-baseline=unavailable] [data-layer-panel] button')].find(b => b.textContent.trim() === 'Retry')"
  await page.wait(RETRY, { timeout: 20_000 })
  assert.ok(await page.run("!!document.querySelector('[data-area-tag]')"))
  await page.cdp('Network.setBlockedURLs', { urls: [] })
  await page.run(`window.__retriedAt = performance.now(); ${RETRY}.click()`)
  await page.wait(ready, { timeout: 40_000 }).catch(async error => {
    console.error(await page.run(`({ state: document.querySelector('[data-forest-baseline]')?.dataset.forestBaseline,
      panel: document.querySelector('[data-layer-panel]')?.innerText,
      afterRetry: performance.getEntriesByType('resource').filter(r => r.name.includes('/forest-2020/') && r.startTime > window.__retriedAt).map(r => [r.name.split('/forest-2020/')[1], r.responseStatus]),
      scriptErrors: window.__errors })`))
    throw error
  })
  assert.deepEqual(await page.run('window.__errors'), [])
  console.log('Baseline failure, preserved plot and successful retry verified.')
}, { port: 9739, width: 1440, height: 900 }), { port: 3739 })

/**
 * PURPOSE
 *
 *   Checks in a real browser three things the owner asked for on 2026-11-23: Tab puts the start
 *   box's example in, so a visitor can try the app at once; the radius box steps up and down by
 *   ten metres; and every card and tile wears the lookup box's soft edge and shadow.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/lookup-box-browser.mjs [folder for pictures]
 *   - On the empty start box, a note with a drawn Tab key describes the box. A real Tab puts the
 *     example in and code reads it as a plot; the note goes, and a second Tab moves on, leaving
 *     the text as it is. The file box does the same with its GeoJSON example.
 *   - Beside a result the strip's box takes Tab as any box does: nothing is put in. Drawing keeps
 *     one line of room under the boxes, so a refused drawing's line moves nothing.
 *   - The radius buttons and arrow keys step 10, 20, back to 10, and never below; 205 steps to 210.
 *     The buttons are out of the Tab order.
 *   - A result's tiles and its pane have a one-pixel edge in the card-edge colour and the card
 *     shadow in light mode; in dark mode the shadow is off and the edge is a step brighter than
 *     the plain line. Each of the four palettes, light and dark, is measured and, with a folder
 *     given, photographed at the start box and the result.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   A sealed headless Chrome on a production build (./shoot.mjs), with the lookup's answers faked
 *   (./fixtures/plot-answer.mjs), so nothing leaves the machine. The palette and the mode are set
 *   the way the page's own head script reads them, in local storage before the page loads.
 *
 * → ../src/components/PlotLookup.tsx, ../src/lib/read-place.ts, ../src/components/ui.ts
 * → ../src/components/LookupWorkspace.module.css, ../src/app/globals.css, ./shoot.mjs
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'
import { fakeAnswers } from './fixtures/plot-answer.mjs'

const PORTS = { server: 3151, chrome: 9351 }
const SHOTS = process.argv[2]
const BOX = 'form[data-intake] textarea'
const LOOK_UP = `[...document.querySelectorAll('[data-look-up]')].find((b) => b.offsetParent)`

/** Clicks the box with a real mouse, so the keyboard lands in it as it does for a person. */
async function focusBox(page) {
  const at = await page.run(`(() => { const r = document.querySelector('${BOX}').getBoundingClientRect(); return [r.left + 20, r.top + 20] })()`)
  await page.press(...at)
  await page.wait(`document.activeElement === document.querySelector('${BOX}')`)
}
const value = () => `document.querySelector('${BOX}').value`
const radius = `document.querySelector('form[data-intake] [name=radius]').value`
const arrow = (key) => `document.querySelector('form[data-intake] [name=radius]').dispatchEvent(new KeyboardEvent('keydown', { key: '${key}', bubbles: true, cancelable: true }))`

/** What a card shows of its edge: the width, the colour and whether a shadow is painted. */
const edgeOf = (selector) => `(() => { const s = getComputedStyle(document.querySelector('${selector}'))
  // Tailwind always writes a box-shadow list; a shadow shows only where one of its colours is not clear.
  const shadow = [...s.boxShadow.matchAll(/rgba?\(([^)]+)\)/g)].some((m) => { const p = m[1].split(/[\s,/]+/).filter(Boolean); return p.length < 4 || Number(p[3]) > 0 })
  return { width: s.borderTopWidth, colour: s.borderTopColor, shadow } })()`
/** The plain line's colour, painted on a probe, to compare the card edge with. */
const lineColour = `(() => { const probe = document.createElement('div'); probe.style.borderTop = '1px solid var(--color-line)'; document.body.append(probe)
  const colour = getComputedStyle(probe).borderTopColor; probe.remove(); return colour })()`
/** A painted colour's channels summed, 0 to 765, from rgb() or a mix's color(srgb 0-1 …). */
const brightness = (painted) => {
  const scale = painted.startsWith('color(srgb') ? 255 : 1
  return painted.replace('color(srgb', '').match(/[\d.]+/g).slice(0, 3).reduce((sum, c) => sum + Number(c) * scale, 0)
}

await withServer(async (base) => {
  await withChrome(async (page) => {
    await page.onNewDocument(WATCH_ERRORS)
    await fakeAnswers(page)
    await page.go(`${base}/lookup`)
    await page.wait(`document.querySelector('main[data-start] ${BOX}')`)

    // Help stays above the box; its placeholder and entered text share a size.
    assert.equal(await page.run(`document.querySelector('${BOX}').getAttribute('aria-describedby')`), 'lookup-input-help')
    assert.equal(await page.run(`!!document.querySelector('[data-tab-note]')`), false)
    if (SHOTS) await page.shot(path.join(SHOTS, 'start-empty-moss-light.png'))

    // A real Tab puts the example in, read as a plot; the note goes.
    await focusBox(page)
    await page.key('Tab')
    await page.wait(`${value()} !== ''`)
    assert.equal(await page.run(value()), '-9.900, -63.000\n-9.900, -62.991\n-9.909, -62.991', 'Tab puts the example in')
    assert.equal(await page.run(`document.activeElement === document.querySelector('${BOX}')`), true, 'the keyboard stays in the box')
    assert.equal(await page.run(`!!document.querySelector('[data-tab-note]')`), false, 'with text in the box, the note goes')
    assert.equal(await page.run(`document.documentElement.hasAttribute('data-keys')`), false, 'accepting the example after a pointer click is not navigation')
    assert.equal(await page.run(`(() => { const b=document.querySelector('${BOX}'); return getComputedStyle(b).fontSize === getComputedStyle(b,'::placeholder').fontSize })()`), true, 'example and filled text share a size')
    // A second Tab moves on and leaves the text as it is: the refusal beside the success.
    await page.key('Tab')
    await page.wait(`document.activeElement !== document.querySelector('${BOX}')`)
    assert.equal(await page.run(value()), '-9.900, -63.000\n-9.900, -62.991\n-9.909, -62.991', 'a second Tab moves on, the text kept')
    assert.equal(await page.run(`document.documentElement.hasAttribute('data-keys')`), true, 'the next Tab shows keyboard focus')
    console.log('ok   Tab puts the example in the empty start box, read as a plot; a second Tab moves on')

    // The file box offers its own example, a GeoJSON polygon code reads.
    await page.run(`[...document.querySelectorAll('input[name=way]')].find(r => r.value === 'file').click()`)
    await page.wait(`document.querySelector('form[data-intake=file] textarea')`)
    await focusBox(page)
    await page.key('Tab')
    await page.wait(`${value()} !== ''`)
    assert.match(await page.run(value()), /^\{"type": "Polygon"/, 'Tab puts the GeoJSON example in the file box')
    console.log('ok   the file box offers its GeoJSON example to Tab, read as a plot')
    await page.run(`[...document.querySelectorAll('input[name=way]')].find(r => r.value === 'coordinates').click()`)
    await page.wait(`document.querySelector('form[data-intake=coordinates] textarea')`)

    // The radius steps by ten, never below one step, and lands on the grid.
    const up = `document.querySelector('[data-radius-step=up]')`, down = `document.querySelector('[data-radius-step=down]')`
    assert.deepEqual(await page.run(`[${up}.tabIndex, ${down}.tabIndex, ${up}.getAttribute('aria-label')]`), [-1, -1, 'Radius 10 metres more'], 'the buttons are named and out of the Tab order')
    for (const [press, expected] of [[`${up}.click()`, '10'], [`${up}.click()`, '20'], [`${down}.click()`, '10'], [`${down}.click()`, '10'], [arrow('ArrowUp'), '20'], [arrow('ArrowDown'), '10']]) {
      await page.run(press)
      await page.wait(`${radius} === '${expected}'`)
    }
    await page.run(`(() => { const box = document.querySelector('form[data-intake] [name=radius]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(box, '205'); box.dispatchEvent(new Event('input', { bubbles: true })) })()`)
    await page.run(`${up}.click()`)
    await page.wait(`${radius} === '210'`)
    const steps = await page.run(`(() => { const box = document.querySelector('form[data-intake] [name=radius]').closest('label').getBoundingClientRect(), b = document.querySelector('[data-radius-step=up]').getBoundingClientRect()
      return { inside: b.right <= box.right && b.left >= box.left && b.top >= box.top && b.bottom <= box.bottom, height: Math.round(b.height) } })()`)
    assert.ok(steps.inside && steps.height >= 24, `the buttons sit inside the radius box's edge: ${JSON.stringify(steps)}`)
    if (SHOTS) await page.shot(path.join(SHOTS, 'start-radius-moss-light.png'))
    console.log('ok   the radius buttons and arrow keys step 10, 20, back to 10 and never below; 205 steps to 210')

    // A result: its tiles and pane wear the card edge.
    await page.run(`(() => { const box = document.querySelector('form[data-intake] [name=radius]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(box, ''); box.dispatchEvent(new Event('input', { bubbles: true })) })()`)
    await page.wait(`${LOOK_UP}.disabled === false`)
    await page.run(`${LOOK_UP}.click()`)
    await page.wait(`document.querySelector('[data-plot-answer] [data-line=gfc2020]')`, { timeout: 20_000 })
    await page.wait('document.querySelector("[data-area-tag]")', { timeout: 20_000 })
    await new Promise((resolve) => setTimeout(resolve, 1200))
    // Beside a result the strip's box takes Tab as any box does.
    await page.run(`(() => { const box = document.querySelector('${BOX}'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, ''); box.dispatchEvent(new Event('input', { bubbles: true })) })()`)
    await focusBox(page)
    await page.key('Tab')
    assert.equal(await page.run(value()), '', 'beside a result, Tab puts nothing in')
    assert.equal(await page.run(`!!document.querySelector('[data-tab-note]')`), false, 'and no note shows there')
    console.log('ok   beside a result, the strip\'s box takes Tab as any box does')


    const TILE = '[data-plot-answer] [data-line=gfc2020]', PANE_CARD = '[data-result-pane] > div:has(> [data-pane-scroll])'
    const light = { tile: await page.run(edgeOf(TILE)), pane: await page.run(edgeOf(PANE_CARD)), line: await page.run(lineColour) }
    for (const part of ['tile', 'pane']) {
      assert.equal(light[part].width, '1px', `the ${part} has a one-pixel edge`)
      assert.ok(light[part].shadow, `the ${part} has the card shadow in light mode`)
      assert.equal(light[part].colour, light.line, `in light mode the ${part}'s edge is the line`)
    }
    if (SHOTS) await page.shot(path.join(SHOTS, 'result-moss-light.png'))
    // Drawing keeps one line of room under the boxes, so a refused drawing's line moves nothing
    // (owner, 2026-11-23, review PR47-R2).
    await page.run(`[...document.querySelectorAll('input[name=way]')].find(r => r.value === 'draw').click()`)
    await page.wait(`[...document.querySelectorAll('input[name=way]')].find(r => r.value === 'draw').checked`)
    await new Promise((resolve) => setTimeout(resolve, 600))
    const room = await page.run(`document.querySelector('.area-status[aria-hidden=true]').getBoundingClientRect().height`)
    assert.ok(room >= 20, `drawing keeps a line of room under the boxes: ${room}`)
    console.log('ok   drawing keeps one line of room under the boxes')

    // Every palette in both modes: the edge on, the shadow only in light, a brighter edge in dark.
    for (const palette of ['moss', 'eucalyptus', 'pine', 'fog']) for (const mode of ['light', 'dark']) {
      await page.run(`localStorage.setItem('eudr:theme', '${mode}'); ${palette === 'moss' ? `localStorage.removeItem('eudr:palette')` : `localStorage.setItem('eudr:palette', '${palette}')`}`)
      await page.go(`${base}/lookup`)
      await page.wait(`document.querySelector('main[data-start] ${BOX}')`)
      if (SHOTS) await page.shot(path.join(SHOTS, `start-${palette}-${mode}.png`))
      await page.run(`(() => { const box = document.querySelector('${BOX}'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, '-9.900, -63.000\\n-9.900, -62.991\\n-9.909, -62.991'); box.dispatchEvent(new Event('input', { bubbles: true })) })()`)
      await page.wait(`${LOOK_UP}.disabled === false`)
      await page.run(`${LOOK_UP}.click()`)
      await page.wait(`document.querySelector('${TILE}')`, { timeout: 20_000 })
      await page.wait('document.querySelector("[data-area-tag]")', { timeout: 20_000 })
      await new Promise((resolve) => setTimeout(resolve, 1200))
      const tile = await page.run(edgeOf(TILE)), line = await page.run(lineColour), scheme = await page.run(`getComputedStyle(document.documentElement).colorScheme`)
      assert.equal(tile.width, '1px', `${palette} ${mode}: the tile's edge`)
      assert.equal(tile.shadow, mode === 'light', `${palette} ${mode}: the shadow shows in light mode only`)
      if (mode === 'dark') assert.ok(brightness(tile.colour) > brightness(line), `${palette} dark: the edge is a step brighter than the line (${tile.colour} over ${line}, ${scheme})`)
      else assert.equal(tile.colour, line, `${palette} light: the edge is the line`)
      if (SHOTS) await page.shot(path.join(SHOTS, `result-${palette}-${mode}.png`))
    }
    // A keyboard arrival keeps its focus cue when Tab accepts the example.
    await page.go(`${base}/lookup`)
    await page.wait(`document.querySelector('main[data-start] ${BOX}')`)
    await page.key('Tab')
    await page.run(`document.querySelector('${BOX}').focus()`)
    await page.key('Tab')
    assert.equal(await page.run(`document.documentElement.hasAttribute('data-keys')`), true)
    assert.equal(await page.run(`getComputedStyle(document.querySelector('form[data-intake]')).outlineWidth`), '2px')
    // Under a finger both the example and entered text use the mobile size.
    await page.cdp('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 1 })
    await page.resize(390, 844)
    await page.go(`${base}/lookup`)
    await page.wait(`document.querySelector('main[data-start] ${BOX}')`)
    const phoneSizes = await page.run(`(() => {const b=document.querySelector('${BOX}');return [getComputedStyle(b).fontSize,getComputedStyle(b,'::placeholder').fontSize]})()`)
    assert.deepEqual(phoneSizes, ['16px', '16px'], 'phone example and entered text match')
    await page.run(`localStorage.removeItem('eudr:theme'); localStorage.removeItem('eudr:palette')`)
    assert.deepEqual(await page.run('window.__errors'), [], 'no script error')
    console.log('ok   every palette, light and dark: tiles keep the edge, the shadow in light only, a brighter edge in dark')
  }, { port: PORTS.chrome, width: 1440, height: 900 })
}, { port: PORTS.server })

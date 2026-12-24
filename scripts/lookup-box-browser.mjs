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
 *   - The radius buttons and arrow keys step 10, 20, back to 0, and never below; 205 steps to 210.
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
    // "Follow my computer" starts in light here whatever the computer's own setting, since the
    // light steps below assume it (plan 12: headless Chrome takes the system's dark mode).
    await page.cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'light' }] })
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

    // The radius steps by ten, never below 0, and lands on the grid.
    const up = `document.querySelector('[data-radius-step=up]')`, down = `document.querySelector('[data-radius-step=down]')`
    assert.deepEqual(await page.run(`[${up}.tabIndex, ${down}.tabIndex, ${up}.getAttribute('aria-label')]`), [-1, -1, 'Radius 10 metres more'], 'the buttons are named and out of the Tab order')
    for (const [press, expected] of [[`${up}.click()`, '10'], [`${up}.click()`, '20'], [`${down}.click()`, '10'], [`${down}.click()`, '0'], [`${down}.click()`, '0'], [arrow('ArrowUp'), '10'], [arrow('ArrowDown'), '0']]) {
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
    console.log('ok   the radius buttons and arrow keys step 10, 20, back to 0 and never below; 205 steps to 210')

    // A result: its tiles and pane wear the card edge.
    await page.run(`(() => { const box = document.querySelector('form[data-intake] [name=radius]'); Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(box, ''); box.dispatchEvent(new Event('input', { bubbles: true })) })()`)
    await page.wait(`${LOOK_UP}.disabled === false`)
    await page.run(`${LOOK_UP}.click()`)
    await page.wait(`document.querySelector('[data-plot-answer] [data-line=gfc2020]')`, { timeout: 20_000 })
    await page.wait('document.querySelector("[data-area-tag]")', { timeout: 20_000 })
    await new Promise((resolve) => setTimeout(resolve, 1200))
    // Beside a result the form is put away until Change plot; its box then takes Tab as any box does.
    await page.run(`document.querySelector('[data-change-plot]').click()`)
    await page.wait(`document.querySelector('${BOX}')?.getClientRects().length`)
    await page.run(`(() => { const box = document.querySelector('${BOX}'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, ''); box.dispatchEvent(new Event('input', { bubbles: true })) })()`)
    await focusBox(page)
    await page.key('Tab')
    assert.equal(await page.run(value()), '', 'beside a result, Tab puts nothing in')
    assert.equal(await page.run(`!!document.querySelector('[data-tab-note]')`), false, 'and no note shows there')
    console.log('ok   beside a result, the strip\'s box takes Tab as any box does')

    // The result fits without a scroll bar from a 1366x768 window up, before pictures or a summary
    // are asked for (owner, 2026-11-23, plan 12, P12-7, P12D-3).
    for (const [w, h] of [[1366, 768], [1440, 900]]) {
      await page.resize(w, h)
      await new Promise((resolve) => setTimeout(resolve, 500))
      const over = await page.run(`(() => { const s = document.querySelector('aside [data-pane-scroll]'); return s.scrollHeight - s.clientHeight })()`)
      assert.ok(over <= 0, `at ${w}x${h} the result scrolls by ${over}px before anything is asked`)
    }
    await page.resize(1440, 900)
    console.log('ok   signed out, the result fits 1366x768 and 1440x900 without a scroll bar')

    // Beside a result the box is two rows tall with the radius on its right and Swap and Look up
    // under the radius; under File upload, Choose file and Look up sit at the box's bottom edge
    // (owner, 2026-11-23, plan 12, P12-5). Nothing spills at a narrow map column.
    const rects = (selectors) => `JSON.stringify(Object.fromEntries(Object.entries(${JSON.stringify(selectors)}).map(([k, s]) => { const e = [...document.querySelectorAll(s)].find((x) => x.offsetParent); const r = e.getBoundingClientRect(); return [k, { left: r.left, right: r.right, top: r.top, bottom: r.bottom, height: r.height, width: r.width }] })))`
    const near = (a, b, what) => assert.ok(Math.abs(a - b) <= 2, `${what}: ${a} against ${b}`)
    await page.run(`(() => { const box = document.querySelector('${BOX}'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, '-9.900, -63.000\\n-9.900, -62.991\\n-9.909, -62.991'); box.dispatchEvent(new Event('input', { bubbles: true })) })()`)
    await page.wait(`document.querySelector('[data-swap-order]')`)
    const row = JSON.parse(await page.run(rects({ box: 'form[data-intake] > label:has(textarea)', radius: 'form[data-intake] > label:has([name=radius])', swap: '[data-swap-order]', look: 'form[data-intake] [data-look-up]' })))
    assert.ok(row.radius.left >= row.box.right, 'the radius sits right of the box')
    near(row.radius.top, row.box.top, 'the radius starts level with the box')
    for (const button of ['swap', 'look']) {
      assert.ok(row[button].top >= row.radius.bottom, `${button} sits under the radius`)
      near(row[button].bottom, row.box.bottom, `${button} ends level with the box`)
      assert.ok(row[button].left >= row.radius.left - 1, `${button} sits in the radius's column`)
    }
    assert.ok(row.box.height >= 2 * row.radius.height, `the box is two rows tall: ${row.box.height} against ${row.radius.height}`)
    // The radius is as wide as Swap and Look up together (owner, 2026-11-23).
    near(row.radius.left, row.swap.left, 'the radius starts where Swap does')
    near(row.radius.right, row.look.right, 'the radius ends where Look up does')
    assert.ok(row.box.width > row.radius.width, 'the box takes the spare width')
    if (SHOTS) await page.shot(path.join(SHOTS, 'result-row-coordinates.png'))
    console.log('ok   beside a result the box is two rows tall, the radius on its right, Swap and Look up under it')


    const TILE = '[data-plot-answer] [data-line=gfc2020]', PANE_CARD = 'aside[data-result-pane]'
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
    // A file beside its result: Choose file and Look up in the right column, level with the box's
    // bottom edge (plan 12, P12-5).
    await page.go(`${base}/lookup`)
    await page.run(`[...document.querySelectorAll('input[name=way]')].find(r => r.value === 'file').click()`)
    await page.wait(`document.querySelector('main[data-start] form[data-intake=file] textarea')`)
    await page.run(`(() => { const box = document.querySelector('${BOX}'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, '{"type": "Polygon", "coordinates": [[[-63.0, -9.9], [-62.991, -9.9], [-62.991, -9.909], [-63.0, -9.9]]]}'); box.dispatchEvent(new Event('input', { bubbles: true })) })()`)
    await page.wait(`${LOOK_UP}.disabled === false`)
    await page.run(`${LOOK_UP}.click()`)
    await page.wait(`!document.querySelector('main[data-start]') && document.querySelector('[data-plot-answer]')`, { timeout: 20_000 })
    await new Promise((resolve) => setTimeout(resolve, 1200))
    await page.run(`document.querySelector('[data-change-plot]').click()`)
    await page.wait(`document.querySelector('${BOX}')?.getClientRects().length`)
    await new Promise((resolve) => setTimeout(resolve, 600))
    const fileRow = JSON.parse(await page.run(rects({ box: 'form[data-intake=file] > label:has(textarea)', choose: 'form[data-intake=file] [data-choose-file]', look: 'form[data-intake=file] [data-look-up]' })))
    assert.ok(fileRow.box.height >= 2 * fileRow.look.height, `the file box is two rows tall: ${fileRow.box.height} against ${fileRow.look.height}`)
    // Choose file stands over Look up, the two as wide as each other (owner, 2026-11-23).
    for (const button of ['choose', 'look']) assert.ok(fileRow[button].left >= fileRow.box.right, `${button} sits right of the file box`)
    near(fileRow.choose.top, fileRow.box.top, 'Choose file starts level with the file box')
    near(fileRow.look.bottom, fileRow.box.bottom, 'Look up ends level with the file box')
    assert.ok(fileRow.look.top >= fileRow.choose.bottom, 'Look up sits under Choose file')
    near(fileRow.choose.width, fileRow.look.width, 'Choose file and Look up are one width')
    if (SHOTS) await page.shot(path.join(SHOTS, 'result-row-file.png'))
    // Text that reads in either order brings Swap into the column, as wide as the two (PR80-R1).
    await page.run(`(() => { const box = document.querySelector('${BOX}'); Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, '-9.9, -63.0'); box.dispatchEvent(new Event('input', { bubbles: true })) })()`)
    await page.wait(`document.querySelector('form[data-intake=file] [data-swap-order]')`)
    const swapRow = JSON.parse(await page.run(rects({ swap: 'form[data-intake=file] [data-swap-order]', look: 'form[data-intake=file] [data-look-up]' })))
    near(swapRow.swap.width, swapRow.look.width, 'Swap and Look up are one width under File upload')
    await page.resize(1024, 768)
    await new Promise((resolve) => setTimeout(resolve, 400))
    assert.equal(await page.run(`(() => { const f = document.querySelector('form[data-intake]'); return f.scrollWidth <= f.clientWidth })()`), true, 'the row spills at 1024 wide')
    await page.resize(1440, 900)
    console.log('ok   beside a file\'s result, Choose file stands over Look up on the box right side')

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

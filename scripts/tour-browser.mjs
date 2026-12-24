/**
 * PURPOSE
 *
 *   Checks the intro tour in a real browser: it opens once for a newcomer, every stop lights the
 *   control it talks about, and it never comes back uninvited.
 *
 * SUMMARY
 *
 *   - At a desktop's and a phone's width, all eight stops are walked: the card is inside the
 *     window, does not cover a small control it points at, and has the keyboard's focus.
 *   - Closed, it stays closed on the next visit. "Take a tour" opens it, from another page too.
 *   - Escape, Tab and Back work. Leaving mid-tour takes the card off the screen.
 *   - Beside a result and on the drawing map, the ways' stops light their own buttons, or
 *     nothing where those are hidden, and the result or the map stays (review PR85-R1).
 *   - The tour asks the server for no lookup, and the page logs no error.
 *   - Run after `npm run build`:
 *     node --import ./scripts/bundler-resolve.mjs scripts/tour-browser.mjs. SHOTS=<folder> keeps pictures.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   ./shoot.mjs marks the tour as seen for every other browser check; `tour: true` leaves it be.
 *   Not in `npm test`: it needs a build and Chrome.
 *
 * → ../src/components/Tour.tsx, ../src/lib/tour.ts, ./tour.test.mjs
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { withServer, withChrome, WATCH_ERRORS, CODE_READ } from './shoot.mjs'
import { STOPS, TAKE_TOUR } from '../src/lib/tour.ts'
import { fakeAnswers } from './fixtures/plot-answer.mjs'

const SHOTS = process.env.SHOTS
const CARD = `document.querySelector('[data-tour]')`
const OPEN = `${CARD} && ${CARD}.contains(document.activeElement)`
const button = (words) => `[...${CARD}.querySelectorAll('button')].find((b) => b.textContent === '${words}')`
const title = `${CARD}?.querySelector('h2').textContent`
/* The shade's hole has no corner, so no size: nothing is lit. */
const UNLIT = `/a ?0[ ,]/.test(document.querySelector('[data-tour-shade]').style.clipPath)`
/* Every glide and rise has ended. */
const STILL = `[${CARD}, document.querySelector('[data-tour-shade]')].every((e) => e.getAnimations().every((a) => a.playState !== 'running'))`
const at = (stop) => `${OPEN} && ${title} === ${JSON.stringify(STOPS[stop].title)} && ${STILL}`
const box = (element) => `(() => { const { left, top, right, bottom } = ${element}.getBoundingClientRect(); return { left, top, right, bottom } })()`
const lookups = `performance.getEntriesByType('resource').filter((r) => r.name.includes('/api/lookup')).length`

await withServer(async (base) => {
  await withChrome(async (page) => {
    await page.onNewDocument(WATCH_ERRORS)
    const shot = async (name) => SHOTS && page.shot(path.join(SHOTS, `${name}.png`))
    const forget = `localStorage.removeItem('eudr:toured')`

    for (const [name, width, height] of [['desktop', 1440, 900], ['phone', 375, 740]]) {
      await page.resize(width, height)
      for (const theme of ['light', 'dark']) {
        await page.theme(theme)
        await page.go(`${base}/about`)
        await page.run(forget)
        assert.equal(await page.run(`!!${CARD}`), false, 'no tour off the lookup page')
        await page.go(`${base}/lookup`)
        for (let stop = 0; stop < STOPS.length; stop++) {
          await page.wait(at(stop))
          const card = await page.run(box(CARD))
          assert.ok(card.left >= 0 && card.top >= 0 && card.right <= width && card.bottom <= height, `${name}, stop ${stop + 1}: the card is inside the window`)
          if (STOPS[stop].target.length) {
            const light = await page.run(box(`${JSON.stringify(STOPS[stop].target)}.flatMap((s) => [...document.querySelectorAll(s)]).find((e) => e.getClientRects().length)`))
            const hole = await page.run(`document.querySelector('[data-tour-shade]').style.clipPath`)
            assert.ok(!hole.includes('a 0 0') && !hole.includes('a0 0'), `${name}, stop ${stop + 1}: something is lit`)
            const apart = card.left >= light.right || card.right <= light.left || card.top >= light.bottom || card.bottom <= light.top
            assert.ok(apart, `${name}, stop ${stop + 1}: the card is clear of what it lights`)
          }
          await shot(`${name}-${theme}-${stop + 1}`)
          await page.run(`${button(stop === STOPS.length - 1 ? 'Done' : 'Next')}.click()`)
        }
        await page.wait(`!${CARD}`)
        assert.equal(await page.run(`localStorage.getItem('eudr:toured')`), 'done')
        assert.equal(await page.run(`document.activeElement.name`), 'way', 'focus goes to the page')
      }
    }

    await page.resize(1440, 900)
    await page.go(`${base}/lookup`)
    assert.equal(await page.run(`!!${CARD}`), false, 'finished, it does not come back')

    /* From another page, then Back, Tab and Escape. */
    const take = `[...document.querySelectorAll('[data-rail] button')].find((b) => b.textContent === '${TAKE_TOUR}')`
    await page.go(`${base}/about`)
    await page.run(`${take}.click()`)
    await page.wait(at(0))
    await page.key('Enter')
    await page.wait(at(1))
    await page.key('Enter')
    await page.wait(at(2))
    assert.equal(await page.run(`document.querySelector('input[name=way]:checked').value`), 'file')
    await page.run(`${button('Back')}.click()`)
    await page.wait(at(1))
    assert.equal(await page.run(`document.querySelector('input[name=way]:checked').value`), 'coordinates')
    for (let i = 0; i < 4; i++) {
      await page.key('Tab')
      assert.ok(await page.run(OPEN), 'Tab stays in the card')
    }
    await page.key('Escape')
    await page.wait(`!${CARD}`)
    assert.equal(await page.run(`localStorage.getItem('eudr:toured')`), 'skipped')

    /* Asked for on the page itself, and left mid-way. */
    await page.run(`${take}.click()`)
    await page.wait(at(0))
    await page.run(`document.querySelector('[data-rail] a[href="/about"]').click()`)
    await page.wait(`location.pathname === '/about' && !${CARD}`)
    await page.run(`document.querySelector('[data-rail] a[href="/lookup"]').click()`)
    await page.wait(`location.pathname === '/lookup' && document.querySelector('main[data-start]')`)
    assert.equal(await page.run(`!!${CARD}`), false, 'left mid-way, it does not come back by itself')

    /* From the phone's menu, which shuts first. */
    await page.resize(375, 740)
    await page.run(`document.querySelector('.app-mobile-nav [popovertarget=drawer]').click()`)
    await page.wait(`document.querySelector('#drawer:popover-open')`)
    await page.run(`[...document.querySelectorAll('#drawer button')].find((b) => b.textContent === '${TAKE_TOUR}').click()`)
    await page.wait(at(0))
    assert.equal(await page.run(`!!document.querySelector('#drawer:popover-open')`), false)

    assert.equal(await page.run(lookups), 0)

    /* Beside a result, whose answer is made up, and then on the drawing map. */
    await page.resize(1440, 900)
    await fakeAnswers(page)
    const way = (value) => `document.querySelector('label:has(> input[name="way"][value="${value}"])')`
    /* The shade's hole starts at its top edge, a 12-pixel corner in from the left. */
    const lights = (element) => `(() => {
      const [, x, y] = document.querySelector('[data-tour-shade]').style.clipPath.match(/Z ?M ?([\\d.]+)[ ,]+([\\d.]+)/)
      const { left, top } = ${element}.getBoundingClientRect()
      return Math.abs(x - 12 - left) < 1 && Math.abs(y - top) < 1
    })()`
    const walk = async (where, chosen, kept, hidden = false) => {
      await page.run(`${take}.click()`)
      for (let stop = 0; stop < STOPS.length; stop++) {
        await page.wait(at(stop))
        const shown = ['', 'coordinates', 'file', 'draw'][stop]
        /* The way's own button, or nothing where a layout hides it; never another control. */
        if (shown) {
          const seen = await page.run(`!!${way(shown)}?.getClientRects().length`)
          assert.equal(seen, !hidden, `${where}, stop ${stop + 1}: the way's button is ${hidden ? 'hidden' : 'on screen'}`)
          assert.ok(await page.run(seen ? lights(way(shown)) : UNLIT), `${where}, stop ${stop + 1}: ${seen ? 'its own button' : 'nothing'} is lit`)
        }
        assert.equal(await page.run(`document.querySelector('input[name=way]:checked').value`), chosen, `${where}, stop ${stop + 1}: the way is left alone`)
        assert.ok(await page.run(`!!${kept}`), `${where}, stop ${stop + 1}: what was open stays`)
        await shot(`${where}-${stop + 1}`)
        await page.run(`${button(stop === STOPS.length - 1 ? 'Done' : 'Next')}.click()`)
      }
      await page.wait(`!${CARD}`)
    }
    await page.go(`${base}/lookup`)
    /* Typed again until the page has read it, since a slow page is not listening yet. */
    await page.wait(`(() => {
      if (${CODE_READ}) return true
      const box = document.querySelector('form[data-intake] textarea')
      for (const text of ['', '-9.905, -63.005']) {
        Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, text)
        box.dispatchEvent(new Event('input', { bubbles: true }))
      }
    })()`)
    await page.run(`document.querySelector('form[data-intake] [data-look-up]').click()`)
    await page.wait(`document.querySelector('[data-result-pane]') && !document.querySelector('main[data-start]') && !document.documentElement.dataset.motion`)
    await walk('result', 'coordinates', `document.querySelector('[data-result-pane]')`)
    /* The same with the switch and the box off screen, as a layout may put them beside a result. */
    await page.run(`document.querySelectorAll('fieldset:has(input[name=way]), form[data-intake]').forEach((e) => { e.style.display = 'none' })`)
    await walk('result-hidden', 'coordinates', `document.querySelector('[data-result-pane]')`, true)
    await page.go(`${base}/lookup`)
    await page.run(`${way('draw')}.click()`)
    await page.wait(`!document.querySelector('main[data-start]') && !document.documentElement.dataset.motion`)
    await walk('draw', 'draw', `document.querySelector('[data-plot-map]')`)

    /* A page slow to arrive cuts its slide short (../src/lib/transition.ts), which the browser reports. */
    assert.deepEqual((await page.run('window.__errors')).filter((error) => !error.includes('Transition was skipped')), [])
  }, { port: 9417, width: 1440, height: 900, tour: true, limit: 120_000 })
}, { port: 3217 })
console.log('The tour opens once, points at each control, and stays closed.')

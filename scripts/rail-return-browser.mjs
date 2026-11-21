/**
 * PURPOSE
 *
 *   Proves that leaving the lookup page by the rail and coming back to it shows the lookup again,
 *   with a map you can draw on, and not the app's "Something went wrong" screen.
 *
 * SUMMARY
 *
 *   - Builds nothing itself: it serves the current production build and drives a sealed headless
 *     Chrome.
 *   - Draws an outline, goes from Look up a plot to Check a plot file and back, twice, then picks
 *     each drawing tool.
 *   - Fails if the crash screen appears, if the page logs an error, if the map does not come back,
 *     or if the outline drawn before leaving is not on it again.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Why it broke
 *     With cacheComponents on, Next keeps a page you leave inside a hidden <Activity>: its effects
 *     clean up, but its state and refs stay. PlotMap's cleanup stopped Terra Draw yet kept it in
 *     `draw` and left `ready` true, so on the way back the mode effect called setMode on a stopped
 *     instance, which throws "Terra Draw is not enabled". No route has an error.tsx, so the throw
 *     reached global-error.tsx.
 *   Run
 *     npm run build, then node scripts/rail-return-browser.mjs
 *
 * → ../src/components/PlotMap.tsx, ./shoot.mjs
 * → ../node_modules/next/dist/docs/01-app/03-api-reference/05-config/01-next-config-js/cacheComponents.md
 */
import assert from 'node:assert/strict'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

/* 3171 is setup-check.mjs's, so this pair is its own (review PR21-3). */
const PORTS = { server: 3180, chrome: 9380 }

/* MapLibre's warning about the basemap's sprite address, logged on every load of the live site
 * too and not this check's subject; matched in full so no other error is hidden (review PR21-5). */
const KNOWN = /^Error: Invalid sprite URL "\/api\/basemap\/sprites\/[^"]+", must be absolute/

await withServer(async (base) => {
  await withChrome(async (page) => {
    const logged = []
    page.on(({ method, params }) => {
      if (method === 'Runtime.consoleAPICalled' && params.type === 'error') {
        logged.push(params.args.map((a) => a.description ?? a.value).join(' ').split('\n')[0])
      }
    })
    await page.onNewDocument(WATCH_ERRORS)
    /* The page opens as a start page with no map; Draw on map opens it. */
    await page.go(`${base}/lookup`)
    await page.wait('document.querySelector("main[data-start] input[name=way][value=draw]")')
    await page.run(`document.querySelector('input[name=way][value=draw]').click()`)
    await page.wait('document.querySelector("[data-plot-map] canvas")', { timeout: 20_000 })

    /* A real click on the rail, so the page change goes through Rail.tsx's own handler. */
    const rail = async (label, path, heading) => {
      const at = await page.run(`(() => {
        const r = [...document.querySelectorAll('[data-rail] a')].find((a) => a.textContent.trim() === ${JSON.stringify(label)}).getBoundingClientRect()
        return { x: r.left + 20, y: r.top + r.height / 2 }
      })()`)
      for (const type of ['mousePressed', 'mouseReleased']) {
        await page.cdp('Input.dispatchMouseEvent', { type, x: at.x, y: at.y, button: 'left', clickCount: 1 })
      }
      /* innerText, not textContent: the lookup's heading holds a phone wording that is hidden here. */
      const shown = `document.querySelector('h1')?.innerText.trim()`
      await page.wait(
        `location.pathname === ${JSON.stringify(path)} && ${shown} === ${JSON.stringify(heading)} || ${shown} === 'Something went wrong'`,
        { timeout: 20_000 },
      )
      await new Promise((resolve) => setTimeout(resolve, 1500))
      const h1 = await page.run(shown)
      assert.equal(h1, heading, `after choosing ${label} in the rail`)
    }

    /* The colour at one point of the screen, read from a screenshot decoded by the page itself. */
    const pixel = async ({ x, y }) => {
      const { data } = await page.cdp('Page.captureScreenshot', { format: 'png' })
      return page.run(`(async () => {
        const image = new Image()
        image.src = 'data:image/png;base64,${data}'
        await image.decode()
        const canvas = new OffscreenCanvas(image.width, image.height)
        const context = canvas.getContext('2d')
        context.drawImage(image, 0, 0)
        return [...context.getImageData(${Math.round(x)}, ${Math.round(y)}, 1, 1).data.slice(0, 3)]
      })()`)
    }
    const near = (a, b) => a.every((value, i) => Math.abs(value - b[i]) <= 12)
    const click = async ({ x, y }) => {
      for (const type of ['mousePressed', 'mouseReleased']) {
        await page.cdp('Input.dispatchMouseEvent', { type, x, y, button: 'left', clickCount: 1 })
      }
      await new Promise((resolve) => setTimeout(resolve, 300))
    }

    /* A triangle drawn corner by corner and closed on its first corner, before leaving the page
     * (review PR21-1, PR21-2). `edge` is a point on its top side, where the outline is drawn. */
    const box = await page.run(`(() => { const r = document.querySelector('[data-plot-map] canvas').getBoundingClientRect()
      return { x: r.left + r.width / 2, y: r.top + r.height / 2 } })()`)
    const corners = [{ x: box.x - 80, y: box.y - 50 }, { x: box.x + 80, y: box.y - 50 }, { x: box.x, y: box.y + 60 }]
    const edge = { x: box.x, y: box.y - 50 }
    await new Promise((resolve) => setTimeout(resolve, 2000))
    const bare = await pixel(edge)
    for (const corner of [...corners, corners[0]]) await click(corner)
    await page.wait(`document.body.innerText.includes('Boundary ready')`)
    await new Promise((resolve) => setTimeout(resolve, 1000))
    const outlined = await pixel(edge)
    assert.ok(!near(bare, outlined), `the drawn outline shows on the map: ${bare} then ${outlined}`)

    for (let round = 0; round < 2; round++) {
      await rail('Check a plot file', '/check', 'Check a plot file')
      await rail('Look up a plot', '/lookup', 'Look up a plot')
    }

    /* The map is back, with the outline drawn before leaving, which the lookup still holds. */
    await page.wait('document.querySelector("[data-plot-map] canvas")', { timeout: 20_000 })
    await new Promise((resolve) => setTimeout(resolve, 2000))
    assert.ok(await page.run(`document.body.innerText.includes('Boundary ready')`), 'the lookup still holds the boundary')
    const back = await pixel(edge)
    assert.ok(near(back, outlined), `the outline is on the map again: ${outlined} before leaving, ${back} after`)

    /* Each drawing tool can be picked on it. */
    for (const name of ['Drop a circle', 'Move or reshape', 'Draw an outline']) {
      await page.run(`document.querySelector('[aria-label=${JSON.stringify(name)}]').click()`)
      await new Promise((resolve) => setTimeout(resolve, 300))
    }

    const errors = [...(await page.run('window.__errors')), ...logged].filter((e) => !KNOWN.test(e))
    assert.deepEqual(errors, [], 'nothing the page logged as an error')
    console.log('ok: the lookup comes back after the rail, twice, with its drawn outline, and its drawing tools answer')
  }, { port: PORTS.chrome })
}, { port: PORTS.server })

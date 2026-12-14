/**
 * PURPOSE
 *
 *   Checks in a real browser that each palette, saved or not, paints the page and sidebar as
 *   designed in light and dark modes, and that the words on them stay readable.
 *
 * SUMMARY
 *
 *   - Picks each palette in Settings and reads the colours the browser really painted; one reload
 *     proves a saved pick survives.
 *   - Also runs with storage blocked, where the pick lasts only for the visit.
 *   - Not part of npm test: run it against a production build. Pass a folder to keep screenshots.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   contrast
 *     From ./colour.mjs, the same maths ./contrast.test.mjs uses on the stylesheets.
 *
 * → ../src/app/palettes.css, ../src/components/PaletteChoices.tsx, ./contrast.test.mjs
 */
import assert from 'node:assert/strict'
import path from 'node:path'
import { contrast } from './colour.mjs'
import { withChrome, withServer, WATCH_ERRORS } from './shoot.mjs'

const shots = process.argv[2]
const options = {
  moss: { light: ['#f8f9f6', '#eef2ec'], dark: ['#1e2220', '#171a18'] },
  eucalyptus: { light: ['#eae8dd', '#a6b9a9'], dark: ['#262b28', '#42584d'] },
  pine: { light: ['#e7e6dc', '#314a42'], dark: ['#303230', '#172f2a'] },
  fog: { light: ['#d9dcd9', '#f1f0ea'], dark: ['#262b2b', '#414947'] },
}

function samplePage() {
  const context = document.createElement('canvas').getContext('2d')
  const read = (selector, property) => {
    context.fillStyle = getComputedStyle(document.querySelector(selector))[property]
    return context.fillStyle
  }
  const probe = document.createElement('i')
  document.body.append(probe)
  const tokens = {}
  for (const token of ['ink', 'body', 'muted', 'faint', 'accent', 'error', 'confirm', 'result-green', 'result-red',
    'canvas', 'surface', 'raised', 'overlay', 'outline', 'gradient-from', 'gradient-to', 'on-gradient']) {
    probe.style.color = `var(--color-${token})`
    context.fillStyle = getComputedStyle(probe).color
    tokens[token] = context.fillStyle
  }
  const selectedStops = ["--knob-from", "--knob-mid", "--knob-to"].map(name => { probe.style.color = `var(${name})`; context.fillStyle = getComputedStyle(probe).color; return context.fillStyle })
  probe.remove()
  return {
    tokens, selectedStops,
    canvas: read('[data-pane]', 'backgroundColor'),
    rail: read('[data-rail]', 'backgroundColor'),
    text: read('[data-rail] a[href="/lookup"]', 'color'),
    muted: read('[data-rail] p', 'color'),
    selected: read('[data-rail] a[aria-current="page"]', 'backgroundColor'),
    selectedText: read('[data-rail] a[aria-current="page"]', 'color'),
  }
}

async function exercise(base, page) {
  await page.onNewDocument(WATCH_ERRORS)
  await page.go(`${base}/settings`)
  const select = async key => {
    await page.run(`localStorage.${key === 'moss' ? "removeItem('eudr:palette')" : `setItem('eudr:palette', '${key}')`}`)
    await page.go(`${base}/settings`)
  }
  const chooseMode = name => page.run(`[...document.querySelectorAll('[aria-label="Display mode"] button')].find(b => b.getAttribute('aria-label') === '${name}').click()`)
  const assertChoice = async (key) => page.wait(`!document.querySelector('.palette-choices') && (document.documentElement.dataset.palette || 'moss') === '${key}'`)
  await assertChoice('moss')
  for (const [palette, modes] of Object.entries(options)) {
    await select(palette)
    for (const [mode, [background, rail]] of Object.entries(modes)) {
      await chooseMode(mode === 'light' ? 'Light' : 'Dark')
      await page.wait(`document.documentElement.dataset.theme === '${mode}'`)
      await page.run(`new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)))`)
      await page.run(`Promise.allSettled(document.querySelector('[data-rail]').getAnimations({subtree: true}).map(a => a.finished))`)
      const rendered = await page.run(`(${samplePage})()`)
      assert.equal(rendered.canvas, background, palette + ' ' + mode + ' canvas')
      assert.equal(rendered.rail, rail, palette + ' ' + mode + ' navigation')
      for (const word of [rendered.text, rendered.muted]) assert.ok(contrast(word, rail) >= 4.5, `${palette} ${mode} rail text ${word}`)
      for (const fill of palette === 'moss' ? rendered.selectedStops : [rendered.selected]) assert.ok(contrast(fill, rendered.selectedText) >= 4.5, `${palette} ${mode} selected link`)
      const t = rendered.tokens
      for (const layer of ['surface', 'raised', 'overlay', 'canvas']) {
        for (const words of ['ink', 'body', 'muted', 'faint', 'accent', 'error', 'confirm', 'result-green', 'result-red']) {
          assert.ok(contrast(t[words], t[layer]) >= 4.5, `${palette} ${mode} ${words} ${t[words]} words on ${layer} ${t[layer]}`)
        }
        assert.ok(contrast(t.outline, t[layer]) >= 3, `${palette} ${mode} outline on ${layer}`)
      }
      for (const stop of ['gradient-from', 'gradient-to']) assert.ok(contrast(t['on-gradient'], t[stop]) >= 4.5, `${palette} ${mode} primary action`)
    }
  }
  await page.wait('!document.documentElement.dataset.motion')
  if (shots) await page.shot(path.join(shots, 'settings-desktop.png'))
  await page.go(`${base}/settings`)
  await assertChoice('fog')
  assert.equal(await page.run('document.documentElement.dataset.theme'), 'dark')
  await chooseMode('System')
  await page.wait('!document.documentElement.dataset.theme')
  await page.theme('light')
  assert.equal((await page.run(`(${samplePage})()`)).canvas, options.fog.light[0])
  await page.theme('dark')
  assert.equal((await page.run(`(${samplePage})()`)).canvas, options.fog.dark[0])
  await page.resize(390, 844)
  await select('moss')
  await assertChoice('moss')
  assert.equal(await page.run("localStorage.getItem('eudr:palette')"), null)
  assert.equal(await page.run(`!!document.querySelector('.palette-choices')`), false)
  if (shots) await page.shot(path.join(shots, 'settings-mobile.png'))
  await page.run("localStorage.setItem('eudr:palette', 'old-or-unknown')")
  await page.go(`${base}/settings`)
  await assertChoice('moss')
  await page.onNewDocument(`Object.defineProperty(window, 'localStorage', { get() { throw new Error('Storage is disabled') } })`)
  await page.go(`${base}/settings`)
  await assertChoice('moss')
  assert.deepEqual(await page.run('window.__errors'), [])
}

await withServer(base => withChrome(page => exercise(base, page), { port: 9741, width: 1440, height: 900 }), { port: 3741 })
console.log('Verified all eight palettes/modes, navigation contrast, persistence, system appearance, hidden palette choices and disabled storage.')

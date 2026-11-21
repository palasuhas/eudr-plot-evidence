/**
 * PURPOSE
 *
 *   Plan 4 is finished when a person can do everything Deforest Lens offers on a real Vercel deployment, not
 *   only on a developer's machine. This walks that whole path once, as a person would, in a sealed
 *   headless Chrome: make an account, draw and save a plot, check and correct an EU file, use each
 *   AI helper, print a sheet, then delete the account.
 *
 * SUMMARY
 *
 *   - Run: node --conditions=react-server --import ./scripts/bundler-resolve.mjs --env-file=.env.local
 *     scripts/preview-browser.mjs https://<preview>.vercel.app
 *     with VERCEL_AUTOMATION_BYPASS_SECRET in .env.local, as for ./lookup-browser.mjs.
 *   - A country's page opened (plan 3, task 11), then, signed out, the AI buttons say they need an
 *     account.
 *   - Then a throwaway account: a square drawn in the Amazon, looked up, saved, looked up again
 *     (two dated results), its first result's plot file downloaded and its evidence sheet printed,
 *     and "Sum up in words" with its label. On the file check: a broken EU example file shows its
 *     errors, "Explain in plain words" with its label, a corrected file downloaded, a CSV read
 *     with the AI's column suggestion, and every plot in the many-farmers file looked up.
 *   - The account is deleted through the account page; its session, its plot and its sign-in are
 *     then refused.
 *   - The four safety headers and a fresh script nonce on each page load; /api/health answers.
 *   - Fails on any step, and on any script error or refused script.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Nothing but the browser
 *     The preview's database and bucket are the dev project's `preview` branch, which this machine
 *     holds no string for, so every step goes through the pages and routes, and clean-up is the
 *     account page's own delete. A run that stops part-way deletes its account through Better Auth's
 *     route with the run's password, and names it if even that fails.
 *   The AI
 *     About three OpenRouter calls a run. A refused AI answer (it wrote a digit, a number word or a
 *     verdict word) fails the run: the label is what is being checked. The explanation is asked
 *     for on ./ai-browser.mjs's file, since the broken EU example's country fault is refused about
 *     one time in three (plan 4, Q22).
 *   Not here
 *     The rate limits are ./rate-limit-check.mjs's; plan 3's lookups are ./plot-browser.mjs,
 *     ./lookup-browser.mjs and ./country-browser.mjs, each run against the same address.
 *
 * → ./shoot.mjs, ./saved-plots-browser.mjs, ./ai-browser.mjs, ./file-check-browser.mjs
 * → ./plot-queue-browser.mjs, ./account-browser.mjs, ./map-browser.mjs
 * → ../docs/plans/4-finish/finish-tasks.md
 */
import assert from 'node:assert/strict'
import { randomBytes, randomUUID } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { withChrome, WATCH_ERRORS } from './shoot.mjs'

const { AI_LABEL, EVIDENCE_LABEL } = await import('@/lib/wording')

const target = process.argv[2]?.replace(/\/$/, '')
const bypass = process.env.VERCEL_AUTOMATION_BYPASS_SECRET
/* The secret goes only to a Vercel preview over https, or to a build on this machine (DEP4-1). */
const allowed = (address) => {
  if (!address || !URL.canParse(address)) return false
  const { protocol, hostname } = new URL(address)
  return (protocol === 'https:' && hostname.endsWith('.vercel.app')) || (protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(hostname))
}
if (!allowed(target) || !bypass) {
  console.error('usage: node … scripts/preview-browser.mjs https://<preview>.vercel.app, with VERCEL_AUTOMATION_BYPASS_SECRET set')
  process.exit(1)
}
const PORT = 9391
const email = `preview-${randomUUID()}@example.invalid`
const password = randomBytes(18).toString('base64')

/* About 600 m by 600 m in Rondônia, where the Amazon has been cleared since 2020. */
const AMAZON = { type: 'Polygon', coordinates: [[[-63.003, -9.903], [-62.997, -9.903], [-62.997, -9.897], [-63.003, -9.897], [-63.003, -9.903]]] }
const manyFarmers = readFileSync(new URL('fixtures/eu/many-producers.geojson', import.meta.url), 'utf8')
const brokenEu = JSON.parse(manyFarmers)
brokenEu.features[0].properties.ProducerCountry = 'ao' // fixable: written as AO
brokenEu.features[1].geometry.coordinates[0][2][1] = 112
/* ./ai-browser.mjs's file: an open outline and an area written as text, each explained without a
 * number word every time it was measured on 2026-11-18 (Q22). */
const EXPLAINABLE = JSON.stringify({
  type: 'Feature',
  properties: { ProducerCountry: 'BR', Area: '3.5' },
  geometry: { type: 'Polygon', coordinates: [[[-63.0, -9.9], [-62.995, -9.9], [-62.995, -9.895], [-63.0, -9.895]]] },
})
const MESSY = ['Längengrad;Breitengrad;Fläche (ha);Betrieb', '-4,123456;5,123456;2,5;"Hof; Nord"', '-5,1;6,2;1;Hof Süd', '-5,4;6,4;3;Hof West'].join('\n')

const setText = (selector, text) => `(() => {
  const box = document.querySelector(${JSON.stringify(selector)})
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(box, ${JSON.stringify(text)})
  box.dispatchEvent(new Event('input', { bubbles: true }))
})()`
const submitCheck = `setTimeout(() => document.querySelector('textarea[name=file-check]').form.querySelector('button[type=submit]').click(), 50)`
const railAccount = '(document.querySelector("[data-rail] [data-account]")?.textContent ?? "")'
const lookUp = `[...document.querySelectorAll('button')].find((b) => b.offsetParent && b.innerText.trim() === 'Look up')`
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const ok = (line) => console.log(`ok   ${line}`)

/* Presses an AI button and requires its labelled text, not a refusal. */
async function askAi(page, job) {
  await page.wait(`!!document.querySelector("[data-ai=${job}] button")`, { timeout: 20_000 })
  await page.run(`document.querySelector("[data-ai=${job}] button").click()`)
  await page.wait(`!!document.querySelector("[data-ai=${job}] [data-ai-text], [data-ai=${job}] [role=alert]")`, { timeout: 45_000 })
  const refused = await page.run(`document.querySelector("[data-ai=${job}] [role=alert]")?.textContent ?? null`)
  assert.equal(refused, null, `${job}: the AI's answer was refused or failed: ${refused}`)
  const text = await page.run(`document.querySelector("[data-ai=${job}] [data-ai-text]").innerText`)
  assert.ok(text.startsWith(AI_LABEL), `${job}: the answer carries no "${AI_LABEL}" label`)
  return text
}

async function headersAndHealth() {
  const get = (path) => fetch(`${target}${path}`, { headers: { 'x-vercel-protection-bypass': bypass } })
  const [one, two] = [await get('/'), await get('/')]
  const expected = {
    'x-frame-options': 'DENY',
    'x-content-type-options': 'nosniff',
    'referrer-policy': 'strict-origin-when-cross-origin',
    'permissions-policy': 'camera=(), microphone=(), geolocation=()',
  }
  for (const [name, value] of Object.entries(expected)) assert.equal(one.headers.get(name), value, `${name} on the preview`)
  const nonce = (r) => r.headers.get('content-security-policy')?.match(/'nonce-([^']+)'/)?.[1]
  assert.ok(nonce(one) && nonce(two) && nonce(one) !== nonce(two), 'each page load carries a fresh script nonce')
  assert.equal(one.headers.get('x-powered-by'), null, 'a response names the framework')
  ok('the four safety headers are served, with a fresh script nonce on each load and no X-Powered-By')
  const health = await get('/api/health')
  assert.equal(health.status, 200, `/api/health answered ${health.status}`)
  ok('/api/health answers 200')
}

let deleted = false
let signedUp = false
try {
  console.log(`against ${target}, with the bypass header`)
  await headersAndHealth()

  await withChrome(async (page) => {
    await page.cdp('Network.enable')
    await page.cdp('Network.setExtraHTTPHeaders', { headers: { 'x-vercel-protection-bypass': bypass, 'x-vercel-set-bypass-cookie': 'true' } })
    await page.onNewDocument(WATCH_ERRORS)
    /* Each page load starts its own error list, so each is kept before the next load. */
    const errors = []
    const go = async (url) => {
      errors.push(...((await page.run('window.__errors ?? []')) ?? []))
      await page.go(url)
    }

    // Plan 3, task 11: a country, its two tables each with its source and the background labelled.
    // The country way left the lookup page (owner, 2026-11-21): a country's own page draws the same result.
    await go(`${target}/countries/CIV`)
    await page.wait('document.querySelector("[data-country] [data-table=hansen] table")', { timeout: 30_000 })
    assert.ok(await page.run(`['tmf', 'hansen'].every((t) => !!document.querySelector('[data-table=' + t + '] [data-source]'))
      && document.querySelector('[data-country] > h2')?.textContent === 'Background for the country' && !!document.querySelector('[data-background] [data-source]')`), 'a country table has no source, or the background is unlabelled')
    ok("Côte d'Ivoire's country page: both tables carry their source; the EU's class is labelled background")

    // Signed out, the AI buttons say they need an account.
    await go(`${target}/check`)
    await page.run(setText('textarea[name=file-check]', JSON.stringify(brokenEu)))
    await page.run(submitCheck)
    await page.wait('!!document.querySelector("[data-ai=explain]")', { timeout: 20_000 })
    assert.equal(await page.run('document.querySelector("[data-ai=explain]").dataset.aiState'), 'signed-out')
    assert.ok((await page.run('document.querySelector("[data-ai=explain]").textContent')).includes('needs an account'))
    ok('signed out, "Explain in plain words" says it needs an account')

    await go(`${target}/sign-up`)
    await page.run(`(() => { const f = document.querySelector('[data-account-form]');
      f.email.value = ${JSON.stringify(email)}; f.password.value = ${JSON.stringify(password)};
      f.querySelector('button[type=submit]').click() })()`)
    await page.wait(`${railAccount}.includes(${JSON.stringify(email)})`, { timeout: 20_000 })
    signedUp = true
    ok(`signed up a throwaway account (${email})`)
    try {

    // Draw a square in the Amazon: a pasted outline moves the map there, then the corners are clicked.
    await go(`${target}/lookup`)
    // The outline is pasted under File upload; Draw on map then opens the map, still showing it.
    await page.run(`document.querySelector('input[name=way][value=file]')?.click()`)
    await page.wait(`document.querySelector('form[data-intake=file] textarea[name=geojson]')`)
    await page.run(setText('textarea[name=geojson]', JSON.stringify(AMAZON)))
    await page.run(`document.querySelector('input[name=way][value=draw]')?.click()`)
    await page.wait(`document.querySelector('[data-plot-map] canvas')`, { timeout: 30_000 })
    await sleep(3000)
    await page.run(`document.querySelector('[data-plot-map]').scrollIntoView({ block: 'center' })`)
    await sleep(300)
    const box = await page.run(`(() => { const r = document.querySelector('[data-plot-map] canvas').getBoundingClientRect(); return { x: r.x, y: r.y, width: r.width, height: r.height } })()`)
    const [cx, cy] = [box.x + box.width / 2, box.y + box.height / 2]
    for (const [dx, dy] of [[-40, -40], [40, -40], [40, 40], [-40, 40], [-40, -40]]) {
      const at = { x: cx + dx, y: cy + dy, button: 'left', clickCount: 1 }
      await page.cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at.x, y: at.y })
      await sleep(80)
      await page.cdp('Input.dispatchMouseEvent', { type: 'mousePressed', ...at })
      await page.cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', ...at })
      await sleep(250)
    }
    await page.wait(`!${lookUp}.disabled`, { timeout: 5000 })
    await page.run(`${lookUp}.click()`)
    await page.wait(`!!document.querySelector('[data-plot-answer] [data-line=hansen]') || !!document.querySelector('[role=alert]')`, { timeout: 60_000 })
    const lines = await page.run(`({
      alert: document.querySelector('[role=alert]')?.innerText ?? null,
      gfc2020: document.querySelector('[data-plot-answer] [data-line=gfc2020]')?.innerText ?? '',
      hansen: document.querySelector('[data-plot-answer] [data-line=hansen]')?.innerText ?? '',
    })`)
    assert.equal(lines.alert, null, `the drawn plot: the page showed "${lines.alert}"`)
    for (const [line, map] of [['gfc2020', /GFC2020/], ['hansen', /Global Forest Change/]]) {
      assert.match(lines[line], map, `the drawn plot: ${line} does not name its map`)
      assert.ok(lines[line].toUpperCase().includes(EVIDENCE_LABEL.toUpperCase()), `the drawn plot: ${line} has no evidence label`)
    }
    ok('a square drawn in the Amazon is looked up; both map lines name their map and carry the label')

    await page.wait('!!document.querySelector("[data-save-plot=form]")', { timeout: 20_000 })
    await page.run(`(() => { const f = document.querySelector('[data-save-plot=form]');
      f.querySelector('input[name=plot-name]').value = 'Preview check plot';
      f.querySelector('button[type=submit]').click() })()`)
    await page.wait('!!document.querySelector("[data-save-plot=saved]")', { timeout: 60_000 })
    const link = await page.run('document.querySelector("[data-save-plot=saved] a").getAttribute("href")')
    assert.match(link, /^\/plots\/[0-9a-f-]{36}$/)
    ok('saved under a name')

    await go(`${target}${link}`)
    await page.wait('!!document.querySelector("[data-saved-result]") && !!document.querySelector("[data-plot-answer]")')
    const firstResult = await page.run('document.querySelector("[data-saved-result]").dataset.savedResult')
    await page.run('document.querySelector("[data-look-up-again]").click()')
    await page.wait('document.querySelectorAll("[data-result-link]").length === 2', { timeout: 60_000 })
    const dates = await page.run('[...document.querySelectorAll("[data-result-link]")].map((a) => a.textContent)')
    ok(`looked up again: two dated results (${dates.join(', ')})`)
    await page.wait(`document.querySelector("[data-saved-result]")?.dataset.savedResult !== ${JSON.stringify(firstResult)}`, { timeout: 20_000 })
    assert.equal(await page.run('document.querySelector("[data-result-file]")?.dataset.resultFile ?? null'), 'none', 'the later lookup offers a plot file')
    ok('the later result says its plot file is Not available (DR3-6)')

    await go(`${target}${link}?result=${firstResult}`)
    await page.wait('!!document.querySelector("a[data-result-file]")')
    const file = await page.run(`(async () => {
      const r = await fetch(document.querySelector("a[data-result-file]").getAttribute("href"))
      return { status: r.status, disposition: r.headers.get('content-disposition'), text: await r.text() }
    })()`)
    assert.equal(file.status, 200, `the plot file download answered ${file.status}`)
    assert.match(file.disposition ?? '', /attachment/)
    assert.ok(file.text.includes('coordinates'), 'the plot file holds no outline')
    ok('the first result\'s plot file downloads as an attachment, holding the drawn outline')

    await page.run(`window.print = () => { window.__printed = true }; document.querySelector('[data-print-sheet]').click()`)
    assert.ok(await page.run('window.__printed === true && !!document.querySelector("[data-plot-answer][data-print-target]")'), 'the evidence sheet did not print')
    ok('"Print evidence sheet" prints the saved result')

    const summary = await askAi(page, 'summary')
    ok(`"Sum up in words" answers with its label: ${summary.replace(/\s+/g, ' ').slice(0, 140)}…`)

    // The file check, signed in.
    await go(`${target}/check`)
    await page.run(setText('textarea[name=file-check]', JSON.stringify(brokenEu)))
    await page.run(submitCheck)
    await page.wait('document.querySelectorAll("[data-plot-check]").length === 2', { timeout: 20_000 })
    const faults = await page.run('[...document.querySelectorAll("[data-plot-check] [data-fault]")].map((f) => f.dataset.fault)')
    assert.deepEqual(faults, ['producer-country-not-iso2', 'coordinate-out-of-range'])
    ok(`a broken EU example file shows its errors (${faults.join(', ')})`)

    await page.wait('!!document.querySelector("[data-correction]")')
    await page.run(`(() => {
      URL.createObjectURL = (blob) => { window.__download = blob; return 'blob:held' }
      URL.revokeObjectURL = () => {}
      document.querySelector('[data-correction]').click()
    })()`)
    await page.wait(`!document.querySelector('[data-corrections] button').disabled`)
    await page.run(`document.querySelector('[data-corrections] button').click()`)
    const corrected = JSON.parse(await page.run('window.__download.text()'))
    assert.equal(corrected.features[0].properties.ProducerCountry, 'AO')
    ok('a corrected file downloads with the ticked change')

    // Explained on ./ai-browser.mjs's file: this file's country fault is often refused (Q22).
    await page.run(`document.querySelector('[data-file-section]').open = true`)
    await page.run(setText('textarea[name=file-check]', EXPLAINABLE))
    await page.run(submitCheck)
    await page.wait(`[...document.querySelectorAll("[data-fault]")].some((f) => f.dataset.fault === "polygon-not-closed")`, { timeout: 20_000 })
    const explained = await askAi(page, 'explain')
    ok(`"Explain in plain words" answers with its label: ${explained.replace(/\s+/g, ' ').slice(0, 140)}…`)

    await page.run(`document.querySelector('[data-file-section]').open = true`)
    await page.run(setText('textarea[name=file-check]', MESSY))
    await page.run(submitCheck)
    const columns = await askAi(page, 'columns')
    const picked = await page.run('["latitude","longitude","area","name"].map(r => document.querySelector("select[name=column-" + r + "]").value).join(",")')
    assert.notEqual(picked, ',,,', 'the AI\'s suggestion filled in no column')
    ok(`a CSV is read with the AI's column suggestion, labelled (${picked}): ${columns.replace(/\s+/g, ' ').slice(0, 100)}…`)

    await page.run(`document.querySelector('[data-file-section]').open = true`)
    await page.run(setText('textarea[name=file-check]', manyFarmers))
    await page.run(submitCheck)
    await page.wait('!!document.querySelector("[data-queue-start]")', { timeout: 20_000 })
    await page.run('document.querySelector("[data-queue-start]").click()')
    await page.wait('document.querySelectorAll("[data-queue-row=waiting]").length === 0 && !document.querySelector("[data-queue-stop]")', { timeout: 120_000 })
    const rows = await page.run('[...document.querySelectorAll("[data-queue-row]")].map((r) => r.dataset.queueRow)')
    assert.equal(rows.length, 4)
    assert.ok(rows.every((r) => ['answered', 'refused'].includes(r)), `a row ended unanswered: ${rows}`)
    ok(`every plot in the many-farmers file looked up (${rows.join(', ')})`)

    // Delete the account, then its session, its plot and its sign-in are refused.
    const cookies = (await page.cdp('Network.getCookies', { urls: [target] })).cookies
    const session = cookies.filter((c) => !c.name.includes('vercel')).map((c) => `${c.name}=${c.value}`).join('; ')
    await go(`${target}/account`)
    await page.run(`(() => { const f = document.querySelector('[data-delete-account]');
      f.password.value = ${JSON.stringify(password)}; f.querySelector('button[type=submit]').click() })()`)
    // It asks first, in the app's own dialog (plan 5, task 6); the second button deletes.
    await page.wait('!!document.querySelector("[data-confirm][open]")')
    await page.run('document.querySelector("[data-confirm-yes]").click()')
    await page.wait(`location.pathname === "/lookup" && ${railAccount}.includes("Sign in")`, { timeout: 20_000 })
    deleted = true
    const after = await fetch(`${target}${link}`.replace('/plots/', '/api/plots/') + `?result=${firstResult}`, {
      headers: { cookie: session, 'x-vercel-protection-bypass': bypass },
    })
    assert.equal(after.status, 401, `the deleted account's plot file answered ${after.status}`)
    const signIn = await fetch(`${target}/api/auth/sign-in/email`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: target, 'x-vercel-protection-bypass': bypass },
      body: JSON.stringify({ email, password }),
    })
    assert.notEqual(signIn.status, 200, 'the deleted account can still sign in')
    await go(`${target}/plots`)
    assert.equal(await page.run('document.querySelector("[data-plots]")?.dataset.plots'), 'signed-out')
    ok(`the account is deleted: its old session gets 401 for its plot file, its sign-in is refused (${signIn.status})`)

    assert.deepEqual([...errors, ...(await page.run('window.__errors'))], [], 'script errors or refused scripts')
    ok('no script error and no refused script')
    } catch (error) {
      // A run that stops part-way deletes its own account, as a person would, with its password.
      if (!deleted) {
        const cookies = (await page.cdp('Network.getCookies', { urls: [target] })).cookies
        const response = await fetch(`${target}/api/auth/delete-user`, {
          method: 'POST',
          headers: { 'content-type': 'application/json', origin: target, 'x-vercel-protection-bypass': bypass,
            cookie: cookies.map((c) => `${c.name}=${c.value}`).join('; ') },
          body: JSON.stringify({ password }),
        }).catch(() => null)
        deleted = response?.status === 200
        console.log(`${deleted ? 'ok  ' : 'FAIL'} the throwaway account is deleted after the stop (${response?.status ?? 'no answer'})`)
      }
      throw error
    }
  }, { port: PORT })
} catch (error) {
  if (signedUp && !deleted) console.error(`FAIL the throwaway account ${email} may be left on the preview's database; delete it by hand`)
  throw error
}

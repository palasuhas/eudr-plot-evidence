/**
 * PURPOSE
 *
 *   The script policy only protects anyone if a real browser enforces it the way we think. This
 *   serves the production build, opens it in a sealed headless Chrome, and shows a script without
 *   the page's secret value refused while one with it runs.
 *
 * SUMMARY
 *
 *   - Run after `npm run build`: node scripts/csp-browser.mjs
 *   - Two requests for the entry page each carry a policy, with different nonces.
 *   - Every script tag the server sends carries that request's nonce.
 *   - The four safety headers from next.config.ts arrive on a served response.
 *   - The page loads with no policy violation, so Next's own scripts are allowed.
 *   - On every page in the rail, an inline script without the nonce is refused; the same script
 *     with it runs (review P5S-opt).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Not in `npm test`: it needs a build and Chrome. It uses scripts/shoot.mjs, the project's
 *   sealed headless instance: its own profile and debugging port, torn down by process id.
 *   PORTS
 *     Chosen for this check so it never meets another run; shoot.mjs refuses a port in use.
 *   WATCH_ERRORS
 *     shoot.mjs's shared watcher, run from the first line of every document: a refused script
 *     shows as "refused: script-src-elem", and an error the page throws fails the check too.
 *   relay
 *     Code run through DevTools is exempt from the policy, so the two test scripts are written
 *     into the page's HTML by a pass-through server that keeps the app's own policy header.
 *
 * → ../src/proxy.ts
 * → ./shoot.mjs
 * → ../docs/decisions/process.md#a-sealed-headless-instance-needs-no-asking
 */
import assert from 'node:assert/strict'
import { createServer } from 'node:http'
import { withServer, withChrome, WATCH_ERRORS } from './shoot.mjs'

const PORTS = { server: 3147, relay: 3148, chrome: 9347 }

/* Every page the rail links to, so a page added later is held to the policy too. */
const PAGES = ['/', '/lookup', '/check', '/countries', '/countries/GHA', '/method', '/next-steps', '/about']

const nonceOf = (csp) => csp?.match(/'nonce-([^']+)'/)?.[1]

await withServer(
  async (base) => {
    const first = await fetch(`${base}/`)
    const second = await fetch(`${base}/`)
    const [a, b] = [first, second].map((r) => nonceOf(r.headers.get('content-security-policy')))
    assert.ok(a && b, 'a page response carries no script policy with a nonce')
    assert.notEqual(a, b, 'two requests got the same nonce')
    console.log('ok   two requests, two different nonces')

    for (const [key, value] of Object.entries({
      'x-frame-options': 'DENY',
      'x-content-type-options': 'nosniff',
      'referrer-policy': 'strict-origin-when-cross-origin',
      'permissions-policy': 'camera=(), microphone=(), geolocation=()',
    })) {
      assert.equal(first.headers.get(key), value, `${key} is not served as set in next.config.ts`)
    }
    assert.equal(first.headers.get('x-powered-by'), null, 'the response names the framework')
    console.log('ok   the four safety headers are served, and no X-Powered-By')

    const html = await first.text()
    const scripts = html.match(/<script\b[^>]*>/g) ?? []
    assert.ok(scripts.length > 0, 'the page sent no script tags')
    const unstamped = scripts.filter((tag) => !tag.includes(`nonce="${a}"`))
    assert.deepEqual(unstamped, [], 'script tags without the request nonce')
    console.log(`ok   all ${scripts.length} script tags carry the request's nonce`)

    /* DevTools-run code is exempt from the policy, so the two test scripts go into the HTML
     * itself, through a relay that passes everything else through untouched. */
    const relay = createServer(async (request, response) => {
      const upstream = await fetch(`${base}${request.url}`)
      const headers = Object.fromEntries(upstream.headers)
      delete headers['content-encoding']
      delete headers['content-length']
      let body = Buffer.from(await upstream.arrayBuffer())
      if (PAGES.includes(request.url)) {
        const nonce = nonceOf(headers['content-security-policy'])
        body = Buffer.from(
          body
            .toString('utf8')
            .replace(
              '</head>',
              `<script nonce="${nonce}">window.__with=true</script><script>window.__without=true</script></head>`,
            ),
        )
      }
      response.writeHead(upstream.status, headers).end(body)
    })
    await new Promise((resolve, reject) => {
      relay.once('error', reject)
      relay.listen(PORTS.relay, '127.0.0.1', resolve)
    })

    try {
      await withChrome(
        async (page) => {
          await page.onNewDocument(WATCH_ERRORS)
          for (const address of PAGES) {
            await page.go(`${base}${address}`)
            assert.deepEqual(await page.run('window.__errors'), [], `${address}: the page load broke the policy or threw`)
            console.log(`ok   ${address}: the page loads with no policy violation`)

            await page.go(`http://127.0.0.1:${PORTS.relay}${address}`)
            assert.equal(await page.run('window.__with === true'), true, `${address}: the script with the nonce did not run`)
            assert.equal(await page.run('window.__without === undefined'), true, `${address}: the script without the nonce ran`)
            assert.deepEqual(await page.run('window.__errors'), ['refused: script-src-elem'], `${address}: not exactly one script refused`)
            console.log(`ok   ${address}: an inline script without the nonce is refused; the same script with it runs`)
          }
        },
        { port: PORTS.chrome },
      )
    } finally {
      relay.close()
    }
  },
  { port: PORTS.server },
)

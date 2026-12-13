/**
 * PURPOSE
 *
 *   A country page for a code that names no country must answer "page not found" with a real
 *   404, so search engines and uptime checks are not told the page exists. The page itself can
 *   no longer do that, so the proxy does. This makes sure it keeps doing it, and only for codes
 *   that really are unknown.
 *
 * SUMMARY
 *
 *   - An unknown code is sent to the not-found page; a known code, a name and an accented name
 *     go through untouched.
 *   - An escaped `+` or `/` is judged as the page will see it, so it is refused here too.
 *   - Every answer, refused or not, carries the script policy.
 *   - The design reference page is sent to the not-found page on the public site, and goes
 *     through on a preview link and on a laptop (plan 14, DS-Q9).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Calls proxy() directly with NextRequest and reads the answer with Next's own testing helpers
 *   (proxy.md, "Unit testing"). Whether the rewrite target really renders a 404 needs a running
 *   server; it was checked on `next start` in review PR31-L4. For the design page,
 *   ./design-page-browser.mjs checks it on `next start`.
 *
 * → ../src/proxy.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { AsyncLocalStorage } from 'node:async_hooks'

/* Next's server sets this global before any of its code runs; a bare node test has to do it
 * itself, before next/server loads, so the imports below are dynamic. */
globalThis.AsyncLocalStorage = AsyncLocalStorage
const { NextRequest } = await import('next/server')
const { getRewrittenUrl, isRewrite } = await import('next/experimental/testing/server')
const { proxy } = await import('@/proxy')

const call = (path) => proxy(new NextRequest(`http://localhost${path}`))

test('an unknown country code is sent to the not-found page, a known one goes through', () => {
  for (const path of ['/countries/ZZZ', '/countries/GH%2BA', '/countries/GHA%2F']) {
    const response = call(path)
    assert.ok(isRewrite(response), path)
    assert.equal(new URL(getRewrittenUrl(response)).pathname, '/countries/-/not-found', path)
    assert.ok(response.headers.get('Content-Security-Policy'), path)
  }
  for (const path of ['/countries/GHA', '/countries/ghana', "/countries/C%C3%B4te%20d'Ivoire", '/countries', '/countries/GHA/extra']) {
    const response = call(path)
    assert.equal(isRewrite(response), false, path)
    assert.ok(response.headers.get('Content-Security-Policy'), path)
  }
})

test('the design page is hidden on the public site, beside it showing on a preview and a laptop', () => {
  const before = process.env.VERCEL_ENV
  try {
    process.env.VERCEL_ENV = 'production'
    for (const path of ['/design', '/design/', '/design/anything']) {
      const response = call(path)
      assert.ok(isRewrite(response), path)
      assert.equal(new URL(getRewrittenUrl(response)).pathname, '/-/not-found', path)
      assert.ok(response.headers.get('Content-Security-Policy'), path)
    }
    for (const path of ['/designs', '/method', '/']) assert.equal(isRewrite(call(path)), false, path)
    for (const env of ['preview', 'development', undefined]) {
      if (env === undefined) delete process.env.VERCEL_ENV
      else process.env.VERCEL_ENV = env
      assert.equal(isRewrite(call('/design')), false, `VERCEL_ENV=${env}`)
    }
  } finally {
    if (before === undefined) delete process.env.VERCEL_ENV
    else process.env.VERCEL_ENV = before
  }
})

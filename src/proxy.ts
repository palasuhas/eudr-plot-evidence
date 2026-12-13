/**
 * PURPOSE
 *
 *   Tells the browser which scripts each page may run, so a script slipped into a page by some
 *   future bug is refused rather than run. Every page gets a fresh secret value that only the
 *   app's own scripts carry.
 *
 * SUMMARY
 *
 *   - Runs on the server before any page is sent.
 *   - Makes a new nonce for every request and names it in the page's script policy.
 *   - Adapted from Odyss's `src/proxy.ts`, without its sign-in gate: this app has no accounts.
 *   - Answers "page not found" for the design reference page on the public site.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   proxy.ts, not middleware.ts
 *     Next 16 renamed the convention; a `middleware.ts` is never called.
 *     → node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/proxy.md
 *   policy
 *     Next reads the nonce off the request's policy header and stamps its own scripts; the layout
 *     stamps its own from `x-nonce`. Pages must render per request for this, so the root layout
 *     reads the request. `style-src-attr 'unsafe-inline'` because a style attribute runs no code.
 *     No map host joins: the map's background comes through Deforest Lens's own /api/basemap. MapLibre's
 *     worker loads from the app's own static files, and needs `worker-src 'self'` because
 *     'strict-dynamic' makes script-src, which workers fall back to, ignore 'self'.
 *   'unsafe-eval' in development only
 *     React rebuilds error stacks with `eval` under `next dev`.
 *   unknownCountry
 *     /countries/[code] reads its code under Suspense (partialPrefetching), so the page's own
 *     notFound() streams after a 200. An unknown code is rewritten here to a path no page
 *     matches, which Next answers with the not-found page and a real 404. The test is
 *     lib/countries.ts's own index, so it agrees with the page. The code is decoded with
 *     decodeURI, not decodeURIComponent, because Next leaves an escaped `/` or `+` encoded in
 *     params.code too (review PR31-L1). → ../scripts/proxy.test.mjs
 *   hiddenOnLive
 *     The design reference page (app/design) answers 404 on the public site, by the same rewrite
 *     and for the same reason: the page renders under Suspense too (owner, 2026-12-13, plan 14,
 *     DS-Q9). VERCEL_ENV is read on each request, since this file runs on Node. The target sits
 *     outside /design: a target the gate matches again answered 500, not 404, on `next start`.
 *   config.matcher
 *     Skips the build's static files, the icon and the basemap relay's tiles, which run no script.
 *     The relay is skipped so each tile is not a proxy call as well (review DEP-L1); every other
 *     API route keeps the policy, as the pages do.
 *
 * → ../scripts/csp-browser.mjs
 * → ../node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md
 * → ../docs/plans/2-scaffold/scaffold-tasks.md
 */
import { NextResponse, type NextRequest } from 'next/server'
import { isCountry } from '@/lib/countries'

const CSP_HEADER = 'Content-Security-Policy'

function policy(nonce: string) {
  const dev = process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev}`,
    `style-src 'self' 'nonce-${nonce}'`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
    "worker-src 'self'",
    "connect-src 'self'",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join('; ')
}

export function proxy(request: NextRequest) {
  const nonce = btoa(crypto.randomUUID())
  const csp = policy(nonce)
  const headers = new Headers(request.headers)
  headers.set(CSP_HEADER, csp)
  headers.set('x-nonce', nonce)
  const { pathname } = request.nextUrl
  const nowhere = unknownCountry(pathname) ? '/countries/-/not-found' : hiddenOnLive(pathname) ? '/-/not-found' : null
  const response = nowhere
    ? NextResponse.rewrite(new URL(nowhere, request.url), { request: { headers } })
    : NextResponse.next({ request: { headers } })
  response.headers.set(CSP_HEADER, csp)
  return response
}

/** A /countries/<code> address whose code names no country. The page reads its code under
 *  Suspense, so its own notFound() arrives after a 200 has been sent; answering here keeps a 404. */
function unknownCountry(pathname: string) {
  const code = /^\/countries\/([^/]+)\/?$/.exec(pathname)?.[1]
  if (!code) return false
  try {
    return !isCountry(decodeURI(code))
  } catch {
    return false // a malformed escape: left to Next, which refuses it
  }
}

/** The design reference page, on the public site. It is for whoever restyles a screen, so it shows
 *  on a laptop and on Vercel's preview links, where VERCEL_ENV is "preview" or unset (DS-Q9). */
function hiddenOnLive(pathname: string) {
  return process.env.VERCEL_ENV === 'production' && /^\/design(\/|$)/.test(pathname)
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|api/basemap/).*)'],
}

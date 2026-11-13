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
 *     The map's tile hosts join `img-src` and `connect-src` when the map arrives, not before.
 *   'unsafe-eval' in development only
 *     React rebuilds error stacks with `eval` under `next dev`.
 *   config.matcher
 *     Skips the build's static files and the icon, which run no script.
 *
 * → ../scripts/csp-browser.mjs
 * → ../node_modules/next/dist/docs/01-app/02-guides/content-security-policy.md
 * → ../docs/plans/2-scaffold/scaffold-tasks.md
 */
import { NextResponse, type NextRequest } from 'next/server'

const CSP_HEADER = 'Content-Security-Policy'

export function policy(nonce: string) {
  const dev = process.env.NODE_ENV === 'development' ? " 'unsafe-eval'" : ''
  return [
    "default-src 'self'",
    `script-src 'self' 'nonce-${nonce}' 'strict-dynamic'${dev}`,
    `style-src 'self' 'nonce-${nonce}'`,
    "style-src-attr 'unsafe-inline'",
    "img-src 'self' blob: data:",
    "font-src 'self'",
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
  const response = NextResponse.next({ request: { headers } })
  response.headers.set(CSP_HEADER, csp)
  return response
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}

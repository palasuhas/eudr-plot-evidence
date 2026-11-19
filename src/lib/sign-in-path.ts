/**
 * PURPOSE
 *
 *   A person who signs in from My plots, a saved plot or their account page should land back on
 *   that page, not on the lookup page (review PR12-N2). The page they came from travels in the
 *   sign-in address, which anyone can write, so only the few pages a sign-in link is ever built
 *   for are accepted. Anything else, including a link built to send a person to another site after
 *   signing in, lands them on the lookup page.
 *
 * SUMMARY
 *
 *   - ownPath: the page to return to, or the lookup page when the address names anything else.
 *   - accountHref: the sign-in or sign-up address that returns to a given page.
 *   - signInHref: the sign-in address that returns to a given page.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   ownPath: a list of pages, not a list of dangers
 *     The first version parsed the value and refused other origins, and the review found that
 *     "/.//evil.example" came back as "//evil.example", which a browser opens as another site
 *     (PR14-SEC-1). So the answer is now one of four page shapes, rebuilt from a match: the lookup
 *     page, My plots, a saved plot (by its id, with an optional result id) and the account page.
 *     Ids are UUIDs, as the database makes them (db/migrations/0001_first.sql). OWASP's
 *     Unvalidated Redirects cheat sheet recommends exactly this: an allow-list of destinations.
 *   Browser-safe: no `server-only`, because the rail builds signInHref in the browser.
 *
 * → ../app/sign-in/page.tsx, ../app/sign-up/page.tsx, ../components/AccountForm.tsx,
 *   ../components/Rail.tsx
 * → ../../scripts/sign-in-path.test.mjs
 */

const UUID = '[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'
const PAGE = new RegExp(`^(/lookup|/plots|/account|/plots/${UUID}(\\?result=${UUID})?)$`, 'i')

export function ownPath(next: unknown): string {
  return typeof next === 'string' && PAGE.test(next) ? next : '/lookup'
}

export function accountHref(form: '/sign-in' | '/sign-up', path: string): string {
  const back = ownPath(path)
  return back === '/lookup' ? form : `${form}?next=${encodeURIComponent(back)}`
}

export const signInHref = (path: string) => accountHref('/sign-in', path)

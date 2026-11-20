/**
 * PURPOSE
 *
 *   The country overview's heading and Hansen card are the same for every visitor, so they should
 *   show at once. Only the list depends on the search box and the page number. If the whole page
 *   waits for those, Next.js warns that navigating to it cannot be instant. This pins that only the
 *   list waits.
 *
 * SUMMARY
 *
 *   - The page itself does not wait for the address's search and page number.
 *   - The one component that does is drawn inside a Suspense boundary.
 *   - The same holds for each country's own page, whose country code is read there too.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   With cacheComponents on, `await searchParams` outside <Suspense> raises Next's
 *   blocking-prerender-runtime insight ("encountered URL data during prerendering"). The guide's
 *   pattern, node_modules/next/dist/docs/01-app/02-guides/migrating-to-cache-components.md, passes
 *   the promise to a child under <Suspense> and awaits it there. This reads the source, as
 *   shared-pieces.test.mjs does, because the insight shows only in a running dev server.
 *
 *   On /countries/[code] the code is read under Suspense as well, because partialPrefetching is
 *   on. An unknown code is answered with a 404 by src/proxy.ts, using isCountry, whose agreement
 *   with lookupCountry is checked in countries.test.mjs.
 *
 * → ../src/app/countries/page.tsx, ../src/app/countries/[code]/page.tsx, ../src/proxy.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'

const read = (file) => readFileSync(path.resolve(import.meta.dirname, '../src/app', file), 'utf8')
const SOURCE = read('countries/page.tsx')
const DETAIL = read('countries/[code]/page.tsx')

/** The body of `function NAME(` up to the next top-level function, or ''. */
const body = (name, source = SOURCE) => new RegExp(`function ${name}\\(([\\s\\S]*?)(?=\\n(?:export |async )?function |$)`).exec(source)?.[1] ?? ''

test('the page shell does not wait for the address, and the list that does sits under Suspense', () => {
  const page = body('Countries')
  const list = body('Directory')
  assert.ok(page && list, 'both the page and its Directory list are found')
  assert.doesNotMatch(page, /await searchParams/, 'the page itself must not wait for ?q= and ?page=')
  assert.match(list, /await searchParams/, 'the list is the part that reads them')
  assert.match(page, /<Suspense fallback=\{.*\}>\s*<Directory searchParams=\{searchParams\} \/>\s*<\/Suspense>/)
})

test('a country page does not wait for its code or the back link, and the part that does sits under Suspense', () => {
  const page = body('Country', DETAIL)
  const entry = body('Entry', DETAIL)
  assert.ok(page && entry, 'both the page and its Entry are found')
  assert.doesNotMatch(page, /await (params|searchParams)/, 'the page itself must not wait for the address')
  assert.match(entry, /await params/)
  assert.match(entry, /await searchParams/)
  assert.match(page, /<Suspense fallback=\{.*\}>\s*<Entry params=\{params\} searchParams=\{searchParams\} \/>\s*<\/Suspense>/)
})

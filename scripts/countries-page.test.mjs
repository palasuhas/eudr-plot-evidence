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
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   With cacheComponents on, `await searchParams` outside <Suspense> raises Next's
 *   blocking-prerender-runtime insight ("encountered URL data during prerendering"). The guide's
 *   pattern, node_modules/next/dist/docs/01-app/02-guides/migrating-to-cache-components.md, passes
 *   the promise to a child under <Suspense> and awaits it there. This reads the source, as
 *   shared-pieces.test.mjs does, because the insight shows only in a running dev server.
 *
 * → ../src/app/countries/page.tsx
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import path from 'node:path'

const SOURCE = readFileSync(path.resolve(import.meta.dirname, '../src/app/countries/page.tsx'), 'utf8')

/** The body of `function NAME(` up to the next top-level function, or ''. */
const body = (name) => new RegExp(`function ${name}\\(([\\s\\S]*?)(?=\\n(?:export |async )?function |$)`).exec(SOURCE)?.[1] ?? ''

test('the page shell does not wait for the address, and the list that does sits under Suspense', () => {
  const page = body('Countries')
  const list = body('Directory')
  assert.ok(page && list, 'both the page and its Directory list are found')
  assert.doesNotMatch(page, /await searchParams/, 'the page itself must not wait for ?q= and ?page=')
  assert.match(list, /await searchParams/, 'the list is the part that reads them')
  assert.match(page, /<Suspense fallback=\{.*\}>\s*<Directory searchParams=\{searchParams\} \/>\s*<\/Suspense>/)
})

/**
 * PURPOSE
 *   Signing in returns a person to the page they came from (review PR12-N2). That page travels in
 *   the address, which anyone can write, so this check shows that only the pages a sign-in link is
 *   built for are accepted: a link built to send someone to another site after signing in lands
 *   on the lookup page instead, including the "/.//" spelling the review found (PR14-SEC-1).
 * SUMMARY
 *   - This site's own paths come back as they were, query and all: the control for every refusal.
 *   - Another site, in every spelling a browser would follow, comes back as the lookup page.
 *   - The sign-in and sign-up forms come back as the lookup page, so signing in never lands on a form.
 *   - The sign-in link a page builds carries its own path, and none for the lookup page.
 *   - The sign-in and sign-up pages check the path on the server, hand the form only the checked
 *     one, and keep it on the link between the two forms (PR14-2).
 * → ../src/lib/sign-in-path.ts, ../src/components/SignedInOrForm.tsx, ../src/components/AccountForm.tsx
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { accountHref, ownPath, signInHref } from '@/lib/sign-in-path'

const ID = '3f2b8c1e-0000-4000-8000-000000000000'
const RESULT = '9a1c2d3e-0000-4000-8000-000000000001'

test("this site's own paths are returned to: the control", () => {
  assert.equal(ownPath('/plots'), '/plots')
  assert.equal(ownPath(`/plots/${ID}`), `/plots/${ID}`)
  assert.equal(ownPath(`/plots/${ID}?result=${RESULT}`), `/plots/${ID}?result=${RESULT}`)
  assert.equal(ownPath('/account'), '/account')
  assert.equal(ownPath('/settings'), '/settings')
  assert.equal(ownPath('/'), '/lookup')
})

test('another site is refused, beside the same shape of path to this site working', () => {
  for (const foreign of [
    '//evil.example',
    '//evil.example/plots',
    '/\\evil.example',
    '/\t/evil.example',
    '/\n/evil.example',
    'https://evil.example/plots',
    'http:evil.example',
    'javascript:alert(1)',
    'evil.example',
    'plots',
    '/.//evil.example',
    '/%2e//evil.example',
    '/a/..//evil.example',
    `/plots/${ID}/..//evil.example`,
    `/plots/${ID}?result=//evil.example`,
  ]) {
    assert.equal(ownPath(foreign), '/lookup', JSON.stringify(foreign))
  }
  assert.equal(ownPath(`/plots/${ID}`), `/plots/${ID}`, 'the same shape, to a page of this site, works')
})

test('nothing usable, or a sign-in form, lands on the lookup page', () => {
  for (const value of [undefined, null, '', ['/plots'], 42, '/sign-in', '/sign-up', '/sign-in/', '/sign-in?next=/plots', '/api/health', '/plots/abc', '/plots/']) {
    assert.equal(ownPath(value), '/lookup', JSON.stringify(value))
  }
})

test('the sign-in link carries the page it is on, and none from the lookup page', () => {
  assert.equal(signInHref('/plots'), '/sign-in?next=%2Fplots')
  assert.equal(signInHref('/settings'), '/sign-in?next=%2Fsettings')
  assert.equal(signInHref(`/plots/${ID}?result=${RESULT}`), `/sign-in?next=${encodeURIComponent(`/plots/${ID}?result=${RESULT}`)}`)
  assert.equal(accountHref('/sign-up', '/plots'), '/sign-up?next=%2Fplots', 'the link to the other form keeps the page')
  assert.equal(ownPath('/lookup'), '/lookup')
  assert.equal(signInHref('/lookup'), '/sign-in')
  assert.equal(signInHref('/'), '/sign-in')
  assert.equal(signInHref('/sign-in'), '/sign-in')
  assert.equal(ownPath(new URL(signInHref(`/plots/${ID}?result=${RESULT}`), 'http://x').searchParams.get('next')), `/plots/${ID}?result=${RESULT}`, 'a round trip')
})

test('both forms check the path on the server, and signed in shows no form (PR12-N2, N3; PR14-2, PR14-3)', () => {
  const shared = readFileSync(new URL('../src/components/SignedInOrForm.tsx', import.meta.url), 'utf8')
  assert.doesNotMatch(shared, /^"use client"/)
  assert.match(shared, /const then = ownPath\(\(await searchParams\)\.next\);/)
  assert.match(shared, /<AccountForm mode=\{mode\} then=\{then\} intercepted=\{intercepted\} \/>/)
  assert.match(shared, /data-sign-in="signed-in"/)
  const entry = readFileSync(new URL('../src/components/AccountEntry.tsx', import.meta.url), 'utf8')
  assert.doesNotMatch(entry, /^"use client"|<AccountForm/)
  assert.match(entry, /<SignedInOrForm\s+mode=\{mode\}\s+intercepted=\{intercepted\}\s+searchParams=\{searchParams\}/)
  assert.match(shared, /other\(accountHref\(mode === "sign-in" \? "\/sign-up" : "\/sign-in", then\)\)/)
  for (const name of ['sign-in', 'sign-up']) {
    for (const route of [name, `@modal/(.)${name}`]) {
      const page = readFileSync(new URL(`../src/app/${route}/page.tsx`, import.meta.url), 'utf8')
      assert.ok(page.includes(`<AccountEntry mode="${name}" searchParams={searchParams}`), route)
      assert.doesNotMatch(page, /<AccountForm/, `${route}: the form only through the shared server check`)
    }
  }
  const form = readFileSync(new URL('../src/components/AccountForm.tsx', import.meta.url), 'utf8')
  assert.match(form, /router\.replace\(then\)/)
})

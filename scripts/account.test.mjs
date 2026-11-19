/**
 * PURPOSE
 *   Shows two promises about accounts. Deleting an account clears its saved files a second time
 *   once the account is gone, so a save still running in another tab cannot leave a file behind
 *   that nobody owns, as the privacy page promises. And when the account cannot be read, the
 *   account and plot pages say so in a sentence instead of showing an error page.
 * SUMMARY
 *   - Better Auth's delete runs Deforest Lens's after-delete step, beside the before-delete one.
 *   - That step clears exactly the account's own folder, and a storage failure there is logged,
 *     not thrown, because the account is already deleted.
 *   - A page's read that fails comes back as 'unreachable', beside one that works coming back as is.
 * THE DETAIL, FOR DEVELOPERS
 *   Why a second pass (review finding SEC23-1, owner 2026-11-19)
 *     beforeDelete lists the folder while a running save's insert holds the account row; that save's
 *     file lands after the listing, and the cascade then removes its row.
 *   No network
 *     The sign-in pool gets an address nobody listens on and is never queried; storage is a stand-in.
 * → ../src/lib/auth.ts, ../src/app/account/page.tsx, ../src/app/plots/page.tsx
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'

process.env.AUTH_DATABASE_URL ??= 'postgres://nobody:nothing@127.0.0.1:1/none'
const { clearFilesAfterDelete, getAuth, orUnreachable } = await import('@/lib/auth')

test('deleting an account runs both file steps (SEC23-1)', () => {
  const { beforeDelete, afterDelete } = getAuth().options.user.deleteUser
  assert.equal(typeof beforeDelete, 'function')
  assert.equal(typeof afterDelete, 'function')
})

test('the second pass clears the account\'s own folder, and a storage failure is logged, not thrown', async () => {
  const asked = []
  await clearFilesAfterDelete('user-a', async prefix => { asked.push(prefix) })
  assert.deepEqual(asked, ['user-a/'], 'the control: the folder is cleared')

  const logged = []
  const error = console.error
  console.error = message => logged.push(message)
  try {
    await clearFilesAfterDelete('user-a', async () => { throw new Error('storage refused') })
  } finally {
    console.error = error
  }
  assert.equal(logged.length, 1)
  assert.match(logged[0], /storage refused/)
})

test('a page read that fails comes back unreachable and is logged, beside one that works (RVF-W5)', async () => {
  assert.deepEqual(await orUnreachable(Promise.resolve({ id: 'a' }), 'page'), { id: 'a' }, 'the control')
  assert.equal(await orUnreachable(Promise.resolve(null), 'page'), null, 'signed out stays signed out')
  const logged = []
  const error = console.error
  console.error = message => logged.push(message)
  try {
    assert.equal(await orUnreachable(Promise.reject(new Error('database asleep')), 'page'), 'unreachable')
  } finally {
    console.error = error
  }
  assert.match(logged[0], /database asleep/)
})

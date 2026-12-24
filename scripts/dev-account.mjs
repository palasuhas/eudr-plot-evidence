/**
 * PURPOSE
 *
 *   Several browser checks sign in as a real person to test saving, summaries and Settings. This
 *   makes sure they only ever do that against the development database, never production, and
 *   gives each one a throwaway account that is deleted when the check ends.
 *
 * SUMMARY
 *
 *   - requireDevelopmentDatabase: stops the check unless each named database address points at
 *     the development branch named by DEV_LOCAL_OWNER_URL. Its messages name only the setting,
 *     never the address, so a typo in .env.local cannot print a password (review of PR #50, L7).
 *   - throwawayAccount: an email under example.invalid and a random password, made for this run.
 *   - signUp: makes that account through the app's real sign-up route, from inside the page.
 *   - deleteAccount: removes it again, with everything it saved.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Run the checks with `node --env-file=.env.local`. Hostnames are compared with "-pooler" taken
 *   off, so the pooled and direct addresses of one branch match. When BETTER_AUTH_SECRET is not
 *   set, a random one is made for the run's own server. Deleting the auth user cascades to the
 *   app's rows (db/migrations).
 *
 * → ./lookup-intake-browser.mjs, ./result-actions-browser.mjs, ./save-dialog-browser.mjs,
 *   ./settings-layout-browser.mjs, ./saved-plots-browser.mjs,
 *   ./sign-out-back-browser.mjs
 * → ./secrets.test.mjs lists this file as a reader of the keys it names.
 */
import { randomBytes, randomUUID } from 'node:crypto'
import pg from 'pg'

function hostOf(key) {
  const value = process.env[key]
  if (!value) throw new Error(`${key} is not set; run with --env-file=.env.local`)
  try {
    return new URL(value).hostname.replace('-pooler', '')
  } catch {
    throw new Error(`${key} is not a valid database address`)
  }
}

export function requireDevelopmentDatabase(keys = ['AUTH_DATABASE_URL']) {
  const development = hostOf('DEV_LOCAL_OWNER_URL')
  for (const key of keys) {
    if (hostOf(key) !== development) throw new Error(`${key} must point at the development branch named by DEV_LOCAL_OWNER_URL`)
  }
  process.env.BETTER_AUTH_SECRET ||= randomBytes(32).toString('base64')
}

export const throwawayAccount = (prefix) => ({
  email: `${prefix}-${randomUUID()}@example.invalid`,
  password: randomBytes(18).toString('base64'),
})

/** The status of the app's own sign-up route, called from inside the page. */
export const signUp = (page, { email, password }) =>
  page.run(`(async () => {
    const response = await fetch('/api/auth/sign-up/email', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: ${JSON.stringify(email)}, password: ${JSON.stringify(password)}, name: '' }),
    })
    return response.status
  })()`)

export async function deleteAccount(email) {
  const pool = new pg.Pool({ connectionString: process.env.AUTH_DATABASE_URL })
  try {
    await pool.query('delete from auth."user" where email = $1', [email])
  } finally {
    await pool.end()
  }
}

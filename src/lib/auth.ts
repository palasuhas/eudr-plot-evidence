/**
 * PURPOSE
 *
 *   Accounts for Deforest Lens: a person signs up with an email address and a password, signs in and signs
 *   out, so their saved plots are theirs alone. It is also the only way Deforest Lens's code learns who is
 *   asking, from the sign-in the server itself checked, never from anything the browser claims.
 *
 * SUMMARY
 *
 *   - Better Auth, with its tables in the database's auth schema, reached only through the
 *     sign-in role auth_service (AUTH_DATABASE_URL).
 *   - Email and password only. No email is ever sent, so there is no address check and no password
 *     reset; the sign-up page says so.
 *   - Repeated sign-in attempts are slowed by rate limits counted in the database, so they hold
 *     across every server instance.
 *   - A person can delete their own account, which erases everything saved under it.
 *   - asSignedInUser hands the signed-in person's id to the database helper; signed out, it
 *     returns null and nothing is asked of the database.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   database: a pg pool
 *     No ORM (owner, 2026-11-17). Better Auth names its tables without a schema; migration 0005
 *     gives auth_service search_path = auth. db.ts's makePool makes it, as it makes the app's: a
 *     missing AUTH_DATABASE_URL stops with that name, a connection fails after ten seconds, a
 *     dropped idle connection is logged, and the pool is handed to Vercel's attachDatabasePool
 *     (review findings PR7-1, R7-1, RV9-1).
 *   secret
 *     Read here and nowhere else in the app (scripts/secrets.test.mjs). Better Auth refuses to run
 *     in production without one, and has no fallback we rely on.
 *   baseURL.allowedHosts
 *     A preview answers on its own address and its branch's; the live site on its project address.
 *     Vercel sets each as VERCEL_URL, VERCEL_BRANCH_URL and VERCEL_PROJECT_PRODUCTION_URL, so the
 *     list is exact, never a "*.vercel.app" wildcard that would trust any Vercel site's requests.
 *     Off Vercel, only this machine. Better Auth refuses a request whose host is not listed.
 *   rateLimit: storage 'database'
 *     Its own rules (a few sign-in attempts per ten seconds per address), counted in
 *     auth."rateLimit". They apply to requests through /api/auth/*, not to auth.api calls made on
 *     the server, so the forms post to those routes. /delete-user answers "wrong password", so it
 *     gets sign-in's limit of three a ten seconds instead of the default hundred (SA10-2).
 *   user.deleteUser (task 9)
 *     Better Auth's own /api/auth/delete-user, so deleting an account gets its rate limits and
 *     origin check. It deletes the sessions, the sign-in record and the account; migration 0005's
 *     foreign keys cascade to every saved plot, result and AI-call count. beforeDelete deletes every
 *     file under the account's id first (./storage.ts); if that fails, Better Auth deletes nothing.
 *   hooks.before: no delete without the password (SA10-1)
 *     Better Auth alone accepts a delete with no password from a session under a day old (its
 *     freshAge). The hook refuses it, so a stolen cookie or an unlocked computer cannot erase an
 *     account. Setting freshAge to 0 would not do this: in 1.7.19 it skips the age check instead.
 *   telemetry: { enabled: false }
 *     Better Auth 1.7.19's telemetry is off by default; this states it. The environment variable
 *     BETTER_AUTH_TELEMETRY could still turn it on: it is set nowhere.
 *   getAuth(), made on first use
 *     Better Auth checks its secret as soon as it is made. Made at import, it would fail every
 *     build, which loads this module with no secret in its environment.
 *   getSessionCookie first
 *     Without a session cookie there is nothing to look up, so a signed-out visit, a build or an
 *     uptime check never wakes the database or needs the secret. The cookie's presence proves
 *     nothing: getSession checks it against the database.
 *   lookUpSession, wrapped in React's cache (RV9-11, SEC9-3)
 *     The layout and a page such as /account or /plots each ask who is signed in. Within one page
 *     render, Next.js's headers() gives both the same Headers object, so cache answers the second
 *     ask from the first instead of reading the database again (Next.js's authentication guide,
 *     "Creating a Data Access Layer"). Outside a render, as in a route handler, it looks up each
 *     time.
 *   emailAndPassword, and an address already in use
 *     Sign-up says plainly when an address already has an account. With no email sent, that cannot
 *     be hidden for real: a hidden sign-up must sign in next, which fails only for a taken address.
 *     The owner chose the clear sentence, accepting that anyone can test an address, three tries per
 *     ten seconds (2026-11-18, SA9-1).
 *   asSignedInUser (review finding PR7-9)
 *     db.ts's asUser trusts any id it is given. App code reaches it only through here, where the id
 *     comes from Better Auth's session lookup of the request's cookie. scripts/secrets.test.mjs
 *     fails if anything else in src/ imports asUser.
 *
 * → ../app/api/auth/[...all]/route.ts
 * → ../../db/migrations/0005_sign_in.sql
 * → ../../scripts/sign-in-check.mjs
 * → ../../docs/decisions/code.md
 */
import 'server-only'
import { betterAuth } from 'better-auth'
import { APIError, createAuthMiddleware } from 'better-auth/api'
import { getSessionCookie } from 'better-auth/cookies'
import type { PoolClient } from 'pg'
import { cache } from 'react'
import { asUser, makePool } from './db'
import { deleteFiles } from './storage'

const vercelHosts = [
  process.env.VERCEL_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
].filter((host): host is string => Boolean(host))

const makeAuth = () => betterAuth({
  appName: 'Deforest Lens',
  secret: process.env.BETTER_AUTH_SECRET,
  database: makePool('AUTH_DATABASE_URL', 'sign-in database'),
  baseURL: vercelHosts.length
    ? { allowedHosts: vercelHosts, protocol: 'https' }
    : { allowedHosts: ['localhost:*', '127.0.0.1:*'], protocol: 'http' },
  emailAndPassword: { enabled: true },
  /* The files go first: if they cannot be deleted, the account stays and the person can try again (task 26). */
  user: {
    deleteUser: {
      enabled: true,
      beforeDelete: user => deleteFiles(`${user.id}/`),
      afterDelete: user => clearFilesAfterDelete(user.id),
    },
  },
  hooks: {
    before: createAuthMiddleware(async ctx => {
      const password = (ctx.body as { password?: unknown } | undefined)?.password
      if (ctx.path === '/delete-user' && (typeof password !== 'string' || password === '')) {
        throw new APIError('BAD_REQUEST', { code: 'PASSWORD_REQUIRED', message: 'Deleting an account needs its password.' })
      }
    }),
  },
  rateLimit: { enabled: true, storage: 'database', customRules: { '/delete-user': { window: 10, max: 3 } } },
  telemetry: { enabled: false },
})

/** A page's read of the signed-in person's data, or 'unreachable' when sign-in or the database
 * cannot answer, so the page says so in a sentence instead of failing, as the rail shows "Sign in"
 * (review finding RVF-W5). The server log says why. */
export const orUnreachable = <T>(work: Promise<T>, where: string): Promise<T | 'unreachable'> =>
  work.catch(error => {
    console.error(`${where}: the account could not be read: ${error instanceof Error ? error.message : String(error)}`)
    return 'unreachable' as const
  })

/* SEC23-1: a save still running in another tab can write its file after beforeDelete listed the
 * folder, since its insert holds the account row until it commits. Once the row is gone no new file
 * can land, so a second pass clears the folder for good. The account is already deleted by then, so
 * a failure here is logged, not shown to the person. */
export const clearFilesAfterDelete = (userId: string, clear = deleteFiles): Promise<void> =>
  clear(`${userId}/`).catch(error => {
    console.error(`clearing a deleted account's files failed: ${error instanceof Error ? error.message : String(error)}`)
  })

let made: ReturnType<typeof makeAuth> | undefined
/** Better Auth, made on first use. */
export function getAuth() {
  return (made ??= makeAuth())
}

/** The signed-in person's id, from the session cookie the server checked; null when signed out. */
export async function signedInUser(requestHeaders: Headers): Promise<{ id: string; email: string } | null> {
  if (!getSessionCookie(requestHeaders)) return null
  return lookUpSession(requestHeaders)
}

/* Once per page render: the layout and the page share one lookup (RV9-11, SEC9-3). */
const lookUpSession = cache(async (requestHeaders: Headers) => {
  const session = await getAuth().api.getSession({ headers: requestHeaders })
  return session ? { id: session.user.id, email: session.user.email } : null
})

/** db.ts's asUser for the signed-in person, or null without touching app data when signed out. */
export async function asSignedInUser<T>(
  requestHeaders: Headers,
  work: (client: PoolClient) => Promise<T>,
): Promise<T | null> {
  const user = await signedInUser(requestHeaders)
  return user ? asUser(user.id, work) : null
}

/** A change must come from this site's own page: the browser's Origin names the host it was sent
 * to. Better Auth checks its own routes; Deforest Lens's routes that change data or spend money check this. */
export function sameOrigin(request: Request): boolean {
  const origin = request.headers.get('origin')
  if (!origin) return false
  try {
    return new URL(origin).host === request.headers.get('host')
  } catch {
    return false
  }
}

/**
 * PURPOSE
 *
 *   Proves, on a real database branch and a production build, that a signed-in person can save a
 *   plot, list it, look it up again and delete it, and that a second person sees and touches none
 *   of it. A saved value a map did not have reads back as Not available.
 *
 * SUMMARY
 *
 *   - Run: npm run build, then
 *     node --conditions=react-server --import ./scripts/bundler-resolve.mjs --env-file=.env.local
 *     scripts/saved-plots-check.mjs
 *   - Makes two throwaway accounts, A and B, through /api/auth/ on a build it starts.
 *   - A saves a plot through /api/lookup (the control for every refusal), lists it, looks it up
 *     again (two dated results), and deletes it (plot and results gone).
 *   - B cannot list, open, look up again or delete A's plot; A's plot is untouched afterwards.
 *   - Refused beside the same request succeeding: a save from another origin, a save signed out,
 *     a save with no name. A plain lookup still works and saves nothing.
 *   - The cap (SEC3-3): with one short of PLOTS_PER_ACCOUNT plots kept, a save succeeds (the
 *     control), and the next is refused in its sentence.
 *   - Deletes both accounts whatever happens; exits 1 on any failure.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The maps are the live ones
 *     Saving runs a real lookup, so the check needs JRC's and Google's map servers. A map that
 *     cannot be reached is saved as Not available, which the check accepts and reports.
 *   Not available, read back
 *     A result row with both lines Not available is written for A through src/lib/db.ts's asUser,
 *     as the app would write it, and read back through src/lib/plots.ts's savedPlot.
 *   Listing and opening
 *     Through src/lib/plots.ts in this process, with the cookie the server set, as the pages call
 *     them; the routes that change data are called over HTTP, so the origin check is exercised.
 *
 * → ../src/lib/plots.ts, ../src/app/api/lookup/route.ts, ../src/app/api/plots/[id]/route.ts
 * → ./sign-in-check.mjs, ./shoot.mjs
 * → ../docs/plans/4-finish/finish-tasks.md
 */
import { randomBytes, randomUUID } from 'node:crypto'
import { isDeepStrictEqual } from 'node:util'
import pg from 'pg'
import { withServer } from './shoot.mjs'

process.env.BETTER_AUTH_SECRET ||= randomBytes(32).toString('base64')
const PORT = 3174
const ORIGIN = `http://127.0.0.1:${PORT}`
const { myPlots, savedPlot } = await import('@/lib/plots')
const { appPool, asUser } = await import('@/lib/db')
const { PLOTS_FULL, PLOTS_PER_ACCOUNT } = await import('@/lib/wording')

let failed = false
const report = (ok, what) => {
  if (!ok) failed = true
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`)
}

/* A small square in Rondônia, Brazil, about 30 ha: inside both maps' coverage. */
const PLOT = {
  geojson: {
    type: 'Feature',
    properties: { name: 'Check plot' },
    geometry: { type: 'Polygon', coordinates: [[[-63.0, -9.9], [-62.995, -9.9], [-62.995, -9.895], [-63.0, -9.895], [-63.0, -9.9]]] },
  },
}
const people = { A: { email: `plots-a-${randomUUID()}@example.invalid` }, B: { email: `plots-b-${randomUUID()}@example.invalid` } }
const password = randomBytes(18).toString('base64')
const authPool = new pg.Pool({ connectionString: process.env.AUTH_DATABASE_URL })

const cookieOf = response =>
  response.headers.getSetCookie().map(c => c.split(';')[0]).filter(c => !c.endsWith('=')).join('; ')
const send = (path, { method = 'POST', body, cookie, origin = ORIGIN } = {}) =>
  fetch(`${ORIGIN}${path}`, {
    method,
    headers: { 'content-type': 'application/json', ...(origin ? { origin } : {}), ...(cookie ? { cookie } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
const headersOf = cookie => new Headers({ cookie, host: `127.0.0.1:${PORT}` })
const ownPlots = async who => (await myPlots(headersOf(people[who].cookie))) ?? []

await withServer(async () => {
  try {
    for (const who of ['A', 'B']) {
      const signUp = await send('/api/auth/sign-up/email', { body: { email: people[who].email, password, name: '' } })
      people[who].id = (await signUp.json()).user?.id
      people[who].cookie = cookieOf(signUp)
      report(signUp.status === 200 && Boolean(people[who].id), `signs up throwaway account ${who}`)
    }
    const { A, B } = people

    const plain = await send('/api/lookup', { body: PLOT, cookie: A.cookie })
    const plainBody = await plain.json()
    report(plain.status === 200 && 'gfc2020' in plainBody && !('saved' in plainBody) && (await ownPlots('A')).length === 0,
      `a plain lookup, signed in, answers (${plain.status}) and saves nothing`)

    const noName = await send('/api/lookup', { body: { ...PLOT, save: { name: '   ' } }, cookie: A.cookie })
    report(noName.status === 400, `a save with an empty name is refused (${noName.status})`)
    const signedOut = await send('/api/lookup', { body: { ...PLOT, save: { name: 'Mine' } } })
    report(signedOut.status === 401, `a save signed out is refused (${signedOut.status})`)
    const elsewhere = await send('/api/lookup', { body: { ...PLOT, save: { name: 'Mine' } }, cookie: A.cookie, origin: 'https://elsewhere.example' })
    const noOrigin = await send('/api/lookup', { body: { ...PLOT, save: { name: 'Mine' } }, cookie: A.cookie, origin: null })
    report(elsewhere.status === 403 && noOrigin.status === 403 && (await ownPlots('A')).length === 0,
      `a save from another site, or with no Origin, is refused (${elsewhere.status}, ${noOrigin.status}) and saves nothing`)

    const save = await send('/api/lookup', { body: { ...PLOT, save: { name: '  Field by the river ' } }, cookie: A.cookie })
    const saved = await save.json()
    const plotId = saved.saved?.plotId
    report(save.status === 200 && Boolean(plotId) && saved.saved.name === 'Field by the river',
      `A saves the plot, its name trimmed (the control; ${save.status})`)
    const lines = [saved.gfc2020?.value, saved.hansen?.value].map(v => (v === 'Not available' ? 'Not available' : 'a value'))
    console.log(`     the saved lines: GFC2020 ${lines[0]}, Hansen ${lines[1]}`)

    const listed = await ownPlots('A')
    report(listed.length === 1 && listed[0].id === plotId && listed[0].name === 'Field by the river' && listed[0].results.length === 1,
      'A lists the plot with one dated result')
    const opened = await savedPlot(headersOf(A.cookie), plotId)
    const first = opened?.results?.[0]
    // jsonb stores keys in its own order, so the comparison is by value, not by text.
    const differ = ['at', 'plot', 'gfc2020', 'hansen'].filter(k => !isDeepStrictEqual(first?.answer?.[k], saved[k]))
    report(differ.length === 0, `opening it shows the result exactly as the save answered it, date included${differ.length ? ` (differs: ${differ.join(', ')})` : ''}`)
    report(first?.commit === (process.env.VERCEL_GIT_COMMIT_SHA || 'Not available'), `it records the commit Deforest Lens ran on (${first?.commit})`)

    report((await ownPlots('B')).length === 0, 'B lists no plots')
    report((await savedPlot(headersOf(B.cookie), plotId)) === 'missing', 'B cannot open A\'s plot')
    const bAgain = await send('/api/lookup', { body: { again: plotId }, cookie: B.cookie })
    report(bAgain.status === 404, `B cannot look A's plot up again (${bAgain.status})`)
    const bDelete = await send(`/api/plots/${plotId}`, { method: 'DELETE', cookie: B.cookie })
    report(bDelete.status === 404, `B cannot delete A's plot (${bDelete.status})`)
    const aStill = await savedPlot(headersOf(A.cookie), plotId)
    report(aStill?.results?.length === 1, 'A\'s plot and result are untouched by B')

    const again = await send('/api/lookup', { body: { again: plotId }, cookie: A.cookie })
    const againBody = await again.json()
    const twice = await savedPlot(headersOf(A.cookie), plotId)
    report(again.status === 200 && againBody.saved?.plotId === plotId && twice?.results?.length === 2 &&
      twice.results[0].id === againBody.saved.resultId && twice.results[1].id === first.id,
      `A looks it up again: a second dated result, newest first, the first kept (${again.status})`)

    await asUser(A.id, c => c.query(
      `insert into app.results (plot_id, user_id, looked_up_at, lines, ran_on_commit) values ($1, $2, now() - interval '1 day', $3, 'Not available')`,
      [plotId, A.id, JSON.stringify({
        gfc2020: { ...saved.gfc2020, value: 'Not available', unreachable: true },
        hansen: { ...saved.hansen, value: 'Not available', unreachable: true },
      })],
    ))
    const missing = (await savedPlot(headersOf(A.cookie), plotId))?.results?.at(-1)?.answer
    report(missing?.gfc2020?.value === 'Not available' && missing?.hansen?.value === 'Not available',
      'a saved value a map did not have reads back as Not available')

    const elsewhereDelete = await send(`/api/plots/${plotId}`, { method: 'DELETE', cookie: A.cookie, origin: 'https://elsewhere.example' })
    report(elsewhereDelete.status === 403 && (await ownPlots('A')).length === 1, `a delete from another site is refused (${elsewhereDelete.status})`)
    const remove = await send(`/api/plots/${plotId}`, { method: 'DELETE', cookie: A.cookie })
    const leftResults = await asUser(A.id, async c => (await c.query('select count(*)::int as n from app.results where plot_id = $1', [plotId])).rows[0].n)
    report(remove.status === 200 && (await ownPlots('A')).length === 0 && leftResults === 0,
      `A deletes the plot: it and its three results are gone (${remove.status}, ${leftResults} results left)`)

    // Fillers written as the app writes rows, so the row rules count them as A's; the account's
    // deletion below removes them by the cascade.
    await asUser(A.id, c => c.query(
      `insert into app.plots (user_id, name, outline) select $1, 'Filler ' || g, $2 from generate_series(1, $3) g`,
      [A.id, JSON.stringify(saved.plot), PLOTS_PER_ACCOUNT - 1],
    ))
    // Circles, which keep no file: the clean-up below deletes rows directly and would leave one (DR4-2).
    const CIRCLE = { latitude: -9.9, longitude: -63.0, radiusMetres: 300 }
    const last = await send('/api/lookup', { body: { ...CIRCLE, save: { name: 'The last one allowed' } }, cookie: A.cookie })
    report(last.status === 200 && (await ownPlots('A')).length === PLOTS_PER_ACCOUNT,
      `with one short of the cap kept, a save succeeds (the control; ${last.status})`)
    const over = await send('/api/lookup', { body: { ...CIRCLE, save: { name: 'One too many' } }, cookie: A.cookie })
    report(over.status === 409 && (await over.json()).error === PLOTS_FULL && (await ownPlots('A')).length === PLOTS_PER_ACCOUNT,
      `the next save is refused in a sentence and keeps nothing (${over.status})`)
  } catch (error) {
    report(false, `the check stopped: ${error.message}`)
  }
}, { port: PORT })

try {
  for (const who of ['A', 'B']) {
    const id = people[who].id
    if (!id) continue
    const gone = await authPool.query('delete from auth."user" where id = $1', [id])
    report(gone.rowCount === 1, `throwaway account ${who} is deleted (clean-up)`)
  }
} finally {
  await authPool.end()
  await appPool().end()
}
process.exit(failed ? 1 : 0)

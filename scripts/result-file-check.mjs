/**
 * PURPOSE
 *
 *   Proves each saved result keeps the plot file it came from, that only its owner can download
 *   it, byte for byte as sent, and that deleting a plot or an account deletes its files while
 *   another person's stay. Run on a real database branch, its storage bucket and a production build.
 *
 * SUMMARY
 *
 *   - Run: npm run build, then
 *     node --conditions=react-server --import ./scripts/bundler-resolve.mjs --env-file=.env.local
 *     scripts/result-file-check.mjs
 *   - Two throwaway accounts, A and B, through /api/auth/ on a build it starts. A saves a plot from
 *     a pasted file's text; the download is that text exactly (the control). B is refused it, and
 *     so is a signed-out visitor. "Look up again" and a circle keep no file, and say so (DR3-6).
 *   - A deletes a second plot: its file is gone. A deletes the account through Better Auth: every
 *     file under A's id is gone, while B's file remains. Then B is deleted the same way.
 *   - Exits 1 on any failure; removes any file of its own left behind.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The bucket is read directly through src/lib/storage.ts in this process, with the same keys as
 *   the server, to see what is really there; the downloads go over HTTP through the route.
 *   The maps are the live ones, as in ./saved-plots-check.mjs.
 *
 * → ../src/lib/storage.ts, ../src/lib/plots.ts, ../src/app/api/plots/[id]/route.ts
 * → ../db/migrations/0007_result_file.sql
 * → ../docs/plans/4-finish/finish-tasks.md
 */
import { randomBytes, randomUUID } from 'node:crypto'
import pg from 'pg'
import { withServer } from './shoot.mjs'

process.env.BETTER_AUTH_SECRET ||= randomBytes(32).toString('base64')
const PORT = 3178
const ORIGIN = `http://127.0.0.1:${PORT}`
const { deleteFiles, readResultFile, resultFileKey } = await import('@/lib/storage')
const { savedPlot } = await import('@/lib/plots')

let failed = false
const report = (ok, what) => {
  if (!ok) failed = true
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${what}`)
}

/* A pasted file, spaced and ordered as a person's editor left it: the download must keep that. */
const FILE = `{
  "type": "Feature",
  "properties": { "name": "File check plot", "ProducerCountry": "BR" },
  "geometry": { "type": "Polygon", "coordinates": [[[-63.0, -9.9], [-62.995, -9.9], [-62.995, -9.895], [-63.0, -9.895], [-63.0, -9.9]]] }
}
`
const people = { A: { email: `files-a-${randomUUID()}@example.invalid` }, B: { email: `files-b-${randomUUID()}@example.invalid` } }
const password = randomBytes(18).toString('base64')

const cookieOf = response =>
  response.headers.getSetCookie().map(c => c.split(';')[0]).filter(c => !c.endsWith('=')).join('; ')
const send = (path, { method = 'POST', body, cookie } = {}) =>
  fetch(`${ORIGIN}${path}`, {
    method,
    headers: { 'content-type': 'application/json', origin: ORIGIN, ...(cookie ? { cookie } : {}) },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
const save = async (who, name) => (await (await send('/api/lookup', { body: { geojson: FILE, save: { name } }, cookie: people[who].cookie })).json()).saved
const fileThere = (who, plotId, resultId) => readResultFile(resultFileKey(people[who].id, plotId, resultId))

await withServer(async () => {
  try {
    for (const who of ['A', 'B']) {
      const signUp = await send('/api/auth/sign-up/email', { body: { email: people[who].email, password, name: '' } })
      people[who].id = (await signUp.json()).user?.id
      people[who].cookie = cookieOf(signUp)
      report(signUp.status === 200 && Boolean(people[who].id), `signs up throwaway account ${who}`)
    }
    const { A, B } = people

    const first = await save('A', 'Kept with its file')
    report(Boolean(first?.resultId), 'A saves a plot from a pasted file')
    const opened = await savedPlot(new Headers({ cookie: A.cookie, host: `127.0.0.1:${PORT}` }), first.plotId)
    report(opened?.results?.[0]?.hasFile === true, 'the saved result says it has a file')

    const url = `/api/plots/${first.plotId}?result=${first.resultId}`
    const mine = await send(url, { method: 'GET', cookie: A.cookie })
    const text = await mine.text()
    report(mine.status === 200 && text === FILE && /attachment/.test(mine.headers.get('content-disposition') ?? ''),
      `A downloads it, byte for byte as sent, as an attachment (the control; ${mine.status})`)
    const theirs = await send(url, { method: 'GET', cookie: B.cookie })
    report(theirs.status === 404 && !(await theirs.text()).includes('-63.0'), `B is refused A's file and sees none of it (${theirs.status})`)
    const nobody = await send(url, { method: 'GET' })
    report(nobody.status === 401, `a signed-out visitor is refused it (${nobody.status})`)

    const again = await (await send('/api/lookup', { body: { again: first.plotId }, cookie: A.cookie })).json()
    const againFile = await fileThere('A', first.plotId, again.saved?.resultId)
    const reopened = await savedPlot(new Headers({ cookie: A.cookie, host: `127.0.0.1:${PORT}` }), first.plotId)
    const againRow = reopened?.results?.find(r => r.id === again.saved?.resultId)
    const againGet = await send(`/api/plots/${first.plotId}?result=${again.saved?.resultId}`, { method: 'GET', cookie: A.cookie })
    report(Boolean(again.saved?.resultId) && againFile === null && againRow?.hasFile === false && againGet.status === 404,
      `"Look up again" keeps no file, beside the first save's kept above, and its download is refused (${againGet.status})`)

    const circle = await (await send('/api/lookup', { body: { latitude: -9.9, longitude: -63.0, radiusMetres: 300, save: { name: 'A circle' } }, cookie: A.cookie })).json()
    const circleRow = (await savedPlot(new Headers({ cookie: A.cookie, host: `127.0.0.1:${PORT}` }), circle.saved?.plotId))?.results?.[0]
    report(Boolean(circle.saved?.resultId) && circleRow?.hasFile === false && (await fileThere('A', circle.saved.plotId, circle.saved.resultId)) === null,
      'a circle from the form saves with no file')

    const second = await save('A', 'Deleted with its file')
    const before = await fileThere('A', second.plotId, second.resultId)
    const removed = await send(`/api/plots/${second.plotId}`, { method: 'DELETE', cookie: A.cookie })
    const after = await fileThere('A', second.plotId, second.resultId)
    report(Boolean(before) && removed.status === 200 && after === null, `deleting a plot deletes its file (${removed.status})`)

    const bSaved = await save('B', 'B keeps this')
    report(Boolean(await fileThere('B', bSaved.plotId, bSaved.resultId)), 'B saves a plot with its file')

    const gone = await send('/api/auth/delete-user', { body: { password }, cookie: A.cookie })
    const aLeft = await Promise.all([[first.plotId, first.resultId], [first.plotId, again.saved.resultId]].map(([p, r]) => fileThere('A', p, r)))
    report(gone.status === 200 && aLeft.every(f => f === null), `deleting A's account deletes every file of A's (${gone.status})`)
    report(Boolean(await fileThere('B', bSaved.plotId, bSaved.resultId)), 'B\'s file remains (the control)')

    const bGone = await send('/api/auth/delete-user', { body: { password }, cookie: B.cookie })
    report(bGone.status === 200 && (await fileThere('B', bSaved.plotId, bSaved.resultId)) === null, 'B is deleted the same way, with its file (clean-up)')
    for (const who of ['A', 'B']) people[who].deleted = true
  } catch (error) {
    report(false, `the check stopped: ${error.message}`)
  }
}, { port: PORT })

/* Anything the check left behind, if it stopped part-way or the code under test failed. */
const authPool = new pg.Pool({ connectionString: process.env.AUTH_DATABASE_URL })
for (const who of ['A', 'B']) {
  if (!people[who].id) continue
  // Always: a run where the code under test failed to delete them must not leave them behind.
  await deleteFiles(`${people[who].id}/`).catch(() => {})
  if (!people[who].deleted) await authPool.query('delete from auth."user" where id = $1', [people[who].id])
}
await authPool.end()
process.exit(failed ? 1 : 0)

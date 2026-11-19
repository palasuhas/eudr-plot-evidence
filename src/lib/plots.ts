/**
 * PURPOSE
 *
 *   A signed-in person's saved plots: keeping a plot with a dated copy of what the maps answered,
 *   looking it up again later so old and new results sit side by side, listing them, and deleting
 *   one. A saved result is always the server's own lookup, never something the browser sent, so
 *   what is kept is exactly what the maps answered.
 *
 * SUMMARY
 *
 *   - lookupOrSave: the lookup route's one entry. A plain lookup is unchanged. With `save: { name }`
 *     it looks the plot up and keeps the plot and that result; with `again: <plot id>` it looks a
 *     saved plot up again and keeps the new result beside the old ones.
 *   - myPlots, savedPlot, deletePlot: list, open and delete, for the signed-in person only.
 *   - Nothing saves without the person's press; a signed-out request saves nothing.
 *   - Each result keeps its date, the map lines (Not available included), the commit Deforest Lens ran on, and
 *     the plot file it was looked up from when that was drawn, pasted or uploaded (task 26, DR3-6,
 *     ./storage.ts); resultFile reads it back.
 *   - One account keeps at most PLOTS_PER_ACCOUNT plots (SEC3-3); one more is refused in a sentence.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Why saving goes through /api/lookup
 *     Saving runs a lookup, which reads the maps. The Hobby plan allows one firewall rate-limit rule,
 *     and it covers /api/lookup; a new path would need the owner to widen that rule (plan 4, Q14).
 *   Why the server looks up again rather than storing what the page shows
 *     An answer sent back by the browser could be edited before saving. Re-running costs one more
 *     map read per save (Q14).
 *   Every query runs through asSignedInUser
 *     So the id comes from the session the server checked, and row-level security keeps each
 *     person to their own rows (src/lib/auth.ts, migration 0001).
 *   sameOrigin
 *     Saving and deleting change data. Better Auth's cookie is SameSite=Lax, which already keeps it
 *     off another site's POST; the Origin check is a second guard, so a change needs a request from
 *     this site's own pages.
 *   COMMIT
 *     Vercel sets VERCEL_GIT_COMMIT_SHA on every build. Off Vercel there is none, so a result saved
 *     on a developer's machine says Not available.
 *   outline
 *     The answer's plot (name, hectares, polygons) as the server parsed it, so "Look up again" sends
 *     the same outline back through the geometry door.
 *
 * → ../app/api/lookup/route.ts, ../app/api/plots/[id]/route.ts, ../app/plots/page.tsx
 * → ../../scripts/saved-plots-check.mjs
 * → ../../docs/plans/4-finish/finish-tasks.md
 */
import 'server-only'
import { randomUUID } from 'node:crypto'
import type { PoolClient } from 'pg'
import { asSignedInUser, sameOrigin, signedInUser } from './auth'
import { deleteFiles, putResultFile, readResultFile, resultFileKey } from './storage'
import { readBody } from './geometry'
import { lookupBody, type PlotAnswer } from './lookup'
import { outlinePlace, type PlotSummary, type ResultSummary, type SavedAnswer, type SavedResult } from './saved'
import {
  DELETE_FAILED,
  NAME_NEEDED,
  NOT_AVAILABLE,
  NOT_FROM_THIS_SITE,
  ONLY_PLOTS_SAVED,
  PLOT_NAME_LIMIT,
  PLOT_NOT_SAVED,
  PLOTS_FULL,
  PLOTS_PER_ACCOUNT,
  SAVE_FAILED,
  SAVE_NEEDS_ACCOUNT,
} from './wording'

const COMMIT = process.env.VERCEL_GIT_COMMIT_SHA || NOT_AVAILABLE
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i


type Reply = { status: number; body: unknown }
const refuse = (status: number, error: string): Reply => ({ status, body: { error } })

/* A plot name: text, trimmed, 1 to PLOT_NAME_LIMIT characters. */
export function plotName(value: unknown): string | null {
  if (typeof value !== 'string') return null
  const name = value.trim()
  return name.length > 0 && name.length <= PLOT_NAME_LIMIT ? name : null
}

const isPlotAnswer = (body: unknown): body is PlotAnswer =>
  !!body && typeof body === 'object' && 'gfc2020' in body && 'hansen' in body

const userIdIn = async (client: PoolClient) =>
  (await client.query<{ id: string }>("select current_setting('app.user_id') as id")).rows[0].id

/* One result row and its file, inside the caller's transaction: if the file cannot be written, the
 * error rolls the row back, so no result ever points at a missing file (task 26). The other way
 * round is accepted: if the commit fails after the file is written, the file stays with no row, but
 * under the person's own plot folder, so deleting the plot or the account removes it (SA10-4).
 * A null file keeps none: the result says Not available (DR3-6). */
async function storeResult(client: PoolClient, plotId: string, answer: PlotAnswer, file: string | null): Promise<string> {
  const resultId = randomUUID()
  const key = file === null ? null : resultFileKey(await userIdIn(client), plotId, resultId)
  await client.query(
    `insert into app.results (id, plot_id, user_id, looked_up_at, lines, ran_on_commit, file_key)
     values ($1, $2, current_setting('app.user_id'), $3, $4, $5, $6)`,
    [resultId, plotId, answer.at, JSON.stringify({ gfc2020: answer.gfc2020, hansen: answer.hansen }), COMMIT, key],
  )
  if (key !== null && file !== null) await putResultFile(key, file)
  return resultId
}

/* The file as the person sent it: a pasted or uploaded file's own text, or a drawn shape's GeoJSON.
 * A circle sent as latitude, longitude and radius has no file of its own, so none is kept (DR3-6). */
const fileOf = (place: Record<string, unknown>) =>
  typeof place.geojson === 'string' ? place.geojson : 'geojson' in place ? JSON.stringify(place.geojson) : null

export async function lookupOrSave(request: Request): Promise<Reply> {
  const read = await readBody(request)
  if ('error' in read) return refuse(read.status, read.error)
  const body = read.body && typeof read.body === 'object' && !Array.isArray(read.body) ? (read.body as Record<string, unknown>) : null
  if (!body || !('save' in body || 'again' in body)) return lookupBody(read.body, read.bytes)

  if (!sameOrigin(request)) return refuse(403, NOT_FROM_THIS_SITE)
  try {
    if ('again' in body) return await lookUpAgain(request, body.again)
    return await saveNew(request, body, read.bytes)
  } catch (error) {
    console.error(`saving a plot failed: ${error instanceof Error ? error.message : String(error)}`)
    return refuse(500, SAVE_FAILED)
  }
}

async function saveNew(request: Request, body: Record<string, unknown>, bytes: number): Promise<Reply> {
  const save = body.save && typeof body.save === 'object' ? (body.save as Record<string, unknown>) : {}
  const name = plotName(save.name)
  if (!name) return refuse(400, NAME_NEEDED)
  // Signed out, refuse before any map is read. The session is read again when saving (RV10-8 kept
  // here on purpose): one read would mean holding a database connection open through the map
  // lookup, or handing a user id to the database helper outside asSignedInUser (PR7-9).
  if (!(await signedInUser(request.headers))) return refuse(401, SAVE_NEEDS_ACCOUNT)

  const place = { ...body }
  delete place.save
  const looked = await lookupBody(place, bytes)
  if (looked.status !== 200) return looked
  if (!isPlotAnswer(looked.body)) return refuse(400, ONLY_PLOTS_SAVED)
  const answer = looked.body

  const saved = await asSignedInUser(request.headers, async client => {
    // One save at a time per account, so saves arriving together cannot each pass the cap (SEC4-3).
    // A transaction lock, released at commit, so it is safe on the pooled connection.
    await client.query("select pg_advisory_xact_lock(hashtext(current_setting('app.user_id')))")
    const kept = await client.query<{ n: number }>('select count(*)::int as n from app.plots')
    if (kept.rows[0].n >= PLOTS_PER_ACCOUNT) return 'full' as const
    const plot = await client.query<{ id: string }>(
      "insert into app.plots (user_id, name, outline) values (current_setting('app.user_id'), $1, $2) returning id",
      [name, JSON.stringify(answer.plot)],
    )
    const plotId = plot.rows[0].id
    return { plotId, resultId: await storeResult(client, plotId, answer, fileOf(place)), name }
  })
  if (!saved) return refuse(401, SAVE_NEEDS_ACCOUNT)
  if (saved === 'full') return refuse(409, PLOTS_FULL)
  return { status: 200, body: { ...answer, saved } satisfies SavedAnswer }
}

async function lookUpAgain(request: Request, id: unknown): Promise<Reply> {
  if (typeof id !== 'string' || !UUID.test(id)) return refuse(404, PLOT_NOT_SAVED)
  const found = await asSignedInUser(request.headers, async client =>
  {
    const { rows } = await client.query<{ name: string; outline: PlotAnswer['plot'] }>('select name, outline from app.plots where id = $1', [id])
    return rows.length ? rows[0] : ('missing' as const)
  })
  if (!found) return refuse(401, SAVE_NEEDS_ACCOUNT)
  if (found === 'missing') return refuse(404, PLOT_NOT_SAVED)

  const place = outlinePlace(found.outline)
  const looked = await lookupBody(place, 0)
  if (looked.status !== 200) return looked
  if (!isPlotAnswer(looked.body)) return refuse(500, SAVE_FAILED)
  const answer = looked.body

  // The plot may have been deleted since it was read: then the result's foreign key refuses it.
  const resultId = await asSignedInUser(request.headers, async client => {
    const still = await client.query('select 1 from app.plots where id = $1', [id])
    if (still.rowCount === 0) return 'missing'
    // Deforest Lens's rebuilt outline is not a file the person gave, so none is kept (DR3-6).
    return storeResult(client, id, answer, null)
  })
  if (!resultId) return refuse(401, SAVE_NEEDS_ACCOUNT)
  if (resultId === 'missing') return refuse(404, PLOT_NOT_SAVED)
  return { status: 200, body: { ...answer, saved: { plotId: id, resultId, name: found.name } } satisfies SavedAnswer }
}

/** The signed-in person's plots, newest first, each with its results' dates; null when signed out. */
export async function myPlots(requestHeaders: Headers): Promise<PlotSummary[] | null> {
  return asSignedInUser(requestHeaders, async client => {
    const { rows } = await client.query<{ id: string; name: string; hectares: number; results: ResultSummary[] }>(
      `select p.id, p.name, (p.outline->>'hectares')::float8 as hectares,
         coalesce(json_agg(json_build_object('id', r.id, 'at', r.looked_up_at, 'commit', r.ran_on_commit)
           order by r.looked_up_at desc) filter (where r.id is not null), '[]') as results
       from app.plots p left join app.results r on r.plot_id = p.id
       group by p.id order by p.created_at desc`,
    )
    return rows
  })
}

/** One saved plot with every result, newest first; null when signed out, 'missing' when not theirs. */
export async function savedPlot(requestHeaders: Headers, id: string) {
  if (!UUID.test(id)) return 'missing' as const
  return asSignedInUser(requestHeaders, async client => {
    const plot = await client.query<{ name: string; outline: PlotAnswer['plot'] }>('select name, outline from app.plots where id = $1', [id])
    if (plot.rowCount === 0) return 'missing' as const
    const { name, outline } = plot.rows[0]
    const results = await client.query<{ id: string; at: Date; commit: string; lines: Pick<PlotAnswer, 'gfc2020' | 'hansen'>; has_file: boolean }>(
      `select id, looked_up_at as at, ran_on_commit as commit, lines, file_key is not null as has_file
       from app.results where plot_id = $1 order by looked_up_at desc`,
      [id],
    )
    return {
      id,
      name,
      results: results.rows.map(({ id, at, commit, lines, has_file }): SavedResult => ({
        id,
        at: at.toISOString(),
        commit,
        hasFile: has_file,
        answer: { at: at.toISOString(), plot: outline, ...lines },
      })),
    }
  })
}

/** The file a saved result came from; null when signed out, 'missing' when not theirs or kept no
 * file, 'gone' when its row names a file that storage no longer holds (RV10-6). One session read:
 * the row's absence is answered inside the signed-in work (RV10-8). */
export async function resultFile(requestHeaders: Headers, plotId: string, resultId: string) {
  if (!UUID.test(plotId) || !UUID.test(resultId)) return 'missing' as const
  const key = await asSignedInUser(requestHeaders, async client =>
    (await client.query<{ file_key: string | null }>(
      'select file_key from app.results where id = $1 and plot_id = $2', [resultId, plotId])).rows[0]?.file_key ?? ('missing' as const),
  )
  if (key === null || key === 'missing') return key
  return (await readResultFile(key)) ?? ('gone' as const)
}

/** Deletes one of the signed-in person's plots: its results by the foreign key's cascade, then its
 * files; if the files cannot be deleted, the rows come back and the person is told to try again. */
export async function deletePlot(request: Request, id: string): Promise<Reply> {
  if (!sameOrigin(request)) return refuse(403, NOT_FROM_THIS_SITE)
  if (!UUID.test(id)) return refuse(404, PLOT_NOT_SAVED)
  let deleted: number | null
  try {
    deleted = await asSignedInUser(request.headers, async client => {
      const count = (await client.query('delete from app.plots where id = $1', [id])).rowCount ?? 0
      if (count > 0) await deleteFiles(`${await userIdIn(client)}/${id}/`)
      return count
    })
  } catch (error) {
    console.error(`deleting a plot failed: ${error instanceof Error ? error.message : String(error)}`)
    return refuse(500, DELETE_FAILED)
  }
  if (deleted === null) return refuse(401, SAVE_NEEDS_ACCOUNT)
  if (deleted === 0) return refuse(404, PLOT_NOT_SAVED)
  return { status: 200, body: { deleted: id } }
}

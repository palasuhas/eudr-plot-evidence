/**
 * PURPOSE
 *
 *   The one place every shipment request goes through: a signed-in person opens a shipment,
 *   adds files or pasted notes, reviews what was found, corrects or confirms a place and asks
 *   for its map lookup. It keeps each person's shipments to themselves and within set limits.
 *
 * SUMMARY
 *
 *   - Every request checks sign-in first, and writes check they come from this site.
 *   - Limits: five open shipments, twelve items each, 4 MiB an item, 20 MiB stored per account.
 *   - A retried upload or create with the same key returns the first answer, never a duplicate.
 *   - A change made against an out-of-date view is refused, so two tabs cannot overwrite each other.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   intakeRequest
 *     The routes under ../app/api/intake/ hand their request and operation name here. services
 *     is replaced only by the tests (scripts/intake-test-db.mjs) to use PGlite and a fixed user.
 *   Locks
 *     createBatch and receive take an advisory lock on the account; receive also locks the batch
 *     row. Item, batch and storage counts are read under those locks, so two requests at once
 *     cannot both pass a limit.
 *   MAX_ACCOUNT_BYTES
 *     Stored content bytes plus record payloads across the account's unexpired batches, which
 *     the row rules already scope (owner, 2026-11-20, review PR29-S2). Refused as
 *     account_storage_limit.
 *   revision
 *     Each batch carries a revision; a selection or lookup sent with an older one gets 409.
 *   snapshot
 *     The review is one query, so polling never sees a half-written batch. It leaves out stored
 *     bytes and geometry.
 *
 * → ./intake-storage.ts, ./intake-lookup.ts, ./intake-retrieval.ts
 * → ../../db/migrations/0010_evidence_intake.sql
 * → ../../scripts/intake-api.test.mjs
 */
import 'server-only'
import { createHash } from 'node:crypto'
import type { PoolClient } from 'pg'
import { signedInUser, asSignedInUser, sameOrigin } from './auth'
import { MAX_BODY_BYTES, parseGeoJson, parsePoint, readBody } from './geometry'
import { isCountryCode } from './countries'
import { extractPendingSource } from './intake-storage'
import { runConfirmedLookup } from './intake-lookup'
import { isRecordId as uuid, retrieve, retrievalInput } from './intake-retrieval'

export const MAX_ACCOUNT_BYTES = 20 * 1024 * 1024
const json = (data: unknown, status = 200) => Response.json(data, { status, headers: { 'Cache-Control': 'private, no-store' } })
const error = (status: number, reason: string) => json({ error: reason }, status)
const missing = () => error(404, 'unavailable')
const login = () => error(401, 'sign_in_required')
const object = (v: unknown): v is Record<string, unknown> => !!v && typeof v === 'object' && !Array.isArray(v)

async function lockBatch(client: PoolClient, id: string) {
  const result = await client.query('select revision from app.intake_batches where id=$1 for update', [id])
  return result.rows[0]?.revision as number | undefined
}

async function createBatch(client: PoolClient, key: string) {
  await client.query("select pg_advisory_xact_lock(hashtextextended(current_setting('app.user_id'), 0))")
  const prior = await client.query('select id, expires_at from app.intake_batches where client_key=$1', [key])
  if (prior.rowCount) return json({ batchId: prior.rows[0].id, expiresAt: prior.rows[0].expires_at })
  const count = await client.query('select count(*)::int as n from app.intake_batches')
  if (count.rows[0].n >= 5) return error(429, 'active_batch_limit')
  const result = await client.query(
    "insert into app.intake_batches(user_id, client_key) values(current_setting('app.user_id'),$1) on conflict do nothing returning id,expires_at", [key])
  if (!result.rowCount) return error(409,'expired_batch_key')
  return json({ batchId: result.rows[0].id, expiresAt: result.rows[0].expires_at }, 201)
}

async function receive(client: PoolClient, batch: string, key: string, name: string, kind: string, bytes: Buffer) {
  if (!await lockBatch(client,batch)) return missing()
  const digest = createHash('sha256').update(bytes).digest('hex')
  const prior = await client.query('select id,digest,input_kind,name from app.intake_sources where batch_id=$1 and client_key=$2', [batch,key])
  if (prior.rowCount) {
    const item = prior.rows[0]
    return item.digest === digest && item.input_kind === kind && item.name === name
      ? String(item.id) : error(409,'item_key_conflict')
  }
  const count = await client.query('select count(*)::int as n from app.intake_sources where batch_id=$1',[batch])
  if (count.rows[0].n >= 12) return error(429,'batch_item_limit')
  // 20 MiB across the account's active batches (owner, 2026-11-20, review PR29-S2). The account
  // lock makes two uploads to different batches count one after the other. The row rules already
  // limit the sums to this account's unexpired batches.
  // ponytail: expired batches stop counting before the hourly eraser frees them, so stored bytes
  // can briefly pass 20 MiB; count them too if the free plan's 0.5 GB gets tight.
  await client.query("select pg_advisory_xact_lock(hashtextextended(current_setting('app.user_id'), 0))")
  const stored = await client.query(`select (select coalesce(sum(octet_length(content)),0) from app.intake_sources)
    + (select coalesce(sum(octet_length(payload::text)),0) from app.intake_records) as n`)
  if (Number(stored.rows[0].n) + bytes.length > MAX_ACCOUNT_BYTES) return error(429,'account_storage_limit')
  const result = await client.query(
    'insert into app.intake_sources(batch_id,client_key,name,input_kind,digest,content) values($1,$2,$3,$4,$5,$6) returning id',
    [batch,key,name,kind,digest,bytes])
  await client.query('update app.intake_batches set revision=revision+1 where id=$1',[batch])
  return String(result.rows[0].id)
}

async function snapshot(client: PoolClient, batch: string) {
  const result = await client.query(`select b.id as "batchId", b.revision, b.expires_at as "expiresAt",
    coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id',s.id,'clientKey',s.client_key,'name',s.name,'state',s.state,'reason',s.reason,'nextAction',case when s.reason='unsupported_format' then 'paste_relevant_text' end)) order by s.id) from app.intake_sources s where s.batch_id=b.id),'[]') as items,
    coalesce((select jsonb_agg(jsonb_strip_nulls(jsonb_build_object('id',r.id,'source',r.source_id,'reason',r.payload->'reason')) || (r.payload->'locator') order by r.id) from app.intake_records r where r.batch_id=b.id and r.kind='fragment'),'[]') as fragments,
    coalesce((select jsonb_agg((r.payload - 'geometry' - 'confirmed') || jsonb_strip_nulls(jsonb_build_object('id',r.id,'fragment',r.parent_id,'confirmed',(r.payload->'confirmed') - 'geometry')) order by r.id) from app.intake_records r where r.batch_id=b.id and r.kind='candidate'),'[]') as candidates
    from app.intake_batches b where b.id=$1`,[batch])
  return result.rowCount ? json(result.rows[0]) : missing()
}

function correction(input: unknown) {
  if (!object(input)) return null
  if (input.kind === 'country_mention' && isCountryCode(input.code)) return { kind: input.kind, code: input.code }
  if (input.kind === 'visit_point') {
    const checked = parsePoint(input)
    if ('point' in checked) return {kind: input.kind, ...checked.point}
  }
  if (input.kind === 'boundary' && object(input.geometry) &&
    ['Polygon','MultiPolygon'].includes(String(input.geometry.type)) && 'outline' in parseGeoJson(input.geometry)) {
    return {kind: input.kind, geometry: {type: input.geometry.type, coordinates: input.geometry.coordinates}}
  }
  return null
}

async function selectCandidate(client: PoolClient, batch: string, input: Record<string,unknown>) {
  const revision = await lockBatch(client,batch)
  if (!revision) return missing()
  if (revision !== input.revision) return error(409,'stale_revision')
  const edit = input.correction === undefined ? undefined : correction(input.correction)
  if (edit === null) return error(400,'invalid_correction')
  if (uuid(input.fragmentId)) {
    if (!edit) return error(400,'correction_required')
    const manual = await client.query(
      `insert into app.intake_records(batch_id,source_id,parent_id,client_key,kind,payload)
       select batch_id,source_id,id,'manual-review','candidate',$3::jsonb
       from app.intake_records where batch_id=$1 and id=$2 and kind='fragment'
       on conflict(batch_id,parent_id,client_key) do update set payload=excluded.payload returning id`,
      [batch,input.fragmentId,JSON.stringify({...edit,confirmed:edit,selectionRevision:revision+1})])
    if (!manual.rowCount) return missing()
    await client.query('update app.intake_batches set revision=revision+1 where id=$1',[batch])
    return json({candidateId:manual.rows[0].id,revision:revision+1})
  }
  const found = await client.query(
    "select payload from app.intake_records where batch_id=$1 and id=$2 and kind='candidate'", [batch,input.candidateId])
  if (!found.rowCount) return missing()
  const original = found.rows[0].payload
  const resolved = edit ? {...edit, farm: original.farm} : original.confirmed ?? original
  await client.query(
    "update app.intake_records set payload=payload || $3::jsonb where batch_id=$1 and id=$2",
    [batch,input.candidateId,JSON.stringify({confirmed:resolved,selectionRevision:revision+1})])
  await client.query('update app.intake_batches set revision=revision+1 where id=$1',[batch])
  return json({candidateId:input.candidateId,revision:revision+1})
}

async function itemBytes(request: Request) {
  if (Number(request.headers.get('content-length')) > MAX_BODY_BYTES) return error(413,'too_large')
  if (!request.body) return Buffer.alloc(0)
  const reader = request.body.getReader()
  const chunks: Uint8Array[] = []
  let total = 0
  for (;;) {
    const {done,value} = await reader.read()
    if (done) return Buffer.concat(chunks,total)
    total += value.byteLength
    if (total > MAX_BODY_BYTES) { await reader.cancel(); return error(413,'too_large') }
    chunks.push(value)
  }
}

export async function intakeRequest(request: Request, operation: 'create'|'review'|'item'|'selection'|'fragment'|'lookup'|'retrieve'|'citation',
  batch?: string, fragment?: string,
  services = { signedInUser, asSignedInUser, extractPendingSource }) {
  const h = request.headers
  if (request.method !== 'GET' && !sameOrigin(request)) return error(403,'origin')
  if (!await services.signedInUser(h)) return login()
  if (operation === 'create') {
    const key = h.get('Idempotency-Key')
    if (!uuid(key)) return error(400,'invalid_batch_key')
    return await services.asSignedInUser(h, c => createBatch(c,key)) ?? login()
  }
  if (!uuid(batch)) return missing()
  if (operation === 'retrieve' || operation === 'citation') {
    const open = operation === 'citation'
    const read = open ? {body:{op:'read',recordId:fragment}} : await readBody(request,2048)
    if ('error' in read) return error(read.status,read.error)
    const input = retrievalInput(read.body)
    if (!input) return error(400,'invalid_retrieval')
    const line = open ? new URL(request.url).searchParams.get('line') ?? undefined : undefined
    const result = await services.asSignedInUser(h,c => retrieve(c,batch,input,open,line))
    if (!result) return login()
    if (open && result.status === 200) {
      const record = (result.body as {record:{selectionRevision:number|null}}).record
      if (record.selectionRevision !== null && new URL(request.url).searchParams.get('selectionRevision') !== String(record.selectionRevision)) {
        return error(409,'version_changed')
      }
    }
    return json(result.body,result.status)
  }
  if (operation === 'lookup') {
    const read = await readBody(request,1024)
    if ('error' in read) return error(read.status,read.error)
    const input = read.body
    if (!object(input) || !uuid(input.candidateId) || typeof input.selectionRevision !== 'number' ||
      !Number.isSafeInteger(input.selectionRevision) || input.selectionRevision < 0) return error(400,'invalid_selection')
    return runConfirmedLookup(h,batch,input.candidateId,input.selectionRevision,services.asSignedInUser)
  }
  if (operation === 'review') return await services.asSignedInUser(h,c => snapshot(c,batch)) ?? login()
  if (operation === 'fragment') {
    if (!uuid(fragment)) return missing()
    return await services.asSignedInUser(h,async c => {
      const result = await c.query("select id,source_id as source,payload from app.intake_records where batch_id=$1 and id=$2 and kind='fragment'",[batch,fragment])
      return result.rowCount ? json(result.rows[0]) : missing()
    }) ?? login()
  }
  if (operation === 'selection') {
    const body = await readBody(request,64*1024)
    if ('error' in body) return error(body.status,body.error)
    if (!object(body.body) || uuid(body.body.candidateId) === uuid(body.body.fragmentId) ||
      !Number.isSafeInteger(body.body.revision)) return error(400,'invalid_selection')
    const input = body.body
    return await services.asSignedInUser(h,c => selectCandidate(c,batch,input)) ?? login()
  }
  const key = h.get('Idempotency-Key')
  let name: string
  try { name = decodeURIComponent(h.get('X-Item-Name') ?? '') }
  catch { return error(400,'invalid_item_name') }
  const kind = h.get('X-Item-Kind')
  if (!key || key.length > 128 || !name || name.length > 255 || /[\u0000-\u001f]/.test(name) ||
    (kind !== 'file' && kind !== 'paste')) return error(400,'invalid_item')
  const bytes = await itemBytes(request)
  if (bytes instanceof Response) return bytes
  const id = await services.asSignedInUser(h,c => receive(c,batch,key,name,kind,bytes))
  if (!id) return login()
  if (id instanceof Response) return id
  try {
    const state = await services.extractPendingSource(h,batch,id)
    if (!state) return login()
    if (state === 'unavailable') return missing()
    return json({id,clientKey:key,state})
  } catch {
    return json({id,clientKey:key,state:'pending',nextAction:'retry_item'},503)
  }
}

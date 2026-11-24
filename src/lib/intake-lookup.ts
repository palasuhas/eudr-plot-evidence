/**
 * PURPOSE
 *
 *   When a person has confirmed where a shipment's goods came from, this runs the same map lookup
 *   the rest of the app uses for that place and files the answer with it, including when a map
 *   could not be reached. The evidence then always matches the place that was confirmed.
 *
 * SUMMARY
 *
 *   - A country mention gets the country page's background; a point or a boundary gets the maps.
 *   - Only a confirmed place can be looked up. If the person changes the place meanwhile, the
 *     answer is refused rather than filed against the wrong version.
 *   - Asking again returns the stored answer.
 *   - Lookups across the account are paced, so the map sources are not flooded.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   lookupConfirmed
 *     Turns a confirmed place into the body lookupBody expects. A country's code is countries.ts's
 *     own three-letter one, passed straight to lookupCountry. `spatial` lets the check pass a recorded reader.
 *   runConfirmedLookup
 *     Reserves in a short transaction by claiming an evidence row with a token, runs the slow
 *     map read outside any transaction, then publishes only if the token still matches and the
 *     candidate's selectionRevision is unchanged.
 *   The pacing check
 *     An evidence row started within GAP_MS, or an unfinished claim within the timeout window,
 *     gives lookup_busy. A crashed worker's claim lapses by itself.
 *   Evidence key
 *     client_key `lookup-<selectionRevision>`, so each confirmed version keeps its own result.
 *
 * → ../app/api/intake/batches/[id]/lookups/route.ts
 * → ../../scripts/intake-lookup.test.mjs
 */
import 'server-only'
import { storageTransaction, storageLimitResponse } from './intake-budget'
import { randomUUID } from 'node:crypto'
import { asSignedInUser } from './auth'
import { lookupBody } from './lookup'
import { isCountryCode, lookupCountry } from './countries'
import { GAP_MS, TIMEOUT_MS, type Reply } from './plot-queue'
import { BACKGROUND_LABEL } from './wording'
import { gfcReader } from './sources/gfc2020'
import { hansenReader } from './sources/hansen'

type Place =
  | { kind: 'country_mention'; code: string }
  | { kind: 'visit_point'; latitude: number; longitude: number }
  | { kind: 'boundary'; geometry: object; farm?: string }

export async function lookupConfirmed(place: Place, spatial?: typeof lookupBody): Promise<Reply> {
  if (place.kind === 'country_mention') {
    // A code stored before the list's three-letter codes, or any other stranger, is said to be
    // unknown, not looked up as a name (review CR34-7).
    const result = isCountryCode(place.code) ? lookupCountry(place.code)
      : {error:'Deforest Lens does not recognise this country code. Please choose the country again.'}
    return 'error' in result ? {status:400,body:result} :
      {status:200,body:{label:BACKGROUND_LABEL,...result.answer}}
  }
  const body = place.kind === 'visit_point' ? {latitude:place.latitude,longitude:place.longitude} :
    {geojson:{type:'Feature',properties:{name:place.farm},geometry:place.geometry}}
  const bytes = Buffer.byteLength(JSON.stringify(body))
  if (spatial) return spatial(body,bytes)
  const deadline = AbortSignal.timeout(TIMEOUT_MS)
  return lookupBody(body,bytes,gfcReader(deadline),hansenReader(deadline))
}

const reply = (status: number, body: unknown) => Response.json(body, {
  status, headers: {'Cache-Control':'private, no-store'},
})
const fail = (status: number, error: string) => reply(status,{error})

async function confirmedLookup(headers: Headers, batch: string, candidate: string,
  version: number, transact = asSignedInUser, lookup = lookupConfirmed) {
  const tx = storageTransaction(transact)
  const token = randomUUID()
  const key = 'lookup-' + version
  const reservation = await tx(headers, async client => {
    const found = await client.query(
      "select source_id,payload from app.intake_records where batch_id=$1 and id=$2 and kind='candidate' for update",
      [batch,candidate])
    if (!found.rowCount) return fail(404,'unavailable')
    const {source_id, payload} = found.rows[0]
    if (!payload.confirmed) return fail(409,'confirm_place_first')
    if ((payload.selectionRevision ?? 0) !== version) return fail(409,'selection_changed')
    const stored = await client.query(
      "select id,payload from app.intake_records where batch_id=$1 and parent_id=$2 and client_key=$3 and kind='evidence'",
      [batch,candidate,key])
    const existing = stored.rows[0]
    if (existing?.payload.outcome) return reply(existing.payload.outcome.status,{
      evidenceId:existing.id,candidateId:candidate,selectionRevision:version,...existing.payload.outcome,
    })
    // Serialize starts across this account's batches. A crashed worker's reservation expires.
    const busy = await client.query(
      `select 1 from app.intake_records where kind='evidence'
        and batch_id in (select id from app.intake_batches) and (
        (payload->>'startedAt')::timestamptz > clock_timestamp() - $1::int * interval '1 millisecond'
        or (payload ? 'token' and (payload->>'startedAt')::timestamptz >
          clock_timestamp() - $2::int * interval '1 millisecond')) limit 1`,
      [GAP_MS,TIMEOUT_MS * 2])
    if (busy.rowCount) return fail(429,'lookup_busy')
    const claim = await client.query(
      `insert into app.intake_records(batch_id,parent_id,source_id,kind,client_key,payload)
       values($1,$2,$3,'evidence',$4,$5::jsonb || jsonb_build_object('startedAt',clock_timestamp()))
       on conflict(batch_id,parent_id,client_key) do update set payload=excluded.payload returning id`,
      [batch,candidate,source_id,key,JSON.stringify({token,selectionRevision:version,footprint:payload.confirmed})])
    return {id:String(claim.rows[0].id),place:payload.confirmed as Place}
  })
  if (!reservation) return fail(401,'sign_in_required')
  if (reservation instanceof Response) return reservation
  let outcome: Reply
  try { outcome = await lookup(reservation.place) }
  catch { outcome = {status:502,body:{error:'map_unavailable'}} }
  return await tx(headers,async client => {
    const current = await client.query(
      "select payload from app.intake_records where batch_id=$1 and id=$2 and kind='candidate' for update",[batch,candidate])
    if (!current.rowCount) return fail(404,'unavailable')
    const written = await client.query(
      `update app.intake_records set payload=(payload - 'token') ||
        jsonb_build_object('finishedAt',clock_timestamp(),'outcome',$4::jsonb)
        where batch_id=$1 and id=$2 and payload->>'token'=$3`,
      [batch,reservation.id,token,JSON.stringify(outcome)])
    if (!written.rowCount || (current.rows[0].payload.selectionRevision ?? 0) !== version) return fail(409,'selection_changed')
    return reply(outcome.status,{evidenceId:reservation.id,candidateId:candidate,selectionRevision:version,...outcome})
  }) ?? fail(401,'sign_in_required')
}

export function runConfirmedLookup(...args: Parameters<typeof confirmedLookup>) {
  return storageLimitResponse(() => confirmedLookup(...args))
}

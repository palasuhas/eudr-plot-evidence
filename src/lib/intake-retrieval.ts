/**
 * PURPOSE
 *
 *   Finds and opens the records in a person's shipment (source passages, confirmed places and
 *   map results) so every answer can point to the exact record behind it. A link that has gone
 *   out of date is refused rather than showing something that has since changed.
 *
 * SUMMARY
 *
 *   - Works inside the person's own signed-in database session, supplied by the caller.
 *   - Every follow-up read carries the shipment's version and the place's version.
 *   - A text match from elsewhere in the shipment is marked as context, not as the place's source.
 *   - Links are built from stored records only; uploaded text never chooses a tool or a URL.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   retrievalInput
 *     Validates the operation (search, read, list, evidence), its ids, versions and query before
 *     any SQL runs.
 *   retrieve
 *     Takes a share lock on the batch row so the revision cannot move mid-read. A stale revision
 *     or selectionRevision gives version_changed.
 *   Scope
 *     With candidateId, reads are confined to that place's own fragment, candidate and evidence;
 *     without it, search covers the whole shipment and is attributed source_context.
 *   citation
 *     Built from stored row ids, carrying selectionRevision; the citations route checks it again.
 *   full
 *     Previews trim text and drop geometry. Only a citation open returns the whole record.
 *
 * → ../app/api/intake/batches/[id]/retrieve/route.ts
 * → ../../scripts/intake-retrieval.test.mjs
 */
import 'server-only'
import type { PoolClient } from 'pg'

const pageSize = 12
export const isRecordId = (v: unknown): v is string => typeof v === 'string' &&
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)
const version = (v: unknown) => typeof v === 'number' && Number.isSafeInteger(v) && v >= 0

export function retrievalInput(value: unknown) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) return null
  const v = value as Record<string, unknown>
  if (v.op !== 'search' && v.op !== 'read' && v.op !== 'list' && v.op !== 'evidence') return null
  if (v.revision !== undefined && !version(v.revision)) return null
  if (v.cursor !== undefined && (!isRecordId(v.cursor) || !version(v.revision) ||
    (v.op !== 'list' && v.op !== 'search'))) return null
  if (v.candidateId !== undefined && !isRecordId(v.candidateId)) return null
  if (v.candidateId !== undefined ? !version(v.selectionRevision) : v.selectionRevision !== undefined) return null
  if (v.op === 'evidence' && !v.candidateId || v.op === 'read' && !isRecordId(v.recordId)) return null
  if (v.op === 'search' && (typeof v.query !== 'string' || !v.query.trim() || v.query.length > 160 ||
    v.query.includes('\0') || !v.query.isWellFormed())) return null
  return {
    op: v.op, query: typeof v.query === 'string' ? v.query.trim() : '',
    revision: v.revision as number | undefined, selectionRevision: v.selectionRevision as number | undefined,
    candidateId: v.candidateId as string | undefined, recordId: v.recordId as string | undefined,
    cursor: v.cursor as string | undefined,
  }
}
type Input = NonNullable<ReturnType<typeof retrievalInput>>
type Result = { status: number; body: unknown }

const unavailable = (): Result => ({status:404,body:{error:'unavailable'}})
const stale = (): Result => ({status:409,body:{error:'version_changed'}})

function citation(batch: string, id: string, selectionRevision?: number) {
  const suffix = selectionRevision === undefined ? '' : '?selectionRevision=' + selectionRevision
  return {id,href:'/api/intake/batches/' + batch + '/citations/' + id + suffix}
}

type MapLine = {key:string; value:unknown; source?:unknown; label?:unknown; unreachable?:unknown}
function mapLines(footprint: string, outcome: {status:number;body:Record<string,unknown>}): MapLine[] {
  const body = outcome.body
  if (outcome.status !== 200) return [{key:'availability',value:body.error}]
  if (footprint === 'visit_point') return [{key:'gfc2020',value:body.value,source:body.source}]
  if (footprint === 'country_mention') {
    const sources = body.sources as Record<string,unknown>
    return ['risk','tmf','hansen'].map(key=>({key,value:body[key],label:body.label,
      source:sources[key==='risk'?'eu':key]}))
  }
  return ['gfc2020','hansen'].map(key=>({key,...body[key] as Omit<MapLine,'key'>}))
}

export async function retrieve(client: PoolClient, batch: string, input: Input, full = false, line?: string): Promise<Result> {
  // Selection edits and extraction lock this same row before changing the batch revision.
  const batchRow = await client.query('select revision from app.intake_batches where id=$1 for share',[batch])
  if (!batchRow.rowCount) return unavailable()
  const revision: number = batchRow.rows[0].revision
  if (input.revision !== undefined && input.revision !== revision) return stale()
  const ok = (fields: object): Result => ({status:200,body:{batchId:batch,revision,...fields}})
  let origin: string | null = null
  if (input.candidateId) {
    const selected = await client.query(
      "select parent_id, payload->'selectionRevision' as version from app.intake_records where batch_id=$1 and id=$2 and kind='candidate' and payload ? 'confirmed'",
      [batch,input.candidateId])
    if (!selected.rowCount) return unavailable()
    if ((selected.rows[0].version ?? 0) !== input.selectionRevision) return stale()
    origin = selected.rows[0].parent_id
  }

  if (input.op === 'list' || input.op === 'search') {
    const listing = input.op === 'list'
    const common = [batch,input.cursor ?? null,input.candidateId ?? null]
    const result = listing ? await client.query(
      LIST_SQL, [...common,pageSize+1]) : await client.query(
      SEARCH_SQL, [batch,input.cursor ?? null,origin,input.query,pageSize+1])
    const rows = result.rows.slice(0,pageSize)
    return ok({scope:input.candidateId ? 'selected_place' : 'shipment',
      records:rows.map(row=>({...row,attribution:listing ? 'confirmed_place' : 'source_context',
        citation:citation(batch,row.id,listing ? row.selectionRevision : undefined)})),
      nextCursor:result.rows.length > pageSize ? rows.at(-1)?.id : null})
  }

  let id = input.recordId
  if (input.op === 'evidence') {
    const evidence = await client.query(
      "select id, payload ? 'outcome' as finished from app.intake_records where batch_id=$1 and parent_id=$2 and kind='evidence' and client_key=$3",
      [batch,input.candidateId,'lookup-'+input.selectionRevision])
    if (!evidence.rowCount || !evidence.rows[0].finished) {
      return ok({candidateId:input.candidateId,selectionRevision:input.selectionRevision,
        state:evidence.rowCount ? 'pending':'not_looked_up',records:[]})
    }
    id = evidence.rows[0].id
  }
  const result = await client.query(READ_SQL,[batch,id,full])
  if (!result.rowCount) return unavailable()
  const row = result.rows[0]
  if (origin && !(row.kind === 'fragment' ? row.id === origin : row.candidateId === input.candidateId)) return unavailable()
  if (row.kind !== 'fragment' && row.selectionRevision !== row.currentVersion) return stale()
  const {currentVersion, ...record} = row
  const ref = citation(batch,row.id,currentVersion ?? undefined)
  if (row.kind === 'evidence') {
    const lines = mapLines(row.data.footprint.kind,row.data.outcome).map(part=>({...part,
      citation:{...ref,line:part.key,href:ref.href+'&line='+part.key}}))
    if (line !== undefined) {
      const part = lines.find(entry=>entry.key===line)
      if (!part) return unavailable()
      return ok({record:{...record,attribution:'lookup_line',data:{footprint:row.data.footprint,
        finishedAt:row.data.finishedAt,line:part},citation:part.citation}})
    }
    return ok({record:{...record,attribution:'lookup',lines,citation:ref}})
  }
  if (line !== undefined) return unavailable()
  return ok({record:{...record,attribution:row.kind==='fragment'?'source_context':'confirmed_place',citation:ref}})
}

const LIST_SQL = `select id, parent_id as fragment, (payload->'confirmed') - 'geometry' as place,
  coalesce((payload->>'selectionRevision')::int,0) as "selectionRevision"
  from app.intake_records where batch_id=$1 and kind='candidate' and payload ? 'confirmed'
    and ($2::uuid is null or id>$2) and ($3::uuid is null or id=$3) order by id limit $4`
const SEARCH_SQL = `select r.id, r.source_id as source, s.name, r.payload->'locator' as locator,
  substring(r.payload->>'text' from greatest(1,hit.pos-80) for 400) as excerpt
  from app.intake_records r join app.intake_sources s on (s.batch_id,s.id)=(r.batch_id,r.source_id)
  cross join lateral (select strpos(lower(r.payload->>'text'),lower($4::text)) as pos) hit
  where r.batch_id=$1 and r.kind='fragment' and ($2::uuid is null or r.id>$2)
    and ($3::uuid is null or r.id=$3) and hit.pos>0 order by r.id limit $5`
const READ_SQL = `select r.id,r.kind,r.source_id as source,s.name,f.payload->'locator' as locator,f.id as fragment,
  c.id as "candidateId",case when c.id is not null then coalesce((c.payload->>'selectionRevision')::int,0) end as "currentVersion",
  case when r.kind='evidence' then (r.payload->>'selectionRevision')::int when r.kind='candidate' then coalesce((r.payload->>'selectionRevision')::int,0) end as "selectionRevision",
  case r.kind when 'fragment' then jsonb_build_object('text',case when $3::boolean then r.payload->>'text' else left(r.payload->>'text',2048) end,'truncated',not $3 and length(r.payload->>'text')>2048)
    when 'candidate' then case when $3 then r.payload->'confirmed' else (r.payload->'confirmed')-'geometry' end
    when 'evidence' then case when $3 then r.payload - 'token' else
      (r.payload - 'footprint' - 'outcome') || jsonb_build_object('footprint',(r.payload->'footprint') - 'geometry','outcome',(r.payload->'outcome') #- '{body,plot,polygons}') end end as data
  from app.intake_records r join app.intake_sources s on (s.batch_id,s.id)=(r.batch_id,r.source_id)
  left join app.intake_records c on c.batch_id=r.batch_id and c.kind='candidate' and c.id=case when r.kind='candidate' then r.id when r.kind='evidence' then r.parent_id end
  join app.intake_records f on f.batch_id=r.batch_id and f.kind='fragment' and f.id=case when r.kind='fragment' then r.id else c.parent_id end
  where r.batch_id=$1 and r.id=$2 and (r.kind='fragment' or (c.payload ? 'confirmed' and (r.kind='candidate' or (r.kind='evidence' and r.payload ? 'outcome'))))`

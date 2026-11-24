/**
 * PURPOSE
 *
 *   When a person adds a file to a shipment, this saves everything read from it together, so a
 *   retry or a crash never leaves part of a file behind or saves it again.
 *
 * SUMMARY
 *
 *   - Runs inside the person's own signed-in database session.
 *   - If reading is interrupted, the original file stays waiting to be read again.
 *   - After reading, the raw file is dropped and only the passages and suggested places are kept.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   extractReceipt
 *     Locks the account, then the batch and source rows (for update), so concurrent retries queue
 *     behind each other. A source that is no longer pending returns its saved state.
 *   Bulk insert
 *     jsonb_to_recordset writes every fragment and candidate in a statement; each candidate
 *     points to its fragment by a fresh id.
 *   content=null
 *     The raw bytes are cleared in the same transaction, and the batch revision is bumped so a
 *     review sees the change.
 *
 * → ./intake-readers.ts
 * → ../../scripts/intake-api.test.mjs
 */
import 'server-only'
import { withinIntakeBudget } from './intake-budget'
import { asSignedInUser } from './auth'
import { randomUUID } from 'node:crypto'
import { extractShipment } from './intake-readers'
import type { PoolClient } from 'pg'

export async function extractPendingSource(
  requestHeaders: Headers, batchId: string, sourceId: string,
) {
  return asSignedInUser(requestHeaders, client => extractReceipt(client, batchId, sourceId))
}

export function extractReceipt(client: PoolClient, batchId: string, sourceId: string) {
  return withinIntakeBudget(client, () => extract(client, batchId, sourceId))
}

async function extract(client: PoolClient, batchId: string, sourceId: string) {
  const batch = await client.query('select id from app.intake_batches where id=$1 for update',[batchId])
  if (!batch.rowCount) return 'unavailable'
  const { rows } = await client.query(
    'select state, content, name, input_kind from app.intake_sources where batch_id=$1 and id=$2 for update',
    [batchId, sourceId],
  )
  const source = rows[0]
  if (!source) return 'unavailable'
  if (source.state !== 'pending') return source.state as 'ready' | 'needs_review'
  const result = extractShipment(source.content, source.name, source.input_kind)
  const records = result.fragments.flatMap(({ candidates, ...fragment }) => {
    const id = randomUUID()
    return [
      { id, parent: null, kind: 'fragment', payload: fragment },
      ...candidates.map(payload => ({ id: randomUUID(), parent: id, kind: 'candidate', payload })),
    ]
  })
  if (records.length) {
    await client.query(
      `insert into app.intake_records(batch_id,source_id,id,parent_id,kind,payload)
       select $1,$2,id,parent,kind,payload from jsonb_to_recordset($3::jsonb)
         as r(id uuid,parent uuid,kind text,payload jsonb)`,
      [batchId, sourceId, JSON.stringify(records)],
    )
  }
  const update = await client.query(
    'update app.intake_sources set state=$3, reason=$4, content=null where batch_id=$1 and id=$2',
    [batchId, sourceId, result.state, result.reason ?? null],
  )
  if (update.rowCount !== 1) throw new Error('Shipment expired during extraction')
  await client.query('update app.intake_batches set revision=revision+1 where id=$1',[batchId])
  return result.state
}

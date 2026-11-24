/**
 * PURPOSE
 *   Keep every shipment write within the person's storage allowance, including work that
 *   expands a file into passages, corrections, map evidence and conversation replies.
 * SUMMARY
 *   - Serialises writes per account before any batch or record lock is taken.
 *   - Measures PostgreSQL's stored JSON text after the complete change; an excess rolls back.
 *   - Counts active shipment content and payloads, matching their row visibility rules.
 * THE DETAIL, FOR DEVELOPERS
 *   withinIntakeBudget runs inside the caller's transaction. The caller must let its error
 *   escape that transaction so all writes and revision changes roll back together.
 *   Expired rows and database overhead are outside this logical allowance.
 * → ../../scripts/intake-budget.test.mjs
 */
import 'server-only'
import type { PoolClient } from 'pg'
import type { asSignedInUser } from './auth'

export const MAX_ACCOUNT_BYTES = 20 * 1024 * 1024

export class IntakeStorageLimit extends Error {
  constructor() { super('account_storage_limit') }
}

async function storedBytes(client: PoolClient) {
  const result = await client.query(`select
    (select coalesce(sum(octet_length(content)),0) from app.intake_sources)
    + (select coalesce(sum(octet_length(payload::text)),0) from app.intake_records) as n`)
  return Number(result.rows[0].n)
}

export async function withinIntakeBudget<T>(client: PoolClient, work: () => Promise<T>): Promise<T> {
  await client.query("select pg_advisory_xact_lock(hashtextextended(current_setting('app.user_id'),0))")
  const before = await storedBytes(client)
  const result = await work()
  const after = await storedBytes(client)
  // Previously oversized accounts may still read, replay or reduce their stored content.
  if (after > MAX_ACCOUNT_BYTES && after > before) throw new IntakeStorageLimit()
  return result
}

export function storageTransaction(transact: typeof asSignedInUser): typeof asSignedInUser {
  return (headers, work) => transact(headers, client => withinIntakeBudget(client, () => work(client)))
}

export async function storageLimitResponse(work: () => Promise<Response>): Promise<Response> {
  try { return await work() }
  catch (error) {
    if (!(error instanceof IntakeStorageLimit)) throw error
    return Response.json({error: error.message}, {status:429,headers:{'Cache-Control':'private, no-store'}})
  }
}

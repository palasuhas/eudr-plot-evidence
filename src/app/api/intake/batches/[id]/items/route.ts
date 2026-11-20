/**
 * PURPOSE
 *
 *   Adds a file or pasted text to a shipment and reads it straight away.
 *
 * SUMMARY
 *
 *   - Works only when the shipment feature is on and the person is signed in.
 *   - Sending the same item again does not add it again; a failed read can be retried.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   POST
 *     Hands to intakeRequest 'item'. intakeEndpoint (the feature switch) wraps it; intakeRequest checks same origin for
 *     writes, sign-in and the batch id.
 *     The raw body is the item; Idempotency-Key, X-Item-Name and X-Item-Kind describe it, and
 *     the body is capped at MAX_BODY_BYTES while it streams.
 *
 * → ../../../../../../lib/intake-api.ts
 * → ../../../../../../../scripts/intake-api.test.mjs
 */
import { intakeEndpoint } from '@/lib/intake-release'
import { intakeRequest } from '@/lib/intake-api'

export async function POST(request: Request, context: RouteContext<'/api/intake/batches/[id]/items'>) {
  const { id } = await context.params
  return intakeEndpoint(async () => intakeRequest(request, 'item', id))
}

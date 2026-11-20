/**
 * PURPOSE
 *
 *   Starts a new shipment for the signed-in person: the folder their files and confirmed places
 *   are kept in.
 *
 * SUMMARY
 *
 *   - Works only when the shipment feature is on and the person is signed in.
 *   - Sending the same request again returns the same shipment.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   POST
 *     Hands to intakeRequest 'create', inside intakeEndpoint (the feature switch). Needs a
 *     UUID Idempotency-Key; a cap on open shipments per account gives active_batch_limit.
 *
 * → ../../../../lib/intake-api.ts
 * → ../../../../../scripts/intake-api.test.mjs
 */
import { intakeEndpoint } from '@/lib/intake-release'
import { intakeRequest } from '@/lib/intake-api'

export async function POST(request: Request) {
  return intakeEndpoint(async () => intakeRequest(request, 'create'))
}

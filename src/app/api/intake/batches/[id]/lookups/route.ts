/**
 * PURPOSE
 *
 *   Looks up a place the person confirmed and returns its dated map evidence.
 *
 * SUMMARY
 *
 *   - Works only when the shipment feature is on and the person is signed in.
 *   - Only a confirmed place can be looked up.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   POST
 *     Hands to intakeRequest 'lookup', which passes to runConfirmedLookup in intake-lookup.ts.
 *     intakeEndpoint (the feature switch) wraps it; intakeRequest checks same origin for
 *     writes, sign-in and the batch id.
 *     The body carries candidateId and selectionRevision.
 *
 * → ../../../../../../lib/intake-api.ts
 * → ../../../../../../../scripts/intake-api.test.mjs
 */
import { intakeEndpoint } from '@/lib/intake-release'
import { intakeRequest } from '@/lib/intake-api'

export async function POST(request: Request, context: RouteContext<'/api/intake/batches/[id]/lookups'>) {
  const { id } = await context.params
  return intakeEndpoint(async () => intakeRequest(request, 'lookup', id))
}

/**
 * PURPOSE
 *
 *   Lets the shipment screen search and list the person's own shipment records.
 *
 * SUMMARY
 *
 *   - Works only when the shipment feature is on and the person is signed in.
 *   - Every record returned carries a link to open it.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   POST
 *     Hands to intakeRequest 'retrieve', which passes to retrieve in intake-retrieval.ts.
 *     intakeEndpoint (the feature switch) wraps it; intakeRequest checks same origin for
 *     writes, sign-in and the batch id.
 *     The body is capped and checked by retrievalInput.
 *
 * → ../../../../../../lib/intake-api.ts
 * → ../../../../../../../scripts/intake-api.test.mjs
 */
import { intakeEndpoint } from '@/lib/intake-release'
import { intakeRequest } from '@/lib/intake-api'

export async function POST(request: Request, context: RouteContext<'/api/intake/batches/[id]/retrieve'>) {
  return intakeEndpoint(async () => intakeRequest(request,'retrieve',(await context.params).id))
}

/**
 * PURPOSE
 *
 *   Opens a passage read from a file in the person's shipment.
 *
 * SUMMARY
 *
 *   - Works only when the shipment feature is on and the person is signed in.
 *   - Opens only a passage from the person's own shipment.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   GET
 *     Hands to intakeRequest 'fragment'. intakeEndpoint (the feature switch) wraps it; intakeRequest checks same origin for
 *     writes, sign-in and the batch id.
 *     The fragment id must be a UUID; an unknown id gives 404 unavailable.
 *
 * → ../../../../../../../lib/intake-api.ts
 * → ../../../../../../../../scripts/intake-api.test.mjs
 */
import { intakeEndpoint } from '@/lib/intake-release'
import { intakeRequest } from '@/lib/intake-api'

export async function GET(request: Request, context: RouteContext<'/api/intake/batches/[id]/fragments/[fragment]'>) {
  const { id, fragment } = await context.params
  return intakeEndpoint(async () => intakeRequest(request, 'fragment', id, fragment))
}

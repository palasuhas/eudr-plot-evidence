/**
 * PURPOSE
 *
 *   Records which suggested place a person confirms, or the correction they made to it.
 *
 * SUMMARY
 *
 *   - Works only when the shipment feature is on and the person is signed in.
 *   - A confirmation made against an out-of-date view is refused.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   POST
 *     Hands to intakeRequest 'selection'. intakeEndpoint (the feature switch) wraps it; intakeRequest checks same origin for
 *     writes, sign-in and the batch id.
 *     The body must name a candidateId or a fragmentId, not a mix, with the batch revision;
 *     a stale revision gives stale_revision.
 *
 * → ../../../../../../lib/intake-api.ts
 * → ../../../../../../../scripts/intake-api.test.mjs
 */
import { intakeEndpoint } from '@/lib/intake-release'
import { intakeRequest } from '@/lib/intake-api'

export async function POST(request: Request, context: RouteContext<'/api/intake/batches/[id]/selections'>) {
  const { id } = await context.params
  return intakeEndpoint(async () => intakeRequest(request, 'selection', id))
}

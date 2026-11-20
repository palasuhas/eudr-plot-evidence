/**
 * PURPOSE
 *
 *   Shows a person everything in their shipment: its files, the passages read from them and the
 *   places suggested or confirmed.
 *
 * SUMMARY
 *
 *   - Works only when the shipment feature is on and the person is signed in.
 *   - Shows only the person's own shipment.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   GET
 *     Hands to intakeRequest 'review'. intakeEndpoint (the feature switch) wraps it; intakeRequest checks same origin for
 *     writes, sign-in and the batch id.
 *     The snapshot is read in a query, so polling never sees a partly written state.
 *
 * → ../../../../../lib/intake-api.ts
 * → ../../../../../../scripts/intake-api.test.mjs
 */
import { intakeEndpoint } from '@/lib/intake-release'
import { intakeRequest } from '@/lib/intake-api'

export async function GET(request: Request, context: RouteContext<'/api/intake/batches/[id]'>) {
  const { id } = await context.params
  return intakeEndpoint(async () => intakeRequest(request, 'review', id))
}

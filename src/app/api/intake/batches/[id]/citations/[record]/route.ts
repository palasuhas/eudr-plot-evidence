/**
 * PURPOSE
 *
 *   Opens the exact record an answer cited, so a person can check the claim against its source.
 *
 * SUMMARY
 *
 *   - Works only when the shipment feature is on and the person is signed in.
 *   - A link to a place that has since changed is refused, not shown with new content.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   GET
 *     Hands to intakeRequest 'citation', which reads the full record through retrieve in
 *     intake-retrieval.ts. intakeEndpoint (the feature switch) wraps it; intakeRequest checks same origin for
 *     writes, sign-in and the batch id.
 *     The selectionRevision and line query values must match, or it gives version_changed.
 *
 * → ../../../../../../../lib/intake-api.ts
 * → ../../../../../../../../scripts/intake-api.test.mjs
 */
import { intakeEndpoint } from '@/lib/intake-release'
import { intakeRequest } from '@/lib/intake-api'

export async function GET(request: Request, context: RouteContext<'/api/intake/batches/[id]/citations/[record]'>) {
  const {id,record} = await context.params
  return intakeEndpoint(async () => intakeRequest(request,'citation',id,record))
}

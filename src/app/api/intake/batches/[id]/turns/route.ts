/**
 * PURPOSE
 *
 *   Answers a question the person asks about a confirmed place in their shipment, with every
 *   sentence linked to the record it rests on.
 *
 * SUMMARY
 *
 *   - Works only when the shipment feature is on and the person is signed in.
 *   - Uses the same daily AI allowance as the other AI helpers.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   POST
 *     Hands to chatTurn in intake-chat.ts, inside intakeEndpoint (the feature switch). chatTurn
 *     does its own same-origin, sign-in, batch-id and body checks.
 *
 * → ../../../../../../lib/intake-chat.ts
 * → ../../../../../../../scripts/intake-chat-check.mjs
 */
import { intakeEndpoint } from '@/lib/intake-release'
import { chatTurn } from '@/lib/intake-chat'

export async function POST(request: Request, context: RouteContext<'/api/intake/batches/[id]/turns'>) {
  return intakeEndpoint(async () => chatTurn(request,(await context.params).id))
}

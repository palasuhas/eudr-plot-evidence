/**
 * PURPOSE
 *
 *   Every lookup on the page sends the place to Deforest Lens's server the same way and fails the same
 *   way. This is that one way, so a fix to how a failure reads reaches every lookup at once.
 *
 * SUMMARY
 *
 *   - Sends a value as JSON and gives back the server's answer, or one sentence saying why not.
 *   - A request that never left says so; a refusal is shown in the server's own words; anything
 *     else the server could not answer says that.
 *   - The whole-file lookup, which retries and paces by the answer's status, uses the same request
 *     underneath and reads the status itself (plan 4, P4R-6).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   send
 *     Browser code: no `server-only`, and it imports only wording. A platform error page (a
 *     timeout, say) is not JSON, so it reads as the server not answering. Replaces four copies
 *     in the lookup components (review RV3-1).
 *   post
 *     The request itself: JSON out, the status and the JSON body (null when there is none) back.
 *     A request that never left throws, so the caller decides how that reads: send says
 *     LOOKUP_NOT_SENT; the queue counts it as a try that timed out. The signal lets the queue
 *     give up a request at its deadline.
 *
 * → ../components/PointLookup.tsx, ../components/PlotLookup.tsx, ../components/CountryLookup.tsx,
 *   ../components/SatellitePictures.tsx, ../components/PlotQueue.tsx
 */
import { LOOKUP_NOT_SENT, SERVER_DID_NOT_ANSWER } from "./wording";

export async function post(url: string, value: unknown, signal?: AbortSignal): Promise<{ ok: boolean; status: number; body: unknown }> {
  const response = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(value),
    signal,
  });
  return { ok: response.ok, status: response.status, body: await response.json().catch(() => null) };
}

export async function send<Answer>(url: string, value: unknown, signal?: AbortSignal): Promise<{ answer: Answer } | { error: string }> {
  let reply: Awaited<ReturnType<typeof post>>;
  try {
    reply = await post(url, value, signal);
  } catch {
    return { error: LOOKUP_NOT_SENT };
  }
  if (!reply.ok || !reply.body) return { error: (reply.body as { error?: string } | null)?.error ?? SERVER_DID_NOT_ANSWER };
  return { answer: reply.body as Answer };
}

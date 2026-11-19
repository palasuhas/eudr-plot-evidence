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
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   send
 *     Browser code: no `server-only`, and it imports only wording. A platform error page (a
 *     timeout, say) is not JSON, so it reads as the server not answering. Replaces four copies
 *     in the lookup components (review RV3-1).
 *
 * → ../components/PointLookup.tsx, ../components/PlotLookup.tsx, ../components/CountryLookup.tsx,
 *   ../components/SatellitePictures.tsx
 */
import { LOOKUP_NOT_SENT, SERVER_DID_NOT_ANSWER } from "./wording";

export async function send<Answer>(url: string, value: unknown): Promise<{ answer: Answer } | { error: string }> {
  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(value),
    });
  } catch {
    return { error: LOOKUP_NOT_SENT };
  }
  const body = await response.json().catch(() => null);
  if (!response.ok || !body) return { error: body?.error ?? SERVER_DID_NOT_ANSWER };
  return { answer: body as Answer };
}

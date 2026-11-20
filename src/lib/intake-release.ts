/**
 * PURPOSE
 *
 *   An on/off switch for the whole shipment feature. A deployment shows it only after it is turned
 *   on, so it can ship switched off without touching sign-in, the ordinary lookup or the other AI
 *   helpers.
 *
 * SUMMARY
 *
 *   - Off: every shipment address answers "not found" before reading the session or the request.
 *   - On: an unexpected error gives a plain "unavailable" answer, with no detail sent to the
 *     browser.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   intakeEndpoint
 *     Wraps every route under api/intake. EVIDENCE_INTAKE_ENABLED must be exactly the string
 *     "1"; any other value gives a 404 with error unavailable.
 *   Error handling
 *     A throw becomes a 503 with intake_unavailable. The log line leaves the error out, so no
 *     shipment content reaches the logs.
 *   Cache-Control
 *     Every answer is private, no-store.
 *
 * → ../../scripts/intake-release.test.mjs
 */
export async function intakeEndpoint(run: () => Promise<Response>) {
  if (process.env.EVIDENCE_INTAKE_ENABLED !== '1') {
    return Response.json({error:'unavailable'}, {status:404,headers:{'Cache-Control':'private, no-store'}})
  }
  try {
    return await run()
  } catch {
    console.error('intake: request failed')
    return Response.json({error:'intake_unavailable'}, {status:503,headers:{'Cache-Control':'private, no-store'}})
  }
}

/**
 * PURPOSE
 *
 *   A person with a file of many plots wants each one looked up without pressing a button per
 *   plot. This sends the plots to Deforest Lens's one lookup one at a time, slowly enough to stay inside the
 *   lookup's limit of 30 a minute, so nobody's lookup is turned away for going too fast. A plot
 *   that is turned away or takes too long is tried once more, then marked as not looked up, so
 *   a person can try it again.
 *
 * SUMMARY
 *
 *   - Up to 100 plots a run (owner, 2026-11-15); one request at a time, at least two seconds apart,
 *     retries included.
 *   - A 429 or a timeout waits, then tries the same plot once more; a second miss marks it "Not
 *     looked up". A refusal with a reason, such as a plot too large, is shown as it is and not retried.
 *   - Stop ends the run after the plot in flight; the plots after it are marked not looked up.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   runQueue
 *     Pure apart from what it is given: the send, the clock and the sleep come in as arguments,
 *     so scripts/plot-queue.test.mjs runs it on a fake clock against a stand-in lookup.
 *   GAP_MS
 *     60 s / 30 = 2 s between the starts of any two requests, the lookup's firewall rule
 *     (scaffold-tasks.md, task 10). The rule counts per region, so this is the floor, not a margin.
 *   requestFor
 *     A Polygon or MultiPolygon goes as the outline; a Point goes as a spot, plan 2's lookup, since
 *     a point says nothing of the plot's shape (finish-questions.md, Q7). Anything else is not sent.
 *
 * → ../../scripts/plot-queue.test.mjs
 * → ../components/PlotQueue.tsx
 * → ../../docs/plans/4-finish/finish-tasks.md#15-every-plot-in-a-file-looked-up-in-one-go
 */

export const MAX_QUEUE_PLOTS = 100
export const GAP_MS = 2_000
export const RETRY_WAIT_MS = 10_000
export const TIMEOUT_MS = 30_000

export type Reply = { status: number; body: unknown }
export type Outcome =
  | { state: 'answered'; body: unknown }
  | { state: 'refused'; error: string }
  | { state: 'not-looked-up' }
  | { state: 'not-sent' }

/* `timeout` is the request's deadline, apart from `sleep` so a test can run out a deadline on its own. */
export type Clock = { now: () => number; sleep: (ms: number) => Promise<void>; timeout: (ms: number) => Promise<void> }
const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms))
export const realClock: Clock = { now: () => Date.now(), sleep: wait, timeout: wait }
/* When the next request may start. One per page, shared by every run, a single plot's retry included. */
export type Pacer = { nextStart: number }

/* What the lookup is sent for one plot, or null when it is neither an outline nor a point. */
export function requestFor(feature: unknown): Record<string, unknown> | null {
  const geometry = (feature as { geometry?: { type?: unknown; coordinates?: unknown } })?.geometry
  if (geometry?.type === 'Polygon' || geometry?.type === 'MultiPolygon') return { geojson: feature }
  const point = geometry?.type === 'Point' && Array.isArray(geometry.coordinates) ? geometry.coordinates : null
  if (point) return { latitude: point[1], longitude: point[0] }
  return null
}

type Options = {
  plots: unknown[]
  send: (request: Record<string, unknown>, signal: AbortSignal) => Promise<Reply>
  onOutcome: (index: number, outcome: Outcome) => void
  stopped: () => boolean
  pacer: Pacer
  clock?: Clock
  makeRequest?: (item: unknown) => Record<string, unknown> | null
}

export async function runQueue({ plots, send, onOutcome, stopped, pacer, clock = realClock, makeRequest = requestFor }: Options) {
  /* One request, started no sooner than the gap allows, given up after TIMEOUT_MS. */
  async function attempt(request: Record<string, unknown>): Promise<Reply | 'timeout'> {
    const early = pacer.nextStart - clock.now()
    if (early > 0) await clock.sleep(early)
    pacer.nextStart = clock.now() + GAP_MS
    const controller = new AbortController()
    const timer = clock.timeout(TIMEOUT_MS).then(() => 'timeout' as const)
    const reply = await Promise.race([send(request, controller.signal).catch(() => 'timeout' as const), timer])
    if (reply === 'timeout') controller.abort()
    return reply
  }

  const queue = plots.slice(0, MAX_QUEUE_PLOTS)
  /* After Stop, every plot still to go is said to be not looked up, so each can be tried again (P4R-3). */
  const stopRest = (from: number) => queue.slice(from).forEach((_, k) => onOutcome(from + k, { state: 'not-looked-up' }))
  for (const [index, plot] of queue.entries()) {
    if (stopped()) return stopRest(index)
    const request = makeRequest(plot)
    if (!request) {
      onOutcome(index, { state: 'not-sent' })
      continue
    }
    let reply = await attempt(request)
    if (reply === 'timeout' || reply.status === 429) {
      await clock.sleep(RETRY_WAIT_MS)
      if (stopped()) return stopRest(index)
      reply = await attempt(request)
    }
    if (reply === 'timeout' || reply.status === 429 || reply.status >= 500) onOutcome(index, { state: 'not-looked-up' })
    else if (reply.status >= 400) onOutcome(index, { state: 'refused', error: String((reply.body as { error?: unknown })?.error ?? '') })
    else onOutcome(index, { state: 'answered', body: reply.body })
  }
}

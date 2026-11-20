/**
 * PURPOSE
 *
 *   On the shipment screen, sends the places a person picked to the map lookup in turn, at the
 *   app's usual pace, so a long list does not overload the map sources.
 *
 * SUMMARY
 *
 *   - Each result comes back tagged with the place's position in the person's list.
 *   - The page keeps its pacer across runs, so starting again does not skip the wait.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   runShipmentQueue
 *     A thin wrapper over plot-queue's runQueue. `send` posts each selection to the batch's
 *     lookups route. More than MAX_QUEUE_PLOTS selections are refused up front.
 *   Browser code
 *     No server-only import: it runs in the browser and holds no key.
 *
 * → ./plot-queue.ts
 * → ../app/api/intake/batches/[id]/lookups/route.ts
 */
import { MAX_QUEUE_PLOTS, runQueue, type Pacer, type Outcome, type Clock } from './plot-queue'

type Selection = { candidateId: string; selectionRevision: number }
export function runShipmentQueue(batchId: string, selections: Selection[], pacer: Pacer,
  onOutcome: (index: number, result: Outcome) => void, stopped: () => boolean, clock?: Clock) {
  if (selections.length > MAX_QUEUE_PLOTS) throw new RangeError('Select at most 100 places per run')
  return runQueue({
    plots: selections, pacer, stopped, onOutcome, clock, makeRequest: item => ({...item as Selection}),
    send: async (input, signal) => {
      const response = await fetch('/api/intake/batches/' + encodeURIComponent(batchId) + '/lookups',{
        method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(input),signal,
      })
      return {status:response.status,body:await response.json()}
    },
  })
}

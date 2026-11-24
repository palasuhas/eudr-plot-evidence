/**
 * PURPOSE
 *   Stop an outside map or picture service from keeping a request open indefinitely or sending
 *   more data than the app can safely use.
 * SUMMARY
 *   - A deadline covers both response headers and the streamed body.
 *   - Counts actual bytes even when the server omits or misstates its length.
 * THE DETAIL, FOR DEVELOPERS
 *   fetchBytes composes a caller's deadline with a per-read timeout. The stream is cancelled
 *   on excess or abort, and the timer and listener are released on every exit.
 * → ../../../scripts/bounded-fetch.test.mjs
 */
import 'server-only'

/** A caller may stop waiting for a shared header without cancelling other callers' read. */
export function waitForSignal<T>(work: Promise<T>, signal?: AbortSignal): Promise<T> {
  if (!signal) return work
  return new Promise((resolve,reject) => {
    const abort = () => reject(signal.reason)
    signal.addEventListener('abort',abort,{once:true})
    work.then(value => {
      signal.removeEventListener('abort',abort)
      resolve(value)
    },error => {
      signal.removeEventListener('abort',abort)
      reject(error)
    })
    if (signal.aborted) abort()
  })
}

export async function fetchBytes(url: string, init: RequestInit, maxBytes: number,
  fetcher: typeof fetch = fetch, timeoutMs = 15_000) {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(new Error('Upstream read timed out')), timeoutMs)
  const signal = init.signal ? AbortSignal.any([init.signal,controller.signal]) : controller.signal
  let reader: ReadableStreamDefaultReader<Uint8Array> | undefined
  const cancel = () => { void reader?.cancel().catch(() => {}) }
  try {
    const response = await fetcher(url,{...init,signal})
    reader = response.body?.getReader()
    signal.addEventListener('abort',cancel,{once:true})
    signal.throwIfAborted()
    if (Number(response.headers.get('content-length')) > maxBytes) throw new Error('Upstream response too large')
    const chunks: Uint8Array[] = []
    let size=0
    while (reader) {
      const {done,value} = await reader.read()
      signal.throwIfAborted()
      if (done) break
      size+=value.byteLength
      if (size>maxBytes) throw new Error('Upstream response too large')
      chunks.push(value)
    }
    return {response,bytes:Buffer.concat(chunks,size)}
  } catch (error) {
    cancel()
    throw error
  } finally {
    clearTimeout(timer)
    signal.removeEventListener('abort',cancel)
    reader?.releaseLock()
  }
}

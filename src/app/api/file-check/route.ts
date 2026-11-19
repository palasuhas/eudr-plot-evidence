/**
 * PURPOSE
 *
 *   The address the entry page asks when someone checks a plot file against the EU's rules. The
 *   file is read and checked on the server, so the one parser that checks it is the one that
 *   reads it, and a file over Deforest Lens's limit is turned away with a sentence naming the EU's own limit.
 *
 * SUMMARY
 *
 *   - Takes `{ geojson }`, the file's text, within the lookup's own 4 MB limit.
 *   - Sends back every fault by plot, or the one fault that stops the file being read at all.
 *   - Stores nothing.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   POST
 *     readBody's 413 is reworded to name the EU's 25 MB, so Deforest Lens's cap is never taken for the EU's.
 *     Its 400 means the page's own request was unreadable, not the file, and keeps its words.
 *
 * → ../../../lib/file-check.ts
 * → ../../../../scripts/file-check.test.mjs
 */
import { readBody } from '@/lib/geometry'
import { checkFile, MAX_CHECK_PLOTS } from '@/lib/file-check'
import { FILE_NOT_CHECKED, FILE_TOO_LARGE, tooManyPlots } from '@/lib/wording'

export async function POST(request: Request) {
  const read = await readBody(request)
  if ('error' in read) {
    return Response.json({ error: read.status === 413 ? FILE_TOO_LARGE : read.error }, { status: read.status })
  }
  const body = (read.body && typeof read.body === 'object' ? read.body : {}) as { geojson?: unknown }
  /* A file nested deeper than the check expects still answers in a sentence (wrap-up, FIN-SEC-L1, L2). */
  try {
    const result = checkFile(body.geojson)
    if ('tooMany' in result) return Response.json({ error: tooManyPlots(result.tooMany, MAX_CHECK_PLOTS) }, { status: 413 })
    return Response.json(result)
  } catch (error) {
    console.error('file check failed', error)
    return Response.json({ error: FILE_NOT_CHECKED }, { status: 400 })
  }
}

/**
 * PURPOSE
 *
 *   Where "Delete this plot" goes, and where a saved result's plot file is downloaded from. Each acts
 *   only on the signed-in person's own plots, and nothing of anyone else's.
 *
 * SUMMARY
 *
 *   - DELETE: the plot, every result saved for it and their files. Signed out, from another site, or
 *     a plot that is not theirs: refused in a plain sentence, and nothing is deleted.
 *   - GET ?result=<id>: the plot file that result was looked up from, as a download (task 26).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The work and its checks are in lib/plots.ts's deletePlot and resultFile. Neither reads an
 *   outside map, so they sit outside the firewall's costly-routes rule. The file is sent through
 *   the server, never by a link to the bucket (lib/storage.ts).
 *   nosniff and attachment
 *     The file is the person's own upload; it is handed back as a download and never shown as a page.
 *
 * → ../../../../lib/plots.ts
 * → ../../../../../scripts/saved-plots-check.mjs
 */
import { deletePlot, resultFile } from '@/lib/plots'
import { DOWNLOAD_FAILED, PLOT_NOT_SAVED, RESULT_FILE_GONE, SAVE_NEEDS_ACCOUNT } from '@/lib/wording'

export async function GET(request: Request, ctx: RouteContext<'/api/plots/[id]'>) {
  const { id } = await ctx.params
  const resultId = new URL(request.url).searchParams.get('result') ?? ''
  let file: Awaited<ReturnType<typeof resultFile>>
  try {
    file = await resultFile(request.headers, id, resultId)
  } catch (error) {
    // Storage or the database failed: a sentence, never an error page saved as the plot file (DR3-7).
    console.error(`download failed: ${error instanceof Error ? error.message : String(error)}`)
    return Response.json({ error: DOWNLOAD_FAILED }, { status: 502 })
  }
  if (file === null) return Response.json({ error: SAVE_NEEDS_ACCOUNT }, { status: 401 })
  if (file === 'missing') return Response.json({ error: PLOT_NOT_SAVED }, { status: 404 })
  if (file === 'gone') return Response.json({ error: RESULT_FILE_GONE }, { status: 404 })
  return new Response(file, {
    headers: {
      'content-type': 'application/json; charset=utf-8',
      'content-disposition': `attachment; filename="plot-${resultId}.geojson"`,
      'x-content-type-options': 'nosniff',
      'cache-control': 'private, no-store',
    },
  })
}

export async function DELETE(request: Request, ctx: RouteContext<'/api/plots/[id]'>) {
  const { id } = await ctx.params
  const { status, body } = await deletePlot(request, id)
  return Response.json(body, { status })
}

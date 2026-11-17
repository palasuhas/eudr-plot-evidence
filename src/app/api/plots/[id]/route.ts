/**
 * PURPOSE
 *
 *   Where "Delete this plot" goes. It deletes one of the signed-in person's saved plots with every
 *   result saved for it, and nothing of anyone else's.
 *
 * SUMMARY
 *
 *   - DELETE only. Signed out, from another site, or a plot that is not theirs: refused in a
 *     plain sentence, and nothing is deleted.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The work and its checks are in lib/plots.ts's deletePlot. It reads no outside source, so it
 *   sits outside the firewall's costly-routes rule.
 *
 * → ../../../../lib/plots.ts
 * → ../../../../../scripts/saved-plots-check.mjs
 */
import { deletePlot } from '@/lib/plots'

export async function DELETE(request: Request, ctx: RouteContext<'/api/plots/[id]'>) {
  const { id } = await ctx.params
  const { status, body } = await deletePlot(request, id)
  return Response.json(body, { status })
}

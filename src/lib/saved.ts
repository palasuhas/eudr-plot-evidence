/**
 * PURPOSE
 *
 *   The shape of a saved plot and its results, as the server sends them and the page shows them,
 *   kept apart from the code that reaches the database so a page can know the shape without
 *   reaching that code.
 *
 * SUMMARY
 *
 *   - The types: a saved answer, a result's date and version, a plot's summary for My plots.
 *   - outlinePlace: a saved outline as a lookup's body, for the server and the page alike.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   plots.ts imports auth.ts, which reads a key; scripts/secrets.test.mjs fails if a browser file
 *   imports it, even for a type. These types live here so SavePlot.tsx and SavedPlot.tsx need not.
 *
 * → ./plots.ts, ../components/SavePlot.tsx, ../components/SavedPlot.tsx
 */
import type { PlotAnswer } from './lookup'

export type Saved = { plotId: string; resultId: string; name: string }
export type SavedAnswer = PlotAnswer & { saved: Saved }
export type ResultSummary = { id: string; at: string; commit: string }
/* hectares: null when a stored outline has no area, read as (outline->>'hectares')::float8 (PR12-D4). */
export type PlotSummary = { id: string; name: string; hectares: number | null; results: ResultSummary[] }
/* hasFile: false for a result saved before files were kept (task 26). */
export type SavedResult = ResultSummary & { answer: PlotAnswer; hasFile: boolean }

/* A saved outline as the lookup's body: what "Look up again" sends (plots.ts) and what the saved
 * result's satellite pictures ask for (SavedPlot.tsx). One builder, so the two cannot drift (RV10-7). */
export const outlinePlace = (plot: PlotAnswer['plot']) => ({
  geojson: {
    type: 'Feature',
    properties: { name: plot.name },
    geometry: { type: 'MultiPolygon', coordinates: plot.polygons },
  },
})

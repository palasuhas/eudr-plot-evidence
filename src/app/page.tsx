/**
 * PURPOSE
 *
 *   The entry page: where a person gives a plot, a spot or a country, and sees what public forest
 *   maps and lists show about it, each source named.
 *
 * SUMMARY
 *
 *   - The first card looks up a plot: drawn on a map, a circle or a GeoJSON file, and the result
 *     from every map.
 *   - The next card checks a plot file against the EU's own file rules, and lists every rule
 *     each plot breaks with the EU page that states it.
 *   - The next card looks up one spot, as plan 2 built it.
 *   - The last card looks up a country: the EU's class and two datasets' yearly figures, all
 *     background for the country, never evidence about a plot.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Home
 *     A server component; the forms are the client parts. → ../components/PlotLookup.tsx,
 *     ../components/FileCheck.tsx, ../components/PointLookup.tsx, ../components/CountryLookup.tsx
 *
 * → ../../docs/plans/3-plot-lookup/plot-lookup-tasks.md
 */
import { PlotLookup } from "@/components/PlotLookup";
import { FileCheck } from "@/components/FileCheck";
import { PointLookup } from "@/components/PointLookup";
import { CountryLookup } from "@/components/CountryLookup";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
      <section className="rounded-xl border border-line bg-surface p-6">
        <h1 className="text-2xl font-semibold">What do public forest maps say about a plot?</h1>
        <p className="mt-3 text-muted">
          Draw a plot on the map, give it as a circle around a point, or as a GeoJSON file, and see what the EU&apos;s
          forest map for the end of 2020 and a global tree cover loss map show inside it, each map
          named. Nothing you send is stored.
        </p>
        <PlotLookup />
      </section>
      <section className="mt-6 rounded-xl border border-line bg-surface p-6">
        <h2 className="text-xl font-semibold">Check a plot file</h2>
        <p className="mt-3 text-muted">
          Paste or choose a GeoJSON plot file and see every rule on the EU&apos;s own pages that each
          plot breaks, with the page that states it. Nothing you send is stored.
        </p>
        <FileCheck />
      </section>
      <section className="mt-6 rounded-xl border border-line bg-surface p-6">
        <h2 className="text-xl font-semibold">What do public forest maps say about a spot?</h2>
        <p className="mt-3 text-muted">
          Type a coordinate and see what the EU&apos;s forest map for the end of 2020 shows there,
          with the source named beside it. Nothing you type is stored.
        </p>
        <PointLookup />
      </section>
      <section className="mt-6 rounded-xl border border-line bg-surface p-6">
        <h2 className="text-xl font-semibold">What is the background for a country?</h2>
        <p className="mt-3 text-muted">
          Type a country and see how the EU&apos;s deforestation list classes it, and how much
          forest two public datasets say it lost each year since 2021.
        </p>
        <CountryLookup />
      </section>
    </main>
  );
}

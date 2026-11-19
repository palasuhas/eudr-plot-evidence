/**
 * PURPOSE
 *
 *   The home page and the app's main screen: give a plot, a spot or a country, and read what
 *   public forest maps and lists show about it, each source named, beside the map.
 *
 * SUMMARY
 *
 *   - One choice of five ways in: draw on the map, a circle, a GeoJSON file, a spot or a country.
 *   - The chosen way's fields sit in a strip above the map, with the one "Look up".
 *   - The result opens in a pane on the map's right, which scrolls by itself.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Home
 *     A server component holding the title; the workspace and the three lookups are the client
 *     parts. The file check is its own page, ./check/page.tsx.
 *
 * → ../components/Workspace.tsx, ../components/PlotLookup.tsx, ../components/PointLookup.tsx,
 *   ../components/CountryLookup.tsx
 * → ../../docs/plans/5-interface/interface-tasks.md#4-the-lookup-workspace
 */
import { PlotLookup } from "@/components/PlotLookup";
import { PointLookup } from "@/components/PointLookup";
import { CountryLookup } from "@/components/CountryLookup";
import { Workspace } from "@/components/Workspace";
import styles from "@/components/LookupWorkspace.module.css";

export default function Home() {
  return (
    <Workspace
      head={
        <>
          <h1 className={styles.title}>
            <span className="md:hidden">Plot lookup</span>
            <span className="hidden md:inline">Look up a plot</span>
          </h1>
          <p className={styles.description}>
            <span className="md:hidden">Explore forest maps since 2020.</span>
            <span className="hidden md:inline">
              Give a plot, a spot or a country, and see what each named public forest map shows there
              since the end of 2020. Nothing you send is stored unless you save the plot.
            </span>
          </p>
        </>
      }
    >
      <PlotLookup />
      <PointLookup />
      <CountryLookup />
    </Workspace>
  );
}

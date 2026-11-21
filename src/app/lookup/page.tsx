/**
 * PURPOSE
 *
 *   The lookup page: give a plot or a single location, and read what public forest maps show
 *   about it, each source named, beside the map.
 *
 * SUMMARY
 *
 *   - It opens as a start page: a title, three ways in (coordinates, a file, drawing on the map)
 *     and one box to paste or drop a place into (owner, 2026-11-21).
 *   - "Look up" opens the map, with the chosen way's fields in a strip above it.
 *   - The result opens in a pane on the map's right, which scrolls by itself.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   LookupPage
 *     A server component holding the title; the workspace and the lookup are the client parts.
 *     The file check is its own page, ../check/page.tsx, and a country's figures are on
 *     ../countries/page.tsx.
 *
 * → ../../components/Workspace.tsx, ../../components/PlotLookup.tsx
 * → ../../../docs/plans/5-interface/interface-tasks.md#4-the-lookup-workspace
 */
import { PlotLookup } from "@/components/PlotLookup";
import { Workspace } from "@/components/Workspace";
import styles from "@/components/LookupWorkspace.module.css";

export default function LookupPage() {
  return (
    <Workspace
      head={
        <>
          <h1 className={styles.title}>Look up a plot</h1>
          <p className={styles.description}>
            Explore public forest maps for a plot or a single location since the end of 2020.
          </p>
        </>
      }
    >
      <PlotLookup />
    </Workspace>
  );
}

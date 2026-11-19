/**
 * PURPOSE
 *
 *   A page of its own for checking a plot file against the EU's file rules, so a person checking
 *   a file is not looking past a map, and the list of faults has the pane's whole width.
 *
 * SUMMARY
 *
 *   - Paste or choose a GeoJSON or CSV plot file; every rule each plot breaks is listed with the
 *     EU page that states it.
 *   - The check itself is the one plan 4 built; this page only gives it a place in the rail.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Check
 *     A server component around the client form. Moved here from the home page by plan 5's task 3;
 *     task 5 lays the page out as two headed sections.
 *
 * → ../../components/FileCheck.tsx, ../../components/Rail.tsx
 * → ../../../docs/plans/5-interface/interface-tasks.md#5-the-file-check-page
 */
import styles from "./check.module.css";
import type { Metadata } from "next";
import { FileCheck } from "@/components/FileCheck";

export const metadata: Metadata = {
  title: "Check a plot file · Deforest Lens",
  description: "Every rule on the EU's own pages that each plot in a file breaks, with the page that states it.",
};

export default function Check() {
  return (
    <main id="main" className={styles.page}>
      <h1 className="text-24 font-semibold">Check a plot file</h1>
      <p className="mt-2 text-body">
        Paste or choose a GeoJSON plot file or a CSV spreadsheet and see every rule on the EU&apos;s
        own pages that each plot breaks, with the page that states it. Nothing you send is stored.
      </p>
      <FileCheck />
    </main>
  );
}

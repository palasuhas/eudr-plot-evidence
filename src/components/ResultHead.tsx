"use client";
/**
 * PURPOSE
 *
 *   The heading over a result on a desktop. It takes the place of the lookup's form, which has done
 *   its job once there is an answer, and says what was looked up, with the few things to do next.
 *
 * SUMMARY
 *
 *   - The title, then one line: the plot's name, its size and, for a circle, its centre and radius.
 *   - "Change plot" beside that line opens the form again over the map, still holding what was
 *     typed, with the result kept; pressed again it puts the form away.
 *   - At the right, Print and Save for a plot, then "New lookup", the page's one main button,
 *     which starts again from an empty form. They sit a row below the window's theme switch, which
 *     slides open to the left and would otherwise cover them.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   children
 *     The places ./EvidenceSheet.tsx PrintSheet and ./SavePlot.tsx draw their buttons into. A phone
 *     has them in the result sheet's own header instead, and no heading here (./PlotLookup.tsx).
 *   The title takes the keyboard's focus when a result puts the form away with the button that was
 *   pressed (./Workspace.tsx setOwner), so it can be focused but is not a Tab stop.
 *
 * → ./PlotLookup.tsx, ./Workspace.tsx, ./LookupWorkspace.module.css
 */
import type { ReactNode } from "react";
import { FILLED, LINK } from "./ui";
import { NEW_LOOKUP } from "@/lib/wording";
import styles from "./LookupWorkspace.module.css";

export function ResultHead({ title, line, change, changing, onChange, onNew, children }: {
  title: string; line: ReactNode; change: string; changing: boolean; onChange: () => void; onNew: () => void; children?: ReactNode;
}) {
  return (
    <header data-result-head className={`area-head ${styles.resultHead}`}>
      <div className="min-w-0">
        <h1 tabIndex={-1} className={styles.title}>{title}</h1>
        <p className="mt-1 text-13 text-body [overflow-wrap:anywhere]">
          {line && <span data-result-line className="me-2">{line}</span>}
          <button type="button" data-change-plot aria-expanded={changing} onClick={onChange} className={`${LINK} pointer-coarse:h-9`}>{change}</button>
        </p>
      </div>
      <div className={`flex flex-none flex-wrap items-center justify-end gap-2 ${styles.resultButtons}`}>
        {children}
        <button type="button" data-new-lookup onClick={onNew} className={FILLED}>{NEW_LOOKUP}</button>
      </div>
    </header>
  );
}

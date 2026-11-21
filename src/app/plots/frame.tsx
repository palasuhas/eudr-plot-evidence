/**
 * PURPOSE
 *
 *   The one frame both My plots pages share: the heading, the saved plots as a table, and a
 *   reading pane beside it. Someone signed out, or with nothing saved yet, sees one sentence
 *   instead, never an empty table or an empty pane.
 *
 * SUMMARY
 *
 *   - Reads the person's plots on the server, so the table arrives drawn.
 *   - With plots: the table on the left, the pane on the right, both scrolling inside themselves,
 *     so the window stays still (plan 6, task 10; plan 5, task 6).
 *   - Without: the sentence that says why, and a sign-in link when signed out.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   PlotsFrame
 *     A server component, not a layout: the list page and a plot's page each pass their own pane,
 *     and only a frame that has the plots can decide whether a pane belongs on screen.
 *   preload
 *     The pane is drawn only once the list is read, so a pane that reads data of its own starts
 *     that read here, beside the list's, and the two do not wait on each other (review PR12-CR1).
 *
 * → ./page.tsx, ./[id]/page.tsx, ../../components/MyPlots.tsx
 * → ../../../docs/plans/6-redesign/redesign-tasks.md#10-saved-plots-and-sign-in
 */
import { MoveLink } from "@/components/MoveLink";
import { headers } from "next/headers";
import { Suspense, type ReactNode } from "react";
import { orUnreachable } from "@/lib/auth";
import { myPlots } from "@/lib/plots";
import { PlotTable } from "@/components/MyPlots";
import { LINK, READING } from "@/components/ui";
import { ACCOUNT_UNREACHABLE, MY_PLOTS, NO_SAVED_PLOTS, READING_PLOTS, SIGN_IN_FOR_PLOTS } from "@/lib/wording";
import { OutlineIcon } from "@/components/icons";
import styles from "../editorial.module.css";
import { signInHref } from "@/lib/sign-in-path";
import { Loading } from "@/components/Loading";

/* back: the page a signed-out visitor's Sign in link returns to; a saved plot's page knows it only
 * once its address is read (review PR14-1). */
export function PlotsFrame({ pane, preload, back }: { pane: ReactNode; preload?: () => void; back: string | Promise<string> }) {
  return (
    <main id="main" className={`${styles.page} flex flex-col md:h-full ${READING}`}>
      <header className={styles.heading}><h1>{MY_PLOTS}</h1></header>
      <Suspense fallback={<Loading>{READING_PLOTS}</Loading>}>
        <Plots pane={pane} preload={preload} back={back} />
      </Suspense>
    </main>
  );
}

async function Plots({ pane, preload, back }: { pane: ReactNode; preload?: () => void; back: string | Promise<string> }) {
  preload?.();
  const plots = await orUnreachable(myPlots(await headers()), "my plots page");
  if (plots === "unreachable") return <p className="mt-1 text-body" data-plots="unreachable">{ACCOUNT_UNREACHABLE}</p>;
  if (!plots) {
    return (
      <div className={styles.accountNotice} data-plots="signed-out">
        <OutlineIcon aria-hidden="true" /><p>
        <MoveLink href={signInHref(await back)} className={LINK}>Sign in</MoveLink> {SIGN_IN_FOR_PLOTS}</p>
      </div>
    );
  }
  if (plots.length === 0) return <p className={styles.accountNotice} data-plots="none">{NO_SAVED_PLOTS}</p>;
  return (
    <div className="mt-4 grid min-h-0 flex-1 gap-4 md:grid-cols-[minmax(0,1fr)_auto]">
      <PlotTable plots={plots} />
      {pane}
    </div>
  );
}

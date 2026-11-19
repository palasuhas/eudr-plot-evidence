/**
 * PURPOSE
 *
 *   One saved plot: the result the person chose, shown exactly as it was saved, with its date and
 *   the version of S3 that made it, and every other saved result's date beside it, so a change
 *   over time can be seen by opening one after another.
 *
 * SUMMARY
 *
 *   - The newest result opens by default; ?result=<id> opens another.
 *   - "Look up again" adds a new dated result; "Delete this plot" deletes it with all its results.
 *   - Signed out, or a plot that is not the visitor's: a plain line, and nothing of the plot.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The data is read here on the server, through the signed-in person's own rows
 *   (../../../lib/plots.ts); ../../../components/SavedPlot.tsx shows it in the browser.
 *
 * → ../../../lib/plots.ts, ../../../components/SavedPlot.tsx
 * → ../../../../scripts/saved-plots-check.mjs
 */
import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { Suspense } from "react";
import { orUnreachable } from "@/lib/auth";
import { savedPlot } from "@/lib/plots";
import { SavedPlot } from "@/components/SavedPlot";
import { LINK } from "@/components/ui";
import { ACCOUNT_UNREACHABLE, MY_PLOTS, PLOT_NOT_SAVED, SIGN_IN_FOR_PLOTS } from "@/lib/wording";

export const metadata: Metadata = {
  title: "Saved plot · EUDR plot evidence",
  description: "A plot you saved, with each saved result.",
  robots: { index: false },
};

export default function SavedPlotPage({ params, searchParams }: PageProps<"/plots/[id]">) {
  return (
    <main id="main" className="w-full max-w-3xl px-6 pt-5 pb-10">
      <p className="text-13">
        <Link href="/plots" className={LINK}>{MY_PLOTS}</Link>
      </p>
      <Suspense fallback={<p className="mt-1 text-body">Reading the plot…</p>}>
        <Plot params={params} searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Plot({ params, searchParams }: Pick<PageProps<"/plots/[id]">, "params" | "searchParams">) {
  const { id } = await params;
  const { result } = await searchParams;
  const plot = await orUnreachable(savedPlot(await headers(), id), "saved plot page");
  if (plot === "unreachable") return <p className="mt-1 text-body" data-plot="unreachable">{ACCOUNT_UNREACHABLE}</p>;
  if (!plot) {
    return (
      <p className="mt-1 text-body" data-plot="signed-out">
        <Link href="/sign-in" className={LINK}>Sign in</Link> {SIGN_IN_FOR_PLOTS}
      </p>
    );
  }
  if (plot === "missing") return <p className="mt-1 text-body" data-plot="missing">{PLOT_NOT_SAVED}</p>;
  const chosen = plot.results.find((r) => r.id === result) ?? plot.results[0];
  return <SavedPlot plot={plot} chosen={chosen?.id ?? null} />;
}

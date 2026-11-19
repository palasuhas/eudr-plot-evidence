/**
 * PURPOSE
 *
 *   My plots: every plot the signed-in person saved, with the date of each saved result, so they
 *   can open one and see what the maps showed then, or look it up again to see what has changed.
 *
 * SUMMARY
 *
 *   - Each plot: its name, its area and how many results are saved, newest result first, each date
 *     a link to that result.
 *   - Signed out: a line saying to sign in. No plots saved yet: a line saying how to save one.
 *   - Read fresh on every visit, through the signed-in person's own rows only.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   headers() inside Suspense
 *     cacheComponents is on, so a request-time read sits under a Suspense boundary, as
 *     ../setup-check/page.tsx's does.
 *   Dates
 *     Written as the server's date, in UTC with the zone named, because the server cannot know the
 *     reader's time zone. The result's own page shows the reader's local time.
 *
 * → ../../lib/plots.ts, ./[id]/page.tsx
 * → ../../../scripts/saved-plots-check.mjs
 */
import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { Suspense } from "react";
import { orUnreachable } from "@/lib/auth";
import { myPlots } from "@/lib/plots";
import { LINK, TILE, TILES } from "@/components/ui";
import { ACCOUNT_UNREACHABLE, MY_PLOTS, NO_SAVED_PLOTS, SIGN_IN_FOR_PLOTS, plotSize, savedCount, utcDate } from "@/lib/wording";

export const metadata: Metadata = {
  title: "My plots · EUDR plot evidence",
  description: "The plots you saved, with the date of each saved result.",
  robots: { index: false },
};

export default function MyPlots() {
  return (
    <main id="main" className="w-full max-w-6xl px-6 pt-5 pb-10">
      <h1 className="text-24 font-semibold">{MY_PLOTS}</h1>
      <Suspense fallback={<p className="mt-1 text-body">Reading your plots…</p>}>
        <List />
      </Suspense>
    </main>
  );
}

async function List() {
  const plots = await orUnreachable(myPlots(await headers()), "my plots page");
  if (plots === "unreachable") return <p className="mt-1 text-body" data-plots="unreachable">{ACCOUNT_UNREACHABLE}</p>;
  if (!plots) {
    return (
      <p className="mt-1 text-body" data-plots="signed-out">
        <Link href="/sign-in" className={LINK}>Sign in</Link> {SIGN_IN_FOR_PLOTS}
      </p>
    );
  }
  if (plots.length === 0) return <p className="mt-1 text-body" data-plots="none">{NO_SAVED_PLOTS}</p>;
  return (
    <ul className={`mt-4 max-w-3xl ${TILES}`} data-plots={plots.length}>
      {plots.map((plot) => (
        <li key={plot.id} className={TILE} data-plot={plot.id}>
          <h2 className="text-15 font-semibold [overflow-wrap:anywhere]">
            <Link href={`/plots/${plot.id}`} className={LINK}>{plot.name}</Link>
          </h2>
          <p className="text-13 text-muted">
            {plotSize(plot.hectares)} {savedCount(plot.results.length)}.
          </p>
          <ul className="flex flex-wrap gap-x-4 gap-y-1 text-13">
            {plot.results.map((result) => (
              <li key={result.id}>
                <Link href={`/plots/${plot.id}?result=${result.id}`} className={LINK}>{utcDate(result.at)}</Link>
              </li>
            ))}
          </ul>
        </li>
      ))}
    </ul>
  );
}

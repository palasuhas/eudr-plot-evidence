"use client";

/**
 * PURPOSE
 *
 *   If one page breaks, only that page shows the failure. The navigation rail stays on the left,
 *   so the person can try again or go to any other page, instead of the whole app turning into a
 *   bare error screen.
 *
 * SUMMARY
 *
 *   - Shown in place of a page that failed, inside the app's usual frame.
 *   - *Try again* draws the page once more; *Start over* reloads the app at Look up a plot.
 *   - Never shows the failure's own text; that goes to the browser's console.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   PageError
 *     Next's root `error.tsx` wraps every page but not the root layout, so the rail and footer
 *     survive. Before it existed, a throw in one page (the lookup map's, review CR-3) reached
 *     global-error.tsx, which replaces the layout. That file stays the net for a broken layout.
 *   Start over
 *     A plain `<a>`, a full load: when the broken page is Look up a plot itself, a client link to
 *     `/` changes nothing and the error stays (seen 2026-11-20 with the map's crash put back).
 *   error: unknown
 *     A client component may throw anything, so it is logged as it is, never read.
 *   <title>
 *     A client component cannot export `metadata`.
 *
 * → ./global-error.tsx, ./not-found.tsx, ./layout.tsx
 * → ../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/error.md
 */
import { useEffect } from "react";
import { GREY } from "@/components/ui";
import { TRY_AGAIN } from "@/lib/wording";

export default function PageError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main id="main" className="flex w-full max-w-6xl flex-col items-start gap-3 px-6 pt-5 pb-10" data-page-error>
      <title>Something went wrong · Deforest Lens</title>
      <h1 className="text-24 font-semibold">Something went wrong</h1>
      <p className="text-body">This page could not be shown. Nothing you saved was lost.</p>
      <div className="flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => retry()} className={GREY}>
          {TRY_AGAIN}
        </button>
        {/* A full load on purpose: a link to the page already shown would change nothing. */}
        {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
        <a href="/" className={GREY}>
          Start over
        </a>
      </div>
    </main>
  );
}

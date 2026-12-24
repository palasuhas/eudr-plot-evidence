"use client";

/**
 * PURPOSE
 *
 *   The last safety net. If the frame every page shares fails to draw, the person still gets a
 *   plain page in the app's own words with a way to try again, never a blank screen.
 *
 * SUMMARY
 *
 *   - Shown only when the app's outermost frame itself breaks.
 *   - Follows the computer's light or dark setting.
 *   - *Try again* asks once more; *Start over* reloads the entry page.
 *   - Never shows the failure's own text; that goes to the browser's console.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   GlobalError
 *     Next's `global-error.tsx` replaces the root layout, so it brings its own `<html>` and
 *     `<body>` and imports globals.css itself. The theme script is the layout's and is gone here.
 *     *Start over* is a plain `<a>`, a full load, since the app's own frame is what broke.
 *     `<title>`, not `metadata`, which a client component cannot export. Adapted from Odyss.
 *
 * → ./layout.tsx
 * → ../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/error.md
 */
import { useEffect } from "react";
import "./globals.css";
import { RetryIcon } from "@/components/icons";
import { GREY } from "@/components/ui";

export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="en">
      <body className="grid min-h-dvh place-items-center p-6">
        <title>Something went wrong · Deforest Lens</title>
        <div className="flex flex-col items-center gap-3 text-center">
          <h1 className="text-24 font-semibold">Something went wrong</h1>
          <p className="max-w-[34rem] text-muted">
            The app could not load. Nothing about your plot was stored, so nothing is lost.
          </p>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-3">
            <button type="button" onClick={() => retry()} className={GREY}>
              <RetryIcon />Try again
            </button>
            {/* A full load on purpose: the app's own frame is what broke. */}
            {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
            <a href="/" className={GREY}>
              Start over
            </a>
          </div>
        </div>
      </body>
    </html>
  );
}

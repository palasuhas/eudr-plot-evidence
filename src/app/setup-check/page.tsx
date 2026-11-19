/**
 * PURPOSE
 *
 *   Shows which database branch this copy of Deforest Lens reached: `local` on a developer's machine,
 *   `preview` on a Vercel preview, `production` on the live site. It proves each environment talks
 *   to its own database, so a preview can never write into real people's data.
 *
 * SUMMARY
 *
 *   - Prints the label stored in the branch's app.setup_check table, and nothing else.
 *   - Says "Not available" when the branch holds no label, and that the database could not be
 *     reached when it cannot, without the error's text.
 *   - Asked fresh on every visit, never built ahead of time.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   data-labels, data-unreachable
 *     scripts/setup-check.mjs reads these attributes, not the visible text, so wording can change
 *     without breaking the check. A branch with no label gives data-labels="", which an
 *     unreachable database must not look like, so it has an attribute of its own.
 *   connection() inside Suspense
 *     cacheComponents is on, so a request-time read must sit under a Suspense boundary; the page's
 *     shell is prerendered and the label streams in (node_modules/next/dist/docs/01-app/
 *     03-api-reference/04-functions/connection.md).
 *   No error text on the page
 *     A pg error can name the host or role; the server log has it instead.
 *   robots: noindex
 *     A setup page, not something to find through a search engine.
 *
 * → ../../lib/db.ts
 * → ../../../scripts/setup-check.mjs
 * → ../../../docs/plans/4-finish/finish-tasks.md
 */
import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { branchLabels } from "@/lib/db";
import { NOT_AVAILABLE } from "@/lib/wording";

export const metadata: Metadata = {
  title: "Setup check · Deforest Lens",
  description: "Which database branch this copy of the app reached.",
  robots: { index: false },
};

export default function SetupCheck() {
  return (
    <main id="main" className="w-full max-w-6xl px-6 pt-5 pb-10">
      <h1 className="text-24 font-semibold">Setup check</h1>
      <p className="mt-0.5 text-body">The database branch this copy of the app reached:</p>
      <Suspense fallback={<p className="mt-1 text-body">Asking the database…</p>}>
        <Label />
      </Suspense>
    </main>
  );
}

async function Label() {
  await connection();
  let labels: string[];
  try {
    labels = await branchLabels();
  } catch (error) {
    console.error(`setup-check: ${error instanceof Error ? error.message : String(error)}`);
    return <p className="mt-1 text-body" data-unreachable="">The database could not be reached.</p>;
  }
  return (
    <p className="mt-1 text-24 font-semibold" data-labels={labels.join(",")}>
      {labels.length ? labels.join(", ") : NOT_AVAILABLE}
    </p>
  );
}

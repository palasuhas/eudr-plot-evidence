/**
 * PURPOSE
 *
 *   A web address with no page behind it, from a mistyped link or an old bookmark, still opens
 *   inside the app's frame. It says plainly that nothing was lost and offers one way back.
 *
 * SUMMARY
 *
 *   - The rail stays, so every page is still one click away.
 *   - One sentence, one grey button home, and no red: a missing page is not the person's error
 *     (plan 5, task 6).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   NotFound
 *     app/not-found.tsx renders inside the root layout for every unmatched address and every
 *     notFound() call; Next.js sends it with a 404 status and a noindex tag.
 *
 * → ../../node_modules/next/dist/docs/01-app/03-api-reference/03-file-conventions/not-found.md
 * → ../../scripts/interface-browser.mjs
 */
import type { Metadata } from "next";
import Link from "next/link";
import { GREY } from "@/components/ui";
import { GO_HOME, NOTHING_LOST, NOT_FOUND } from "@/lib/wording";

export const metadata: Metadata = { title: "Page not found · Deforest Lens" };

export default function NotFound() {
  return (
    <main id="main" className="flex w-full max-w-6xl flex-col items-start gap-3 px-6 pt-5 pb-10" data-not-found>
      <h1 className="text-24 font-semibold">{NOT_FOUND}</h1>
      <p className="text-body">{NOTHING_LOST}</p>
      <Link href="/lookup" className={GREY}>
        {GO_HOME}
      </Link>
    </main>
  );
}

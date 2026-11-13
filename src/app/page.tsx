/**
 * PURPOSE
 *
 *   The entry page: where a person types one coordinate and sees what the EU's forest map for
 *   the end of 2020 shows there, with the map named.
 *
 * SUMMARY
 *
 *   - One card on the page, inside the shared frame, holding the lookup form and its answer.
 *   - Drawing, uploading and country lookup join it in later plans.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Home
 *     A server component; the form is the client part. → ../components/PointLookup.tsx
 *
 * → ../../docs/plans/2-scaffold/scaffold-tasks.md
 */
import { PointLookup } from "@/components/PointLookup";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
      <section className="rounded-xl border border-line bg-surface p-6">
        <h1 className="text-2xl font-semibold">What do public forest maps say about a spot?</h1>
        <p className="mt-3 text-muted">
          Type a coordinate and see what the EU&apos;s forest map for the end of 2020 shows there,
          with the source named beside it. Nothing you type is stored.
        </p>
        <PointLookup />
      </section>
    </main>
  );
}

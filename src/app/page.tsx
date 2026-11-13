/**
 * PURPOSE
 *
 *   The entry page: where a person starts a lookup. For now it says what the app does; the
 *   coordinate form arrives with the point lookup.
 *
 * SUMMARY
 *
 *   - One card on the page, inside the shared frame.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Home
 *     Plan 2, task 8 adds the form and the answer here.
 *
 * → ../../docs/plans/2-scaffold/scaffold-tasks.md
 */
export default function Home() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10">
      <section className="rounded-xl border border-line bg-surface p-6">
        <h1 className="text-2xl font-semibold">What do public forest maps say about a spot?</h1>
        <p className="mt-3 text-muted">
          Type a coordinate and see what the EU&apos;s forest map for the end of 2020 shows there,
          with the source named beside it. Nothing you type is stored.
        </p>
      </section>
    </main>
  );
}

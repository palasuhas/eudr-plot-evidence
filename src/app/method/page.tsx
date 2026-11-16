/**
 * PURPOSE
 *
 *   The method page: where a person checks what every figure in S3 rests on, and who learns
 *   roughly where their plot is. A result is only as useful as its sources are clear.
 *
 * SUMMARY
 *
 *   - One card per source: what it answers, its version, what it covers, its licence and a link,
 *     and whether it is evidence for a plot or background for a country.
 *   - The one map not read for plots yet, said plainly.
 *   - The outside services that learn roughly where a plot is, and what each one learns.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Method
 *     A server component; its words live in lib/method.ts, which reads the readers' own source
 *     constants. → ../../lib/method.ts
 *
 * → ../../../docs/plans/3-plot-lookup/plot-lookup-tasks.md
 */
import type { Metadata } from "next";
import Link from "next/link";
import { NOTHING_KEPT, NOT_YET_READ, SERVICES, SOURCES } from "@/lib/method";

export const metadata: Metadata = {
  title: "Sources and method · EUDR plot evidence",
  description: "Every map, picture and list S3 reads, and every outside service that learns roughly where a plot is.",
};

export default function Method() {
  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-6 py-10">
      <section>
        <h1 className="text-24 font-semibold">Sources and method</h1>
        <p className="mt-3 text-muted">
          S3 shows what named public sources say. It draws no conclusion: each line says what one source
          shows, and the reading is yours.
        </p>

        <h2 className="mt-8 text-17 font-semibold">What S3 reads</h2>
        <ul className="mt-4 flex flex-col gap-4">
          {SOURCES.map((source) => (
            <li key={source.name} data-method-source className="rounded-control border border-line bg-raised p-4 max-md:rounded-none max-md:border-x-0 max-md:border-t-0 max-md:bg-transparent max-md:px-0">
              <p className="text-12 font-medium uppercase tracking-wide text-muted">{source.label}</p>
              <h3 className="mt-1 font-medium">
                <a href={source.link} className="underline" target="_blank" rel="noreferrer">
                  {source.name}
                </a>
              </h3>
              <dl className="mt-2 grid gap-1 text-13 sm:grid-cols-[8rem_1fr]">
                <dt className="text-muted">What it answers</dt>
                <dd>{source.answers}</dd>
                <dt className="text-muted">Version</dt>
                <dd>{source.version}</dd>
                <dt className="text-muted">What it covers</dt>
                <dd>{source.covers}</dd>
                <dt className="text-muted">Licence</dt>
                <dd>{source.licence}</dd>
              </dl>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-13">{NOT_YET_READ}</p>

        <h2 className="mt-8 text-17 font-semibold">Who learns roughly where your plot is</h2>
        <ul className="mt-4 flex flex-col gap-3">
          {SERVICES.map((service) => (
            <li key={service.name} data-method-service>
              <strong>{service.name}</strong>
              {service.says}
            </li>
          ))}
        </ul>
        <p className="mt-4">{NOTHING_KEPT}</p>

        <p className="mt-8">
          <Link href="/" className="underline">
            Back to the lookup
          </Link>
        </p>
      </section>
    </main>
  );
}

/**
 * PURPOSE
 *
 *   The method page: where a person checks what every figure in Deforest Lens rests on, and who learns
 *   roughly where their plot is. A result is only as useful as its sources are clear.
 *
 * SUMMARY
 *
 *   - Laid out from the mockup of plan 6, task 8: each source a card with a stand-in for its
 *     picture, its name, what it answers and a facts row of version, coverage and licence; the
 *     services that learn roughly where a plot is, as a numbered step strip. Every sentence is
 *     the page's wording from before the redesign.
 *   - One card per source: what it answers, its version, what it covers, its licence and a link,
 *     and whether it is evidence for a plot or background for a country.
 *   - The one map not read for plots yet, said plainly.
 *   - The outside services that learn roughly where a plot is, or keep a copy of what an account
 *     saved, and what each one learns or keeps (DR4-8).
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
import type { ReactNode } from "react";
import { AI_JOBS, AI_SERVICE, NOTHING_KEPT, NOT_YET_READ, SERVICES, SOURCES } from "@/lib/method";
import { FACT_LABEL, FACTS, LINK, READING, STEP, STEPS, TILE, TILES } from "@/components/ui";
import { ChartIcon, GlobeIcon, ImageIcon, LayersIcon, ScaleIcon, TreeIcon } from "@/components/icons";
import { Label } from "@/components/Source";

export const metadata: Metadata = {
  title: "Sources and method · Deforest Lens",
  description: "Every map, picture and list Deforest Lens reads, and every outside service that learns roughly where a plot is.",
};

/* What stands where each source's picture goes until the owner's three pictures land (plan 6,
 * tasks 7 and 8): a tile with the glyph of what the source is, in SOURCES' order. */
const STAND_INS = [<TreeIcon key="gfc" />, <ChartIcon key="hansen" />, <ImageIcon key="s2" />, <GlobeIcon key="eu" />, <TreeIcon key="tmf" />, <ChartIcon key="gfw" />];

function Fact({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="contents">
      <span className="text-muted">{icon}</span>
      <dt className={FACT_LABEL}>{label}</dt>
      {/* A version such as "GFC-2025-v1.13," has no space to break at on a phone. */}
      <dd className="[overflow-wrap:anywhere]">{children}</dd>
    </div>
  );
}

export default function Method() {
  return (
    <main id="main" className={`w-full max-w-6xl flex-1 px-6 pt-5 pb-10 ${READING}`}>
      <h1 className="text-24 font-semibold">Sources and method</h1>
      <p className="mt-0.5 text-body">
        Deforest Lens shows what named public sources say. It draws no conclusion: each line says what one source
        shows, and the reading is yours.
      </p>

      <section aria-labelledby="sources" className={`mt-6 ${TILES}`}>
        <h2 id="sources" className="text-17 font-semibold">What Deforest Lens reads</h2>
        {SOURCES.map((source, i) => (
          <article key={source.name} data-method-source className={`${TILE} md:grid md:grid-cols-[6rem_minmax(0,1fr)_minmax(0,24rem)] md:items-start md:gap-5`}>
            <div aria-hidden="true" data-stand-in className="grid size-24 place-items-center rounded-control bg-hover text-muted max-md:hidden">
              {STAND_INS[i]}
            </div>
            <div className="flex flex-col gap-1">
              <Label text={source.label} />
              <h3 className="font-semibold">
                <a href={source.link} className={LINK} target="_blank" rel="noreferrer">
                  {source.name}
                </a>
              </h3>
              <p className="text-12 font-medium text-muted">What it answers</p>
              <p className="text-13">{source.answers}</p>
            </div>
            <dl className={`${FACTS} md:border-l md:border-line md:pl-5`}>
              <Fact icon={<LayersIcon />} label="Version">{source.version}</Fact>
              <Fact icon={<GlobeIcon />} label="What it covers">{source.covers}</Fact>
              <Fact icon={<ScaleIcon />} label="Licence">{source.licence}</Fact>
            </dl>
          </article>
        ))}
        <p className="text-13">{NOT_YET_READ}</p>
      </section>

      <section aria-labelledby="services" className={`mt-8 ${TILES}`}>
        <h2 id="services" className="text-17 font-semibold">Who learns roughly where your plot is, and who keeps a copy</h2>
        <ol className={STEPS}>
          {SERVICES.map((service, i) => (
            <li key={service.name} data-method-service className={STEP}>
              <span className="text-13 font-semibold text-muted">{i + 1}.</span>
              <p className="text-13">
                <strong className="text-ink">{service.name}</strong>
                {service.says}
              </p>
            </li>
          ))}
        </ol>
        <p>{NOTHING_KEPT}</p>
      </section>

      <section aria-labelledby="ai" className={`mt-8 ${TILES}`} data-method-ai>
        <h2 id="ai" className="text-17 font-semibold">The AI, and what it is sent</h2>
        <p className="text-13">
          <strong className="text-ink">{AI_SERVICE.name}</strong>
          {AI_SERVICE.says}
        </p>
        <ul className="flex flex-col gap-2">
          {AI_JOBS.map((job) => (
            <li key={job.button} className={TILE}>
              <p className="font-medium">{job.button}</p>
              <p className="text-13">Sends: {job.sends}</p>
            </li>
          ))}
        </ul>
      </section>

      <p className="mt-8">
        <Link href="/" className={LINK}>
          Back to the lookup
        </Link>
      </p>
    </main>
  );
}

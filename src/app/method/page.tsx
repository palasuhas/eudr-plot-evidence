/** The source catalogue, third-party services and AI disclosures use the readers' own metadata. */
import type { Metadata } from "next";
import { MoveLink } from "@/components/MoveLink";
import Image from "next/image";
import type { ReactNode } from "react";
import { AI_JOBS, AI_SERVICE, COUNTRY_DATA_NOTICE, NOTHING_KEPT, NOT_YET_READ, SERVICES, SOURCES } from "@/lib/method";
import { LINK } from "@/components/ui";
import { ChartIcon, GlobeIcon, LayersIcon, OutsideIcon, ScaleIcon, TreeIcon } from "@/components/icons";
import { Note } from "@/components/Note";
import { BACKGROUND_LABEL, EVIDENCE_LABEL, SOURCE_NAMES } from "@/lib/wording";
import { CAPTION, HEADING, ILLUSTRATION, PAGE, SUBHEAD } from "@/components/page-looks";

export const metadata: Metadata = {
  title: "Sources and method · Deforest Lens",
  description: "Every map, picture and list Deforest Lens reads, and every outside service that learns roughly where a plot is.",
};

const GROUPS = [
  { label: EVIDENCE_LABEL, title: "Plot evidence" },
  { label: BACKGROUND_LABEL, title: "Country background" },
];

/* The page's looks. Three levels, each a step apart (owner, 2026-11-21: "visual hierarchy is
 * missing"): the page's title; its three sections, each a 24-pixel title over a hairline that parts
 * it from the one before; and under Data sources its two groups, at the 17-pixel size. On a narrow
 * page (@max-[40rem]/editorial:) the sources stack, each picture beside its name. */
const SECTION = "mt-10 border-t border-line pt-8";
/* A section's title: a reading page's section title (SUBHEAD) at Odyss's 24, weight 600. Its own
 * size wins over the page's 17 for every h2, which is only a fallback (page-looks.ts). */
const SECTION_TITLE = `${SUBHEAD} text-24`;
const CONTENTS = "mt-3 flex flex-wrap gap-x-5 gap-y-1";
const CONTENTS_LINK = "inline-flex min-h-control-sm items-center py-1 text-13 text-body underline decoration-outline underline-offset-[.25em]";
const SOURCE_GRID = "grid grid-cols-3 gap-5 @max-[40rem]/editorial:grid-cols-1 @max-[40rem]/editorial:gap-3";
/* The country background's three sources, which have no photograph: a list of rows parted by
 * hairlines, each a small tile with the source's glyph and its name, with its information button
 * right after the name rather than across the page. */
const SOURCE_ROWS = "grid max-w-[48rem] grid-cols-1";
const SOURCE = "min-w-0 @max-[40rem]/editorial:grid @max-[40rem]/editorial:grid-cols-[clamp(5.25rem,23cqi,5.75rem)_minmax(0,1fr)] @max-[40rem]/editorial:items-center @max-[40rem]/editorial:gap-3";
const SOURCE_PLAIN = "flex min-w-0 items-center gap-3 border-t border-line py-2 last:border-b";
const PICTURE = `${ILLUSTRATION} w-full self-center aspect-[2.35] @max-[40rem]/editorial:aspect-[1.5]`;
const PICTURE_CAPTION = `${CAPTION} @max-[40rem]/editorial:bottom-1 @max-[40rem]/editorial:left-1 @max-[40rem]/editorial:px-1`;
const STAND_IN = "grid size-9 flex-none place-items-center rounded-control bg-raised text-body [&_svg]:size-[1.1rem]";
const SOURCE_TITLE = "flex items-center gap-1";
const SOURCE_NAME = "text-17 leading-[1.25] font-semibold tracking-[-.025em]";
const NOTE = "mt-4 max-w-[76ch] text-13 leading-[1.6] text-body";
const SMALL = "text-13 leading-[1.55] text-body";
const SERVICE_LIST = "grid grid-cols-2 gap-x-8 @max-[39rem]/editorial:grid-cols-1";
/* Each service a row under a hairline; its number level with the row's first line. */
const SERVICE = "flex items-start gap-3 self-start border-t border-line py-4";
const NUMBER = "inline-grid h-[calc(var(--text-13)*1.55)] w-[1.7rem] shrink-0 place-items-center text-12 font-semibold text-muted";
const JOBS = "mt-5 mb-6 grid grid-cols-3 gap-4 @max-[39rem]/editorial:grid-cols-1 @max-[39rem]/editorial:gap-0";

function Fact({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div className="grid grid-cols-[5rem_minmax(0,1fr)] items-baseline gap-2">
      <dt className="flex items-center gap-2 text-12 font-semibold text-muted [&_svg]:size-[.85rem] [&_svg]:flex-none">{icon}{label}</dt>
      <dd className="text-13 leading-[1.4] wrap-anywhere text-body">{children}</dd>
    </div>
  );
}

export default function Method() {
  return (
    <main id="main" className={PAGE}>
      <header className={HEADING}>
        <h1>Sources and method</h1>
        <p>Explore the maps behind each result and see how a lookup uses your data.</p>
        <nav aria-label="On this page" className={CONTENTS}>
          <a href="#sources" className={CONTENTS_LINK}>Data sources</a><a href="#services" className={CONTENTS_LINK}>Outside services</a><a href="#ai" className={CONTENTS_LINK}>AI requests</a>
        </nav>
      </header>

      <section id="sources" aria-labelledby="source-heading" className="mt-4">
        <h2 id="source-heading" className={SECTION_TITLE}>Data sources</h2>
        {GROUPS.map(({ label, title }, group) => {
          const sources = SOURCES.filter((source) => source.label === label);
          const plain = sources.every((source) => !source.illustration);
          return (
          <section key={label} className={group ? "mt-8 max-md:mt-6" : undefined} aria-label={title}>
            <h3 className="mb-3">{title}</h3>
            <div className={plain ? SOURCE_ROWS : SOURCE_GRID}>
              {sources.map((source) => (
                <article key={source.name} data-method-source className={source.illustration ? SOURCE : SOURCE_PLAIN}>
                  {source.illustration ? (
                    <figure className={PICTURE}>
                      <Image
                        src={`/sources/${source.illustration.file}.jpg`}
                        alt={source.illustration.alt}
                        width={1200}
                        height={900}
                        sizes="(max-width: 767px) 100px, (max-width: 1100px) 28vw, 360px"
                        loading={source.illustration.file === "gfc2020" ? "eager" : "lazy"}
                      />
                      <figcaption className={PICTURE_CAPTION}>Illustration</figcaption>
                    </figure>
                  ) : <div aria-hidden="true" data-stand-in className={STAND_IN}>{source.shortName === SOURCE_NAMES.eu ? <ScaleIcon /> : source.shortName === SOURCE_NAMES.tmf ? <TreeIcon /> : <ChartIcon />}</div>}
                  <div className={`${SOURCE_TITLE} ${source.illustration ? "mt-2 @max-[40rem]/editorial:mt-0" : ""}`}>
                    <h4 className={`${SOURCE_NAME} ${source.illustration ? "text-balance" : "text-wrap"}`}><a href={source.link} target="_blank" rel="noreferrer" className="hover:underline hover:underline-offset-[.18em]">{source.shortName}{"\u00a0"}<span aria-hidden="true" className="inline-flex align-middle text-muted"><OutsideIcon /></span></a></h4>
                    <Note name={`About ${source.shortName}`}>
                      <strong>{source.name}</strong>
                      <p className="mt-2">{source.answers}</p>
                      <dl className="mt-3 grid gap-2">
                        <Fact icon={<LayersIcon />} label="Version">{source.version}</Fact>
                        <Fact icon={<GlobeIcon />} label="Coverage">{source.covers}</Fact>
                        <Fact icon={<ScaleIcon />} label="Licence">{source.licence}</Fact>
                      </dl>
                    </Note>
                  </div>
                </article>
              ))}
            </div>
          </section>
          );
        })}
        <p className={NOTE}>{NOT_YET_READ}</p>
        <p className={NOTE}>
          {COUNTRY_DATA_NOTICE.lead}{" "}
          <a href={COUNTRY_DATA_NOTICE.source} target="_blank" rel="noreferrer">{COUNTRY_DATA_NOTICE.source}</a>.{" "}
          {COUNTRY_DATA_NOTICE.adapted}{" "}
          <a href={COUNTRY_DATA_NOTICE.licence.link} target="_blank" rel="noreferrer">{COUNTRY_DATA_NOTICE.licence.name}</a>.{" "}
          <a href={COUNTRY_DATA_NOTICE.notices.link} target="_blank" rel="noreferrer">{COUNTRY_DATA_NOTICE.notices.name}</a>.
        </p>
      </section>

      <section aria-labelledby="services" className={SECTION}>
        <h2 id="services" className={SECTION_TITLE}>Which services see your plot location?</h2>
        <ol className={SERVICE_LIST}>
          {SERVICES.map((service, i) => (
            <li key={service.name} data-method-service className={SERVICE}>
              <span aria-hidden="true" className={NUMBER}>{i + 1}</span>
              <p className={SMALL}><strong className="text-ink">{service.name}</strong>{service.says}</p>
            </li>
          ))}
        </ol>
        <p className={NOTE}>{NOTHING_KEPT}</p>
      </section>

      <section aria-labelledby="ai" className={SECTION} data-method-ai>
        <h2 id="ai" className={SECTION_TITLE}>What the AI receives</h2>
        <p className="max-w-[80ch] text-body"><strong className="text-ink">{AI_SERVICE.name}</strong>{AI_SERVICE.says}</p>
        <ul className={JOBS}>
          {AI_JOBS.map((job) => (
            <li key={job.button} className="self-start py-4">
              <h3 className="mb-2">{job.button}</h3>
              <p className={SMALL}>{job.sends}</p>
            </li>
          ))}
        </ul>
      </section>
      <MoveLink href="/lookup" back className={LINK}>Back to the lookup</MoveLink>
    </main>
  );
}

/** The source catalogue, third-party services and AI disclosures use the readers' own metadata. */
import type { Metadata } from "next";
import { MoveLink } from "@/components/MoveLink";
import Image from "next/image";
import type { ReactNode } from "react";
import { AI_JOBS, AI_SERVICE, COUNTRY_DATA_NOTICE, NOTHING_KEPT, NOT_YET_READ, SERVICES, SOURCES } from "@/lib/method";
import { LINK } from "@/components/ui";
import { ChartIcon, GlobeIcon, LayersIcon, ScaleIcon, TreeIcon } from "@/components/icons";
import { Note } from "@/components/Note";
import { BACKGROUND_LABEL, EVIDENCE_LABEL, SOURCE_NAMES } from "@/lib/wording";
import styles from "../editorial.module.css";

export const metadata: Metadata = {
  title: "Sources and method · Deforest Lens",
  description: "Every map, picture and list Deforest Lens reads, and every outside service that learns roughly where a plot is.",
};

const GROUPS = [
  { label: EVIDENCE_LABEL, title: "Plot evidence" },
  { label: BACKGROUND_LABEL, title: "Country background" },
];

function Fact({ icon, label, children }: { icon: ReactNode; label: string; children: ReactNode }) {
  return (
    <div>
      <dt>{icon}{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export default function Method() {
  return (
    <main id="main" className={`${styles.page} ${styles.methodPage}`}>
      <header className={`${styles.heading} ${styles.methodHeader}`}>
        <h1>Sources and method</h1>
        <p>Explore the maps behind each result and see how a lookup uses your data.</p>
        <nav aria-label="On this page" className={styles.contents}>
          <a href="#sources">Data sources</a><a href="#services">Outside services</a><a href="#ai">AI requests</a>
        </nav>
      </header>

      <section id="sources" aria-labelledby="source-heading" className={styles.section}>
        <h2 id="source-heading" className={styles.subhead}>Data sources</h2>
        {GROUPS.map(({ label, title }) => (
          <section key={label} className={styles.sourceGroup} aria-label={title}>
            <h3>{title}</h3>
            <div className={styles.sourceList}>
              {SOURCES.filter((source) => source.label === label).map((source) => (
                <article key={source.name} data-method-source className={styles.source}>
                  {source.illustration ? (
                    <figure className={styles.illustration}>
                      <Image
                        src={`/sources/${source.illustration.file}.jpg`}
                        alt={source.illustration.alt}
                        width={1200}
                        height={900}
                        sizes="(max-width: 767px) 100px, (max-width: 1100px) 28vw, 360px"
                        loading={source.illustration.file === "gfc2020" ? "eager" : "lazy"}
                      />
                      <figcaption>Illustration</figcaption>
                    </figure>
                  ) : <div aria-hidden="true" data-stand-in className={styles.standIn}>{source.shortName === SOURCE_NAMES.eu ? <ScaleIcon /> : source.shortName === SOURCE_NAMES.tmf ? <TreeIcon /> : <ChartIcon />}</div>}
                  <div className={styles.sourceTitle}>
                    <h4><a href={source.link} target="_blank" rel="noreferrer">{source.shortName}{"\u00a0"}<span aria-hidden="true">↗</span></a></h4>
                    <Note name={`About ${source.shortName}`}>
                      <strong>{source.name}</strong>
                      <p className="mt-2">{source.answers}</p>
                      <dl className={styles.facts}>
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
        ))}
        <p className={styles.note}>{NOT_YET_READ}</p>
        <p className={styles.note}>
          {COUNTRY_DATA_NOTICE.lead}{" "}
          <a href={COUNTRY_DATA_NOTICE.source} target="_blank" rel="noreferrer">{COUNTRY_DATA_NOTICE.source}</a>.{" "}
          {COUNTRY_DATA_NOTICE.adapted}{" "}
          <a href={COUNTRY_DATA_NOTICE.licence.link} target="_blank" rel="noreferrer">{COUNTRY_DATA_NOTICE.licence.name}</a>.{" "}
          <a href={COUNTRY_DATA_NOTICE.notices.link} target="_blank" rel="noreferrer">{COUNTRY_DATA_NOTICE.notices.name}</a>.
        </p>
      </section>

      <section aria-labelledby="services" className={styles.section}>
        <h2 id="services" className={styles.subhead}>Which services see your plot location?</h2>
        <ol className={styles.services}>
          {SERVICES.map((service, i) => (
            <li key={service.name} data-method-service>
              <span aria-hidden="true" className={styles.sequence}>{i + 1}</span>
              <p><strong>{service.name}</strong>{service.says}</p>
            </li>
          ))}
        </ol>
        <p className={styles.note}>{NOTHING_KEPT}</p>
      </section>

      <section aria-labelledby="ai" className={styles.section} data-method-ai>
        <h2 id="ai" className={styles.subhead}>What the AI receives</h2>
        <p className={styles.reading}><strong>{AI_SERVICE.name}</strong>{AI_SERVICE.says}</p>
        <ul className={styles.jobs}>
          {AI_JOBS.map((job) => (
            <li key={job.button}>
              <h3>{job.button}</h3>
              <p>{job.sends}</p>
            </li>
          ))}
        </ul>
      </section>
      <MoveLink href="/lookup" back className={LINK}>Back to the lookup</MoveLink>
    </main>
  );
}

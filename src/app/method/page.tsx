/** The source catalogue, third-party services and AI disclosures use the readers' own metadata. */
import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import type { ReactNode } from "react";
import { AI_JOBS, AI_SERVICE, NOTHING_KEPT, NOT_YET_READ, SERVICES, SOURCES } from "@/lib/method";
import { LINK } from "@/components/ui";
import { ChartIcon, GlobeIcon, LayersIcon, ScaleIcon, TreeIcon } from "@/components/icons";
import { Label } from "@/components/Source";
import styles from "../editorial.module.css";

export const metadata: Metadata = {
  title: "Sources and method · Deforest Lens",
  description: "Every map, picture and list Deforest Lens reads, and every outside service that learns roughly where a plot is.",
};

const SOURCE_ICONS = [null, null, null, <GlobeIcon key="eu" />, <TreeIcon key="tmf" />, <ChartIcon key="gfw" />];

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
    <main id="main" className={styles.page}>
      <header className={styles.heading}>
        <h1>Sources and method</h1>
        <p>Deforest Lens shows what named public sources say. It draws no conclusion: each line says what one source shows, and the reading is yours.</p>
      </header>
      <nav aria-label="On this page" className={styles.contents}>
        <a href="#sources">Data sources</a><a href="#services">Outside services</a><a href="#ai">AI requests</a>
      </nav>

      <section aria-labelledby="sources">
        <h2 id="sources" className={styles.subhead}>What Deforest Lens reads</h2>
        <div className={styles.sourceList}>
          {SOURCES.map((source, i) => (
            <article key={source.name} data-method-source className={styles.source}>
              {source.illustration ? (
                <figure className={styles.illustration}>
                  <Image src={`/sources/${source.illustration.file}.jpg`} width={1200} height={900} sizes="(max-width: 650px) 100vw, 200px" alt={source.illustration.alt} />
                  <figcaption>Illustration</figcaption>
                </figure>
              ) : <div aria-hidden="true" data-stand-in className={styles.standIn}>{SOURCE_ICONS[i]}</div>}
              <div className={styles.sourceText}>
                <Label text={source.label} />
                <h3><a href={source.link} target="_blank" rel="noreferrer">{source.name} <span aria-hidden="true">↗</span></a></h3>
                <p>{source.answers}</p>
              </div>
              <dl className={styles.facts}>
                <Fact icon={<LayersIcon />} label="Version">{source.version}</Fact>
                <Fact icon={<GlobeIcon />} label="Coverage">{source.covers}</Fact>
                <Fact icon={<ScaleIcon />} label="Licence">{source.licence}</Fact>
              </dl>
            </article>
          ))}
        </div>
        <p className={styles.note}>{NOT_YET_READ}</p>
      </section>

      <section aria-labelledby="services" className={styles.section}>
        <h2 id="services" className={styles.subhead}>Who learns roughly where your plot is, and who keeps a copy</h2>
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
        <h2 id="ai" className={styles.subhead}>The AI, and what it is sent</h2>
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
      <Link href="/lookup" className={LINK}>Back to the lookup</Link>
    </main>
  );
}

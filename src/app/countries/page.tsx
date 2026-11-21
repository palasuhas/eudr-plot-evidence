/** Browse country observations and their published regulatory background. */
import Image from "next/image";
import { MoveLink } from "@/components/MoveLink";
import { Suspense } from "react";
import { countryDirectory, EU_RISK_SOURCE, HANSEN_COUNTRY_SOURCE } from "@/lib/countries";
import { NotAvailable } from "@/components/NotAvailable";
import { Tinted } from "@/components/ResultLabel";
import { Source } from "@/components/Source";
import { FIELD, FILLED, GREY, LABEL, LINK } from "@/components/ui";
import styles from "../editorial.module.css";
import { Loading } from "@/components/Loading";
import { COUNTRY_COLUMNS, READING_COUNTRIES, lossFigure } from "@/lib/wording";

export const metadata = { title: "Country overview · Deforest Lens" };
const PAGE_SIZE = 15;


/* The heading and the Hansen card never depend on the address, so they are built ahead of time;
 * only the list, which reads ?q= and ?page=, waits inside Suspense (cacheComponents). */
export default function Countries({ searchParams }: PageProps<"/countries">) {
  return (
    <main id="main" className={`${styles.page} ${styles.countryPage}`}>
      <header className={styles.heading}>
        <h1>Country overview</h1>
        <p>Explore country-level tree cover loss since 2021 alongside the EU country classification, shown as regulatory background.</p>
      </header>

      <section aria-labelledby="findings" className={styles.countryBrief}>
        <figure className={styles.illustration}>
          <Image loading="eager" src="/sources/hansen.jpg" alt="Aerial illustration of a clearing at the edge of a forest" width={1200} height={900} sizes="(max-width: 650px) 88px, 164px" />
          <figcaption>Illustration</figcaption>
        </figure>
        <div>
          <h2 id="findings">Hansen tree cover loss</h2>
          <p className="text-body">Loss where canopy covered at least 30%. Tree cover loss can have several causes.</p>
          <Source kind="gfw" {...HANSEN_COUNTRY_SOURCE} detail={HANSEN_COUNTRY_SOURCE.version}>CC BY 4.0.</Source>
        </div>
      </section>

      <Suspense fallback={<Loading>{READING_COUNTRIES}</Loading>}>
        <Directory searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

async function Directory({ searchParams }: Pick<PageProps<"/countries">, "searchParams">) {
  const params = await searchParams;
  const query = typeof params.q === "string" ? params.q.trim().slice(0, 100) : "";
  const countries = countryDirectory(query);
  const pages = Math.max(1, Math.ceil(countries.length / PAGE_SIZE));
  const requested = Number(params.page);
  const page = Number.isSafeInteger(requested) ? Math.max(1, Math.min(requested, pages)) : 1;
  const first = (page - 1) * PAGE_SIZE;
  const last = Math.min(first + PAGE_SIZE, countries.length);
  const href = (n: number) => `/countries?${new URLSearchParams({ q: query, page: String(n) })}`;
  /* Where a country row returns to: this search and page. */
  const from = new URLSearchParams({ ...(query && { q: query }), ...(page > 1 && { page: String(page) }) }).toString();

  return (
      <section aria-label="Country directory" className={styles.directoryPanel}>
        <div className={styles.tools}>
          <form action="/countries" className="flex min-w-0 flex-wrap items-end gap-2">
            <label className={`${LABEL} min-w-0 flex-1`}>Find a country
              <input key={query} name="q" type="search" maxLength={100} defaultValue={query} placeholder="Country name or code" className={FIELD} />
            </label>
            <button className={FILLED}>Search</button>
            {query && <MoveLink href="/countries" className={GREY}>Clear</MoveLink>}
          </form>
          {countries.length > 0 && <p className="text-13 text-muted">Showing {first + 1}–{last} of {countries.length}</p>}
        </div>
        <div key={`${query}:${page}`} className={styles.directory} role="region" aria-label="Country results" tabIndex={0}>
          <div aria-hidden="true" className={styles.columnHead}>
            <span>{COUNTRY_COLUMNS.country}</span><span>{COUNTRY_COLUMNS.map}</span><span className={styles.figureHead}>{COUNTRY_COLUMNS.loss}</span><span>{COUNTRY_COLUMNS.eu}</span><span />
          </div>
          <ul className="divide-y divide-line">
            {countries.slice(first, last).map(({ code, name, risk, label }) => {
              /* A green label is the map's own zero: the figure is 0, not missing (review PR37-1). */
              const loss = label.hectares ?? (label.colour === "green" ? 0 : undefined);
              return (
                <li key={code}>
                  <MoveLink href={`/countries/${code}${from && `?${from}`}`} className={styles.countryRow}>
                    <div className={styles.countryName}><span className={styles.code}>{code}</span><strong>{name}</strong></div>
                    {/* The map's label in plain words behind a dot of its colour, and the loss as a bare
                      * figure in that colour in its own column, right-aligned so the digits line up
                      * (owner, 2026-11-21). */}
                    <span className={styles.mapLabel}>
                      <Tinted aria-hidden="true" colour={label.colour} className={styles.dot} />{label.text}
                    </span>
                    <Tinted colour={label.colour} className={styles.loss}>
                      {loss === undefined ? <NotAvailable /> : <>{lossFigure(loss)}<span className="sr-only"> hectares</span><span aria-hidden="true" className={styles.unit}> ha</span></>}
                    </Tinted>
                    <span className={styles.classification}><span>EU classification (background) · </span>{risk}</span>
                    <span aria-hidden="true" className={styles.arrow}><span>View country</span> →</span>
                  </MoveLink>
                </li>
              );
            })}
          </ul>
          {!countries.length && <p className="px-5 py-4 text-13 text-body">No countries match “{query}”. <MoveLink className={LINK} href="/countries">Show all countries</MoveLink></p>}
        </div>
        {countries.length > 0 && <div className={styles.directoryFoot}>
          <Source kind="eu" {...EU_RISK_SOURCE} detail={EU_RISK_SOURCE.date}>Country classification.</Source>
          <nav aria-label="Country list pages" className="flex flex-wrap items-center gap-2">
            {page > 1 && <MoveLink className={GREY} href={href(page - 1)}>Previous</MoveLink>}
            <span className="text-13 text-muted">Page {page} of {pages}</span>
            {page < pages && <MoveLink className={GREY} href={href(page + 1)}>Next</MoveLink>}
          </nav>
        </div>}
      </section>
  );
}

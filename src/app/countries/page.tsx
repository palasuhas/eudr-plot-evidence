/** Browse country observations and their published regulatory background. */
import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { countryDirectory, EU_RISK_SOURCE, HANSEN_COUNTRY_SOURCE } from "@/lib/countries";
import { ResultLabel } from "@/components/ResultLabel";
import { Source } from "@/components/Source";
import { FIELD, FILLED, GREY, LABEL, LINK } from "@/components/ui";
import styles from "../editorial.module.css";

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

      <Suspense fallback={<p className="text-body">Reading the country list…</p>}>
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
  const href = (n: number) => ({ pathname: "/countries", query: { q: query, page: n } });

  return (
      <section aria-label="Country directory" className={styles.directoryPanel}>
        <div className={styles.tools}>
          <form action="/countries" className="flex min-w-0 flex-wrap items-end gap-2">
            <label className={`${LABEL} min-w-0 flex-1`}>Find a country
              <input key={query} name="q" type="search" maxLength={100} defaultValue={query} placeholder="Country name or code" className={FIELD} />
            </label>
            <button className={FILLED}>Search</button>
            {query && <Link href="/countries" className={GREY}>Clear</Link>}
          </form>
          {countries.length > 0 && <p className="text-13 text-muted">Showing {first + 1}–{last} of {countries.length}</p>}
        </div>
        <div key={`${query}:${page}`} className={styles.directory} role="region" aria-label="Country results" tabIndex={0}>
          <div aria-hidden="true" className={styles.columnHead}>
            <span>Country</span><span>Hansen findings since 2021</span><span>EU classification (background)</span><span />
          </div>
          <ul className="divide-y divide-line">
            {countries.slice(first, last).map(({ code, name, risk, label }) => (
                <li key={code}>
                  <Link href={{ pathname: `/countries/${code}`, query: { ...(query && { q: query }), ...(page > 1 && { page }) } }} prefetch={false} className={styles.countryRow}>
                    <div className={styles.countryName}><span className={styles.code}>{code}</span><strong>{name}</strong></div>
                    <ResultLabel label={label} />
                    <span className={styles.classification}><span>EU classification (background) · </span>{risk}</span>
                    <span aria-hidden="true" className={styles.arrow}><span>View country</span> →</span>
                  </Link>
                </li>
            ))}
          </ul>
          {!countries.length && <p className="p-5">No countries match “{query}”. <Link className={LINK} href="/countries">Show all countries</Link></p>}
        </div>
        {countries.length > 0 && <div className={styles.directoryFoot}>
          <Source kind="eu" {...EU_RISK_SOURCE} detail={EU_RISK_SOURCE.date}>Country classification.</Source>
          <nav aria-label="Country list pages" className="flex flex-wrap items-center gap-2">
            {page > 1 && <Link className={GREY} href={href(page - 1)}>Previous</Link>}
            <span className="text-13 text-muted">Page {page} of {pages}</span>
            {page < pages && <Link className={GREY} href={href(page + 1)}>Next</Link>}
          </nav>
        </div>}
      </section>
  );
}

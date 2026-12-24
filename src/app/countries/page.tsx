/** Browse country observations and their published regulatory background. */
import Image from "next/image";
import { MoveLink } from "@/components/MoveLink";
import { Suspense } from "react";
import { countryDirectory, EU_RISK_SOURCE, HANSEN_COUNTRY_SOURCE } from "@/lib/countries";
import { NotAvailable } from "@/components/NotAvailable";
import { Tinted } from "@/components/ResultLabel";
import { ForwardIcon, SearchIcon } from "@/components/icons";
import { Source } from "@/components/Source";
import { FIELD_SM, FILLED, GREY, LABEL, LINK } from "@/components/ui";
import { CAPTION, HEADING, ILLUSTRATION, PAGE } from "@/components/page-looks";
import { Loading } from "@/components/Loading";
import { COUNTRY_COLUMNS, READING_COUNTRIES, lossFigure } from "@/lib/wording";

export const metadata = { title: "Country overview · Deforest Lens" };
const PAGE_SIZE = 15;

/* The page's looks. On a screen with room (roomy:) the list scrolls between its search and its
 * pages; on a narrow page (@max-[39rem]/editorial:) each row stacks under the country's name. */
const BRIEF =
  "grid grid-cols-[9rem_minmax(0,1fr)] items-center gap-5 py-3 roomy:flex-none " +
  "[&_[data-source]]:mt-2 [&_[data-source]]:text-muted " +
  "@max-[39rem]/editorial:grid-cols-[4.75rem_minmax(0,1fr)] @max-[39rem]/editorial:items-start @max-[39rem]/editorial:gap-3 " +
  "@max-[39rem]/editorial:[&_[data-source]]:col-span-full @max-[39rem]/editorial:[&_[data-source]]:m-0";
const BRIEF_PICTURE = `${ILLUSTRATION} min-h-[6.75rem] self-stretch @max-[39rem]/editorial:row-[1/3] @max-[39rem]/editorial:min-h-20`;
const BRIEF_CAPTION = `${CAPTION} @max-[39rem]/editorial:bottom-1 @max-[39rem]/editorial:left-1 @max-[39rem]/editorial:px-1`;
const TOOLS =
  "mt-6 mb-3 flex items-end justify-between gap-4 roomy:flex-none " +
  "@max-[39rem]/editorial:mt-4 @max-[39rem]/editorial:mb-2 @max-[39rem]/editorial:flex-col @max-[39rem]/editorial:items-start @max-[39rem]/editorial:gap-3";
const LIST = "overflow-hidden rounded-panel border border-line bg-surface roomy:min-h-0 roomy:overflow-y-auto roomy:overscroll-y-contain roomy:scroll-pt-12";
/* The column heads and every row share one grid, so each figure lines up with its head. */
const COLUMNS = "grid grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)_minmax(0,.6fr)_minmax(0,.7fr)_7rem] items-center gap-4 px-5";
const HEAD = `${COLUMNS} border-b border-line bg-raised py-3 text-12 font-semibold text-muted roomy:sticky roomy:top-0 roomy:z-1 @max-[39rem]/editorial:hidden`;
const ROW =
  `${COLUMNS} group min-h-[4.25rem] py-3 hover:bg-hover focus-visible:-outline-offset-3! ` +
  "@max-[39rem]/editorial:relative @max-[39rem]/editorial:grid-cols-[minmax(0,1fr)_auto] @max-[39rem]/editorial:gap-2 @max-[39rem]/editorial:px-4";
const NAME = "flex items-center gap-3 @max-[39rem]/editorial:gap-2";
const CODE = "inline-grid h-[2.35rem] w-[2.9rem] shrink-0 place-items-center font-[ui-monospace,monospace] text-12 tracking-[.035em] text-body @max-[39rem]/editorial:h-[1.65rem] @max-[39rem]/editorial:w-10";
/* The map's label: a dot of its colour and its words; the loss beside it, a bare figure. */
const MAP_LABEL = "flex min-w-0 items-center gap-2 text-13 text-body @max-[39rem]/editorial:col-start-1";
/* Relative, so the hidden " hectares" read aloud, which is absolutely placed, stays inside the cell
 * rather than stretching the list (as CLASSIFICATION does for its hidden words). */
const LOSS = "relative pr-6 text-right text-13 font-semibold tabular-nums @max-[39rem]/editorial:col-start-1 @max-[39rem]/editorial:pr-0 @max-[39rem]/editorial:text-left";
const UNIT = "hidden @max-[39rem]/editorial:inline @max-[39rem]/editorial:font-normal @max-[39rem]/editorial:text-body";
const CLASSIFICATION =
  "relative text-13 text-body capitalize @min-[39rem]/editorial:[&>span]:sr-only " +
  "@max-[39rem]/editorial:col-start-1 @max-[39rem]/editorial:text-12 @max-[39rem]/editorial:text-muted @max-[39rem]/editorial:normal-case";
/* "View country": words and an arrow, no box, underlined on the row's hover (owner's ChatGPT
 * mockups; Odyss's bare tier). The column is a fixed width, so the header lines up with the rows. */
const ARROW =
  "inline-flex items-center gap-1 justify-self-end whitespace-nowrap text-13 font-medium text-body group-hover:text-ink group-hover:underline group-hover:underline-offset-2 " +
  "@max-[39rem]/editorial:col-start-2 @max-[39rem]/editorial:row-start-1 @max-[39rem]/editorial:[&>span]:hidden";
const FOOT = "mt-3 flex flex-wrap items-start justify-between gap-4 roomy:flex-none [&_[data-source]]:max-w-[63ch] [&_[data-source]]:text-muted";


/* The heading and the Hansen card never depend on the address, so they are built ahead of time;
 * only the list, which reads ?q= and ?page=, waits inside Suspense (cacheComponents). */
export default function Countries({ searchParams }: PageProps<"/countries">) {
  return (
    <main id="main" className={`${PAGE} roomy:flex roomy:h-full roomy:flex-col roomy:pb-5`}>
      <header className={`${HEADING} roomy:flex-none`}>
        <h1>Country overview</h1>
        <p>Explore country-level tree cover loss since 2021 alongside the EU country classification, shown as regulatory background.</p>
      </header>

      <section aria-labelledby="findings" className={BRIEF}>
        <figure className={BRIEF_PICTURE}>
          <Image loading="eager" src="/sources/hansen.jpg" alt="Aerial illustration of a clearing at the edge of a forest" width={1200} height={900} sizes="(max-width: 650px) 88px, 164px" />
          <figcaption className={BRIEF_CAPTION}>Illustration</figcaption>
        </figure>
        <div className="max-w-[85ch] py-1 @max-[39rem]/editorial:contents">
          <h2 id="findings" className="mb-1 @max-[39rem]/editorial:m-0 @max-[39rem]/editorial:self-end">Hansen tree cover loss</h2>
          <p className="text-body @max-[39rem]/editorial:col-start-2">Loss where canopy covered at least 30%. Tree cover loss can have several causes.</p>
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
      <section aria-label="Country directory" className="roomy:flex roomy:min-h-0 roomy:flex-1 roomy:flex-col">
        <div className={TOOLS}>
          <form action="/countries" className="flex w-[min(100%,30rem)] min-w-0 flex-wrap items-end gap-2">
            <label className={`${LABEL} min-w-0 flex-1`}>Find a country
              <input key={query} name="q" type="search" maxLength={100} defaultValue={query} placeholder="Country name or code" className={FIELD_SM} />
            </label>
            <button className={FILLED}><SearchIcon />Search</button>
            {query && <MoveLink href="/countries" className={GREY}>Clear</MoveLink>}
          </form>
          {countries.length > 0 && <p className="pb-2 text-13 whitespace-nowrap text-muted @max-[39rem]/editorial:pb-0">Showing {first + 1}–{last} of {countries.length}</p>}
        </div>
        <div key={`${query}:${page}`} className={LIST} role="region" aria-label="Country results" tabIndex={0}>
          <div aria-hidden="true" className={HEAD}>
            <span>{COUNTRY_COLUMNS.country}</span><span>{COUNTRY_COLUMNS.map}</span><span className="pr-6 text-right">{COUNTRY_COLUMNS.loss}</span><span>{COUNTRY_COLUMNS.eu}</span><span />
          </div>
          <ul className="divide-y divide-line">
            {countries.slice(first, last).map(({ code, name, risk, label }) => {
              /* A green label is the map's own zero: the figure is 0, not missing (review PR37-1). */
              const loss = label.hectares ?? (label.colour === "green" ? 0 : undefined);
              return (
                <li key={code}>
                  <MoveLink href={`/countries/${code}${from && `?${from}`}`} className={ROW}>
                    <div className={NAME}><span className={CODE}>{code}</span><strong className="leading-[1.3]">{name}</strong></div>
                    {/* The map's label in plain words behind a dot of its colour, and the loss as a bare
                      * figure in that colour in its own column, right-aligned so the digits line up
                      * (owner, 2026-11-21). */}
                    <span className={MAP_LABEL}>
                      <Tinted aria-hidden="true" colour={label.colour} className="size-2 flex-none rounded-full bg-current" />{label.text}
                    </span>
                    <Tinted colour={label.colour} className={LOSS}>
                      {loss === undefined ? <NotAvailable /> : <>{lossFigure(loss)}<span className="sr-only"> hectares</span><span aria-hidden="true" className={UNIT}> ha</span></>}
                    </Tinted>
                    <span className={CLASSIFICATION}><span>EU classification (background) · </span>{risk}</span>
                    <span aria-hidden="true" className={ARROW}><span>View country</span><ForwardIcon /></span>
                  </MoveLink>
                </li>
              );
            })}
          </ul>
          {!countries.length && <p className="px-5 py-4 text-13 text-body">No countries match “{query}”. <MoveLink className={LINK} href="/countries">Show all countries</MoveLink></p>}
        </div>
        {countries.length > 0 && <div className={FOOT}>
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

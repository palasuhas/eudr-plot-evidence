/** Open an entry with the lookup's existing data, labels and sources. */
import { MoveLink } from "@/components/MoveLink";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { lookupCountry } from "@/lib/countries";
import { CountryResult } from "@/components/CountryResult";
import { LINK } from "@/components/ui";
import styles from "../../editorial.module.css";
import { Loading } from "@/components/Loading";
import { READING_COUNTRY } from "@/lib/wording";

/* No generateStaticParams: the root layout reads the request for the script nonce, so no country
 * page can be built ahead of time anyway (review PR31-M1). */

export async function generateMetadata({ params }: PageProps<"/countries/[code]">) {
  const result = lookupCountry((await params).code);
  return { title: `${"answer" in result ? result.answer.country.name : "Country"} · Deforest Lens` };
}

/* partialPrefetching is on, so the page waits for nothing itself: the country and the back link,
 * which read the address, come in under Suspense, with the plain link to the list standing in
 * (cacheComponents; Next's migrating-to-cache-components guide, "Await params inside Suspense").
 * An unknown code never gets here: src/proxy.ts answers it with a 404 first. The notFound() in
 * Entry is the fallback, and arriving after the 200 it can only add noindex. */
export default function Country({ params, searchParams }: PageProps<"/countries/[code]">) {
  return <main id="main" className={styles.page}>
    <Suspense fallback={<><MoveLink href="/countries" back className={`${LINK} ${styles.back}`}>{BACK}</MoveLink><Loading>{READING_COUNTRY}</Loading></>}>
      <Entry params={params} searchParams={searchParams} />
    </Suspense>
  </main>;
}

const BACK = "← Country overview";

/** The country, and a link back to the list at the search and page the visitor came from. */
async function Entry({ params, searchParams }: PageProps<"/countries/[code]">) {
  const result = lookupCountry((await params).code);
  if ("error" in result) notFound();
  const from = await searchParams;
  const page = Number(from.page);
  const query = new URLSearchParams({
    ...(typeof from.q === "string" && from.q && { q: from.q.slice(0, 100) }),
    ...(Number.isSafeInteger(page) && page > 1 && { page: String(page) }),
  }).toString();
  return <>
    <MoveLink href={`/countries${query && `?${query}`}`} back className={`${LINK} ${styles.back}`}>{BACK}</MoveLink>
    <div className={styles.countryDetail}><CountryResult answer={result.answer} /></div>
  </>;
}

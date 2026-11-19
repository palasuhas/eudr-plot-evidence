/** Open an entry with the lookup's existing data, labels and sources. */
import Link from "next/link";
import { notFound } from "next/navigation";
import { lookupCountry } from "@/lib/countries";
import { CountryResult } from "@/components/CountryLookup";
import { LINK } from "@/components/ui";
import styles from "../../editorial.module.css";

export async function generateMetadata({ params }: PageProps<"/countries/[code]">) {
  const result = lookupCountry((await params).code);
  return { title: `${"answer" in result ? result.answer.country.name : "Country"} · Deforest Lens` };
}

export default async function Country({ params, searchParams }: PageProps<"/countries/[code]">) {
  const result = lookupCountry((await params).code);
  if ("error" in result) notFound();
  const from = await searchParams;
  const page = Number(from.page);
  const query = {
    ...(typeof from.q === "string" && from.q && { q: from.q.slice(0, 100) }),
    ...(Number.isSafeInteger(page) && page > 1 && { page }),
  };
  return <main id="main" className={styles.page}>
    <Link href={{ pathname: "/countries", query }} className={LINK}>← Country overview</Link>
    <div className={styles.countryDetail}><CountryResult answer={result.answer} heading="h1" /></div>
  </main>;
}

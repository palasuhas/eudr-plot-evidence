"use client";

/**
 * PURPOSE
 *
 *   The form for a country name, and the background under it: how the EU's list classes the
 *   country, and two public datasets' yearly forest figures side by side, each named. None of it
 *   is about a plot, and each line says so.
 *
 * SUMMARY
 *
 *   - Sends only the name typed; the server matches it and answers.
 *   - A name the server does not recognise is shown in the server's own words.
 *   - A dataset with no figures for the country reads "Not available".
 *   - Laid out from the mockup of plan 6, task 5: the result takes the map's place at full width,
 *     the background in its own tile, then one tile per dataset, side by side from 1024 wide,
 *     each with its table and its source line under it.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   CountryAnswer is imported as a type only, so the country data never reaches the browser.
 *   Every figure and source name comes in the server's answer, formatted here.
 *
 * → ../lib/countries.ts, ../lib/wording.ts, ./PointLookup.tsx
 */
import { FIELD, LABEL, STATUS, STRIP, TABLE, TABLE_HEAD, TABLE_ROW, TD, TH, TILE, TILES } from "@/components/ui";
import { ChartIcon, GlobeIcon, TreeIcon } from "@/components/icons";
import { LookUp, keepTyped, useWorkspace } from "@/components/Workspace";
import { useState } from "react";
import { useWaiting } from "@/components/Waiting";
import { NotAvailable } from "@/components/NotAvailable";
import { ResultLabel } from "@/components/ResultLabel";
import { resultLabels } from "@/lib/labels";
import { Source, TileHead } from "@/components/Source";
import type { CountryAnswer } from "@/lib/countries";
import { send } from "@/lib/send";
import styles from "./LookupWorkspace.module.css";
import {
  BACKGROUND_LABEL,
  COUNTRY_NOT_IN_DATASET,
  HANSEN_COUNTRY_WORDS,
  NOT_AVAILABLE,
  TMF_COUNTRY_WORDS,
  riskSentence,
} from "@/lib/wording";

const hectares = (n: number) => n.toLocaleString("en");

export function CountryLookup() {
  const { way, ask, owner } = useWorkspace();
  const { since, run } = useWaiting();
  const [answer, setAnswer] = useState<CountryAnswer | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(form: FormData) {
    setError(null);
    const claim = ask();
    await run(async () => {
      const sent = await send<CountryAnswer>("/api/country", { country: form.get("country") });
      setAnswer("answer" in sent ? sent.answer : null);
      setError("error" in sent ? sent.error : null);
      if ("answer" in sent) claim("country");
    });
  }


  return (
    <div className="contents">
      {/* A country needs no map, so the form and its result take the map's place, at its full
       * width, as the mockup draws it (plan 6, task 5). */}
      <form hidden={way !== "country"} onSubmit={(event) => keepTyped(event, submit)} className={STRIP}>
        <label className={`${LABEL} ${styles.countryField}`}>
          Country
          <input name="country" autoComplete="off" required placeholder="Côte d'Ivoire" className={FIELD} />
        </label>
        <div className="ml-auto"><LookUp since={since} /></div>
      </form>
      <div hidden={way !== "country"} className={`area-map min-h-0 overflow-y-auto ${styles.countryScroll}`}>
        {/* Shown while this lookup holds the result, so two results never show at once. */}
        {answer && owner === "country" && <CountryResult answer={answer} />}
      </div>

      {way === "country" && error && (
        <p role="alert" className={STATUS}>
          {error}
        </p>
      )}
    </div>
  );
}

/* The two datasets' tables, each in its own tile with its words and its source line under it:
 * side by side from 1024 wide, stacked below (plan 6, task 5). */
export function CountryResult({ answer, heading: Heading = "h2" }: { answer: CountryAnswer; heading?: "h1" | "h2" }) {
  /* Every year either dataset has, in both tables, so a year one lacks reads Not available rather
   * than vanishing (plan 6 wrap-up, M4: São Tomé and Príncipe has TMF for 2021 only). */
  const tmf = answer.tmf === NOT_AVAILABLE ? [] : answer.tmf;
  const hansen = answer.hansen === NOT_AVAILABLE ? [] : answer.hansen;
  const years = [...new Set([...tmf.map((r) => r.year), ...hansen.map((r) => r.year)])].sort();
  const Subheading = Heading === "h1" ? "h2" : "h3";
  return (
    <section data-country className={`${TILES} ${styles.countryResult}`}>
      <div className={styles.countryHead}>
        <Heading>{answer.country.name}</Heading>
        <ResultLabel label={resultLabels({ country: answer.hansen }).hansen} />
      </div>

      <div data-background className={TILE}>
        <TileHead icon={<GlobeIcon />} text={BACKGROUND_LABEL} />
        <p data-risk>{riskSentence(answer.sources.eu.name, answer.country.name, answer.country.euName, answer.risk)}</p>
        <Source kind="eu" name={answer.sources.eu.name} link={answer.sources.eu.link} detail={answer.sources.eu.date}>Read from the Official Journal.</Source>
      </div>

      <div className={styles.tables}>
        <div data-table="tmf" className={TILE}>
          <TileHead icon={<TreeIcon />} text={BACKGROUND_LABEL} />
          <Subheading>Tropical moist forest</Subheading>
          <p className="text-13">{TMF_COUNTRY_WORDS}</p>
          {answer.tmf === NOT_AVAILABLE ? (
            <p data-tmf>
              JRC TMF: <NotAvailable />, {COUNTRY_NOT_IN_DATASET}
            </p>
          ) : (
            <table className={TABLE}>
              <thead>
                <tr className={TABLE_HEAD}>
                  <th className={`${TH} text-left`}>Year</th>
                  <th className={`${TH} text-right`}>TMF deforested</th>
                  <th className={`${TH} text-right`}>TMF degraded</th>
                </tr>
              </thead>
              <tbody>
                {years.map((year) => {
                  const r = tmf.find((row) => row.year === year);
                  return (
                    <tr key={year} className={TABLE_ROW}>
                      <td className={TD}>{year}</td>
                      <td className={`${TD} text-right`}>{r ? hectares(r.deforestation) : <NotAvailable />}</td>
                      <td className={`${TD} text-right`}>{r ? hectares(r.degradation) : <NotAvailable />}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          <Source kind="tmf" name={answer.sources.tmf.name} link={answer.sources.tmf.link} detail={answer.sources.tmf.version}>Free of charge, without restriction of use.</Source>
        </div>

        <div data-table="hansen" className={TILE}>
          <TileHead icon={<ChartIcon />} text={BACKGROUND_LABEL} />
          <Subheading>Hansen tree-cover loss</Subheading>
          <p className="text-13">{HANSEN_COUNTRY_WORDS}</p>
          {answer.hansen === NOT_AVAILABLE ? (
            <p data-hansen>
              Hansen: <NotAvailable />, {COUNTRY_NOT_IN_DATASET}
            </p>
          ) : (
            <table className={TABLE}>
              <thead>
                <tr className={TABLE_HEAD}>
                  <th className={`${TH} text-left`}>Year</th>
                  <th className={`${TH} text-right`}>Hansen tree cover loss</th>
                </tr>
              </thead>
              <tbody>
                {years.map((year) => {
                  const r = hansen.find((row) => row.year === year);
                  return (
                    <tr key={year} className={TABLE_ROW}>
                      <td className={TD}>{year}</td>
                      <td className={`${TD} text-right`}>{r ? hectares(r.loss) : <NotAvailable />}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
          <Source kind="gfw" name={answer.sources.hansen.name} link={answer.sources.hansen.link} detail={answer.sources.hansen.version}>CC BY 4.0.</Source>
        </div>
      </div>
    </section>
  );
}

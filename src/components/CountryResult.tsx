"use client";

/**
 * PURPOSE
 *
 *   A country's background: how the EU's list classes the country, and two public datasets'
 *   yearly forest figures side by side, each named. None of it is about a plot, and each line
 *   says so.
 *
 * SUMMARY
 *
 *   - Shown on a country's own page, reached from Country overview. The lookup page no longer
 *     has a country form (owner, 2026-11-21).
 *   - A dataset with no figures for the country reads "Not available".
 *   - Laid out from the mockup of plan 6, task 5: the background in its own tile, then one tile
 *     per dataset, side by side from 1024 wide, each with its table and its source line under it.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   CountryAnswer is imported as a type only, so the country data never reaches the browser.
 *   Every figure and source name comes in the server's answer, formatted here.
 *
 * → ../lib/countries.ts, ../lib/wording.ts, ../app/countries/[code]/page.tsx
 */
import { TABLE, TABLE_HEAD, TABLE_ROW, TD, TH, TILE, TILES } from "@/components/ui";
import { ChartIcon, TreeIcon } from "@/components/icons";
import { NotAvailable } from "@/components/NotAvailable";
import { ResultLabel } from "@/components/ResultLabel";
import { resultLabels } from "@/lib/labels";
import { Source } from "@/components/Source";
import type { CountryAnswer } from "@/lib/countries";
import styles from "./LookupWorkspace.module.css";
import {
  BACKGROUND_LABEL,
  COUNTRY_NOT_IN_DATASET,
  HANSEN_COUNTRY_WORDS,
  NOT_AVAILABLE,
  TMF_COUNTRY_WORDS,
  lossHectares,
  riskSentence,
} from "@/lib/wording";

const hectares = (n: number) => n.toLocaleString("en");

/* A table tile's title, its map's glyph beside it in the colour of its words. */
const TILE_TITLE = "flex items-center gap-2";

/* The two datasets' tables, each in its own tile with its words and its source line under it:
 * side by side from 1024 wide, stacked below (plan 6, task 5). */
export function CountryResult({ answer }: { answer: CountryAnswer }) {
  /* Every year either dataset has, in both tables, so a year one lacks reads Not available rather
   * than vanishing (plan 6 wrap-up, M4: São Tomé and Príncipe has TMF for 2021 only). */
  const tmf = answer.tmf === NOT_AVAILABLE ? [] : answer.tmf;
  const hansen = answer.hansen === NOT_AVAILABLE ? [] : answer.hansen;
  const years = [...new Set([...tmf.map((r) => r.year), ...hansen.map((r) => r.year)])].sort();
  const label = resultLabels({ country: answer.hansen }).hansen;
  return (
    <section data-country className={`${TILES} ${styles.countryResult}`}>
      {/* The country's name, then its one figure in a box, as a plot's result leads: the loss
        * since 2021 large, the label naming its map as the caption (owner, 2026-11-21). */}
      {/* The country's name as the page's title, its figure box under it (owner, 2026-11-21: every
        * title at one spot, a country's page leads with one figure box). */}
      <div data-country-head className="flex flex-col items-start gap-2 pb-2">
        <h1>{answer.country.name}</h1>
        <div data-country-figure className={styles.kpi}>
          {/* With no figure the caption alone says so: "Not available" twice read as an echo. */}
          {label.hectares !== undefined && <strong className="print:hidden">{lossHectares(label.hectares)}</strong>}
          <ResultLabel label={label} />
        </div>
      </div>

      {/* Said once, over all three tiles, in sentence case: three upper-case copies, one per
       * tile, read as noise (owner's ChatGPT mockup "EUDR Evidence Lookup for Côte d'Ivoire",
       * 2026-11-21). */}
      <h2 className="text-15 font-semibold text-body">{BACKGROUND_LABEL}</h2>

      {/* The EU's class is one sentence and its source, set as page text, not a tile: a box round a
        * single sentence read as a card of its own (owner, 2026-11-21). */}
      <div data-background className="flex max-w-[75ch] flex-col gap-3 text-body">
        <p data-risk>{riskSentence(answer.sources.eu.name, answer.country.name, answer.country.euName, answer.risk)}</p>
        <Source kind="eu" name={answer.sources.eu.name} link={answer.sources.eu.link} detail={answer.sources.eu.date}>Read from the Official Journal.</Source>
      </div>

      <div className="grid gap-4 lg:grid-cols-2 [&_h3]:text-17 [&_h3]:font-semibold [&_h3]:text-ink">
        <div data-table="tmf" className={TILE}>
          <h3 className={TILE_TITLE}><TreeIcon />Tropical moist forest</h3>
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
          <h3 className={TILE_TITLE}><ChartIcon />Hansen tree-cover loss</h3>
          {/* The label sits with the table it is read from, too (owner, 2026-11-21). */}
          <ResultLabel label={label} />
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

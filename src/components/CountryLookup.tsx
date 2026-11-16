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
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   CountryAnswer is imported as a type only, so the country data never reaches the browser.
 *   Every figure and source name comes in the server's answer, formatted here.
 *
 * → ../lib/countries.ts, ../lib/wording.ts, ./PointLookup.tsx
 */
import { FIELD, LABEL, STATUS } from "@/components/ui";
import { LookUp, ResultPane, useWorkspace } from "@/components/Workspace";
import { useState } from "react";
import { useWaiting } from "@/components/Waiting";
import { NotAvailable } from "@/components/NotAvailable";
import { Label, Source } from "@/components/Source";
import type { CountryAnswer } from "@/lib/countries";
import { send } from "@/lib/send";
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
  const { way, ask } = useWorkspace();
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

  const years = answer
    ? [...new Set([
        ...(answer.tmf === NOT_AVAILABLE ? [] : answer.tmf.map((r) => r.year)),
        ...(answer.hansen === NOT_AVAILABLE ? [] : answer.hansen.map((r) => r.year)),
      ])].sort()
    : [];

  return (
    <div className="contents">
      {/* A country needs no map, so its form takes the map's place (plan 5, the shape). */}
      <form hidden={way !== "country"} action={submit} className="area-map flex flex-wrap items-end gap-3 self-start px-6 pt-2">
        <label className={LABEL}>
          Country
          <input name="country" autoComplete="off" required placeholder="Côte d'Ivoire" className={FIELD} />
        </label>
        <LookUp since={since} />
      </form>

      {way === "country" && error && (
        <p role="alert" className={STATUS}>
          {error}
        </p>
      )}

      <ResultPane id="country">
      {answer && (
        <section data-country className="flex flex-col gap-4">
          <h3 className="text-17 font-medium">{answer.country.name}</h3>

          <div className="flex flex-col gap-1">
            <Label text={BACKGROUND_LABEL} />
            <p data-risk>{riskSentence(answer.sources.eu.name, answer.country.name, answer.country.euName, answer.risk)}</p>
            <Source name={answer.sources.eu.name} link={answer.sources.eu.link} detail={answer.sources.eu.date}>Read from the Official Journal.</Source>
          </div>

          <div className="flex flex-col gap-2">
            <Label text={BACKGROUND_LABEL} />
            <p className="text-13">
              {TMF_COUNTRY_WORDS} {HANSEN_COUNTRY_WORDS}
            </p>
            {years.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-13 tabular-nums">
                  <thead>
                    <tr className="text-right text-muted">
                      <th className="py-1 pr-3 text-left font-normal">Year</th>
                      <th className="py-1 pr-3 font-normal">TMF deforested</th>
                      <th className="py-1 pr-3 font-normal">TMF degraded</th>
                      <th className="py-1 font-normal">Hansen tree cover loss</th>
                    </tr>
                  </thead>
                  <tbody>
                    {years.map((year) => {
                      const tmf = answer.tmf === NOT_AVAILABLE ? undefined : answer.tmf.find((r) => r.year === year);
                      const hansen = answer.hansen === NOT_AVAILABLE ? undefined : answer.hansen.find((r) => r.year === year);
                      return (
                        <tr key={year} className="border-t border-line text-right">
                          <td className="py-1 pr-3 text-left">{year}</td>
                          <td className="py-1 pr-3">{tmf ? hectares(tmf.deforestation) : <NotAvailable />}</td>
                          <td className="py-1 pr-3">{tmf ? hectares(tmf.degradation) : <NotAvailable />}</td>
                          <td className="py-1">{hansen ? hectares(hansen.loss) : <NotAvailable />}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
            {answer.tmf === NOT_AVAILABLE && (
              <p data-tmf>
                JRC TMF: <NotAvailable />, {COUNTRY_NOT_IN_DATASET}
              </p>
            )}
            {answer.hansen === NOT_AVAILABLE && (
              <p data-hansen>
                Hansen: <NotAvailable />, {COUNTRY_NOT_IN_DATASET}
              </p>
            )}
            <Source name={answer.sources.tmf.name} link={answer.sources.tmf.link} detail={answer.sources.tmf.version}>Free of charge, without restriction of use.</Source>
            <Source name={answer.sources.hansen.name} link={answer.sources.hansen.link} detail={answer.sources.hansen.version}>CC BY 4.0.</Source>
          </div>
        </section>
      )}
      </ResultPane>
    </div>
  );
}

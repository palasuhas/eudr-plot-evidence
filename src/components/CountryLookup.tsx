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
import { useState } from "react";
import { Busy, useWaiting } from "@/components/Waiting";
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

const FIELD = "w-full rounded-md border border-line bg-raised px-3 py-2";
const hectares = (n: number) => n.toLocaleString("en");

export function CountryLookup() {
  const { since, run } = useWaiting();
  const [answer, setAnswer] = useState<CountryAnswer | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function submit(form: FormData) {
    setError(null);
    await run(async () => {
      const sent = await send<CountryAnswer>("/api/country", { country: form.get("country") });
      setAnswer("answer" in sent ? sent.answer : null);
      setError("error" in sent ? sent.error : null);
    });
  }

  const years = answer
    ? [...new Set([
        ...(answer.tmf === NOT_AVAILABLE ? [] : answer.tmf.map((r) => r.year)),
        ...(answer.hansen === NOT_AVAILABLE ? [] : answer.hansen.map((r) => r.year)),
      ])].sort()
    : [];

  return (
    <div className="mt-6 flex flex-col gap-4">
      <form action={submit} className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
        <label className="flex flex-col gap-1">
          <span className="text-sm text-muted">Country</span>
          <input name="country" autoComplete="off" required placeholder="Côte d'Ivoire" className={FIELD} />
        </label>
        <button type="submit" disabled={since !== null} className="rounded-md bg-overlay px-4 py-2 font-medium">
          <Busy since={since} idle="Look up" busy="Looking up…" />
        </button>
      </form>

      {error && (
        <p role="alert" className="rounded-md border border-line bg-raised px-3 py-2">
          {error}
        </p>
      )}

      {answer && (
        <section aria-live="polite" data-country className="flex flex-col gap-4 rounded-md border border-line bg-raised p-4">
          <h3 className="text-lg font-medium">{answer.country.name}</h3>

          <div className="flex flex-col gap-1">
            <Label text={BACKGROUND_LABEL} />
            <p data-risk>{riskSentence(answer.sources.eu.name, answer.country.name, answer.country.euName, answer.risk)}</p>
            <Source name={answer.sources.eu.name} link={answer.sources.eu.link} detail={answer.sources.eu.date}>Read from the Official Journal.</Source>
          </div>

          <div className="flex flex-col gap-2">
            <Label text={BACKGROUND_LABEL} />
            <p className="text-sm">
              {TMF_COUNTRY_WORDS} {HANSEN_COUNTRY_WORDS}
            </p>
            {years.length > 0 && (
              <div className="overflow-x-auto">
                <table className="w-full text-sm tabular-nums">
                  <thead>
                    <tr className="text-left text-muted">
                      <th className="py-1 pr-3 font-medium">Year</th>
                      <th className="py-1 pr-3 font-medium">TMF deforested</th>
                      <th className="py-1 pr-3 font-medium">TMF degraded</th>
                      <th className="py-1 font-medium">Hansen tree cover loss</th>
                    </tr>
                  </thead>
                  <tbody>
                    {years.map((year) => {
                      const tmf = answer.tmf === NOT_AVAILABLE ? undefined : answer.tmf.find((r) => r.year === year);
                      const hansen = answer.hansen === NOT_AVAILABLE ? undefined : answer.hansen.find((r) => r.year === year);
                      return (
                        <tr key={year} className="border-t border-line">
                          <td className="py-1 pr-3">{year}</td>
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
    </div>
  );
}

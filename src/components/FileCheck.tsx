"use client";

/**
 * PURPOSE
 *
 *   Where a person checks a plot file against the EU's own file rules before sending it. They
 *   paste or choose the file and see every rule each plot breaks, where, and the EU page that
 *   states it. A file that breaks none is said to break no rule on the named page, never to be
 *   valid or accepted.
 *
 * SUMMARY
 *
 *   - One file in, by paste or by choosing it; the server checks it and sends back faults by plot.
 *   - Each fault shows its fixed sentence, the corner or property it concerns, and its source.
 *   - Plots without a ProducerCountry are counted in a sentence of their own, not as faults.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   FileCheck
 *     The result type is imported as a type only. Every sentence comes from lib/eu-file-rules.ts
 *     or lib/wording.ts; every count is the server's.
 *
 * → ../lib/file-check.ts, ../app/api/file-check/route.ts, ../lib/eu-file-rules.ts
 */
import { useState } from "react";
import { Busy, useWaiting } from "@/components/Waiting";
import type { FileCheck as Result } from "@/lib/file-check";
import { EU_FILE_RULES, EU_PAGES, TYPE_II_COUNTRY, type EuRuleCode } from "@/lib/eu-file-rules";
import { send } from "@/lib/send";
import {
  CHECK_FILE,
  CROSSINGS_UNCHECKED,
  faultWhere,
  noRuleBroken,
  othersBrokeNone,
  plotLabel,
  plotsChecked,
} from "@/lib/wording";

const FIELD = "w-full rounded-md border border-line bg-raised px-3 py-2";
const BUTTON = "rounded-md bg-overlay px-4 py-2 font-medium";

function Rule({ code, where }: { code: EuRuleCode; where?: string }) {
  const { sentence, sources } = EU_FILE_RULES[code];
  return (
    <li data-fault={code} className="flex flex-col gap-1">
      <p>{sentence}</p>
      {where && <p className="text-sm text-muted">{where}</p>}
      <p className="text-sm">
        Source:{" "}
        {sources.map(({ page, section }, i) => (
          <span key={i}>
            {i > 0 && "; "}
            <a href={EU_PAGES[page].url} className="underline" target="_blank" rel="noreferrer">
              {EU_PAGES[page].title}
            </a>
            , {section}
          </span>
        ))}
        .
      </p>
    </li>
  );
}

function Report({ result }: { result: Result }) {
  if ("fileFault" in result) {
    return (
      <ul className="flex flex-col gap-3">
        <Rule code={result.fileFault} />
      </ul>
    );
  }
  const broken = result.plots.map((plot, i) => ({ plot, i })).filter(({ plot }) => plot.faults.length || plot.crossingsUnchecked);
  const clean = result.plots.length - broken.length;
  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm text-muted">{plotsChecked(result.plots.length)}</p>
      {broken.map(({ plot, i }) => (
        <section key={i} data-plot-check className="flex flex-col gap-2">
          <h3 className="font-semibold">{plotLabel(plot.name, i)}</h3>
          <ul className="flex flex-col gap-3">
            {plot.faults.map((fault) => (
              <Rule key={fault.code} code={fault.code} where={faultWhere(fault.where, fault.count)} />
            ))}
          </ul>
          {plot.crossingsUnchecked && <p className="text-sm">{CROSSINGS_UNCHECKED}</p>}
        </section>
      ))}
      {broken.length === 0 ? (
        <p data-no-rule-broken className="font-medium">{noRuleBroken(EU_PAGES.geojson)}</p>
      ) : (
        clean > 0 && <p>{othersBrokeNone(clean)}</p>
      )}
      {result.withoutCountry > 0 && <p className="text-sm">{TYPE_II_COUNTRY.sentence(result.withoutCountry)}</p>}
    </div>
  );
}

export function FileCheck() {
  const { since, run } = useWaiting();
  const [text, setText] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function check() {
    setError(null);
    await run(async () => {
      const sent = await send<Result>("/api/file-check", { geojson: text });
      setResult("answer" in sent ? sent.answer : null);
      setError("error" in sent ? sent.error : null);
    });
  }

  return (
    <div className="mt-6 flex flex-col gap-4">
      <form action={check} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1">
          <span className="text-sm text-muted">Paste a GeoJSON plot file, or choose one</span>
          <textarea
            name="file-check"
            value={text}
            onChange={(e) => setText(e.target.value)}
            rows={4}
            spellCheck={false}
            placeholder='{"type": "FeatureCollection", "features": [...]}'
            className={`${FIELD} font-mono text-sm`}
          />
        </label>
        <div className="flex flex-wrap items-center gap-3">
          <input
            type="file"
            aria-label="Choose a GeoJSON plot file to check"
            accept=".geojson,.json,application/geo+json,application/json"
            onChange={async (e) => setText((await e.target.files?.[0]?.text()) ?? "")}
            className="text-sm"
          />
          <button type="submit" disabled={since !== null || !text.trim()} className={BUTTON}>
            <Busy since={since} idle={CHECK_FILE} busy="Checking…" />
          </button>
        </div>
      </form>
      {error && (
        <p role="alert" className="rounded-md border border-line bg-raised px-3 py-2">
          {error}
        </p>
      )}
      {result && (
        <section aria-live="polite" data-file-check className="rounded-md border border-line bg-raised p-4">
          <Report result={result} />
        </section>
      )}
    </div>
  );
}

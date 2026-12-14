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
 *   - Signed in, "Explain in plain words" asks the AI to reword the faults found, labelled
 *     AI-generated (task 16, ./AiText.tsx); signed out, it says it needs an account.
 *   - Faults with one right fix are offered as changes to tick, and a corrected copy downloads
 *     with only the ticked ones made, in the browser (task 12).
 *   - A CSV spreadsheet gets its columns described; the person picks which is which, and the
 *     plot file built from them is checked like any other, each row left out named, and can be
 *     downloaded (task 13).
 *   - A file of several plots, pasted, chosen or built from a CSV, can have every plot looked up
 *     in one go (task 15, ./PlotQueue.tsx).
 *   - The file picker stays available above the checked plots. The findings table lists each
 *     plot’s source name, country, geometry and check result. Open a fault to find its EU source
 *     and review the corrections available for the file.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   FileCheck
 *     The check is the server's. The corrector and the plot list for the whole-file lookup run
 *     here, on the person's own file. Every sentence comes from lib/eu-file-rules.ts or
 *     lib/wording.ts; every count is the server's.
 *   tooLarge
 *     Vercel turns away a request over 4.5 MB before Deforest Lens's code runs, so the size is checked here
 *     first, against the server's own limit, and the same sentence shown (review RV4-3).
 *   isGeoJson
 *     A leading brace or bracket. check() lets a recognised filename set the format first, and asks
 *     this only for pasted text and other names.
 *
 * → ../lib/file-check.ts, ../app/api/file-check/route.ts, ../lib/eu-file-rules.ts, ../lib/file-correct.ts,
 *   ../lib/spreadsheet.ts, ../app/api/spreadsheet/route.ts
 */
import { CHIP, ERROR, FIELD, FILLED, FOLD, FOLD_BODY, FOLD_SUMMARY, FRAME, GREY, LINK, OUTLINE, TABLE, TABLE_ROW, TD, TH, TILES } from "@/components/ui";
import { AlertIcon, ChevronIcon, FileCheckIcon, FinishIcon, WrenchIcon } from "@/components/icons";
import { useRef, useState } from "react";
import { Busy, useWaiting } from "@/components/Waiting";
import { GEOMETRY_TYPES, isIso2, placesToFix, plotPlaces, type FileCheck as Result, type PlotCheck } from "@/lib/file-check";
import { MAX_BODY_BYTES, featuresOf } from "@/lib/geometry";
import { decodeText } from "@/lib/file-text";
import { PlotQueue } from "@/components/PlotQueue";
import { EU_FILE_RULES, EU_PAGES, EU_PROPERTIES, TYPE_II_COUNTRY, type EuRuleCode, type EuSource } from "@/lib/eu-file-rules";
import { Note } from "./Note";
import { AiText } from "@/components/AiText";
import { send } from "@/lib/send";
import { applyCorrections, corrections } from "@/lib/file-correct";
import type { Column, RowProblem } from "@/lib/spreadsheet";
import {
  COLUMNS_FILLED,
  EXPLAIN_ERRORS,
  FIND_COLUMNS,
  BUILD_PLOTS,
  COLUMN_ROLES,
  COLUMNS_HINT,
  columnSentence,
  plotsBuilt,
  rowProblem,
  CHECK_FILE,
  FILE_SECTION,
  FOUND_SECTION,
  faultCount,
  CORRECTIONS_HEADING,
  CORRECTIONS_HINT,
  CROSSINGS_UNCHECKED,
  DOWNLOAD_BUILT,
  DOWNLOAD_CORRECTED,
  FILE_TOO_LARGE,
  NEEDS_YOU,
  faultWhere,
  noRuleBroken,
  othersBrokeNone,
  plotLabel,
  FILE_NOT_CHECKED,
  NOT_AVAILABLE,
  plotCount, BUILDING_FILE, CHECKING_FILE } from "@/lib/wording";


/* An EU sentence's source line: each page it rests on, by name and section. */
/* `rule` names the button, so a screen reader tells one rule's guidance from the next (review PR24-R3). */
function Sources({ sources, rule }: { sources: readonly EuSource[]; rule: string }) {
  const citations = (
    <ul className="grid gap-2">
      {sources.map(({ page, section }) => (
        <li key={page + section}>
          <a href={EU_PAGES[page].url} className={LINK} target="_blank" rel="noreferrer">{EU_PAGES[page].title}</a>
          {", "}{section}
        </li>
      ))}
    </ul>
  );
  return (
    <div className="text-13 text-muted">
      <div className="flex items-center gap-1 print:hidden">
        EU file guidance
        <Note name={`EU guidance: ${rule}`}>{citations}</Note>
      </div>
      <div className="hidden print:block">{citations}</div>
    </div>
  );
}

function Rule({ code, where }: { code: EuRuleCode; where?: string }) {
  const { sentence, sources } = EU_FILE_RULES[code];
  return (
    <li data-fault={code} className="grid gap-1 md:grid-cols-2 md:gap-4">
      <div className="flex flex-col gap-1">
        <p>{sentence}</p>
        {where && <p className="text-13 text-muted">{where}</p>}
      </div>
      <div className="md:pl-4">
        <Sources sources={sources} rule={sentence} />
      </div>
    </li>
  );
}

/* What "Explain in plain words" sends (plan 4, task 16, Q18): each code found, once, and the EU
 * field names a fault names. Never a corner, a coordinate or a plot's name. */
function explainInput(plots: PlotCheck[]) {
  const codes = [...new Set(plots.flatMap((p) => p.faults.map((f) => f.code)))];
  const fields = [...new Set(plots.flatMap((p) => p.faults.map((f) => f.where?.replace(/^property /, "") ?? "")))]
    .filter((f) => (EU_PROPERTIES as readonly string[]).includes(f));
  return { codes, fields };
}

function Report({ result }: { result: Result }) {
  if ("fileFault" in result) {
    return (
      <div className={TILES}>
        <ul className="flex flex-col gap-3">
          <Rule code={result.fileFault} />
        </ul>
        <AiText job="explain" input={{ codes: [result.fileFault], fields: [] }} label={EXPLAIN_ERRORS} />
      </div>
    );
  }
  const broken = result.plots.map((plot, i) => ({ plot, i })).filter(({ plot }) => plot.faults.length || plot.crossingsUnchecked);
  const clean = result.plots.length - broken.length;
  return (
    <div className={TILES}>
      <PlotTable plots={result.plots} />
      {broken.length > 0 && (
      <div tabIndex={0} role="region" aria-label="Faults by plot" data-faults className={`${FRAME.replace("max-h-80", "max-h-[min(48vh,28rem)]")} flex flex-col gap-2 border-y-0 print:max-h-none print:overflow-visible`}>
      {/* The first plot's fold starts open, as the mockup draws it; the rest wait to be opened. */}
      {broken.map(({ plot, i }, n) => (
        <details key={i} id={`plot-faults-${i}`} data-plot-check open={n === 0} className={FOLD}>
          <summary className={FOLD_SUMMARY}>
            <ChevronIcon />
            <h3 className="font-semibold [overflow-wrap:anywhere]">{plotLabel(plot.name, i)}</h3>
            <span className={`${CHIP} ml-auto`}>{faultCount(plotPlaces(plot))}</span>
          </summary>
          <div className={FOLD_BODY}>
            <ul className="flex flex-col gap-3">
              {plot.faults.map((fault) => (
                <Rule key={fault.code} code={fault.code} where={faultWhere(fault.where, fault.count)} />
              ))}
            </ul>
            {plot.crossingsUnchecked && <p className="text-13">{CROSSINGS_UNCHECKED}</p>}
          </div>
        </details>
      ))}
      </div>
      )}
      {/* Only when a fault code was found: unchecked crossings alone have nothing to explain (wrap-up, DR3-8). */}
      {broken.some(({ plot }) => plot.faults.length > 0) && (
        <AiText job="explain" input={explainInput(broken.map(({ plot }) => plot))} label={EXPLAIN_ERRORS} />
      )}
      {broken.length === 0 ? (
        <p data-no-rule-broken className="text-13 text-muted">{noRuleBroken(EU_PAGES.geojson)}</p>
      ) : (
        clean > 0 && <p>{othersBrokeNone(clean)}</p>
      )}
      {result.withoutCountry > 0 && (
        <div data-type-ii className="flex flex-col gap-1">
          <p className="text-13">{TYPE_II_COUNTRY.sentence(result.withoutCountry)}</p>
          <Sources sources={TYPE_II_COUNTRY.sources} rule={TYPE_II_COUNTRY.sentence(result.withoutCountry)} />
        </div>
      )}
    </div>
  );
}

const regionNames = new Intl.DisplayNames("en", { type: "region" });
/* Every cell of the file's table: read from the left, and a long plot name breaks rather than
 * widening the table. */
const CELL = "text-left wrap-anywhere";
const geometryWords: Record<string, string> = {
  Polygon: "polygon", MultiPolygon: "multipolygon", Point: "point", MultiPoint: "multipoint",
  GeometryCollection: "geometry collection", LineString: "line string", MultiLineString: "multiline string",
};

function PlotTable({ plots }: { plots: PlotCheck[] }) {
  const counts = new Map<string, number>();
  for (const plot of plots) {
    const key = plot.geometryType ?? "";
    const word = Object.hasOwn(geometryWords, key) ? geometryWords[key] : "other geometry";
    counts.set(word, (counts.get(word) ?? 0) + 1);
  }
  const summary = Array.from(counts, ([word, n]) =>
    n === 1 ? `1 ${word}` : `${n.toLocaleString("en")} ${word === "other geometry" ? "other geometries" : word + "s"}`
  );
  return (
    <div data-summary>
      <p className="mb-4 text-body">{[plotCount(plots.length), ...summary].join(" · ")}</p>
      <div className="max-h-[min(50vh,32rem)] max-w-full overflow-auto print:max-h-none print:overflow-visible" tabIndex={0} role="region" aria-label="Checked plots">
        <table className={`${TABLE} min-w-[32rem] max-[35rem]:min-w-[28rem]`}>
          {/* The heading stays in view as the rows scroll under it, so it takes a solid fill, not
           * TABLE_HEAD's see-through wash. */}
          <thead><tr>{["Plot", "Country", "Geometry", "File check"].map((field) => <th scope="col" key={field} className={`${TH} ${CELL} sticky top-0 z-1 bg-raised text-body`}>{field}</th>)}</tr></thead>
          <tbody>{plots.map((plot, i) => {
            const places = plotPlaces(plot);
            return <tr key={i} className={TABLE_ROW}>
              <th scope="row" className={`${TD} ${CELL} font-medium`}>{plotLabel(plot.name, i)}</th>
              <td className={`${TD} ${CELL}`}>{plot.country && isIso2(plot.country) ? regionNames.of(plot.country) : plot.country || NOT_AVAILABLE}</td>
              <td className={`${TD} ${CELL}`}>{plot.geometryType || NOT_AVAILABLE}</td>
              <td className={`${TD} ${CELL}`}>{places ? (
                <a className={LINK} href={`#plot-faults-${i}`} onClick={() => {
                  const detail = document.getElementById(`plot-faults-${i}`) as HTMLDetailsElement | null;
                  if (detail) detail.open = true;
                }}>{faultCount(places)}</a>
              ) : <span className="inline-flex items-center gap-2"><FinishIcon /> No issues found</span>}</td>
            </tr>;
          })}</tbody>
        </table>
      </div>
    </div>
  );
}

/* The person's own file, parsed here in the browser for the corrector only; the check is the server's. */
function parsed(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

/* The request is the file wrapped in JSON, so it is measured as it will be sent. */
const tooLarge = (request: unknown) => new Blob([JSON.stringify(request)]).size > MAX_BODY_BYTES;

/* A plot file made here in the browser, handed to the person. Nothing is sent. */
function download(file: unknown, name: string) {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([JSON.stringify(file)], { type: "application/geo+json" }));
  link.download = name;
  link.click();
  /* Later, not at once: some browsers drop a download whose address is withdrawn as it starts (P4R-12). */
  setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
}

function Corrections({ file, result }: { file: unknown; result: Extract<Result, { plots: unknown }> }) {
  /* Worked out again only when the file changes: the React Compiler keeps it (plan 13, task 6). */
  const list = corrections(file);
  const [ticked, setTicked] = useState<Set<string>>(new Set());
  /* Fault by fault, not by totals: the corrector may offer a fix for a fault the check never got to
   * (P4R-4). Counted, since a plot can break one rule twice with only one of the two fixable (review RV4-7). */
  const fixes = new Map<string, number>();
  for (const c of list) fixes.set(`${c.plot}:${c.code}`, (fixes.get(`${c.plot}:${c.code}`) ?? 0) + 1);
  const needsYou = result.plots.some((p, i) => p.crossingsUnchecked || p.faults.some((f) => (fixes.get(`${i}:${f.code}`) ?? 0) < f.count));
  if (list.length === 0) return needsYou ? <p className="text-13">{NEEDS_YOU}</p> : null;

  return (
    /* Open from the start: it shows only when a fix is on offer, and a shut one was easy to miss
     * (owner, 2026-11-16, review P6V-8). */
    <details open data-corrections className={FOLD}>
      <summary className={FOLD_SUMMARY}>
        <ChevronIcon />
        <span className="text-muted">
          <WrenchIcon />
        </span>
        <h3 className="font-semibold">{CORRECTIONS_HEADING}</h3>
      </summary>
      <div className={FOLD_BODY}>
      <p className="text-13">{CORRECTIONS_HINT}</p>
      <div className="flex flex-col gap-3 md:flex-row md:items-end">
      {/* The region on a wrapper, so the list still reads as a list (task 20, W20-6). */}
      <div tabIndex={0} role="region" aria-label={CORRECTIONS_HEADING} className={`${FRAME} min-w-0 flex-1 py-2`}>
      <ul className="flex flex-col gap-2">
        {list.map((c) => (
          <li key={c.id}>
            <label className="flex items-start gap-2">
              <input
                type="checkbox"
                data-correction={c.id}
                checked={ticked.has(c.id)}
                onChange={(e) => {
                  const next = new Set(ticked);
                  if (e.target.checked) next.add(c.id);
                  else next.delete(c.id);
                  setTicked(next);
                }}
                className="mt-1"
              />
              <span>
                {plotLabel(result.plots[c.plot]?.name ?? null, c.plot)}: {c.change}
              </span>
            </label>
          </li>
        ))}
      </ul>
      </div>
      <button type="button" onClick={() => download(applyCorrections(file, ticked), "corrected.geojson")} disabled={ticked.size === 0} className={`${OUTLINE} self-start md:self-end`}>
        {DOWNLOAD_CORRECTED}
      </button>
      </div>
      {needsYou && <p className="text-13">{NEEDS_YOU}</p>}
      </div>
    </details>
  );
}

type Built = { file: unknown; problems: RowProblem[]; check: Result };
type Role = keyof typeof COLUMN_ROLES;
type Picked = Record<Role, number | null>;

/* A CSV's columns, described by code, and the person's pick of which is which (task 13). */
function ColumnPicker({ columns, since, onBuild }: { columns: Column[]; since: number | null; onBuild: (choice: Picked) => void }) {
  const [choice, setChoice] = useState<Picked>({ latitude: null, longitude: null, area: null, name: null });
  const heading = (c: Column, i: number) => c.heading || `Column ${i + 1}`;
  return (
    <section data-columns className="flex flex-col gap-3">
      <p className="text-13">{COLUMNS_HINT}</p>
      <table className="w-full text-13">
        <tbody>
          {columns.map((c, i) => (
            <tr key={i} data-column={i} className="border-t border-line">
              <th className="py-1 pr-3 text-left align-top font-medium">{heading(c, i)}</th>
              <td className="py-1">{columnSentence(c)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <AiText<{ suggestion: Picked }>
        job="columns"
        /* Each column's heading and code's description, never a cell value (task 17). */
        input={{ columns: columns.map(({ heading, looksLike, blank }) => ({ heading, looksLike, blank })) }}
        label={FIND_COLUMNS}
        filled={COLUMNS_FILLED}
        onAnswer={({ suggestion }) => setChoice(suggestion)}
      />
      <div className="grid gap-3 sm:grid-cols-2">
        {(Object.keys(COLUMN_ROLES) as Role[]).map((role) => (
          <label key={role} className="flex flex-col gap-1">
            <span className="text-13 text-muted">{COLUMN_ROLES[role]}</span>
            <select
              name={`column-${role}`}
              value={choice[role] ?? ""}
              onChange={(e) => setChoice({ ...choice, [role]: e.target.value === "" ? null : Number(e.target.value) })}
              className={FIELD}
            >
              <option value="">None</option>
              {columns.map((c, i) => (
                <option key={i} value={i}>
                  {heading(c, i)}
                </option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <button
        type="button"
        disabled={since !== null || choice.latitude === null || choice.longitude === null}
        onClick={() => onBuild(choice)}
        className={`${GREY} self-start`}
      >
        <Busy since={since} idle={BUILD_PLOTS} busy={BUILDING_FILE} />
      </button>
    </section>
  );
}

const isGeoJson = (text: string) => /^\s*[{[]/.test(text);

export function FileCheck() {
  const { since, run, retire } = useWaiting();
  const [text, setText] = useState("");
  const [fileName, setFileName] = useState("");
  const revision = useRef(0);
  /* The file is parsed once per check, so ticking a box never re-reads a large file. */
  const [result, setResult] = useState<{ check: Result; file: unknown; text: string; problems?: RowProblem[] } | null>(null);
  const [sheet, setSheet] = useState<{ columns: Column[]; csv: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  /* A refusal from the column picker's button, shown under the picker (review R3-6). */
  const [buildError, setBuildError] = useState<string | null>(null);
  /* "The file" is open until a result is on screen, then shut; a person can open it again. */
  const [fileOpen, setFileOpen] = useState(true);

  function edit(nextText: string, name = "") {
    revision.current++;
    retire();
    setText(nextText);
    setFileName(name);
    setResult(null);
    setSheet(null);
    setError(null);
    setBuildError(null);
    setFileOpen(true);
  }

  async function choose(file?: File) {
    if (!file) return;
    edit("", file.name);
    if (file.size > MAX_BODY_BYTES) return setError(FILE_TOO_LARGE);
    const current = revision.current;
    try {
      const contents = decodeText(await file.arrayBuffer());
      if (current === revision.current) setText(contents);
    } catch {
      if (current === revision.current) setError(FILE_NOT_CHECKED);
    }
  }

  async function check() {
    const current = ++revision.current;
    const geoJson = /\.(geojson|json)$/i.test(fileName) || (!/\.csv$/i.test(fileName) && isGeoJson(text));
    setError(null);
    setBuildError(null);
    setResult(null);
    setSheet(null);
    if (tooLarge(geoJson ? { geojson: text } : { csv: text })) return setError(FILE_TOO_LARGE);
    await run(async () => {
      if (!geoJson) {
        const sent = await send<{ columns: Column[] }>("/api/spreadsheet", { csv: text });
        if (current !== revision.current) return;
        setSheet("answer" in sent ? { columns: sent.answer.columns, csv: text } : null);
        setError("error" in sent ? sent.error : null);
        return;
      }
      const sent = await send<Result>("/api/file-check", { geojson: text });
      if (current !== revision.current) return;
      setResult("answer" in sent ? { check: sent.answer, file: parsed(text), text } : null);
      if ("answer" in sent) setFileOpen(false);
      setError("error" in sent ? sent.error : null);
    });
  }

  async function build(csv: string, choice: Picked) {
    const current = ++revision.current;
    setBuildError(null);
    await run(async () => {
      const sent = await send<Built>("/api/spreadsheet", { csv, choice });
      if (current !== revision.current) return;
      if ("answer" in sent) {
        const { file, problems, check } = sent.answer;
        setResult({ check, file, text: JSON.stringify(file), problems });
        setFileOpen(false);
      }
      setBuildError("error" in sent ? sent.error : null);
    });
  }

  return (
    <div className={`mt-6 ${TILES}`}>
      <div className="relative min-w-0">
      <details open={fileOpen} onToggle={(e) => setFileOpen(e.currentTarget.open)} data-file-section className={FOLD}>
      <summary className={`${FOLD_SUMMARY.replace("min-h-11", "min-h-15").replace("gap-2", "gap-3")} py-3`}>
        <FileCheckIcon />
        {/* A long file name wraps here on a phone (review R4-2). */}
        <h2 id="file-section" className="font-medium wrap-anywhere">{fileName || (result ? (sheet ? "Pasted CSV" : "Pasted GeoJSON") : FILE_SECTION)}</h2>
        <span className="inline-flex text-muted"><ChevronIcon /></span>
        {/* Room for Choose file, which lies over this row from outside the fold so it stays usable
          * folded: an unseen copy of the button, so a long name wraps short of it at any width. */}
        <span aria-hidden="true" className={`${GREY} invisible ml-auto max-h-0`}>Choose file</span>
      </summary>
      <div className={`${FOLD_BODY} lg:px-6`}>
      <form onSubmit={(event) => { event.preventDefault(); void check(); }} className="flex flex-col gap-4">
        <label className="flex flex-col gap-1">
          <span className="mb-1 text-13 font-medium text-body">GeoJSON or CSV</span>
          <textarea
            name="file-check"
            value={text}
            onChange={(e) => edit(e.target.value)}
            rows={4}
            spellCheck={false}
            placeholder='{"type": "FeatureCollection", "features": [...]}'
            className={`${FIELD.replace("min-h-control", "min-h-36 max-[35rem]:min-h-32").replace("px-3 py-1.5", "p-4")} resize-y font-mono leading-[1.6] [tab-size:2]`}
          />
        </label>
        {/* A refusal sits on the button's row, beside what was pressed, and above it on a phone. */}
        <div className="flex flex-wrap items-center gap-3">
          {error && (
            <p role="alert" className={`${ERROR} min-w-0 flex-1 basis-60`}>
              {error}
            </p>
          )}
          <button type="submit" disabled={since !== null || !text.trim()} className={`${FILLED} ml-auto self-start`}>
            <Busy since={since} idle={CHECK_FILE} busy={CHECKING_FILE} />
          </button>
        </div>
      </form>
      {sheet && <ColumnPicker key={sheet.csv} columns={sheet.columns} since={since} onBuild={(choice) => build(sheet.csv, choice)} />}
      {sheet && buildError && <p role="alert" className={ERROR}>{buildError}</p>}
      </div>
      </details>
      <label className={`${GREY} absolute top-3 right-3 key-focus:outline-2 key-focus:outline-offset-2 key-focus:outline-accent print:hidden`}>
        Choose file
        <input type="file" className="absolute inset-0 w-full cursor-pointer opacity-0" aria-label="Choose a GeoJSON plot file or a CSV spreadsheet to check"
          accept=".geojson,.json,.csv,application/geo+json,application/json,text/csv"
          onChange={(e) => {
            const file = e.currentTarget.files?.[0];
            e.currentTarget.value = "";
            void choose(file);
          }}
        />
      </label>
      </div>
      {result && (
        <section aria-live="polite" aria-labelledby="found-section" data-file-check className={`${TILES} min-w-0 pt-6`}>
          <div className="flex items-center gap-3">
            <h2 id="found-section" className="text-17 font-semibold">{FOUND_SECTION}</h2>
            <span data-fault-count className={placesToFix(result.check, result.problems?.length) ? CHIP : "sr-only"}>
              <AlertIcon />
              {faultCount(placesToFix(result.check, result.problems?.length))}
            </span>
          </div>
          {result.problems && (
            <div data-row-problems className="flex flex-col gap-1">
              {"plots" in result.check && <p className="font-medium">{plotsBuilt(result.check.plots.length)}</p>}
              {"plots" in result.check && (
                <button type="button" data-download-built onClick={() => download(result.file, "plots.geojson")} className={`${OUTLINE} self-start`}>
                  {DOWNLOAD_BUILT}
                </button>
              )}
              {result.problems.map((p) => (
                <p key={p.row} className="text-13">
                  {rowProblem(p)}
                </p>
              ))}
            </div>
          )}
          <Report key={`report:${result.text}`} result={result.check} />
          {"plots" in result.check && (
            <Corrections key={result.text} file={result.file} result={result.check} />
          )}
          {"plots" in result.check && <PlotQueue key={`queue:${result.text}`} plots={featuresOf(result.file, GEOMETRY_TYPES) ?? []} primary={!fileOpen && !placesToFix(result.check, result.problems?.length)} />}
        </section>
      )}
    </div>
  );
}

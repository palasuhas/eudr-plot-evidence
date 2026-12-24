/**
 * PURPOSE
 *
 *   One page that shows every value the app may use (text sizes, corners, gaps, weights, colours
 *   and shadows) and every shared look (buttons, fields, tiles and the rest), drawn with the app's
 *   own styles, with a line on when to use each. Whoever restyles a screen looks a value up here
 *   instead of guessing one, so the screens stay one system.
 *
 * SUMMARY
 *
 *   - Lives at /design. It is shown on a laptop and on Vercel's preview links, and the public site
 *     answers "page not found" for it (owner, 2026-12-13, plan 14, DS-Q9). Search engines are told
 *     not to list it, and no menu links to it.
 *   - Every sample is drawn by the app's real classes and shared looks, so the page cannot show a
 *     value the app does not have. Beside each sample, the value the browser gives it is printed.
 *   - It follows the app's theme: the theme switch in the corner shows it in dark mode.
 *   - A check fails if the styles gain a value, or ui.ts a shared look, that this page leaves out.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The gate
 *     In ../../proxy.ts, not here: this app renders pages under Suspense, so a notFound() here
 *     would arrive after a 200 had been sent. → ../../../scripts/proxy.test.mjs
 *   The lists
 *     ./scale.ts holds what is drawn and the line on its use; ./Measure.tsx prints the measured
 *     value. → ../../../scripts/design-page.test.mjs
 *   One import per shared look
 *     Every export of ui.ts is drawn below; the check reads this file for each name.
 *   The hero size
 *     `display-lg` grows with its column (`cqi`), so its sample sits in a `@container`.
 *
 * → ../../../docs/decisions/screens.md#one-scale-for-type-corners-gaps-weights-colours-and-shadows
 * → ../../../scripts/design-page-browser.mjs
 */
import type { Metadata } from "next";
import type { ReactNode } from "react";
import {
  BARE, CARD_EDGE, CHIP, CHOSEN, ERROR, FACT_LABEL, FACTS, FIELD, FIELD_AREA, FIELD_QUIET, FIELD_SM, FILLED, FILLED_LG, FOLD, FOLD_BODY, FOLD_SUMMARY,
  FOLD_SUMMARY_LG, FRAME, FRAME_TALL, GLYPH, GREY, LABEL, LINK, LINK_DELETE, MAP_GLYPH, MAP_ROUND, MAP_ROUND_MAIN, OUTLINE, OUTLINE_DELETE, OUTLINE_ICON, PANE, PILL, READING, RING, SEGMENTED,
  SEGMENTED_OPTION, STATUS, STEP, STEPS, STRIP, TABLE, TABLE_HEAD, TABLE_ROW, TD, TH, TILE, TILES,
  TOGGLE_HALF, TOGGLE_OFF, TOGGLE_ON,
} from "@/components/ui";
import { ChevronIcon, CloseIcon, FinishIcon, InfoIcon, PrinterIcon, SettingsIcon, TreeIcon } from "@/components/icons";
import { MoveLink } from "@/components/MoveLink";
import { Measure } from "./Measure";
import { COLOURS, GAPS, RADIUS, SHADOWS, TEXT, WEIGHTS } from "./scale";

export const metadata: Metadata = {
  title: "Design reference · Deforest Lens",
  description: "Every value and shared look the app may use.",
  robots: { index: false, follow: false },
};

const SECTIONS = [
  ["text", "Text sizes"],
  ["corners", "Corners"],
  ["gaps", "Gaps and padding"],
  ["weights", "Weights"],
  ["colours", "Colours"],
  ["shadows", "Shadows"],
  ["looks", "Shared looks"],
] as const;

const SAMPLE = "Tree-cover loss since 2020";

function Section({ id, note, list = "flex flex-col border-t border-line", children }: { id: (typeof SECTIONS)[number][0]; note: string; list?: string; children: ReactNode }) {
  const title = SECTIONS.find(([key]) => key === id)![1];
  return (
    <section aria-labelledby={id} className="flex flex-col gap-3">
      <h2 id={id} className="text-24 font-semibold text-ink">{title}</h2>
      <p className="text-13 text-muted">{note}</p>
      <ul className={list}>{children}</ul>
    </section>
  );
}

/** One value or look: its name, the sample drawn with it, and when to use it. */
function Row({ name, use, children }: { name: string; use: string; children: ReactNode }) {
  return (
    <li className="grid gap-2 border-b border-line py-4 md:grid-cols-[minmax(0,11rem)_minmax(0,1fr)_minmax(0,17rem)] md:items-center md:gap-6">
      <code className="text-13 font-medium text-ink [overflow-wrap:anywhere]">{name}</code>
      <div className="@container flex min-w-0 flex-col items-start gap-2">{children}</div>
      <p className="text-13 text-body">{use}</p>
    </li>
  );
}

export default function DesignReference() {
  return (
    <main id="main" className="mx-auto flex max-w-[72rem] flex-col gap-8 px-6 py-8">
      <header className="flex flex-col gap-2">
        <h1 className="text-32 font-bold text-ink">Design reference</h1>
        <p className="text-15 text-body">
          Every value and shared look the app may use, drawn with the app&apos;s own styles. Use the theme
          switch to see dark mode. The public site does not show this page.
        </p>
        <nav aria-label="On this page" className="flex flex-wrap gap-x-4 gap-y-1 text-13">
          {SECTIONS.map(([id, title]) => <a key={id} href={`#${id}`} className={LINK}>{title}</a>)}
        </nav>
      </header>

      <Section id="text" note="Eight sizes. Each of the six fixed sizes is a step larger on a phone. Three named exceptions stay outside: 16-pixel fields on a touch screen, print sizes in points, and the chat's source number.">
        {TEXT.map((t) => (
          <Row key={t.name} name={`text-${t.name}`} use={t.use}>
            <Measure read="font-size"><span className={`${t.className} text-ink`}>{SAMPLE}</span></Measure>
          </Row>
        ))}
      </Section>

      <Section id="corners" note="Five corners. Fold 7 and 9 into 8, and anything round into full.">
        {RADIUS.map((r) => (
          <Row key={r.name} name={r.className} use={r.use}>
            <Measure read="border-top-left-radius"><span className={`${r.className} block h-12 w-24 border border-outline bg-surface`} /></Measure>
          </Row>
        ))}
      </Section>

      <Section id="gaps" note="Twelve steps, for gaps, padding and margins alike: in a class, step 4 is gap-4, p-4 or m-4, 16 pixels. 2 and 6 only inside small controls. The named exceptions are places, not gaps: the zoom knob's 5-pixel shift, and the room kept for the floating theme switch on the phone's top bar, the landing header and beside a pane's title. Beside a phone's notch or home bar, a padding takes the larger of its step and the safe area.">
        {GAPS.map((g) => (
          <Row key={g.px} name={`${g.px} px · step ${g.name}`} use={g.use}>
            <Measure read="column-gap">
              <span className={`${g.className} flex`}>
                <span className="size-4 rounded-tip bg-accent" />
                <span className="size-4 rounded-tip bg-accent" />
              </span>
            </Measure>
          </Row>
        ))}
      </Section>

      <Section id="weights" note="Four weights.">
        {WEIGHTS.map((w) => (
          <Row key={w.weight} name={`${w.weight} · ${w.className}`} use={w.use}>
            <Measure read="font-weight"><span className={`${w.className} text-17 text-ink`}>{SAMPLE}</span></Measure>
          </Row>
        ))}
      </Section>

      <Section id="colours" list="flex flex-col gap-8 border-t border-line pt-4" note="Only these. Each palette sets its own values; this page shows the palette and theme in use.">
        {COLOURS.map(({ group, prefix, colours }) => (
          <li key={group} className="flex flex-col gap-3">
            <h3 className="text-17 font-semibold text-ink">{group}</h3>
            <ul className="grid grid-cols-[repeat(auto-fill,minmax(13rem,1fr))] gap-4">
              {colours.map((c) => (
                <li key={c.name} className="flex flex-col gap-2">
                  <Measure read="background-color">
                    <span className="block h-12 w-full rounded-control border border-line" style={{ background: `var(${prefix}${c.name})` }} />
                  </Measure>
                  <code className="text-13 font-medium text-ink">{prefix + c.name}</code>
                  <p className="text-12 text-body">{c.use}</p>
                </li>
              ))}
            </ul>
          </li>
        ))}
      </Section>

      <Section id="shadows" note="Two shadows, and float's version for a shape.">
        {SHADOWS.map((s) => (
          <Row key={s.name} name={s.className} use={s.use}>
            {s.name.endsWith("-shape") ? (
              <Measure read="filter">
                <svg className={`${s.className} block size-12 fill-surface stroke-accent stroke-[1.4]`} viewBox="0 0 24 24" aria-hidden="true"><path d="M4 2.5 19.5 13l-7 1.2-3.7 6.6Z" /></svg>
              </Measure>
            ) : (
              <Measure read="box-shadow"><span className={`${s.className} block h-12 w-24 rounded-panel bg-surface`} /></Measure>
            )}
          </Row>
        ))}
      </Section>

      <Section id="looks" note="From ui.ts. A button's look says how much it matters; every button with words is one height.">
        <Row name="FILLED" use="The one loud button on a page. At most one per page.">
          <span className="flex flex-wrap gap-2">
            <button type="button" className={FILLED}>Look up</button>
            <button type="button" className={FILLED} disabled>Look up</button>
          </span>
        </Row>
        <Row name="FILLED_LG" use="The landing page's two equal buttons, a step taller. The landing page only.">
          <span className="flex flex-wrap gap-2">
            <button type="button" className={FILLED_LG}>Look up a plot</button>
          </span>
        </Row>
        <Row name="OUTLINE · OUTLINE_ICON" use="A real second choice, such as save or print. As an icon, named by its tooltip.">
          <span className="flex flex-wrap gap-2">
            <button type="button" className={OUTLINE}>Save plot</button>
            <button type="button" className={OUTLINE_ICON} aria-label="Print"><PrinterIcon /></button>
            <button type="button" className={OUTLINE} disabled>Save plot</button>
          </span>
        </Row>
        <Row name="GREY" use="A boxed choice that must be findable but is not the page's main action.">
          <span className="flex flex-wrap items-center gap-2">
            <button type="button" className={GREY}>Upload a file</button>
          </span>
        </Row>
        <Row name="OUTLINE_DELETE" use="The button that really deletes, in the are-you-sure dialog, after Cancel.">
          <span className="flex flex-wrap gap-2">
            <button type="button" className={GREY}>Cancel</button>
            <button type="button" className={OUTLINE_DELETE}>Delete this plot</button>
          </span>
        </Row>
        <Row name="PILL" use="The plot chat's small buttons: a suggested question, and Explain.">
          <span className="flex flex-wrap gap-2">
            <button type="button" className={PILL}>What do the maps show?</button>
            <button type="button" className={PILL} disabled>Explain</button>
          </span>
        </Row>
        <Row name="BARE" use="Words that underline on hover: clear, back and the like.">
          <button type="button" className={BARE}>Clear</button>
        </Row>
        <Row name="GLYPH" use="A square around an icon, always named.">
          <button type="button" className={GLYPH} aria-label="Settings"><SettingsIcon /></button>
        </Row>
        <Row name="MAP_GLYPH · MAP_ROUND · MAP_ROUND_MAIN" use="Buttons floating on the map: a square around an icon beside the zoom buttons, and the round cross and tick beside an outline's last corner. Float, with the map's solid hover.">
          <span className="flex flex-wrap items-center gap-2">
            <button type="button" className={`${MAP_GLYPH} text-confirm`} aria-label="JRC forest cover"><TreeIcon /></button>
            <button type="button" className={MAP_ROUND_MAIN} aria-label="Finish the boundary"><FinishIcon /></button>
            <button type="button" className={MAP_ROUND} aria-label="Drop the outline"><CloseIcon /></button>
            <button type="button" className={MAP_ROUND_MAIN} aria-label="Finish the boundary" disabled><FinishIcon /></button>
          </span>
        </Row>
        <Row name="CHOSEN" use="The one look of a chosen thing: the next layer up and a medium weight, never the accent.">
          <span className="flex flex-wrap gap-2">
            <button type="button" aria-pressed="true" className={`${GREY} ${CHOSEN}`}>Chosen</button>
            <button type="button" aria-pressed="false" className={`${GREY} ${CHOSEN}`}>Not chosen</button>
          </span>
        </Row>
        <Row name="LABEL · FIELD · FIELD_SM · FIELD_AREA" use="Typing: a field under its label. The small one shares a row with a button. The area takes a whole pasted file.">
          <span className="flex w-full flex-col gap-3">
            <label className={`${LABEL} w-full max-w-80`}>
              Plot name
              <input className={FIELD} placeholder="North field" />
            </label>
            <span className="flex gap-2">
              <input className={`${FIELD_SM} max-w-60`} aria-label="Country" placeholder="Country name or code" />
              <button type="button" className={GREY}>Clear</button>
            </span>
            <textarea className={`${FIELD_AREA} font-mono`} aria-label="GeoJSON or CSV" placeholder='{"type": "FeatureCollection"}' />
          </span>
        </Row>
        <Row name="FIELD_QUIET" use="A dropdown read as a setting rather than a field, such as the chat's AI model menu.">
          <select className={FIELD_QUIET} aria-label="AI model" defaultValue="a">
            <option value="a">Gemma 4, by Google</option>
            <option value="b">Another model</option>
          </select>
        </Row>
        <Row name="CHIP" use="A fact: a source, a year.">
          <span className={CHIP}><TreeIcon /> JRC forest cover</span>
        </Row>
        <Row name="SEGMENTED · SEGMENTED_OPTION" use="A choice of a few, on radio buttons so the arrow keys work.">
          <span role="radiogroup" aria-label="Way" className={SEGMENTED}>
            {["Draw", "Upload", "Point"].map((way, i) => (
              <label key={way} className={SEGMENTED_OPTION}>
                <input type="radio" name="design-way" className="sr-only" defaultChecked={i === 0} />
                {way}
              </label>
            ))}
          </span>
        </Row>
        <Row name="TOGGLE_HALF · TOGGLE_ON · TOGGLE_OFF" use="The theme switch's halves.">
          <span className="inline-flex gap-0.5 rounded-control bg-raised p-0.5">
            <span className={`${TOGGLE_HALF} ${TOGGLE_ON} px-2 py-1`}>Light</span>
            <span className={`${TOGGLE_HALF} ${TOGGLE_OFF} px-2 py-1`}>Dark</span>
          </span>
        </Row>
        <Row name="LINK · LINK_DELETE" use="Words that go somewhere, in the accent; in the error colour for one that deletes.">
          <span className="flex flex-wrap gap-4">
            <MoveLink href="/method" className={LINK}>Sources and method</MoveLink>
            <a href="#looks" className={LINK_DELETE}>Delete account</a>
          </span>
        </Row>
        <Row name="RING" use="Waiting. Sized by its place: 14 pixels in a button, 16 beside a line.">
          <span aria-hidden="true" className={`${RING} size-4`} />
        </Row>
        <Row name="ERROR · STATUS" use="A refusal or failure. STATUS is the lookup's line under its fields.">
          <p className={ERROR}>The file could not be read.</p>
          <p className={STATUS}>The point is outside the map.</p>
        </Row>
        <Row name="STRIP" use="The lookup's row of fields for the chosen way.">
          <div className={`${STRIP} w-full`}>
            <label className={LABEL}>Latitude<input className={FIELD} placeholder="6.69" /></label>
            <label className={LABEL}>Longitude<input className={FIELD} placeholder="-1.62" /></label>
          </div>
        </Row>
        <Row name="CARD_EDGE" use="The edge of every card and tile: a soft line and the card shadow.">
          <span className={`${CARD_EDGE} block h-12 w-24 rounded-panel bg-surface`} />
        </Row>
        <Row name="TILES · TILE" use="A column of titled blocks on the next layer up. Never a tile inside a tile.">
          <div className={`${TILES} w-full`}>
            <section className={TILE}><h3 className="text-15 font-semibold text-ink">What the maps show</h3><p className="text-13 text-body">A tile holds a title and its words.</p></section>
            <section className={TILE}><h3 className="text-15 font-semibold text-ink">Sources</h3><p className="text-13 text-body">Tiles stand side by side or in a column, never nested.</p></section>
          </div>
        </Row>
        <Row name="FOLD · FOLD_SUMMARY · FOLD_SUMMARY_LG · FOLD_BODY" use="A tile whose body opens and shuts. The taller title row has an icon before its title.">
          <span className="flex w-full flex-col gap-3">
            <details className={`${FOLD} w-full`}>
              <summary className={FOLD_SUMMARY}><ChevronIcon /> Why this year</summary>
              <div className={FOLD_BODY}><p className="text-13 text-body">The body, shown when open.</p></div>
            </details>
            <details className={`${FOLD} w-full`}>
              <summary className={FOLD_SUMMARY_LG}><TreeIcon /> plots.geojson</summary>
              <div className={FOLD_BODY}><p className="text-13 text-body">The body, shown when open.</p></div>
            </details>
          </span>
        </Row>
        <Row name="FACTS · FACT_LABEL" use="Icon, label and value, lined up row under row.">
          <dl className={FACTS}>
            <div className="contents"><dt className={`${FACT_LABEL} flex items-center gap-2`}><InfoIcon /> Text sizes</dt><dd>Eight</dd></div>
            <div className="contents"><dt className={`${FACT_LABEL} flex items-center gap-2`}><TreeIcon /> Corners</dt><dd>Five</dd></div>
          </dl>
        </Row>
        <Row name="STEPS · STEP" use="A numbered strip of tiles, side by side with arrows from 768 wide.">
          <ol className={`${STEPS} w-full`}>
            {["Draw the plot", "Read the maps", "Print the evidence"].map((step) => (
              <li key={step} className={STEP}><span className="text-13 font-semibold text-ink">{step}</span></li>
            ))}
          </ol>
        </Row>
        <Row name="TABLE · TABLE_HEAD · TH · TABLE_ROW · TD" use="A result's yearly table: tinted head, hairlines, figures right-aligned.">
          <table className={TABLE}>
            <thead className={TABLE_HEAD}><tr><th className={`${TH} text-left`}>Step</th><th className={`${TH} text-right`}>Pixels</th></tr></thead>
            <tbody>
              <tr className={TABLE_ROW}><td className={TD}>Page title</td><td className={`${TD} text-right`}>32</td></tr>
              <tr className={TABLE_ROW}><td className={TD}>Section title</td><td className={`${TD} text-right`}>24</td></tr>
            </tbody>
          </table>
        </Row>
        <Row name="READING" use="On a reading page's main: paragraphs stop near 70 characters a line.">
          <div className={`${READING} text-15 text-body`}>
            <p>A reading page&apos;s paragraph stops near seventy characters a line however wide the window grows, so the eye finds the next line without hunting for it.</p>
          </div>
        </Row>
        <Row name="PANE" use="The reading pane beside a map or a list; it scrolls inside itself.">
          <div className={`${PANE} w-full p-4`}><p className="text-13 text-body">The result sits in here.</p></div>
        </Row>
        <Row name="FRAME · FRAME_TALL" use="A list or table that scrolls inside itself when long. The tall one holds tiles, so has no edge of its own.">
          <span className="flex w-full flex-col gap-3">
            <div className={`${FRAME} w-full`} tabIndex={0} role="region" aria-label="Example list">
              <ul className="text-13 text-body">{["Plot A", "Plot B", "Plot C"].map((p) => <li key={p} className="py-1">{p}</li>)}</ul>
            </div>
            <div className={`${FRAME_TALL} flex w-full flex-col gap-2`} tabIndex={0} role="region" aria-label="Example tiles">
              {["Plot A", "Plot B"].map((p) => <section key={p} className={TILE}><p className="text-13 text-body">{p}</p></section>)}
            </div>
          </span>
        </Row>
      </Section>
    </main>
  );
}

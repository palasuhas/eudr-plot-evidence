/**
 * PURPOSE
 *
 *   The first page a visitor sees: what Deforest Lens is for, which public maps it reads, and a
 *   clear way into each of its two checks. It is drawn as one sheet of a printed survey map, so a
 *   visitor sees a plot on a map and the maps that describe it before reading a word of method.
 *
 * SUMMARY
 *
 *   - The first screen is the map sheet: the field illustration as the map face, the headline and
 *     the two equal buttons in the sheet's title box, and the three named sources as its legend,
 *     beside "Your plot". The owner chose this look on 2026-12-15, for the landing page only; the
 *     app behind it keeps Paper and moss.
 *   - "Look up a plot" opens the map lookup at /lookup and "Check a plot file" the file check at
 *     /check. They are equal, the same size and the same look (owner, 2026-11-26 and 2026-12-15),
 *     because the introduction promises both checks. The menu names both (owner, 2026-12-15, LP-1).
 *   - The three steps start right under the sheet (owner, 2026-12-15, replacing 2026-11-23's rule
 *     that they fit the first screen).
 *   - It stands on its own: the app's sidebar and footer step aside on this page.
 *   - The theme switch in the corner takes the sheet's look here: square, ink-ruled, the chosen
 *     mode in solid ink (owner, 2026-12-15). globals.css finds this page by `data-landing`.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   LandingPage
 *     A server component with no data. Rail.tsx and AppFooter.tsx return null when the path is
 *     "/", so this page draws its own header and footer. The owner chose the landing entry on
 *     2026-11-19 (PR #23).
 *
 *   The face
 *     Familjen Grotesk, loaded through next/font for this page only, so no visitor's browser asks
 *     Google and no other page pays for the file.
 *
 *   The sheet
 *     Above 64rem (wide:) the sheet fills the window under the header; the title box and the legend
 *     are cut into its top-left and bottom-right corners. Below that it unfolds into one column:
 *     title box, map face, legend. The picture is scaled up from its left edge so the plot sits
 *     clear of the title box and above the legend on a 1440 by 900 window; on a short laptop
 *     window the boxes still cover part of it. Colour comes only from the legend's swatches: the accent the app
 *     draws a plot's outline with, and the JRC map's own green.
 *
 *   Motion
 *     The title box and the legend take the app's one entrance, `animate-rise`. Reduced motion
 *     shows them at rest (globals.css).
 *
 * → ./globals.css, ./lookup/page.tsx, ./check/page.tsx, ../components/Rail.tsx, ../components/AppFooter.tsx,
 *   ../../.impeccable/surfaces/src-app-page-tsx.md
 */
import { Familjen_Grotesk } from "next/font/google";
import Image from "next/image";

import { MoveLink } from "@/components/MoveLink";
import { SOURCE_EXPLANATIONS, SOURCE_NAMES } from "@/lib/wording";

export const metadata = {
  title: "Explore forest evidence | Deforest Lens",
  description:
    "See what public forest maps show on a farm plot since the end of 2020, with every source named, and check a plot file against EU file rules.",
};

const familjen = Familjen_Grotesk({ variable: "--font-landing", subsets: ["latin", "latin-ext"] });

const FRAME = "mx-auto w-[min(91%,90rem)] max-[25rem]:w-[calc(100%-2rem)]";
const BAR = "sticky top-0 z-10 border-b border-ink bg-canvas text-ink [@media(max-height:30rem)]:static";
const LOGO = "inline-flex items-center";
/* The header leaves room on the right for the theme switch the root layout pins there: 104
 * pixels, a named exception to the gaps, since under a finger the switch shows all three knobs and
 * is 90 wide (plan 14, task 10). */
const BAR_INNER =
  `${FRAME} flex min-h-16 items-center justify-between pr-[6.5rem] max-lg:flex-col max-lg:items-start max-lg:pt-2 max-lg:pr-0 ` +
  "[&_.brand-signature]:h-8! [&_.brand-signature]:w-[11.5rem]!";
/* On a phone the four links stay on one line and the line scrolls sideways inside itself, so the
 * sticky header keeps one row and the page never scrolls sideways. Its right edge fades, to show
 * there is more. */
const BAR_NAV =
  "flex items-center gap-6 text-15 font-semibold [&_a]:underline-offset-4 [&_a:hover]:underline " +
  "max-md:-mx-4 max-md:w-[calc(100%+2rem)] max-md:gap-5 max-md:overflow-x-auto max-md:px-4 max-md:whitespace-nowrap max-md:[scrollbar-width:none] " +
  "max-md:[&_a]:flex max-md:[&_a]:min-h-10 max-md:[&_a]:shrink-0 max-md:[&_a]:items-center " +
  "max-md:[mask-image:linear-gradient(to_right,black_85%,transparent)]";

/* The sheet: a thick ink border with a thin one outside it, the way a printed map is framed. On a
 * desktop window it fills the height under the header (4rem) and its margins (2rem above for the
 * grid letters, 1.5rem below), but never shrinks under 30rem; a shorter window scrolls. */
const SHEET =
  "relative mt-8 mb-6 border-2 border-ink outline outline-ink outline-offset-4 max-md:mt-6 " +
  "flex flex-col wide:block wide:h-[max(30rem,calc(100svh-7.5rem))]";
/* Grid letters along the top and numbers down the left: a map's reference grid, ticks included. */
const REF_TOP = "pointer-events-none absolute inset-x-0 -top-6 hidden grid-cols-6 text-12 font-medium text-muted wide:grid";
const REF_LEFT = "pointer-events-none absolute inset-y-0 -left-6 hidden grid-rows-4 text-12 font-medium text-muted wide:grid";
const REF_CELL_TOP = "flex items-start justify-center border-l border-ink/40 first:border-l-0";
const REF_CELL_LEFT = "flex items-center justify-center border-t border-ink/40 first:border-t-0";
const FACE = "relative aspect-[867/532] overflow-hidden border-y-2 border-ink wide:absolute wide:inset-0 wide:aspect-auto wide:border-0";
const FACE_IMAGE = "object-cover wide:origin-left wide:scale-[1.25]";
const NOTE = "absolute bottom-2 left-2 bg-canvas px-2 py-0.5 text-12 text-body";
const TITLE =
  "@container relative z-1 bg-canvas p-6 max-md:p-4 wide:absolute wide:top-0 wide:left-0 wide:w-[clamp(32rem,40%,38rem)] wide:border-r-2 wide:border-b-2 wide:border-ink wide:p-8 animate-rise";
const H1 = "text-display-lg font-bold tracking-[-.045em] text-balance";
const INTRO = "mt-4 mb-6 max-w-[34ch] text-17 leading-[1.45] text-body max-md:text-15 wide:mt-3 wide:mb-5 poster:mt-6 poster:mb-8";
/* The two buttons are equal: each is --button wide, the room the longer label needs (4.2rem of
 * padding, gap and arrow, and 8.65em of words). landing-fold-browser.mjs fails if the two differ. */
const ACTIONS =
  "flex max-w-[calc(2*var(--button)_+_1rem)] flex-wrap gap-3 text-17 max-md:text-15 [--button:calc(4.2rem_+_8.65em)]";
const ACTION =
  "inline-flex min-h-[3.3rem] min-w-[min(100%,var(--button))] items-center justify-between gap-4 bg-ink px-6 font-semibold text-canvas " +
  "transition-colors hover:bg-body active:scale-98";
const LEGEND =
  "relative z-1 scroll-mt-20 bg-canvas p-6 max-md:p-4 wide:absolute wide:right-0 wide:bottom-0 wide:w-[24rem] poster:w-[26rem] wide:border-t-2 wide:border-l-2 wide:border-ink wide:px-6 wide:py-5 animate-rise";
const LEGEND_HEAD = "flex items-baseline justify-between gap-4 border-b border-ink pb-2";
const KEY = "grid grid-cols-[2rem_1fr] items-start gap-3 py-1.5";
const HOW = "scroll-mt-20 grid grid-cols-3 border-y-2 border-ink max-md:scroll-mt-[6.5rem] max-md:grid-cols-1";
const STEP = "min-w-0 p-6 [&+&]:border-l [&+&]:border-ink max-md:px-0 max-md:py-5 max-md:[&+&]:border-l-0 max-md:[&+&]:border-t";
const STEP_ART = "size-10 flex-none bg-ink [mask:var(--step-art)_center/contain_no-repeat]";
const FOOTER_COLUMN = "flex flex-col items-start gap-3";
const FOOTER_NAV = `${FOOTER_COLUMN} max-md:gap-0.5 [&_a]:text-13 [&_a]:text-body [&_a:hover]:text-ink [&_a:hover]:underline max-md:[&_a]:flex max-md:[&_a]:min-h-[2.75rem] max-md:[&_a]:items-center`;
const FOOTER_TITLE = "mb-0.5 text-12 font-semibold";

export default function LandingPage() {
  return (
    <div id="top" data-landing className={`${familjen.variable} min-h-full bg-canvas font-(family-name:--font-landing) text-ink`}>
      <header data-palette-rail className={BAR}>
        <div className={BAR_INNER}>
          <a href="#top" aria-label="Deforest Lens home" className={`${LOGO} min-h-[2.75rem]`}>
            <span className="brand-signature" aria-hidden="true" />
          </a>
          <nav aria-label="Introduction" className={BAR_NAV}>
            <MoveLink href="/lookup">Look up a plot</MoveLink>
            <MoveLink href="/check">Check a plot file</MoveLink>
            <a href="#how">How it works</a>
            <a href="#sources">Sources</a>
          </nav>
        </div>
      </header>
      <main id="main" className={FRAME}>
        <section className={SHEET} aria-labelledby="intro">
          <div aria-hidden="true" className={REF_TOP}>{"ABCDEF".split("").map((letter) => <span key={letter} className={REF_CELL_TOP}>{letter}</span>)}</div>
          <div aria-hidden="true" className={REF_LEFT}>{"1234".split("").map((number) => <span key={number} className={REF_CELL_LEFT}>{number}</span>)}</div>
          <div className={TITLE}>
            <h1 id="intro" className={H1}>What changed on this plot?</h1>
            <p className={INTRO}>For companies sending farm plot files under the EU Deforestation Regulation: see what public forest maps show on a plot since the end of 2020, and which EU file rules the file breaks.</p>
            <div className={ACTIONS}>
              <MoveLink href="/lookup" className={ACTION}>Look up a plot <span aria-hidden="true">→</span></MoveLink>
              <MoveLink href="/check" className={ACTION}>Check a plot file <span aria-hidden="true">→</span></MoveLink>
            </div>
          </div>
          <figure className={FACE}>
            <Image className={FACE_IMAGE} src="/brand/field-atlas.jpg" fill preload
              sizes="(max-width: 1024px) 92vw, 90rem"
              alt="A farm boundary traced in plum among fields, woodland and a winding river." />
            <figcaption className={NOTE}>Illustration, not to scale</figcaption>
          </figure>
          <section id="sources" aria-labelledby="sources-title" className={LEGEND}>
            <div className={LEGEND_HEAD}>
              <h2 id="sources-title" className="text-17 font-bold">Legend</h2>
              <MoveLink href="/method" className="text-13 text-accent underline underline-offset-[.22em]">Sources and method</MoveLink>
            </div>
            <p className="mt-2 text-13 text-body">Each source answers a different question about the same plot.</p>
            <ul className="mt-1">
              <li className={KEY}><Swatch kind="plot" /><div><h3 className="text-15 font-semibold">Your plot</h3><p className="text-13 text-body">Pasted, uploaded or drawn.</p></div></li>
              {(["gfc", "hansen", "sentinel"] as const).map((kind) => (
                <li key={kind} className={KEY}>
                  <Swatch kind={kind} />
                  <div><h3 className="text-15 font-semibold">{SOURCE_NAMES[kind]}</h3><p className="text-13 text-body">{SOURCE_EXPLANATIONS[kind]}</p></div>
                </li>
              ))}
            </ul>
          </section>
        </section>
        <section id="how" aria-labelledby="how-title" className="mt-12 mb-16 max-md:mt-8 max-md:mb-10">
          <h2 id="how-title" className="mb-4 text-display font-bold tracking-[-.04em]">How it works</h2>
          <ol className={HOW}>
            {STEP_LIST.map(({ title, art, text }, index) => (
              <li key={title} className={STEP}>
                <div className="flex items-center justify-between gap-4">
                  <h3 className="text-24 font-bold tracking-[-.03em]"><span className="mr-3 text-muted tabular-nums">{index + 1}</span>{title}</h3>
                  <span aria-hidden="true" className={`${STEP_ART} ${art}`} />
                </div>
                <p className="mt-2 max-w-[34ch] text-15 leading-[1.45] text-body">{text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <footer data-palette-rail className="border-t-2 border-ink bg-canvas">
        <div className={`${FRAME} grid grid-cols-[2fr_1fr_1fr] gap-10 py-12 max-md:grid-cols-2 max-md:gap-6`}>
          <div className={`${FOOTER_COLUMN} max-md:col-span-full`}>
            <a href="#top" aria-label="Deforest Lens home" className={`${LOGO} min-h-8`}>
              <span className="brand-signature" aria-hidden="true" />
            </a>
            <p className="max-w-[34ch] text-13 leading-[1.65] text-muted">Explore what public forest maps show about a farm plot, with a source for every finding.</p>
            <small className="text-12 text-muted">Plots are saved only when you choose.</small>
          </div>
          <nav aria-label="Product" className={FOOTER_NAV}>
            <h2 className={FOOTER_TITLE}>Product</h2>
            <MoveLink href="/lookup">Look up a plot</MoveLink>
            <MoveLink href="/check">Check a plot file</MoveLink>
            <MoveLink href="/countries">Country overview</MoveLink>
          </nav>
          <nav aria-label="Learn" className={FOOTER_NAV}>
            <h2 className={FOOTER_TITLE}>Learn</h2>
            <a href="#how">How it works</a>
            <MoveLink href="/method">Sources and method</MoveLink>
            <MoveLink href="/about">About Deforest Lens</MoveLink>
            <MoveLink href="/privacy">Privacy</MoveLink>
          </nav>
        </div>
        <div className="border-t border-line text-12 text-muted">
          <div className={`${FRAME} flex flex-wrap items-baseline justify-between gap-x-6 gap-y-3 py-4`}>
            <p className="leading-[1.6]">© 2026 Deforest Lens · Sources: JRC Global Forest Cover, Hansen Global Forest Change and Copernicus Sentinel-2 · Developed by <a href="https://suhaspala.com" className="text-body underline underline-offset-[.2em]">Suhas Pala</a></p>
            <a href="#top" className="text-body underline underline-offset-[.2em] max-md:inline-flex max-md:min-h-[2.75rem] max-md:items-center">Back to top ↑</a>
          </div>
        </div>
      </footer>
    </div>
  );
}

/* A legend key, drawn the way the app draws each thing: the plot as its accent outline, the JRC
 * forest map as its own green square cell, tree-cover loss as an ink hatch, and satellite pictures
 * as a dashed frame. */
function Swatch({ kind }: { kind: "plot" | "gfc" | "hansen" | "sentinel" }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 20" className="mt-0.5 h-5 w-8 overflow-visible">
      {kind === "plot" && <path d="M3 17 7 6 17 4 29 7 27 16Z" fill="none" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinejoin="round" />}
      {kind === "gfc" && <rect x="6" y="0" width="20" height="20" fill="var(--map-jrc-forest)" />}
      {kind === "hansen" && <g stroke="var(--color-ink)" strokeWidth="1.5"><rect x="1" y="1" width="30" height="18" fill="none" /><path d="M1 13 7 19M1 7 13 19M1 1 19 19M7 1 25 19M13 1 31 19M19 1 31 13M25 1 31 7" /></g>}
      {kind === "sentinel" && <rect x="1" y="1" width="30" height="18" fill="none" stroke="var(--color-ink)" strokeWidth="1.5" strokeDasharray="4 3" />}
    </svg>
  );
}

const STEP_LIST = [
  { title: "Choose a place", art: "[--step-art:url(/brand/step-place.svg)]", text: "Paste coordinates, upload a plot file or draw on the map." },
  { title: "Read the evidence", art: "[--step-art:url(/brand/step-evidence.svg)]", text: "Compare forest cover in 2020 with later tree-cover loss." },
  { title: "Keep a record", art: "[--step-art:url(/brand/step-record.svg)]", text: "Print an evidence sheet or sign in to save a plot." },
];

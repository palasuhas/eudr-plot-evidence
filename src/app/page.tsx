/**
 * PURPOSE
 *
 *   The first page a visitor sees: what Deforest Lens is for, how it works, and which public maps
 *   it reads, with a clear way into each of its two checks.
 *
 * SUMMARY
 *
 *   - A short introduction and two equal buttons: "Look up a plot" opens the map lookup at
 *     /lookup, and "Check a plot file" opens the file check at /check. The owner chose two equal
 *     buttons on 2026-11-26 (review PR67-R2), because the introduction promises both checks.
 *   - Three steps (choose a place, read the evidence, keep a record), and the three named sources
 *     with what each one shows, in plain sight so they can be compared.
 *   - It stands on its own: the app's sidebar and footer step aside on this page.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   LandingPage
 *     A server component with no data. Rail.tsx and AppFooter.tsx return null when the path is
 *     "/", so this page draws its own header and footer. The owner chose the landing entry on
 *     2026-11-19 (PR #23).
 *
 *   The looks
 *     Classes on the scale, named at the top of the page (plan 14, task 8). The `wide` and `poster`
 *     variants in globals.css hold the introduction and the three steps to a desktop window's
 *     height, as the page's old style file did with sizes that grew and shrank with the window.
 *
 * → ./globals.css, ./lookup/page.tsx, ./check/page.tsx, ../components/Rail.tsx, ../components/AppFooter.tsx
 */
import { MoveLink } from "@/components/MoveLink";
import Image from "next/image";

import { SOURCE_EXPLANATIONS, SOURCE_NAMES } from "@/lib/wording";
import { FILLED } from "@/components/ui";

export const metadata = {
  title: "Explore forest evidence | Deforest Lens",
  description:
    "See what public forest maps show on a farm plot since the end of 2020, with every source named, and check a plot file against EU file rules.",
};

/* The page's looks, on the scale (plan 14, task 8). Below 768 wide (max-md:) everything is one
 * column. On a desktop screen (wide:) the introduction and the three steps fit the window's height:
 * the picture's column gives up width on a short window, and the text and spacing take the smaller
 * step. On a large, tall screen (poster:) they take the next step up, as they grew with the window
 * before. The picture's column is its usual share (1 / 1.62) unless that would make the picture
 * taller than 100svh − 23rem; the 23rem leaves room for the header bar, the three steps, the
 * introduction's padding and the caption. 867 / 532 is the picture's width over its height. The
 * column never narrows below 20rem, so on a very short window the picture stays and the page
 * scrolls. Tablets and phones, up to 1024 wide, are not held to the window's height (owner,
 * 2026-11-23). */
const FRAME = "mx-auto w-[min(91%,90rem)] max-[25rem]:w-[calc(100%-2rem)]";
const BAR = "sticky top-0 z-10 border-b border-line bg-rail text-ink! [@media(max-height:30rem)]:static";
const LOGO = "inline-flex items-center";
/* The header leaves room on the right for the theme switch the root layout pins there: 104
 * pixels, a named exception to the gaps, since under a finger the switch shows all three knobs and
 * is 90 wide (plan 14, task 10). */
const BAR_INNER =
  `${FRAME} flex min-h-[4.75rem] items-center justify-between pr-[6.5rem] max-md:flex-col max-md:items-start max-md:pt-2 max-md:pr-0 ` +
  "[&_.brand-signature]:h-[clamp(1.75rem,2.65vw,2.65rem)]! [&_.brand-signature]:w-[clamp(10rem,15vw,15rem)]!";
const BAR_NAV =
  "flex items-center gap-6 text-15 font-semibold [&_a:hover]:underline max-md:flex-wrap max-md:gap-5 max-md:[&_a]:flex max-md:[&_a]:min-h-10 max-md:[&_a]:items-center " +
  "max-[25rem]:w-full max-[25rem]:justify-between max-[25rem]:gap-3";
const HERO =
  "grid grid-cols-[minmax(0,0.62fr)_minmax(0,1fr)] items-center gap-6 py-6 max-md:grid-cols-1 max-md:gap-8 max-md:pt-10 max-md:pb-8 " +
  "wide:grid-cols-[minmax(0,1fr)_min(calc((100%_-_2rem)_/_1.62),max(calc((100svh_-_23rem)_*_867_/_532),20rem))] wide:gap-8 wide:py-4 poster:py-6";
const SERIF = "font-[Georgia,Cambria,'Times_New_Roman',serif]";
const INTRO = "mt-6 mb-8 max-w-[32ch] text-17 leading-[1.45] text-body max-md:text-15 wide:mt-3 wide:mb-4 poster:mt-6 poster:mb-8 poster:text-24";
/* The two buttons are equal: each is --button wide, the room the longer label needs (4.2rem of
 * padding, gap and arrow, and 8.65em of words). In a row the gap between them shrinks from 24 to 8
 * before they stack, since a stack is taller and can push the steps off a short window. A longer
 * label needs a larger number; landing-fold-browser.mjs fails if the two differ. */
const ACTIONS =
  "flex max-w-[calc(2*var(--button)_+_1.5rem)] flex-wrap justify-between gap-x-2 gap-y-6 text-17 max-md:text-15 [--button:calc(4.2rem_+_8.65em)] " +
  "[&>a]:min-h-[3.3rem] [&>a]:min-w-[min(100%,var(--button))] [&>a]:gap-4 [&>a]:px-6 [&>a]:[font-size:inherit]";
const CAPTION = "mt-1 flex justify-between gap-4 text-13 text-muted italic max-[25rem]:flex-wrap max-[25rem]:gap-x-3 max-[25rem]:gap-y-1";
const HOW = "scroll-mt-20 border-y border-line py-6 max-md:scroll-mt-[6.5rem] wide:py-4 poster:py-6";
const STEPS = "grid grid-cols-3 max-md:grid-cols-1 max-md:gap-4";
/* On a tablet the gutters are 12, not 16, so "Read the evidence" stays on one line in its column. */
const STEP =
  "min-w-0 px-4 first:pl-0 [&+&]:border-s [&+&]:border-line md:max-lg:pe-3 md:max-lg:[&+&]:ps-3 xl:px-8 " +
  "max-md:p-0 max-md:[&+&]:border-s-0 max-md:[&+&]:border-t max-md:[&+&]:pt-4";
const STEP_TITLE = `${SERIF} mb-4 text-24 leading-[1.2] font-bold tracking-[-.04em] poster:text-32`;
const STEP_ART =
  "aspect-[1.15] w-[29%] flex-none bg-ink [mask:var(--step-art)_center/contain_no-repeat] max-md:w-[4.25rem] wide:w-[min(29%,13svh)]";
const STEP_TEXT = "text-15 leading-[1.4] text-body poster:text-17";
const SOURCES =
  "grid scroll-mt-20 grid-cols-[1fr_1.25fr] gap-12 py-10 max-md:scroll-mt-[6.5rem] max-md:grid-cols-1 max-md:gap-6 wide:gap-16 wide:py-16 " +
  "[&_p]:leading-[1.6] [&_p]:text-body";
const FOOTER_COLUMN = "flex flex-col items-start gap-3";
const FOOTER_NAV = `${FOOTER_COLUMN} max-md:gap-0.5 [&_a]:text-13 [&_a]:text-body [&_a:hover]:text-ink [&_a:hover]:underline max-md:[&_a]:flex max-md:[&_a]:min-h-[2.75rem] max-md:[&_a]:items-center`;
const FOOTER_TITLE = "mb-0.5 text-12 font-semibold";

export default function LandingPage() {
  return (
    <div id="top" className="min-h-full bg-canvas text-ink">
      <header data-palette-rail className={BAR}>
        <div className={BAR_INNER}>
          <a href="#top" aria-label="Deforest Lens home" className={`${LOGO} min-h-[2.75rem]`}>
            <span className="brand-signature" aria-hidden="true" />
          </a>
          <nav aria-label="Introduction" className={BAR_NAV}>
            <MoveLink href="/lookup">Look up a plot</MoveLink>
            <a href="#how">How it works</a>
            <a href="#sources">Sources</a>
          </nav>
        </div>
      </header>
      <main id="main" className={FRAME}>
        <section className={HERO} aria-labelledby="intro">
          <div className="@container">
            <h1 id="intro" className={`${SERIF} text-display-lg font-bold`}>What changed<br />on this plot?</h1>
            <p className={INTRO}>For companies sending farm plot files under the EU Deforestation Regulation: see what public forest maps show on a plot since the end of 2020, and which EU file rules the file breaks.</p>
            <div className={ACTIONS}>
              <MoveLink href="/lookup" className={FILLED}>Look up a plot <span aria-hidden="true">→</span></MoveLink>
              <MoveLink href="/check" className={FILLED}>Check a plot file <span aria-hidden="true">→</span></MoveLink>
            </div>
          </div>
          <figure>
            <Image className="block h-auto w-full" src="/brand/field-atlas.jpg" width={867} height={532}
              sizes="(max-width: 767px) 92vw, (max-width: 1600px) 55vw, 867px" preload
              alt="A farm boundary traced in plum among fields, woodland and a winding river." />
            <figcaption className={CAPTION}>Aerial illustration</figcaption>
          </figure>
        </section>
        <section id="how" className={HOW}>
          <h2 className="sr-only">How it works</h2>
          <ol className={STEPS}>
            {STEP_LIST.map(({ title, art, text }) => (
              <li key={title} className={STEP}>
                <h3 className={STEP_TITLE}>{title}</h3>
                <div className="flex items-center gap-4"><span aria-hidden="true" className={`${STEP_ART} ${art}`} /><p className={STEP_TEXT}>{text}</p></div>
              </li>
            ))}
          </ol>
        </section>
        <section id="sources" aria-labelledby="sources-title" className={SOURCES}>
          <div>
            <h2 id="sources-title" className="text-display font-bold">What the maps show</h2>
            <p className="mt-3 mb-5 max-w-[34ch]">Each source answers a different question about the same plot.</p>
            <MoveLink href="/method" className="text-accent underline underline-offset-[.22em]">Explore the sources and method</MoveLink>
          </div>
          <ul className="flex flex-col gap-5">
            {(["gfc", "hansen", "sentinel"] as const).map((kind) => (
              <li key={kind}>
                <h3 className="font-semibold">{SOURCE_NAMES[kind]}</h3>
                <p className="mt-1 max-w-[52ch]">{SOURCE_EXPLANATIONS[kind]}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <footer data-palette-rail className="border-t border-line bg-rail">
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

const STEP_LIST = [
  { title: "Choose a place", art: "[--step-art:url(/brand/step-place.svg)]", text: "Paste coordinates, upload a plot file or draw on the map." },
  { title: "Read the evidence", art: "[--step-art:url(/brand/step-evidence.svg)]", text: "Compare forest cover in 2020 with later tree-cover loss." },
  { title: "Keep a record", art: "[--step-art:url(/brand/step-record.svg)]", text: "Print an evidence sheet or sign in to save a plot." },
];

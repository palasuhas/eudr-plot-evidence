/**
 * PURPOSE
 *
 *   The first page a visitor sees: what Deforest Lens is for, which public maps it reads, and a
 *   clear way into each of its two checks. It wears the app's own look, so opening a check feels
 *   like going further in rather than arriving somewhere else.
 *
 * SUMMARY
 *
 *   - The first screen is a map: an AI-generated aerial photo of a farm at a forest's edge (owner's
 *     choice, 2026-12-24) in the app's rounded frame, with the headline and the two buttons on one
 *     floating card and the legend, "Your plot" and the three named sources, on another. The owner
 *     chose this layout on 2026-12-24 from three previews, replacing the printed map sheet of
 *     2026-12-15, which did not match the app.
 *   - "Look up a plot" opens the map lookup at /lookup and "Check a plot file" the file check at
 *     /check. They are equal, the same size and the same look (owner, 2026-11-26), because the
 *     introduction promises both checks. The menu names both (owner, 2026-12-15, LP-1).
 *   - The three steps start under the map, drawn as the app's step strip. The questions and answers
 *     follow them (owner, 2026-12-24; ../components/Faq.tsx).
 *   - It stands on its own: the app's sidebar and footer step aside on this page, and its header
 *     and footer take the sidebar's colours.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   LandingPage
 *     A server component with no data. Rail.tsx and AppFooter.tsx return null when the path is
 *     "/", so this page draws its own header and footer. The owner chose the landing entry on
 *     2026-11-19 (PR #23).
 *
 *   data-palette-rail
 *     Gives the header and footer the sidebar's words, lines and hovers in every palette
 *     (palettes.css), so a stored pine palette keeps light words on its dark strip.
 *
 *   The map
 *     Above 64rem (wide:) it fills the window under the header and the two cards float over it.
 *     Below that it unfolds into one column: title card, map, legend. The photo was
 *     composed with its plot right of centre, clear of the title card and above the legend on a 1440
 *     by 900 window; on a short laptop window the cards still cover part of it. The plot's white
 *     line is part of the file, drawn by code (public/brand/README.md). The legend's colours are the
 *     accent the app draws a plot's outline with, and the JRC map's own green.
 *
 *   Motion
 *     The two cards take the app's one entrance, `animate-rise`. Reduced motion shows them at rest
 *     (globals.css).
 *
 * → ./globals.css, ./palettes.css, ./lookup/page.tsx, ./check/page.tsx, ../components/ui.ts
 * → ../../docs/decisions/screens.md#the-landing-page-wears-the-apps-look
 */
import Image from "next/image";

import { Faq } from "@/components/Faq";
import { FileCheckIcon, LayersIcon, PinIcon, SaveIcon } from "@/components/icons";
import { MoveLink } from "@/components/MoveLink";
import { FILLED_LG, LINK, STEP, STEPS } from "@/components/ui";
import { SOURCE_EXPLANATIONS, SOURCE_NAMES } from "@/lib/wording";

export const metadata = {
  title: "Explore forest evidence | Deforest Lens",
  description:
    "See what public forest maps show on a farm plot since the end of 2020, with every source named, and check a plot file against EU file rules.",
};

const FRAME = "mx-auto w-[min(91%,90rem)] max-md:w-[calc(100%-2rem)]";
const BAR = "sticky top-0 z-10 border-b border-line bg-rail [@media(max-height:30rem)]:static";
/* The header leaves room on the right for the theme switch the root layout pins there: 104
 * pixels, a named exception to the gaps, since under a finger the switch shows all three knobs and
 * is 90 wide (plan 14, task 10). */
const BAR_INNER =
  `${FRAME} flex min-h-[4.5rem] items-center justify-between pr-[6.5rem] max-lg:flex-col max-lg:items-start max-lg:pt-3 max-lg:pr-0`;
/* On a phone the five links stay on one line and the line scrolls sideways inside itself, so the
 * sticky header keeps one row and the page never scrolls sideways. Its right edge fades, to show
 * there is more, and the row ends with as much empty space, so the last link is clear of the fade
 * once the line is scrolled to its end. */
const BAR_NAV =
  "-mx-3 flex items-center gap-1 max-md:-mx-4 max-md:w-[calc(100%+2rem)] max-md:overflow-x-auto max-md:pl-1 max-md:pr-16 max-md:whitespace-nowrap max-md:[scrollbar-width:none] " +
  "max-md:[mask-image:linear-gradient(to_right,black_85%,transparent)]";
const BAR_LINK =
  "inline-flex min-h-control-sm shrink-0 items-center rounded-control px-3 text-13 font-medium text-body transition hover:bg-hover hover:text-ink max-lg:min-h-10";

/* On a desktop window the map fills the height under the header (4.5rem and its hairline) and its
 * margins (1.25rem above and below), but never shrinks under 30rem; a shorter window scrolls. */
const MAP = "relative my-5 flex flex-col gap-4 wide:block wide:h-[max(30rem,calc(100svh-7.125rem))]";
/* A card over the map floats, as everything over a map does; in the one-column page it rests. */
const CARD =
  "relative z-1 rounded-main bg-surface animate-rise border border-card-edge shadow-(--shadow-card) wide:absolute wide:border-0 wide:shadow-float";
const TITLE = `${CARD} p-6 wide:top-6 wide:left-6 wide:w-[29.5rem] wide:p-8`;
const LEGEND = `${CARD} scroll-mt-24 max-lg:scroll-mt-32 p-6 wide:right-6 wide:bottom-6 wide:w-[21rem] wide:p-5`;
const FACE =
  "relative aspect-[867/532] overflow-hidden rounded-main border border-card-edge wide:absolute wide:inset-0 wide:aspect-auto";
/* The two buttons are equal: each takes half the row, or the whole row where they stack.
 * 12.25rem is the least width that keeps the longer label on one line.
 * landing-fold-browser.mjs fails if the two differ. */
const ACTIONS = "grid grid-cols-[repeat(auto-fit,minmax(min(100%,12.25rem),1fr))] gap-3";
/* The wash that carries no meaning, never the stronger one that marks a chosen thing (owner,
 * 2026-12-24). */
const STEP_MARK =
  "mb-1 grid size-9 place-items-center rounded-control bg-linear-to-r from-(--figure-wash-from) to-(--figure-wash-to) text-ink";
const FOOTER_NAV =
  "flex flex-wrap gap-x-6 gap-y-2 [&_a]:text-13 [&_a]:text-body [&_a:hover]:text-ink [&_a:hover]:underline max-md:gap-y-0 max-md:[&_a]:inline-flex max-md:[&_a]:min-h-[2.75rem] max-md:[&_a]:items-center";

export default function LandingPage() {
  return (
    <div id="top" className="min-h-full bg-canvas text-ink">
      <header data-palette-rail className={BAR}>
        <div className={BAR_INNER}>
          <a href="#top" aria-label="Deforest Lens home" className="inline-flex min-h-[2.75rem] items-center">
            <span className="brand-signature" aria-hidden="true" />
          </a>
          <nav aria-label="Introduction" className={BAR_NAV}>
            <MoveLink href="/lookup" className={BAR_LINK}>Look up a plot</MoveLink>
            <MoveLink href="/check" className={BAR_LINK}>Check a plot file</MoveLink>
            <a href="#how" className={BAR_LINK}>How it works</a>
            <a href="#sources" className={BAR_LINK}>Legend</a>
            <a href="#faq" className={BAR_LINK}>FAQ</a>
          </nav>
        </div>
      </header>
      <main id="main" className={FRAME}>
        <section className={MAP} aria-labelledby="intro">
          <div className={TITLE}>
            <div className="@container">
              <h1 id="intro" className="text-display-lg font-bold text-balance">What changed on this plot?</h1>
            </div>
            <p className="mt-4 mb-6 text-15 text-body">For companies sending farm plot files under the EU Deforestation Regulation: see what public forest maps show on a plot since the end of 2020, and which EU file rules the file breaks.</p>
            <div className={ACTIONS}>
              <MoveLink href="/lookup" className={FILLED_LG}><PinIcon />Look up a plot</MoveLink>
              <MoveLink href="/check" className={FILLED_LG}><FileCheckIcon />Check a plot file</MoveLink>
            </div>
          </div>
          <figure className={FACE}>
            <Image className="object-cover object-[62%_50%]" src="/brand/forest-edge.jpg" fill preload
              sizes="(max-width: 1024px) 92vw, 90rem"
              alt="AI-generated aerial view of farmland beside dense forest and a river at dawn, with one plot outlined in white." />
            <figcaption className="absolute bottom-3 left-3 rounded-tip bg-surface px-2 py-0.5 text-12 text-body">AI-generated picture, not a real place</figcaption>
          </figure>
          <section id="sources" aria-labelledby="sources-title" className={LEGEND}>
            <div className="mb-2 flex items-baseline justify-between gap-4">
              <h2 id="sources-title" className="text-15 font-semibold">Legend</h2>
              <MoveLink href="/method" className={`text-13 ${LINK}`}>Sources and method</MoveLink>
            </div>
            <ul className="divide-y divide-line">
              <Key kind="plot" name="Your plot" text="Pasted, uploaded or drawn." />
              {(["gfc", "hansen", "sentinel"] as const).map((kind) => (
                <Key key={kind} kind={kind} name={SOURCE_NAMES[kind]} text={SOURCE_EXPLANATIONS[kind]} />
              ))}
            </ul>
          </section>
        </section>
        <section id="how" aria-labelledby="how-title" className="mt-12 mb-16 scroll-mt-24 max-lg:scroll-mt-32 max-md:mt-8 max-md:mb-12">
          <h2 id="how-title" className="mb-4 text-24 font-semibold">How it works</h2>
          <ol className={STEPS}>
            {STEP_LIST.map(({ title, icon, text }) => (
              <li key={title} className={STEP}>
                <span aria-hidden="true" className={STEP_MARK}>{icon}</span>
                <h3 className="text-15 font-semibold">{title}</h3>
                <p className="text-13 text-body">{text}</p>
              </li>
            ))}
          </ol>
        </section>
        <Faq />
      </main>
      <footer data-palette-rail className="border-t border-line bg-rail">
        <div className={`${FRAME} flex flex-col gap-4 py-8`}>
          <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-4">
            <a href="#top" aria-label="Deforest Lens home" className="inline-flex min-h-8 items-center">
              <span className="brand-signature" aria-hidden="true" />
            </a>
            <nav aria-label="More pages" className={FOOTER_NAV}>
              <MoveLink href="/countries">Country overview</MoveLink>
              <MoveLink href="/method">Sources and method</MoveLink>
              <MoveLink href="/about">About Deforest Lens</MoveLink>
              <MoveLink href="/privacy">Privacy</MoveLink>
            </nav>
          </div>
          <p className="text-12 text-body">Plots are saved only when you choose. © 2026 Deforest Lens · Sources: JRC Global Forest Cover, Hansen Global Forest Change and Copernicus Sentinel-2 · Developed by <a href="https://suhaspala.com" className="underline underline-offset-2">Suhas Pala</a></p>
        </div>
      </footer>
    </div>
  );
}

type Kind = "plot" | "gfc" | "hansen" | "sentinel";

function Key({ kind, name, text }: { kind: Kind; name: string; text: string }) {
  return (
    <li className="grid grid-cols-[2rem_1fr] items-start gap-3 py-2">
      <Swatch kind={kind} />
      <div><h3 className="text-13 font-semibold">{name}</h3><p className="text-12 text-muted">{text}</p></div>
    </li>
  );
}

/* A legend key. The plot is the accent outline the app's map draws it with, and the JRC forest map
 * its own green. Tree-cover loss is a hatch and satellite pictures a dashed frame, drawn for this
 * legend only: the result red is kept for labels a written rule sets. */
function Swatch({ kind }: { kind: Kind }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 32 20" className="mt-0.5 h-5 w-8 overflow-visible">
      {kind === "plot" && <path d="M3 17 7 6 17 4 29 7 27 16Z" fill="var(--color-accent-soft)" stroke="var(--color-accent)" strokeWidth="2.5" strokeLinejoin="round" />}
      {kind === "gfc" && <rect x="6" y="0" width="20" height="20" fill="var(--map-jrc-forest)" />}
      {kind === "hansen" && <path d="M1 1H31V19H1ZM1 13 7 19M1 7 13 19M1 1 19 19M7 1 25 19M13 1 31 19M19 1 31 13M25 1 31 7" fill="none" stroke="var(--color-muted)" strokeWidth="1.5" />}
      {kind === "sentinel" && <rect x="1" y="1" width="30" height="18" rx="3" fill="none" stroke="var(--color-muted)" strokeWidth="1.5" strokeDasharray="4 3" />}
    </svg>
  );
}

const STEP_LIST = [
  { title: "Choose a place", icon: <PinIcon />, text: "Paste coordinates, upload a plot file or draw on the map." },
  { title: "Read the evidence", icon: <LayersIcon />, text: "Compare forest cover in 2020 with later tree-cover loss." },
  { title: "Keep a record", icon: <SaveIcon />, text: "Print an evidence sheet or sign in to save a plot." },
];

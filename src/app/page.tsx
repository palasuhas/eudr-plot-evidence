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
 * → ./landing.module.css, ./lookup/page.tsx, ./check/page.tsx, ../components/Rail.tsx, ../components/AppFooter.tsx
 */
import { MoveLink } from "@/components/MoveLink";
import Image from "next/image";

import { SOURCE_EXPLANATIONS, SOURCE_NAMES } from "@/lib/wording";
import { FILLED } from "@/components/ui";
import styles from "./landing.module.css";

export const metadata = {
  title: "Explore forest evidence | Deforest Lens",
  description:
    "See what public forest maps show on a farm plot since the end of 2020, with every source named, and check a plot file against EU file rules.",
};

export default function LandingPage() {
  return (
    <div id="top" className={styles.page}>
      <header data-palette-rail className={styles.bar}>
        <div className={styles.headerInner}>
          <a href="#top" aria-label="Deforest Lens home" className={styles.logo}>
            <span className="brand-signature" aria-hidden="true" />
          </a>
          <nav aria-label="Introduction">
            <MoveLink href="/lookup">Look up a plot</MoveLink>
            <a href="#how">How it works</a>
            <a href="#sources">Sources</a>
          </nav>
        </div>
      </header>
      <main id="main" className={styles.content}>
        <section className={styles.hero} aria-labelledby="intro">
          <div>
            <h1 id="intro">What changed<br />on this plot?</h1>
            <p>For companies sending farm plot files under the EU Deforestation Regulation: see what public forest maps show on a plot since the end of 2020, and which EU file rules the file breaks.</p>
            <div className={styles.actions}>
              <MoveLink href="/lookup" className={FILLED}>Look up a plot <span aria-hidden="true">→</span></MoveLink>
              <MoveLink href="/check" className={FILLED}>Check a plot file <span aria-hidden="true">→</span></MoveLink>
            </div>
          </div>
          <figure className={styles.figure}>
            <Image className={styles.landscape} src="/brand/field-atlas.jpg" width={867} height={532}
              sizes="(max-width: 767px) 92vw, (max-width: 1600px) 55vw, 867px" preload
              alt="A farm boundary traced in plum among fields, woodland and a winding river." />
            <figcaption>Aerial illustration</figcaption>
          </figure>
        </section>
        <section id="how" className={styles.how}>
          <h2 className="sr-only">How it works</h2>
          <ol>
            <li><h3>Choose a place</h3><div><span aria-hidden="true" className={styles.placeArt} /><p>Paste coordinates, upload a plot file or draw on the map.</p></div></li>
            <li><h3>Read the evidence</h3><div><span aria-hidden="true" className={styles.evidenceArt} /><p>Compare forest cover in 2020 with later tree-cover loss.</p></div></li>
            <li><h3>Keep a record</h3><div><span aria-hidden="true" className={styles.recordArt} /><p>Print an evidence sheet or sign in to save a plot.</p></div></li>
          </ol>
        </section>
        <section id="sources" aria-labelledby="sources-title" className={styles.sources}>
          <div>
            <h2 id="sources-title">What the maps show</h2>
            <p>Each source answers a different question about the same plot.</p>
            <MoveLink href="/method">Explore the sources and method</MoveLink>
          </div>
          <ul>
            {(["gfc", "hansen", "sentinel"] as const).map((kind) => (
              <li key={kind}>
                <h3>{SOURCE_NAMES[kind]}</h3>
                <p>{SOURCE_EXPLANATIONS[kind]}</p>
              </li>
            ))}
          </ul>
        </section>
      </main>
      <footer data-palette-rail className={styles.footer}>
        <div className={styles.footerInner}>
          <div>
            <a href="#top" aria-label="Deforest Lens home" className={styles.logo}>
              <span className="brand-signature" aria-hidden="true" />
            </a>
            <p>Explore what public forest maps show about a farm plot, with a source for every finding.</p>
            <small>Plots are saved only when you choose.</small>
          </div>
          <nav aria-label="Product">
            <h2>Product</h2>
            <MoveLink href="/lookup">Look up a plot</MoveLink>
            <MoveLink href="/check">Check a plot file</MoveLink>
            <MoveLink href="/countries">Country overview</MoveLink>
          </nav>
          <nav aria-label="Learn">
            <h2>Learn</h2>
            <a href="#how">How it works</a>
            <MoveLink href="/method">Sources and method</MoveLink>
            <MoveLink href="/about">About Deforest Lens</MoveLink>
            <MoveLink href="/privacy">Privacy</MoveLink>
          </nav>
        </div>
        <div className={styles.credit}><div className={styles.creditInner}>
          <p>© 2026 Deforest Lens · Sources: JRC Global Forest Cover, Hansen Global Forest Change and Copernicus Sentinel-2 · Developed by <a href="https://suhaspala.com">Suhas Pala</a></p>
          <a href="#top">Back to top ↑</a>
        </div></div>
      </footer>
    </div>
  );
}

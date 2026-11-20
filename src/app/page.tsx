/**
 * PURPOSE
 *
 *   The first page a visitor sees: what Deforest Lens is for, how it works, and which public maps
 *   it reads, with one clear way into the lookup tool.
 *
 * SUMMARY
 *
 *   - A short introduction and a "Look up a plot" button that opens the tool at /lookup.
 *   - Three steps (choose a place, read the evidence, keep a record) and the three named sources.
 *   - It stands on its own: the app's sidebar and footer step aside on this page.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   LandingPage
 *     A server component with no data. Rail.tsx and AppFooter.tsx return null when the path is
 *     "/", so this page draws its own header and footer. The owner chose the landing entry on
 *     2026-11-19 (PR #23).
 *
 * → ./landing.module.css, ./lookup/page.tsx, ../components/Rail.tsx, ../components/AppFooter.tsx
 */
import Link from "next/link";
import { FILLED } from "@/components/ui";
import styles from "./landing.module.css";

export const metadata = { title: "Explore forest evidence | Deforest Lens" };

export default function LandingPage() {
  return (
    <div id="top" className={styles.page}>
      <header className={styles.bar}>
        <div className={styles.headerInner}>
          <a href="#top" aria-label="Deforest Lens home" className={styles.logo}>
            <span className="brand-signature" aria-hidden="true" />
          </a>
          <nav aria-label="Introduction">
            <Link href="/lookup">Plot lookup</Link>
            <a href="#how">How it works</a>
            <a href="#sources">Sources</a>
          </nav>
        </div>
      </header>
      <main id="main" className={styles.content}>
        <section className={styles.hero} aria-labelledby="intro">
          <div>
            <h1 id="intro">What changed<br />on this plot?</h1>
            <p>Trace a farm boundary and see what public forest maps and satellite images show there since the end of 2020.</p>
            <div className={styles.actions}>
              <Link href="/lookup" className={FILLED}>Look up a plot</Link>
              <a href="#how">Learn more</a>
            </div>
          </div>
          <figure className={styles.figure}>
            <div className={styles.landscape} role="img" aria-label="Illustrated aerial view of fields divided by tree lines" />
            <figcaption>Field boundaries <span>Aerial illustration</span></figcaption>
          </figure>
        </section>
        <section id="how" className={styles.how}>
          <h2>How it works</h2>
          <ol>
            <li><h3>Choose a place</h3><p>Draw a boundary, upload a GeoJSON file or mark a spot on the map.</p></li>
            <li><h3>Read the evidence</h3><p>Compare forest cover in 2020 with later tree-cover loss and satellite imagery.</p></li>
            <li><h3>Keep a record</h3><p>Print the evidence sheet with its sources, or sign in to save the plot for later.</p></li>
          </ol>
        </section>
        <section id="sources" aria-labelledby="sources-title" className={styles.sources}>
          <div>
            <h2 id="sources-title">What the maps show</h2>
            <p>Each source answers a different question about the same plot.</p>
            <Link href="/method">Explore the sources and method</Link>
          </div>
          <dl>
            <dt>JRC Global Forest Cover</dt>
            <dd>Which parts of the plot were mapped as forest at the end of 2020?</dd>
            <dt>Hansen Global Forest Change</dt>
            <dd>Where did the map record tree-cover loss, and in which year?</dd>
            <dt>Copernicus Sentinel-2</dt>
            <dd>What can you see when you compare satellite images from late 2020 and recent months?</dd>
          </dl>
        </section>
      </main>
      <footer className={styles.footer}>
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
            <Link href="/lookup">Look up a plot</Link>
            <Link href="/check">Check a plot file</Link>
            <Link href="/countries">Country overview</Link>
          </nav>
          <nav aria-label="Learn">
            <h2>Learn</h2>
            <a href="#how">How it works</a>
            <Link href="/method">Sources and method</Link>
            <Link href="/about">About Deforest Lens</Link>
            <Link href="/privacy">Privacy</Link>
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

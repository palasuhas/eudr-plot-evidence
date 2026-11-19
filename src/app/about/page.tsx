/**
 * PURPOSE
 *
 *   The About page: what this app is, what it does with a plot, who it is for, and what it does
 *   not do, in the words the owner approved. A person deciding whether to trust a result reads
 *   here that it rests on named sources and draws no conclusion.
 *
 * SUMMARY
 *
 *   - Laid out from the mockup "About Deforest Lens_ EUDR Evidence Guide" (plan 6, task 11): a tile in brief,
 *     what it does and who it is for side by side, and how it works as a row of four.
 *   - No word, tick or contact button is taken from the mockup: the words are the approved ones,
 *     and there is no address to give yet (P6A-3).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   About
 *     A server component. Its words come from lib/about.ts, which a check holds to the approved
 *     file; this file only lays them out with the shared tiles.
 *
 * → ../../lib/about.ts
 * → ../../../docs/plans/6-redesign/redesign-tasks.md#11-to-do-about-deforest-lens
 */
import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import { ABOUT } from "@/lib/about";
import { LINK, TILE, TILES } from "@/components/ui";
import { BookIcon, FileCheckIcon, InfoIcon, LockIcon, PinIcon, PrinterIcon, ScaleIcon, UsersIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "About · Deforest Lens",
  description: ABOUT.line,
};

const METHOD = "Sources and method";

/* Glyphs in the order of each list in lib/about.ts. */
const DOES = [<PinIcon key="look" />, <FileCheckIcon key="check" />, <PrinterIcon key="print" />];
const FOR = [<UsersIcon key="send" />, <FileCheckIcon key="check" />];
const WORKS = [<BookIcon key="sources" />, <ScaleIcon key="conclusion" />, <InfoIcon key="ai" />, <LockIcon key="kept" />];

function Item({ icon, lead, text }: { icon: ReactNode; lead: string; text: string }) {
  return (
    <li className="flex items-start gap-3">
      <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-control bg-hover text-muted">
        {icon}
      </span>
      <p>
        <strong className="font-semibold text-ink">{lead}</strong>
        {/* The approved words name the method page; the name becomes its link, no word changed. */}
        {text.split(METHOD).flatMap((part, i) => (i ? [<Link key={i} href="/method" className={LINK}>{METHOD}</Link>, part] : [part]))}
      </p>
    </li>
  );
}

export default function About() {
  return (
    <main id="main" className="w-full max-w-6xl flex-1 px-6 pt-5 pb-10" data-about>
      <h1 className="text-24 font-semibold">{ABOUT.title}</h1>
      <p className="mt-0.5 text-body">{ABOUT.line}</p>

      <div className={`mt-6 ${TILES}`}>
        <section aria-labelledby="brief" className={`${TILE} md:flex-row md:items-center md:gap-6`}>
          <h2 id="brief" className="text-17 font-semibold md:shrink-0 md:border-r md:border-line md:pr-6">
            In brief
          </h2>
          <p>{ABOUT.brief}</p>
        </section>

        <div className="grid items-start gap-4 lg:grid-cols-2">
          <section aria-labelledby="does" className={TILE}>
            <h2 id="does" className="text-17 font-semibold">What it does</h2>
            <ul className="flex flex-col gap-4">
              {ABOUT.does.map((item, i) => (
                <Item key={item.lead} icon={DOES[i]} {...item} />
              ))}
            </ul>
          </section>
          <section aria-labelledby="for" className={TILE}>
            <h2 id="for" className="text-17 font-semibold">Who it is for</h2>
            <ul className="flex flex-col gap-4">
              {ABOUT.for.map((item, i) => (
                <Item key={item.lead} icon={FOR[i]} {...item} />
              ))}
            </ul>
          </section>
        </div>

        <section aria-labelledby="works" className={TILE}>
          <h2 id="works" className="text-17 font-semibold">How it works</h2>
          <ul className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {ABOUT.works.map((item, i) => (
              <Item key={item.lead} icon={WORKS[i]} {...item} />
            ))}
          </ul>
        </section>
      </div>
    </main>
  );
}

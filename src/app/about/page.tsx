/** Lay out the approved About text from lib/about.ts. */
import type { Metadata } from "next";
import { MoveLink } from "@/components/MoveLink";
import type { ReactNode } from "react";
import { ABOUT } from "@/lib/about";
import { LINK } from "@/components/ui";
import { BookIcon, FileCheckIcon, InfoIcon, LockIcon, PinIcon, PrinterIcon, ScaleIcon, UsersIcon } from "@/components/icons";
import { HEADING, PAGE } from "@/components/page-looks";

export const metadata: Metadata = { title: "About · Deforest Lens", description: ABOUT.line };

const METHOD = "Sources and method";
const DOES = [<PinIcon key="look" />, <FileCheckIcon key="check" />, <PrinterIcon key="print" />];
const FOR = [<UsersIcon key="send" />, <FileCheckIcon key="check" />];
const WORKS = [<BookIcon key="sources" />, <ScaleIcon key="conclusion" />, <InfoIcon key="ai" />, <LockIcon key="kept" />];

/* The page's looks. On a narrow page (@max-[39rem]/editorial:) every grid is one column. */
const NARROW_ONE = "@max-[39rem]/editorial:grid-cols-1";
const BRIEF = "flex items-center gap-5 py-5 @max-[39rem]/editorial:block @max-[39rem]/editorial:py-4";
const PANELS = `my-8 grid grid-cols-[1.15fr_1fr] gap-8 ${NARROW_ONE} @max-[39rem]/editorial:my-6 @max-[39rem]/editorial:gap-6`;
const PRINCIPLES = `grid grid-cols-4 gap-4 @max-[52rem]/editorial:grid-cols-2 ${NARROW_ONE} @max-[39rem]/editorial:gap-0`;
/* The icon sits level with its item's first line, the bold title, not with the whole block. */
const SYMBOL_HEIGHT = "h-[calc(var(--text-15)*var(--text-15--line-height))] [&_svg]:size-[1.3rem]";
const LOOKS = {
  panel: {
    item: "flex items-start gap-4 py-3 first:pt-0 last:pb-0",
    symbol: `inline-grid w-10 shrink-0 place-items-center text-body ${SYMBOL_HEIGHT}`,
  },
  principle: {
    item: "@max-[39rem]/editorial:flex @max-[39rem]/editorial:gap-3 @max-[39rem]/editorial:py-3",
    symbol: `mb-1 inline-grid w-10 shrink-0 items-center justify-items-start text-body ${SYMBOL_HEIGHT} @max-[39rem]/editorial:w-[1.6rem]`,
  },
};

function Item({ icon, lead, text, look, block }: { icon: ReactNode; lead: string; text: string; look: keyof typeof LOOKS; block?: boolean }) {
  return (
    <li className={LOOKS[look].item}>
      <span aria-hidden="true" className={LOOKS[look].symbol}>{icon}</span>
      <p className="text-13 leading-[1.55] text-body">
        <strong className={`text-15 leading-[1.55] text-ink ${block ? "mb-0.5 block" : ""}`}>{lead}</strong>
        {text.split(METHOD).flatMap((part, i) => (i ? [<MoveLink key={i} href="/method" className={LINK}>{METHOD}</MoveLink>, part] : [part]))}
      </p>
    </li>
  );
}

export default function About() {
  return (
    <main id="main" className={PAGE} data-about>
      <header className={HEADING}>
        <h1>{ABOUT.title}</h1>
        <p>{ABOUT.line}</p>
      </header>
      <section aria-labelledby="brief" className={BRIEF}>
        <h2 id="brief" className="shrink-0">In brief</h2>
        <p className="max-w-[90ch] text-body @max-[39rem]/editorial:mt-2">{ABOUT.brief}</p>
      </section>
      <div className={PANELS}>
        <section aria-labelledby="does">
          <h2 id="does" className="mb-3">What it does</h2>
          <ul>{ABOUT.does.map((item, i) => <Item key={item.lead} icon={DOES[i]} look="panel" block {...item} />)}</ul>
        </section>
        <section aria-labelledby="for">
          <h2 id="for" className="mb-3">Who it is for</h2>
          <ul>{ABOUT.for.map((item, i) => <Item key={item.lead} icon={FOR[i]} look="panel" {...item} />)}</ul>
        </section>
      </div>
      <section aria-labelledby="works">
        <h2 id="works" className="mb-3">How it works</h2>
        <ul className={PRINCIPLES}>{ABOUT.works.map((item, i) => <Item key={item.lead} icon={WORKS[i]} look="principle" block {...item} />)}</ul>
      </section>
    </main>
  );
}

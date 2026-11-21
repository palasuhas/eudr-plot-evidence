/** Lay out the approved About text from lib/about.ts. */
import type { Metadata } from "next";
import { MoveLink } from "@/components/MoveLink";
import type { ReactNode } from "react";
import { ABOUT } from "@/lib/about";
import { LINK } from "@/components/ui";
import { BookIcon, FileCheckIcon, InfoIcon, LockIcon, PinIcon, PrinterIcon, ScaleIcon, UsersIcon } from "@/components/icons";
import styles from "../editorial.module.css";

export const metadata: Metadata = { title: "About · Deforest Lens", description: ABOUT.line };

const METHOD = "Sources and method";
const DOES = [<PinIcon key="look" />, <FileCheckIcon key="check" />, <PrinterIcon key="print" />];
const FOR = [<UsersIcon key="send" />, <FileCheckIcon key="check" />];
const WORKS = [<BookIcon key="sources" />, <ScaleIcon key="conclusion" />, <InfoIcon key="ai" />, <LockIcon key="kept" />];

function Item({ icon, lead, text }: { icon: ReactNode; lead: string; text: string }) {
  return (
    <li>
      <span aria-hidden="true" className={styles.symbol}>{icon}</span>
      <p>
        <strong>{lead}</strong>
        {text.split(METHOD).flatMap((part, i) => (i ? [<MoveLink key={i} href="/method" className={LINK}>{METHOD}</MoveLink>, part] : [part]))}
      </p>
    </li>
  );
}

export default function About() {
  return (
    <main id="main" className={styles.page} data-about>
      <header className={styles.heading}>
        <h1>{ABOUT.title}</h1>
        <p>{ABOUT.line}</p>
      </header>
      <section aria-labelledby="brief" className={styles.brief}>
        <h2 id="brief">In brief</h2>
        <p>{ABOUT.brief}</p>
      </section>
      <div className={styles.aboutPanels}>
        <section aria-labelledby="does">
          <h2 id="does">What it does</h2>
          <ul>{ABOUT.does.map((item, i) => <Item key={item.lead} icon={DOES[i]} {...item} />)}</ul>
        </section>
        <section aria-labelledby="for">
          <h2 id="for">Who it is for</h2>
          <ul>{ABOUT.for.map((item, i) => <Item key={item.lead} icon={FOR[i]} {...item} />)}</ul>
        </section>
      </div>
      <section aria-labelledby="works" className={styles.principles}>
        <h2 id="works">How it works</h2>
        <ul>{ABOUT.works.map((item, i) => <Item key={item.lead} icon={WORKS[i]} {...item} />)}</ul>
      </section>
    </main>
  );
}

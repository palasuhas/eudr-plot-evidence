"use client";
/**
 * PURPOSE
 *
 *   The landing page's questions and answers on one card. A visitor sees every question at once and
 *   reads one answer at a time, without the page growing long.
 *
 * SUMMARY
 *
 *   - On a desktop window the questions are on the left and the chosen answer is on the right, in
 *     larger type. The owner chose this on 2026-12-24 from three previews ("one card").
 *   - On a narrower window the answer opens under its question.
 *   - One answer is always open, the first to begin with, so the card never has an empty half.
 *   - The chosen question wears the app's one look for a chosen thing.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   One list for both layouts
 *     Each answer follows its question in the page, so a keyboard or a screen reader meets them in
 *     that order at every width. Above 64rem (wide:) the open answer is only placed over the card's
 *     right side; the list's own height, eight rows, makes the room. landing-faq-browser.mjs fails if
 *     an answer outgrows it. The large title there repeats the question for the eye alone.
 *   aria-disabled on the open question
 *     Pressing it does nothing, since one answer stays open, and this says so.
 *   choose
 *     On a phone, closing an answer above the pressed question would pull that question up and off
 *     the screen. The page is scrolled by the same distance, so it stays under the finger.
 *
 * → ../lib/faq.ts, ./ui.ts, ../app/palettes.css
 * → ../../scripts/landing-faq-browser.mjs
 */
import { useState } from "react";
import { flushSync } from "react-dom";

import { MoveLink } from "@/components/MoveLink";
import { CARD_EDGE, LINK } from "@/components/ui";
import { FAQ } from "@/lib/faq";

const CARD = `relative rounded-main bg-surface p-2 wide:p-4 ${CARD_EDGE}`;
const ROW = "wide:w-[calc(45%-1rem)]";
const QUESTION =
  "w-full cursor-pointer rounded-control border border-transparent px-4 py-3 text-left text-15 text-body transition-colors " +
  "hover:bg-hover hover:text-ink aria-expanded:cursor-default aria-expanded:bg-overlay aria-expanded:font-semibold aria-expanded:text-ink";
const ANSWER =
  "px-4 pt-2 pb-4 wide:absolute wide:inset-y-0 wide:right-0 wide:w-[55%] wide:border-l wide:border-line wide:px-12 wide:py-10";

export function Faq() {
  const [open, setOpen] = useState(0);

  function choose(i: number, button: HTMLButtonElement) {
    const before = button.getBoundingClientRect().top;
    flushSync(() => setOpen(i));
    button.closest("[data-pane]")?.scrollBy({ top: button.getBoundingClientRect().top - before, behavior: "instant" });
  }

  return (
    <section id="faq" aria-labelledby="faq-title" className="mb-16 scroll-mt-24 max-lg:scroll-mt-32 max-md:mb-12">
      <h2 id="faq-title" className="mb-4 text-24 font-semibold">Frequently asked questions</h2>
      <div data-faq className={CARD}>
        {FAQ.map(({ question, answer, link }, i) => (
          <div key={question}>
            <h3 className={ROW}>
              <button type="button" id={`faq-q${i}`} aria-expanded={open === i} aria-controls={`faq-a${i}`} aria-disabled={open === i}
                onClick={(event) => open !== i && choose(i, event.currentTarget)} className={QUESTION}>{question}</button>
            </h3>
            <div id={`faq-a${i}`} role="region" aria-labelledby={`faq-q${i}`} hidden={open !== i} className={ANSWER}>
              <p aria-hidden="true" className="mb-4 text-24 font-semibold text-balance hidden wide:block">{question}</p>
              <p className="max-w-[60ch] text-15 text-body wide:text-17 wide:leading-relaxed">{answer}</p>
              {link && (
                <p className="mt-2 text-13 wide:mt-4">
                  {link.href.startsWith("/")
                    ? <MoveLink href={link.href} className={LINK}>{link.words}</MoveLink>
                    : <a href={link.href} className={LINK}>{link.words}</a>}
                </p>
              )}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

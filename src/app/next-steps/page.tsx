/** A source-linked guide from a plot result to a reviewable evidence record. */
import { MoveLink } from "@/components/MoveLink";
import { BookIcon, LayersIcon, PinIcon, PrinterIcon, ScaleIcon, WrenchIcon } from "@/components/icons";
import { EU_PAGES } from "@/lib/eu-file-rules";
import { HEADING, PAGE, SUBHEAD } from "@/components/page-looks";

export const metadata = { title: "Next steps · Deforest Lens" };

const guidance = "https://green-forum.ec.europa.eu/nature-and-biodiversity/deforestation-regulation-implementation/understand-due-diligence_en";
const references = [
  { url: EU_PAGES.geojson.url, title: "EU geolocation format" },
  { url: guidance, title: "EU due diligence guidance" },
  { url: EU_PAGES.validation.url, title: "EU validation rules" },
];
const steps = [
  { title: "Locate the plot", text: "Compare the outline on the map with the place your supplier identified.", icon: PinIcon, path: "/lookup", action: "Look up a plot", source: references[0] },
  { title: "Read the findings", text: "Check the dates, coverage and source for each finding. Tree cover loss can reflect harvest, fire or storm.", icon: LayersIcon, path: "/method", action: "Sources and method", source: references[1] },
  { title: "Resolve file issues", text: "Check the coordinates and fields named in each file error. Run the check again after correcting the file.", icon: WrenchIcon, path: "/check", action: "Check a plot file", source: references[2] },
  { title: "Keep a record", text: "Print the evidence sheet from the plot result. Keep the source versions and the supplier information you reviewed together.", icon: PrinterIcon, source: references[1] },
];

/* The page's looks. The four steps sit in a row, then two by two (@max-[52rem]/editorial:), then
 * one under another with the icon at the left (@max-[39rem]/editorial:). */
const STEPS = "grid grid-cols-4 py-5 @max-[52rem]/editorial:grid-cols-2 @max-[52rem]/editorial:py-0 @max-[39rem]/editorial:block @max-[39rem]/editorial:px-4";
const STEP = "flex min-w-0 flex-col px-5 @max-[52rem]/editorial:p-4 @max-[39rem]/editorial:relative @max-[39rem]/editorial:block @max-[39rem]/editorial:py-4 @max-[39rem]/editorial:pr-0 @max-[39rem]/editorial:pl-12";
const MARKER = "mb-5 flex items-center justify-between @max-[39rem]/editorial:mb-1 @max-[39rem]/editorial:block";
/* The icon sits level with the step's first line, its number. */
const STEP_ICON = "inline-grid size-10 shrink-0 place-items-center text-body [&_svg]:size-[1.3rem] @max-[39rem]/editorial:absolute @max-[39rem]/editorial:top-[1.1rem] @max-[39rem]/editorial:left-0 @max-[39rem]/editorial:h-[calc(var(--text-12)*1.5)]";
const ACTION = "mt-auto inline-flex items-baseline gap-2 self-start pt-5 text-13 font-semibold text-body underline underline-offset-[.2em] @max-[39rem]/editorial:pt-3";
const REFERENCES = "mt-5 grid grid-cols-[1.12fr_1fr] items-start gap-4 @max-[39rem]/editorial:mt-4 @max-[39rem]/editorial:grid-cols-1 @max-[39rem]/editorial:gap-3";
const READ_MORE = "flex items-center justify-between py-3 text-13 text-body hover:bg-hover hover:underline";

export default function NextSteps() {
  return (
    <main id="main" className={PAGE}>
      <header className={HEADING}>
        <h1>Next steps</h1>
        <p>Review the location, investigate changes and save your findings.</p>
      </header>
      <section aria-labelledby="workflow">
        <h2 id="workflow" className={SUBHEAD}>Review workflow</h2>
        <ol className={STEPS}>
          {steps.map(({ title, text, icon: Icon, path, action, source }, index) => (
            <li key={title} className={STEP}>
              <div className={MARKER}>
                <span className={STEP_ICON}><Icon /></span>
                <span aria-hidden="true" className="text-12 font-semibold tracking-[.04em] text-muted">0{index + 1}</span>
              </div>
              <h3 className="mb-2">{title}</h3>
              <p className="text-body">{text}</p>
              {path ? <MoveLink className={ACTION} href={path}>{action}<span aria-hidden="true">→</span></MoveLink> :
                <a className={ACTION} href={source.url}>EU due diligence guidance<span aria-hidden="true">↗</span></a>}
            </li>
          ))}
        </ol>
      </section>
      <div className={REFERENCES}>
        <section className="flex items-start gap-3 py-3 [&>svg]:mt-0.5 [&>svg]:size-[1.3rem] [&>svg]:flex-none">
          <ScaleIcon />
          <div>
            <h2>Your due diligence review</h2>
            <p className="mt-2 max-w-[55ch] text-body">These maps are one input to your assessment. You remain responsible for your legal obligations under the EUDR.</p>
          </div>
        </section>
        <section className="overflow-hidden">
          <h2 className="flex items-center gap-3 py-3"><BookIcon />European Commission guidance</h2>
          <ul>
            {references.map(({ url, title }) => <li key={url}><a href={url} className={READ_MORE}>{title}<span aria-hidden="true">↗</span></a></li>)}
          </ul>
        </section>
      </div>
    </main>
  );
}

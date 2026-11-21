/** A source-linked guide from a plot result to a reviewable evidence record. */
import { MoveLink } from "@/components/MoveLink";
import { BookIcon, LayersIcon, PinIcon, PrinterIcon, ScaleIcon, WrenchIcon } from "@/components/icons";
import { EU_PAGES } from "@/lib/eu-file-rules";
import styles from "../editorial.module.css";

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

export default function NextSteps() {
  return (
    <main id="main" className={styles.page}>
      <header className={styles.heading}>
        <h1>Next steps</h1>
        <p>Review the location, investigate changes and save your findings.</p>
      </header>
      <section aria-labelledby="workflow">
        <h2 id="workflow" className={styles.subhead}>Review workflow</h2>
        <ol className={styles.workflow}>
          {steps.map(({ title, text, icon: Icon, path, action, source }, index) => (
            <li key={title}>
              <div className={styles.workflowMarker}>
                <span className={styles.symbol}><Icon /></span>
                <span aria-hidden="true" className={styles.phase}>0{index + 1}</span>
              </div>
              <h3>{title}</h3>
              <p>{text}</p>
              {path ? <MoveLink className={styles.actionLink} href={path}>{action}<span aria-hidden="true">→</span></MoveLink> :
                <a className={styles.actionLink} href={source.url}>EU due diligence guidance<span aria-hidden="true">↗</span></a>}
            </li>
          ))}
        </ol>
      </section>
      <div className={styles.references}>
        <section className={styles.review}>
          <ScaleIcon />
          <div>
            <h2>Your due diligence review</h2>
            <p>These maps are one input to your assessment. You remain responsible for your legal obligations under the EUDR.</p>
          </div>
        </section>
        <section className={styles.readMore}>
          <h2><BookIcon />European Commission guidance</h2>
          <ul>
            {references.map(({ url, title }) => <li key={url}><a href={url}>{title}<span aria-hidden="true">↗</span></a></li>)}
          </ul>
        </section>
      </div>
    </main>
  );
}

/**
 * PURPOSE
 *
 *   The landing page's questions and answers. A first-time visitor wants to know what the EU asks
 *   for, what a result means and what happens to their plot, before they press anything. The words
 *   sit here, apart from the layout, so a check can read them.
 *
 * SUMMARY
 *
 *   - Eight questions, each answered in a few short sentences, in everyday words (owner, 2026-12-24).
 *   - Three are about the EU's rules, and each links to the EU page it rests on. The rest are about
 *     this app, and say only what it does today.
 *   - No answer says a plot meets the law.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   EU_RULES_PAGE
 *     Read on 2026-12-24, when it said it was last updated on 21 December 2026. It gives the
 *     starting dates and the products. The dates have moved before, so read it again when they do;
 *     nothing follows it automatically. It also gives 30 December 2027 for products newly added to
 *     the rules, which the answer leaves to the page.
 *   EU_PAGES.faq
 *     Read the same day. It, and not the page above, states the 31 December 2020 cut-off and the
 *     whole point-or-outline rule with its cattle exception.
 *   The 4 hectares
 *     Comes from eu-file-rules.ts, as the file check's own rule does, so the two cannot disagree.
 *
 * → ./eu-file-rules.ts, ../components/Faq.tsx
 * → ../../scripts/faq.test.mjs
 */
import { EU_PAGES, EU_POINT_DEFAULT_HECTARES } from './eu-file-rules'

export const EU_RULES_PAGE =
  'https://green-forum.ec.europa.eu/nature-and-biodiversity/deforestation-regulation-implementation_en'

export type Question = { question: string; answer: string; link?: { href: string; words: string } }

export const FAQ: Question[] = [
  {
    question: 'When do the EU rules start?',
    answer:
      'On 30 December 2026 for large and medium companies, and on 30 June 2027 for small ones. Small companies already covered by the EU’s older timber rules start in December 2026 too. The rules cover cattle, cocoa, coffee, oil palm, rubber, soy and wood, and certain products made from them.',
    link: { href: EU_RULES_PAGE, words: 'Dates on the EU’s page' },
  },
  {
    question: 'Why does the app look at changes since the end of 2020?',
    answer:
      'The EU’s cut-off date is 31 December 2020. Products must not come from land that was deforested after that day, so the app looks at what the maps have recorded since then.',
    link: { href: EU_PAGES.faq.url, words: 'The EU’s own questions and answers' },
  },
  {
    question: 'Can I mark a plot with one point, or do I need its outline?',
    answer: `The EU accepts one point for a plot of up to ${EU_POINT_DEFAULT_HECTARES} hectares. A larger plot needs an outline, unless it is for cattle. In this app, a point shows only the 2020 forest map. To see tree loss, draw the outline or add a radius.`,
    link: { href: EU_PAGES.faq.url, words: 'The EU’s own questions and answers' },
  },
  {
    question: 'Which files can I use?',
    answer:
      'GeoJSON or CSV, up to about 4 MB. GeoJSON is the map file the EU’s system reads. CSV is a table saved from Excel. For a table of several plots, use “Check a plot file”. With no file, use “Look up a plot” to paste coordinates or draw.',
  },
  {
    question: 'If the maps show no tree loss, does my plot meet the EU rules?',
    answer:
      'The app can’t tell you that. It shows what each map recorded, and maps can miss things. The EU rules also ask for more than a map check, so the decision stays with you.',
    link: { href: '/method', words: 'What each map covers' },
  },
  {
    question: 'If a map shows tree loss, was the plot deforested?',
    answer:
      'Not always. The tree loss map (Hansen) counts trees lost for any reason, including cutting, fire and storms, and it counts planted trees too. To look closer, compare the satellite pictures from late 2020 and recent months.',
  },
  {
    question: 'Do I need an account, and do you keep my plot?',
    answer:
      'You can look up plots and check files without an account, and your plot is not kept. With an account you can save plots, and delete them at any time. The services that supply the maps can tell roughly where a plot is, but not who you are.',
    link: { href: '/privacy', words: 'Privacy' },
  },
  {
    question: 'Does AI decide the results?',
    answer:
      'No. Ordinary software reads the maps and checks the files. With an account, you can ask AI to explain a result, marked “AI-generated”. If our software can’t read coordinates you paste, “Look up” sends the lines with numbers or directions to an AI service, and you check what it finds.',
    link: { href: '/method#ai', words: 'What we send to the AI' },
  },
]

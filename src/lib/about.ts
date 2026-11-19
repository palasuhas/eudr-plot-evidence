/**
 * PURPOSE
 *
 *   The About page's words, exactly as the owner approved them on 2026-11-18. Keeping them here,
 *   apart from the page's layout, lets a check prove the page says what was approved and nothing
 *   more.
 *
 * SUMMARY
 *
 *   - Four parts: a line in brief, what the app does, who it is for, and how it works.
 *   - Every sentence is something the app does today; no claim carries a tick (task 11).
 *   - No "Get in touch" part until there is an address to give (P6A-3).
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   ABOUT
 *     Each item is a bold lead and what follows it, its first space or comma included, as the approved file
 *     writes them.
 *     scripts/about.test.mjs reads that file and fails on any difference.
 *
 * → ../../scripts/about.test.mjs
 * → ../../docs/plans/6-redesign/about-words.md
 */
export const ABOUT = {
  title: 'About EUDR plot evidence',
  line: 'What this app is, what it does with a plot, and what it does not do.',
  brief:
    'EUDR plot evidence shows what named public forest maps and satellite pictures say about a farm plot since the end of 2020, and checks a plot file against the rules on the EU\'s own pages. It draws no conclusion: each line says what one source shows, and the reading is yours.',
  does: [
    { lead: 'Look up a plot.', text: ' Draw a plot, give a circle, paste a file, or name a spot or a country, and see what each map shows there, each figure with its source.' },
    { lead: 'Check a plot file.', text: " See every rule on the EU's own pages that each plot in a file breaks, with the page that states it, and have the app make the fixes that have one right answer, in a copy." },
    { lead: 'Print an evidence sheet.', text: " Print one plot's result with its outline, the date and time of the lookup, and every source." },
  ],
  for: [
    { lead: "People who send plot files under the EU's deforestation regulation", text: ', and want to see what public maps show about each plot before they do.' },
    { lead: 'Anyone checking a plot file', text: ', who wants each fault named with the EU page that states it.' },
  ],
  works: [
    { lead: 'Named sources only.', text: ' Every figure comes from a public map or list, named under it with its version and licence. The Sources and method page lists them all.' },
    { lead: 'No conclusion.', text: ' The app never says a plot is compliant, deforestation-free or low risk. A label says only what one named map shows.' },
    { lead: 'AI only rewords.', text: ' Code finds every figure and every fault. Any text the AI writes is labelled AI-generated and holds no numbers.' },
    { lead: 'Kept only when you save.', text: ' Signed out, the app stores nothing. Signed in, your saved plots and their files stay until you delete them, and an account unused for a year is erased.' },
  ],
}

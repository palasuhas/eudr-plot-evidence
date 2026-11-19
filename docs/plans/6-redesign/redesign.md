# Plan 6: the redesign from the mockups

*Written 2026-11-16 and revised the same day with the owner's answers. Tasks 1 to 6, 8 and 9
shipped to `main` the same evening (PR #6, `5f5f916`); the rest are open. Tasks:
[`redesign-tasks.md`](redesign-tasks.md). Nothing here is repeated there.*

**Purpose.** [Plan 5](../5-interface/interface.md) gave the app one workspace and a design system,
but its pages still read as flat stacks of similar text. The owner asked ChatGPT for a brand kit
and page mockups, and 40 images came back. This plan takes the layouts the owner picked from them
and builds them into the app, so a person finds the answer first, the detail second and the
controls where they expect them, without the app losing a rule it already keeps.

**Summary.**

- **The mockups give layout, never words.** Their headings and icons are aubergine and some of
  their sentences are invented. Neither is built.
- **A result may now carry a coloured label or a tick.** The owner lifted the ban on 2026-11-16.
  A label says what one named map shows and never a legal conclusion.
- **Colour changes in five places:** the main button's gradient becomes aubergine into berry,
  the second-choice button takes a gradient border, the accent and links become aubergine, the
  page layers move to warm ivory with neutral grey upper layers, and results gain a green and a
  red.
- **No package ships to a visitor.** Every new piece is built on what the browser and the
  installed Next.js and React already have, as [`libraries.md`](../5-interface/libraries.md) found.
- **Four new pages are to-dos.** About, Next steps and Country overview each wait for words the
  owner approves. Settings is the mockup's full list, which is new function and needs a plan of
  its own.
- **Not approved as a whole.** The owner's picks of 2026-11-16 are recorded below; the plan's
  order and its remaining open questions are still the owner's to accept.

## What the owner decided

This section is here because every choice below was said in chat on 2026-11-16 and is written
nowhere else. It concludes that thirty-one points are settled and four are open. P6D-23 to P6D-31
were asked on 2026-11-18 and settle what was open question 2.

| Id | Decision | In the owner's words, or how it was put |
|---|---|---|
| P6D-1 | Headings, icons and the rail stay neutral | "the aubergine is overused for headings and icons in the mockups"; "It should mostly be neutral" |
| P6D-2 | The accent is for the main button and the second-choice button only | "the accent color should be used only to draw attention of the user for primary button or the gradient border button as secondary" |
| P6D-3 | The main gradient is aubergine into berry | "The primary accent gradient should be aubergine to berry as shown in the mock ups": the brand kit's option F, `#4A2A55` into `#A44562` |
| P6D-4 | Country result: option C, mockup "EUDR Evidence Lookup for Côte d’Ivoire" | Picked from a sheet of three |
| P6D-5 | File check result: option C, mockup "EUDR Plot Check Results Dashboard-2", with "The file" and "Changes Deforest Lens can make for you" collapsed | "Keep appropriate spacing around the tiles" |
| P6D-6 | Sources and method: option B, the cards with photographs, mockup "EUDR Plot Evidence Sources and Method-1" | "add prompts in the folder to generate pictures" |
| P6D-7 | The four invented pages are built, as to-dos | "we'll build those so add them as to-do's" |
| P6D-8 | A prompt for app names and a prompt for a logo kit go in the brief's folder | Asked for with P6D-7 |
| P6D-9 | The theme switch is Odyss's, copied | "The design and code should be exactly the same for odyss and this app", with only this app's palette |
| P6D-10 | The page layers are the mockups' warm ivory | "go with B" |
| P6D-11 | The two upper layers, raised and overlay, are neutral colours | "by making the raised and overlay surfaces neutral colors" |
| P6D-12 | Light mode's raised and overlay are `#EBEBE9` and `#E0E0DE`; dark mode's are `#2F2F2D` and `#3B3B39` | "A true neutral and dark neutral", from a drawn swatch sheet |
| P6D-13 | The accent moves from plum to aubergine: the focus border and the plot's outline | Picked in the question panel |
| P6D-14 | Text links take the accent colour | Picked over the recommended neutral. It widens P6D-2 |
| P6D-15 | Each generated source picture carries a caption saying it is an illustration | Picked in the question panel |
| P6D-16 | Plan 5's task 9 is struck; this plan's last task is the one review | Picked in the question panel |
| P6D-17 | About Deforest Lens: Claude drafts the words, the owner approves them | Picked in the question panel |
| P6D-18 | Next steps gives advice, with a line that it does not replace the reader's own legal responsibility | Picked over the recommended "how to use the app only" |
| P6D-19 | Settings is the mockup's list: which checks run, data versions, the analysis area, result toggles and a language | Picked over the recommended "only what exists" |
| P6D-20 | Country overview uses the red and green labels | "let's use the traffic light verdict" |
| P6D-21 | The ban on labels is lifted on every result, not on that page alone | Picked over the recommended "Country overview only" |
| P6D-22 | A country is red if the Hansen map records any tree-cover loss from 2021 on, and green if none | Picked in the question panel |
| P6D-23 | On a plot, the Hansen loss line sets red or green; JRC's 2020 forest line gets a grey tag with no colour, since forest in 2020 is neither good nor bad on its own | 2026-11-18, picked in the question panel |
| P6D-24 | A plot is red on any Hansen loss from 2021 on, with no minimum; the hectares sit beside the label | 2026-11-18, picked in the question panel |
| P6D-25 | Green only when the whole plot was read and shows no loss. Part of the plot outside the map, or the map unreachable, gives a grey "Part of the plot not covered" or "Not available" tag instead | 2026-11-18, picked in the question panel |
| P6D-26 | A plot's labels: red "Tree-cover loss since 2021: Hansen map", green "No tree-cover loss since 2021: Hansen map" | 2026-11-18, picked in the question panel |
| P6D-27 | A plot's JRC tag: "Forest at the end of 2020: JRC map" when any share is forest, "No forest at the end of 2020: JRC map" when none is and the whole plot was read, otherwise "Not available" | 2026-11-18, picked in the question panel |
| P6D-28 | A spot gets the same grey tag: "Forest at the end of 2020: JRC map" or "Not forest at the end of 2020: JRC map" | 2026-11-18, picked in the question panel |
| P6D-29 | The country result on the lookup page carries P6D-22's label too, so it and Country overview never disagree | 2026-11-18, picked in the question panel |
| P6D-30 | A country's labels use a plot's words (P6D-26); the source line already names Global Forest Watch's country figures. This replaces task 14's earlier "Tree-cover loss detected" | 2026-11-18, picked in the question panel |
| P6D-31 | A plot partly outside the Hansen map with loss on the part read is red, since the map saw loss | 2026-11-18, "Yes, red" |

P6D-3 reverses plan 5's Q3, plum into brown at a measured 11%. P6D-9 reverses plan 5's "adapted,
never copied whole" for this one component. P6D-10 to P6D-13 change the palette plan 5's Q1 to Q6
approved.

**P6D-21 reverses a project rule.** Until 2026-11-16 `CLAUDE.md` said no result shows a verdict,
risk label, grade, score, seal or badge, and the brief to ChatGPT said green is never a result
colour. The rule now reads: a result may carry a coloured label or a tick that says what one named
map shows, set by code from a written rule and naming its map. What was offered and accepted was
"coloured labels and ticks may appear on any result". Legal conclusions were not part of that
offer, so "compliant", "deforestation-free", "low risk", grades, scores and seals stay out. If the
owner meant those as well, that is a further decision.

## The shape

This section is here to say what the redesign is made of and why the parts fit. It concludes that
the work is one small colour change, a handful of shared pieces, and then one page at a time
built from those pieces.

**The mockup is a measurement, not a picture.** This is Odyss's rule, in
[`odyss-design.md`](../5-interface/odyss-design.md#how-the-design-work-was-done): a mockup gives
hierarchy and proportions. The tokens, sizes and words stay the app's. So each page task reads
its mockup for what sits where and what is loudest, then builds that from the six type sizes,
three control heights and four layers the app already has.

**What is never taken from a mockup.**

- **Colour on the furniture.** Headings are ink, a sentence under a title is body, an icon takes
  the colour of its words, and the current rail page is marked by a layer and a weight (P6D-1).
- **A label the app cannot back.** A tick or a coloured label is built only where code sets it
  from a written rule and it names its map (P6D-21). The mockups' green tick beside "Forest map
  finding" is built on that footing; a tick beside a claim, as on the About mockup, is not.
- **Words and numbers.** Every result sentence, label, figure and source line is the app's own.
  The mockups rewrote several and made up others.
- **A source list moved away from its figures.** Each result keeps its source line directly
  under it, even where the mockup gathers sources at the foot.

**Colour.** Five changes, each held by `scripts/contrast.test.mjs`.

- The main button runs `#4A2A55` into `#A44562` with white words. By arithmetic, white on the
  berry end is about 5.8 to 1; the test is the proof, not this line.
- The second-choice button takes a gradient border in place of its flat plum one, the way
  Odyss's `edge-gradient` does it: two backgrounds, one clipped to the padding and one to the
  border. The edge has its own two colours, since a thin line needs 3 to 1 against both the
  resting and the hover fill and a button's fill does not.
- Canvas and surface take the mockups' values, `#FAFAF7` and `#F4F1EA`. Raised and overlay
  become the neutral greys of P6D-12, in both themes. The owner chose them from flat drawn
  swatches, so the test's floors and a look on a real screen still have to confirm them.
- The accent becomes an aubergine, and links take it (P6D-13, P6D-14). Its exact shade is the
  one that reaches 4.5 to 1 as link text on every layer, lifted in dark mode.
- Results gain two colours, a green and a red, for labels and ticks. The red is not the error
  red, which keeps meaning "the app refused or failed". The written list of what each colour
  means grows by these two, and `scripts/result-colour.test.mjs` changes from "no colour on a
  result" to "only these two, and only on a label".

**Shared pieces, built once.** The picked layouts repeat five things. Each is built once in the
shared-style file and used by every page after it.

| Piece | Where the mockups use it | Built on |
|---|---|---|
| A tile: a titled block on the next layer | Every page | The existing layers and the 12-pixel corner |
| A fold: a tile whose body opens and shuts | File check, phone | The browser's `<details>` (L-N4), with its height animated as Odyss's `fold` does |
| A facts row: an icon, a label and a value | Sources and method, phone sheet | The icons file and the muted label style |
| A step strip: numbered steps with arrows | Sources and method, the new pages | A plain ordered list |
| A summary tile: a count with a short label | File check | The tile, with tabular digits |

**Libraries.** The owner asked how libraries could carry the mockups at the highest polish. The
answer, from the study plan 5 already did, is that the polish comes from the platform and none
of it needs a shipped package.

| Need | What carries it | Id in `libraries.md` |
|---|---|---|
| Sections that fold smoothly | `<details>` with `interpolate-size` | L-N4 |
| Things that arrive and leave with a move | `@starting-style` and `allow-discrete` | L-M3 |
| Page changes | React's `ViewTransition`, already in use | L-X1 |
| Notes, the account pop-up | The `popover` attribute, already in use | L-N2 |
| The phone drawer and result sheet | `<dialog>`, already in use | L-N1, L-D3 |
| About twenty new icons | Lucide's shapes copied into the one icons file, with its notice | L-I1 |
| The source photographs | The installed `next/image`, for sized, lazy pictures | not in the study |
| The map zoomed to the plot | The installed MapLibre's own fit-to-bounds | already a dependency |
| An accessibility pass on the hand-built pieces | `axe-core`, development only | plan 5's task 9 |
| A searchable country box, if Country overview keeps one | `@base-ui/react`, held in reserve | L-P1 |

Base UI is the only candidate that would ship, and only one unbuilt page could need it. It gets a
decision entry and the owner's yes before it is installed, as the project's rule asks.

**The theme switch.** Odyss's `ThemeToggle.tsx` is copied as it stands, with its styles and its
fold-open behaviour, and only the colour names are mapped to this app's (P6D-9). The app's
present switch already stores its choice the way Odyss's does, so nothing a visitor has stored
is lost.

**The photographs.** P6D-6 needs three pictures the project does not have. The owner makes them
with [`prompt-source-pictures.txt`](../5-interface/chatgpt-design-brief/prompt-source-pictures.txt).
Until they exist the page is built with the icon tile from the other mockup in their place, so
the page does not wait on a picture.

## The order

This section is here because several tasks change the same files. It concludes that colour and
the shared pieces land first, the existing pages next, and the invented pages last.

1. **Colour first**, because every later screenshot is judged in it, and a contrast failure
   found late would mean re-shooting every page.
2. **The theme switch and the shared pieces**, because each page task uses them.
3. **The pages that exist**, most used first: the lookup, the country result, the file check,
   sources and method, then the phone.
4. **Saved plots and sign-in** when plan 4 has built them. Their look is this plan's; their
   function is plan 4's and plan 5's task 6.
5. **The four new pages**, each after its words are approved.
6. **The name and the logo.** Use the [approved Deforest Lens kit](../../brand/final-brand-kit/index.html) for task 15.
7. **The review**, last, with before-and-after screenshots at 1440 and 390 wide in both themes.

## Deliberately not in this plan

This section is here so nobody builds these by reading a mockup. It concludes that each was
left out for a rule or for a missing decision, not for effort.

- **A legal conclusion on a result.** No "compliant", "deforestation-free" or "low risk", and no
  grade, score or seal.
- **The mockups' wording.** Words are approved in a file before a layout is built round them.
- **A setting that hides a source.** The Settings mockup has a switch for "Show EU source links
  in the results". Every number keeps its source line whatever is set.
- **The mockups' type.** They draw heavier, larger headings than the six sizes allow. The scale
  stays closed.
- **Motion beyond the four lengths.** A fold and a tile arrive on the lengths plan 5 set.
- **Sign-in and saved plots as features.** Plan 4 builds what they do.
- **A second loud button.** The phone sheet's "Check another location" is drawn filled beside
  the page's own main button. It is built as a second-choice button.

## Open questions

These are unsettled, and each blocks only the task that names it. Nine were asked on 2026-11-16;
the owner's answers are P6D-12 to P6D-22 above, and what they opened is below.

1. **The aubergine accent's exact shade,** in each theme. Task 1 proposes it from the contrast
   check, and the owner approves it on a real screen.
2. ~~**The result green and red,** and the wording of each label on a plot, a spot and a country
   result.~~ Settled by the owner on 2026-11-18, P6D-23 to P6D-31; task 17 builds it.
3. **"Any loss since 2020" will mark nearly every forested country red.** The owner chose it
   with that said. Whether the page is still useful that way is for the owner to judge once it
   is on a screen.
4. **Settings needs a plan of its own.** Choosing data versions changes results, a custom
   analysis area changes every figure, and a language means every sentence twice. Each is new
   function, not a restyle.
5. **Legal conclusions.** Kept out, as the note under the table says. The owner has not said so
   in as many words.

## Not read, not verified

- The mockups were grouped from reduced contact sheets; five were read at full size.
- The contrast figure above is arithmetic. The owner approved the built colours on 2026-11-16
  from screenshots of the final build in both themes, not on the live app.
- Odyss's `ThemeToggle.tsx` was counted, 307 lines, when this plan was written. Task 2 read it: it
  needs Odyss's `Tooltip.tsx` and `useExit.ts`, three glyphs and three style strings, all brought
  with it (redesign-questions.md, Q8 to Q10).
- The three comparison sheets the owner picked from were temporary files and are not kept.

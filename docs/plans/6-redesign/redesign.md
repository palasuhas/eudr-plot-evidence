# Plan 6: the redesign from the mockups

*Written 2026-11-16. Tasks: [`redesign-tasks.md`](redesign-tasks.md). Nothing here is repeated
there.*

**Purpose.** [Plan 5](../5-interface/interface.md) gave the app one workspace and a design system,
but its pages still read as flat stacks of similar text. The owner asked ChatGPT for a brand kit
and page mockups, and 40 images came back. This plan takes the layouts the owner picked from them
and builds them into the app, so a person finds the answer first, the detail second and the
controls where they expect them, without the app losing a rule it already keeps.

**Summary.**

- **The mockups give layout, never colour or words.** Their headings and icons are aubergine,
  some of their sentences are invented, and some show ticks on results. None of that is built.
- **Colour changes in three places only:** the main button's gradient becomes aubergine into
  berry, the second-choice button takes a gradient border, and the page layers move to the
  mockups' warm ivory with neutral grey upper layers.
- **No package ships to a visitor.** Every new piece is built on what the browser and the
  installed Next.js and React already have, as [`libraries.md`](../5-interface/libraries.md) found.
- **Four new pages are to-dos, each held by its words.** About, Next steps, Settings and Country
  overview are drawn in the mockups with content that is untrue, undecided or against a rule. Each
  waits for the owner's wording before it is built.
- **Not approved as a whole.** The owner's picks of 2026-11-16 are recorded below; the plan's
  order and its open questions are still the owner's to accept.

## What the owner decided

This section is here because every choice below was said in chat on 2026-11-16 and is written
nowhere else. It concludes that eleven points are settled and the rest are open questions.

| Id | Decision | In the owner's words, or how it was put |
|---|---|---|
| P6D-1 | Headings, icons and the rail stay neutral | "the aubergine is overused for headings and icons in the mockups"; "It should mostly be neutral" |
| P6D-2 | The accent is for the main button and the second-choice button only | "the accent color should be used only to draw attention of the user for primary button or the gradient border button as secondary" |
| P6D-3 | The main gradient is aubergine into berry | "The primary accent gradient should be aubergine to berry as shown in the mock ups": the brand kit's option F, `#4A2A55` into `#A44562` |
| P6D-4 | Country result: option C, mockup "EUDR Evidence Lookup for Côte d’Ivoire" | Picked from a sheet of three |
| P6D-5 | File check result: option C, mockup "EUDR Plot Check Results Dashboard-2", with "The file" and "Changes S3 can make for you" collapsed | "Keep appropriate spacing around the tiles" |
| P6D-6 | Sources and method: option B, the cards with photographs, mockup "EUDR Plot Evidence Sources and Method-1" | "add prompts in the folder to generate pictures" |
| P6D-7 | The four invented pages are built, as to-dos | "we'll build those so add them as to-do's" |
| P6D-8 | A prompt for app names and a prompt for a logo kit go in the brief's folder | Asked for with P6D-7 |
| P6D-9 | The theme switch is Odyss's, copied | "The design and code should be exactly the same for odyss and this app", with only this app's palette |
| P6D-10 | The page layers are the mockups' warm ivory | "go with B" |
| P6D-11 | The two upper layers, raised and overlay, are neutral colours | "by making the raised and overlay surfaces neutral colors" |

P6D-3 reverses plan 5's Q3, plum into brown at a measured 11%. P6D-9 reverses plan 5's "adapted,
never copied whole" for this one component. P6D-10 and P6D-11 change the palette plan 5's Q1 to Q6
approved.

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
- **A tick, a green banner or a coloured label on a result.** The mockups' "Forest map finding"
  banner with a green tick is a verdict mark. The sentence stays; the tick and the green do not.
- **Words and numbers.** Every result sentence, label, figure and source line is the app's own.
  The mockups rewrote several and made up others.
- **A source list moved away from its figures.** Each result keeps its source line directly
  under it, even where the mockup gathers sources at the foot.

**Colour.** Three changes, each held by `scripts/contrast.test.mjs`.

- The main button runs `#4A2A55` into `#A44562` with white words. By arithmetic, white on the
  berry end is about 5.8 to 1; the test is the proof, not this line.
- The second-choice button takes a gradient border in place of its flat plum one, the way
  Odyss's `edge-gradient` does it: two backgrounds, one clipped to the padding and one to the
  border. The edge has its own two colours, since a thin line needs 3 to 1 against both the
  resting and the hover fill and a button's fill does not.
- Canvas and surface take the mockups' values, `#FAFAF7` and `#F4F1EA`. Raised and overlay
  become neutral greys chosen so each still steps darker than the layer under it, by the floors
  the test already holds. The owner picks the two greys from a swatch page on a real screen.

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
6. **The name and the logo**, whenever the owner has run the two prompts and chosen.
7. **The review**, last, with before-and-after screenshots at 1440 and 390 wide in both themes.

## Deliberately not in this plan

This section is here so nobody builds these by reading a mockup. It concludes that each was
left out for a rule or for a missing decision, not for effort.

- **The mockups' tick marks and coloured result labels.** They are verdicts.
- **The mockups' wording.** Words are approved in a file before a layout is built round them.
- **A coloured link.** Links stay neutral and underlined unless the owner decides otherwise.
- **The mockups' type.** They draw heavier, larger headings than the six sizes allow. The scale
  stays closed.
- **Motion beyond the four lengths.** A fold and a tile arrive on the lengths plan 5 set.
- **Sign-in and saved plots as features.** Plan 4 builds what they do.
- **A second loud button.** The phone sheet's "Check another location" is drawn filled beside
  the page's own main button. It is built as a second-choice button.

## Open questions

These are unsettled, and each blocks only the task that names it.

1. **The two neutral greys** for raised and overlay, and whether dark mode's upper layers go
   neutral as well. The mockups show dark mode on the brand board only.
2. **Does the aubergine gradient change the accent itself?** The focus border and the plot's
   outline on the map use the plum accent, `#8B4757`. It may now sit oddly beside an aubergine
   button.
3. **Are generated pictures right for an evidence tool?** A made-up forest photograph beside a
   real data source could be taken for that source's own image. A caption saying it is an
   illustration would settle it; the project's label rule covers AI text and is silent on
   pictures.
4. **About S3: what is true?** The mockup calls S3 "an EU service", which it is not, and lists
   "key principles" nobody wrote.
5. **Next steps: may the app give advice?** So far it says what the maps show and stops.
6. **Settings: what is there to set?** The mockup offers data versions, a language and a PDF
   report. None exists.
7. **Country overview and the no-verdict rule.** The mockup labels countries "Tree-cover loss
   detected" in red and "No tree-cover loss detected" in green. That is a traffic light. The
   page needs a design that lists what each source says with no label.
8. **Link colour.** Odyss lets a link take the accent; P6D-2 as said does not.
9. **Plan 5's task 9**, the review of the interface, overlaps this plan's last task. One of them
   should be struck in favour of the other.

## Not read, not verified

- The mockups were grouped from reduced contact sheets; five were read at full size.
- No colour in this plan has been seen on a screen. The contrast figure above is arithmetic.
- Odyss's `ThemeToggle.tsx` was counted, 307 lines, and not read through. What it imports, and so
  what else must come with it, is not known.
- The three comparison sheets the owner picked from were temporary files and are not kept.

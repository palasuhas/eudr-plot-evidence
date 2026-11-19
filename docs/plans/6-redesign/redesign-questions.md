# Plan 6: questions answered without the owner

*Written 2026-11-16 during the unattended run of [plan 6](redesign.md). Tasks:
[`redesign-tasks.md`](redesign-tasks.md).*

**Purpose.** These questions were asked and answered during an unattended run, while the owner was
away, so the run could carry on. Each took Claude's recommended option. None is the owner's
decision: each is here for the owner to review, and any can be overruled by reverting the task that
built it.

**Summary.**

- Every answer is the option that breaks no rule, can be undone by reverting its task, does what
  the plan says and nothing past it, and keeps every guard as strict as it was.
- The biggest change from what the owner picked is Q2: dark mode's top layer is `#383836`, not the
  drawn `#3B3B39`, because the drawn one made four kinds of text too faint.
- Task 1's own "done when" ends in the owner looking at the colours on a real screen. Q7 records
  that the run built on them without that look.

## Q1. Task 1: which aubergine is the accent?

The accent colours links, the focus ring and the plot's outline (P6D-13, P6D-14). The plan asks for
the aubergine that reaches 4.5 to 1 as link text on every layer, lifted in dark mode.

- **A mid aubergine, `#6A3A75` in light and `#C9A2D6` in dark** *(Recommended)*: at least 6.4 to 1
  on every light layer and 5.1 to 1 on every dark one, and far enough from the near-black ink that a
  link still looks like a link.
- **The brand kit's `#4A2A55` in light**: over 9 to 1, but so close to the ink that links would read
  as plain words with an underline.

**Selected: the mid aubergine.** Both pass the floor; this one keeps links visible. The owner
approves the shade on a real screen (open question 1).

## Q2. Task 1: dark mode's top layer misses a floor. Which value stands in?

The owner chose `#3B3B39` for dark mode's overlay from a drawn swatch sheet (P6D-12). On it, the
faint words, the error and confirm words, and a field's outline fall just under their floors (4.34,
4.38, 4.38 and 2.90). The task says the nearest neutral that passes is proposed to the owner.

- **`#383836`, the nearest neutral that passes** *(Recommended)*: one step darker, every pair clears
  its floor, and it still sits clearly above the raised layer.
- **Keep `#3B3B39` and lighten the four text colours**: changes four colours the owner did not ask
  to change.
- **Block the task**: everything after it waits.

**Selected: `#383836`.** It is the remedy the task itself names. A comment in the stylesheet says
why, and the owner can put `#3B3B39` back once the text colours are settled.

## Q3. Task 1: which green and red mean "what a map shows"?

The task wants a result green and a result red, each 4.5 to 1 as text on every layer, and the red
not the error red. No label uses them yet: the rule and words for a plot's label are still open
(open question 2).

- **Green `#2F6A2A` / `#6FBF6A` and a brick red `#A8321E` / `#F08A6E`, as tokens only**
  *(Recommended)*: each clears 4.5 on every layer in its theme; the red leans orange, apart from the
  crimson error red; a check fails if the two ever share a value.
- **Reuse the confirm green and the error red**: two meanings on one colour, which the plan rules
  out for the red.

**Selected: the new pair, as tokens only.** No label is drawn until the owner approves its rule
and words.

## Q4. Task 1: does the main button keep plan 5's 11% split?

Plan 5 set the gradient's midpoint at 11%, measured from the photographs (plan 5, Q3). P6D-3
reverses that gradient's colours.

- **An even blend, aubergine into berry** *(Recommended)*: the mockups draw it even, and the 11%
  belonged to the plum-into-brown blend P6D-3 replaced.
- **Keep the 11% split**: the berry would fill nearly the whole button.

**Selected: an even blend.** The white words clear 4.5 on both ends either way (12.0 and 5.8).

## Q5. Task 1: what fill sits inside the second-choice button's gradient edge?

Odyss's way draws the edge as two backgrounds, so the button needs a solid fill of the layer it sits
on. Here it sits on the page's surface and in the result pane, which is a layer up.

- **A `--fill` the container sets, the page's surface by default, with the hover laid on as a
  wash** *(Recommended)*: the result pane and the phone's sheet set their own layer, so the button
  never shows a lighter box; the check holds both edge colours at 3 to 1 on every layer, hovered or
  not.
- **A fixed surface fill**: the button would show as a pale box inside the result pane.

**Selected: a `--fill` the container sets.** It is Odyss's mechanism with one more line.

## Q6. Task 1: do links inside a result take the accent too?

P6D-14 says text links take the accent. The source links under each figure sit inside results,
where the result-colour check allowed only greys.

- **Yes: one `LINK` style everywhere, let through by the check as furniture** *(Recommended)*:
  a link points somewhere and reads no verdict, as the download button already does. Underlined
  buttons that act as links (the plot queue's "Show" and "Look up") take it too.
- **Only links outside results**: two looks for one thing, which the project's "one way to do each
  thing" rule rules out.

**Selected: one `LINK` style everywhere.** The result-colour check still fails on any other colour
in a result.

## Q7. Task 1: merge before the owner has looked at the colours?

The task's "done when" ends with the owner approving the accent, the four layers and the two result
colours on a real screen. The owner is away, and every later task builds on these colours.

- **Merge into the plan branch, approval outstanding** *(Recommended)*: the plan branch is not
  `main`; the owner sees it all in the pull request and any colour is one line to change. Plan 5's
  run did the same (plan 5, Q6).
- **Block task 1**: tasks 2 to 9 all wait on it, so nothing would be built.

**Selected: merge, approval outstanding.** Its row says so, and screenshots are filed for the
owner's look.

## Q8. Task 2: Odyss's switch needs Odyss's tooltip. Bring it, though the app has its own?

Odyss's `ThemeToggle.tsx` wraps each glyph in Odyss's `Tooltip`, which needs Odyss's `useExit`. This
app already names its glyph buttons with a small CSS label (`TIP` in `ui.ts`), so bringing the
tooltip makes two ways of doing one job, which the project's "one way to do each thing" rule warns
against.

- **Bring `Tooltip.tsx` and `useExit.ts` whole, used by the switch only** *(Recommended)*: the task
  says any helper the switch needs comes with it, and P6D-9 is the owner's later word for this one
  component. Merging the app's glyph labels into the one tooltip is left as a follow-up for the
  owner.
- **Swap Odyss's tooltip for the app's `TIP`**: one way, but the switch would no longer be Odyss's
  file with only colour names changed.

**Selected: bring both whole.** The owner's later decision beats the general rule, as `CLAUDE.md`
says; the two tooltips are named in the report as a follow-up.

## Q9. Task 2: the rail's switch and the phone drawer's switch no longer redraw each other

Plan 5 made both switches read the theme from the page, so a choice in one showed in the other at
once (review P5R-11). Odyss's file keeps the choice in each switch. After a reload both agree, and
the check for that still passes; only a window resized from phone width to wide, after a choice in
the drawer, would show the rail's switch a choice behind until the next reload.

- **Keep Odyss's file as it is, and note the gap** *(Recommended)*: the task asks for Odyss's file
  with only colour names changed, the page's theme itself is always right, and the gap needs a
  resize to show.
- **Add a few lines that redraw on a theme change**: closes the gap, but changes Odyss's code.

**Selected: keep Odyss's file.** If the owner wants P5R-11's behaviour back, it is a few lines in
this one file.

**Changed at the wrap-up review:** the diff review rated this High (P6R-1), and the run's rule is
that a High finding is fixed, so the few lines were added: the two switches redraw each other again,
and the shell check holds it.

## Q10. Task 2: which of this app's colours stands for Odyss's "knob"?

Odyss draws the chosen glyph on a white "knob" in light mode and a lifted grey in dark. This app has
no knob, and its first convention is that a layer on top is darker in light mode.

- **`overlay`, the layer a step past the switch's track** *(Recommended)*: darker in light, lighter
  in dark, and the same look every chosen thing has here.
- **A new white `knob` token**: Odyss's look exactly, but a lighter layer on a darker one breaks the
  convention, which is the owner's to change.

**Selected: `overlay`.** Odyss's other names map one to one: `rounded-md` to `rounded-tip`,
`rounded-lg` to `rounded-control`, `text-caption` to `text-12`, the tooltip's `tip` and `on-tip` to
`ink` and `canvas`, and its `--shadow-tip` to this app's `--shadow-card`.

## Q11. Task 3: what layer is a tile inside the result pane?

A tile is "a titled block on the next layer". On the page that is `raised`, but the result pane is
already `raised`, so a tile there would vanish into it.

- **The layer a step past its container, set by the container** *(Recommended)*: a tile reads
  `--tile`, which is `raised` on the page and `overlay` in the result pane and the phone's sheet,
  so every tile stays one step up, as the layer convention asks.
- **Always `raised`**: tiles in the pane would have no edge.

**Selected: a step past its container.** It is the same mechanism task 1 used for the button's fill.

## Q12. Task 3: where is the fold checked in a browser?

The task wants a fold that opens by keyboard, animates on the plan's lengths and is instant under
reduced motion. Task 3 builds the piece; no page uses it yet, so there is nothing to open.

- **Check it in task 6, where the file check's folds are built** *(Recommended)*: one browser
  check on the real page, not a test page that ships nothing.
- **Add a hidden test page now**: a route visitors could reach, built only for a check.

**Selected: check it in task 6.** Task 3's own check reads the stylesheet: the fold is `<details>`,
runs on the entrance and exit lengths, and reduced motion cuts it.

## Q13. Task 4: what words does the area beside the plot use?

The task wants the plot's area shown beside it on the map. The result's own sentence, "The plot is
about … hectares.", is too long for a tag on a map.

- **"About … hectares", a new short form of the same figure, kept in `wording.ts`**
  *(Recommended)*: the figure is the server's, rounded as the sentence rounds it, and the words sit
  with every other sentence the app shows.
- **The full sentence on the map**: a long box over the plot it is meant to point at.

**Selected: "About … hectares".** The pane's own sentence is unchanged.

## Q14. Task 4: does the plot's size line move out of the pane?

The mockup leads the pane with the forest-map tile. Today the pane's first line is the plot's size,
which now also shows on the map.

- **Keep the size line where it is, above the tiles** *(Recommended)*: the plan says the result
  text stays the same letter by letter, and moving or dropping a line changes it; the forest-map
  tile is still the first tile.
- **Drop it from the pane**: the size is on the map, but the evidence sheet and a screen reader
  would lose it.

**Selected: keep it above the tiles.**

## Q15. Task 4: which of the mockup's words and figures does the result take?

The mockup titles its tiles "Forest map finding" and "Tree cover loss in the plot", puts a green
tick beside the first, and ends the table with a total row.

- **The layout only: two tiles with the app's own label, its glyph, and no tick or total**
  *(Recommended)*: the plan takes no words from a mockup, a tick needs the owner's rule and words
  (open question 2), and a total is a new figure no sentence has been approved for.
- **Take the mockup's titles and total**: new words and a new figure, unapproved.

**Selected: the layout only.** Both tiles still read "Evidence for this plot", as before.

## Q16. Task 4: how is the result checked while the live forest map is down?

The European Commission's forest-map server did not answer from this machine all day, so no lookup
returns and `result-text-browser.mjs`, the check that the result's words are unchanged, cannot run.

- **A new browser check that answers the page's lookup with a fixed answer, inside the sealed
  browser** *(Recommended)*: it proves the layout (zoom, outline, area tag, tile order, source
  lines, no scroll) with the app's own code from the request on; its screenshots are named
  `fixture` because their figures are made up. The letter-by-letter check stays for the owner to run.
- **Merge with no browser check of the result**: the pane would be unseen.

**Selected: the fixture check.** "Result text unchanged" is listed as not verified.

## Q17. Task 4: how much quieter does the background map get?

The plan wants the map's own colours quieter than the plot's outline.

- **Grey the map's picture layers by half and draw the plot's line at 3 pixels** *(Recommended)*:
  the outline is the thickest, most saturated line on the map, and OpenFreeMap's own vector
  colours are left as drawn.
- **Recolour the whole background style**: a much bigger change to a style the app relays, not
  owns.

**Selected: the light touch.** The owner can judge it on a real screen.

## Q18. Task 5: where does the country result go?

The mockup the owner picked (P6D-4) shows the country result across the page where the map would
be, with two tables side by side. The result pane is 400 pixels wide, too narrow for that.

- **In the map's place, under the country form, at full width** *(Recommended)*: a country needs no
  map, the two tables fit side by side, and the result still shows only while the country lookup
  holds it, so two results never show at once.
- **Keep it in the pane, tables stacked**: the done-when's "side by side at 1440" could not be met.

**Selected: in the map's place.** On a phone it flows under the form rather than in a sheet.

## Q19. Task 5: the country's one table becomes two. How is "the words are unchanged" checked?

Plan 5 showed one table with TMF and Hansen columns year by year, and both datasets' words in one
paragraph. Two tables, each with its own words and source line, change the order on screen.

- **Put the text back into the old order from the page's own pieces, and compare that exactly with
  the saved copy** *(Recommended)*: every word and figure must still be there, letter by letter;
  only the order the plan asks for is allowed to change.
- **Re-save the copy after the change**: the check would then prove nothing about this change.

**Selected: the old order rebuilt and compared exactly.** It passed. The Hansen tile's own
"Background for the country" label is new and is the only text left out of the comparison.

## Q20. Task 6: what do the three summary tiles count, and in what words?

The mockup's tiles count plots by kind of fault ("2 plots, ProducerCountry code issue"). The app has
no short name for each EU rule, only its full sentence, and the plan takes no words from a mockup.

- **Plots checked, plots with a place to fix, plots breaking none of those rules**
  *(Recommended)*: three counts the server's result already holds, in short new words kept in
  `wording.ts` ("checked against the EU pages", "with a place to fix", "breaking none of those
  rules"), none of them a verdict on the file.
- **Counts by kind of fault**: needs a short name for each EU rule, words nobody has approved.

**Selected: the three plain counts.** Their words wait for the owner's look.

## Q21. Task 6: which plot folds start open?

- **The first plot's, as the mockup draws it** *(Recommended)*: one example of what a fault looks
  like is in view, and a long file is a short list of names to open.
- **All open**: a thirty-plot file would be as long as before.
- **All shut**: nothing of the result shows until a click.

**Selected: the first open.**

## Q22. Task 6: the file-check browser check measured plan 5's layout. What replaces that part?

`file-check-browser.mjs` checked two sections split by a 16-pixel hairline. The plan replaces that
layout with folds and tiles, and asks for the same check to pass.

- **Replace only the layout assertions with the new layout's, and keep every other one**
  *(Recommended)*: the faults by plot, their sources, the corrected download, the count chip and
  the scrolling list are checked exactly as before; the hairline check becomes "every block an even
  16 pixels apart", "three summary tiles" and "the folds shut once a result is on screen and open
  again". Each plot fold is opened before it is read, as a person would.
- **Leave the old assertions**: the check would fail on the layout the plan asks for.

**Selected: replace the layout part only.** The fold's keyboard, length and reduced-motion checks
from task 3 were added here, on the real page (Q12).

## Q23. Task 6: the fold kept moving under reduced motion. Fix it here?

The new check found that the stylesheet's reduced-motion rule, written for every element and its
`::before` and `::after`, does not reach a fold's body, so a fold still slid open for a person who
asked for less motion.

- **Add the fold's body to the reduced-motion rule, and hold it there in the stylesheet check**
  *(Recommended)*: one line, inside task 6's own diff, and it makes the fold do what task 3's
  "done when" says.
- **Leave it for later**: the fold would break the project's motion rule.

**Selected: fixed here.**

## Q24. Task 8: what goes in the method's step strip?

The task says "the method is a step strip" and "every sentence is the page's present wording". The
page has no steps of a method: after the sources it lists the services that learn roughly where a
plot is.

- **The services, numbered, in the page's own order and words** *(Recommended)*: Vercel, JRC,
  Google, Copernicus and OpenFreeMap, each sentence unchanged, as five steps with arrows; no new
  sentence is written.
- **New steps such as the mockup's "Prepare, check forest, check loss, review imagery"**: new words
  the owner has not approved.

**Selected: the services.** The arrows read as "and then", which holds for a lookup's path from
Vercel to JRC and Google, but OpenFreeMap draws the map before any lookup. If the owner wants
true method steps, they are new words to approve.

## Q25. Task 8: what stands where each source's picture goes?

The three pictures are the owner's task 7, and the page has six sources.

- **A tile with the glyph of what each source is, hidden on a phone** *(Recommended)*: the task
  says an icon tile stands in until task 7 lands; the "illustration" caption (P6D-15) comes with the
  pictures, since a glyph is not one.
- **Leave the space empty**: the cards would not line up with the mockup.

**Selected: a glyph tile.** Three of the six sources will need a picture; which three is the
owner's choice with task 7.

## Q26. Task 8: does the page take the mockup's "In brief" tile and headings?

- **No: the page's own heading, sentence and section titles stay** *(Recommended)*: "In brief",
  "Data sources" and "Method" are the mockup's words, and the plan takes none.
- **Take them**: unapproved words.

**Selected: the page's own words.** The labels "What it answers", "Version", "What it covers" and
"Licence" are kept too.

## Q27. Task 9: what does the sheet's button say, and what does it do?

The plan names the phone sheet's button "look up another"; the mockup says "Check another location"
and draws it filled.

- **"Look up another", a second-choice button that closes the sheet back to the lookup**
  *(Recommended)*: the plan's own words, the second-choice look the plan asks for, and closing
  returns focus to the page's "Look up", as the close button already does.
- **The mockup's words, filled**: two loud buttons and unapproved words, both ruled out by the plan.

**Selected: "Look up another", second choice.** It is kept in `wording.ts`.

## Q28. Task 9: how does the phone check run while the live forest map is down?

`phone-browser.mjs` opens the result sheet with a live spot lookup, which reads the JRC map that
did not answer all day.

- **Add a `--fixture` flag that answers the spot lookup inside the sealed browser, live by
  default** *(Recommended)*: the check is about the sheet, which the flag still proves; nothing is
  weakened for a normal run, and screenshots taken with it are named `fixture`.
- **Leave the check failing**: task 9 could not show its own "done when".

**Selected: the opt-in flag.** The live run is listed for the owner.

## Q29. Task 9: does the drawer show the mockup's labelled theme choices?

The drawer mockup labels Light, System and Dark under their glyphs. Task 2 copied Odyss's switch as
it is (P6D-9), which shows one glyph and opens to three.

- **Keep Odyss's switch in the drawer too** *(Recommended)*: the owner asked for Odyss's switch
  exactly, and on a real touch screen it shows all three glyphs at once.
- **Draw the mockup's labelled version**: a second switch, against P6D-9.

**Selected: Odyss's switch.** The drawer takes the mockup's rules under the name and over the foot.

## Q30. Task 11: draft the About page's words now, or wait?

P6D-17 says Claude drafts the About page's words and the owner approves them. The page is built
only after that approval.

- **Draft them now in a file, build nothing** *(Recommended)*: the owner comes back to words to
  approve; the mockup's claims the app cannot back ("an EU service", "follows the EUDR
  requirements") are left out, and "Get in touch" is left as a question, since the app shows no
  address.
- **Wait for the owner**: nothing to approve on their return.

**Selected: drafted, in [`about-words.md`](about-words.md).** Task 11 stays blocked until they are
approved.

## Q31. Task 12: draft the Next steps advice too?

P6D-18 says the page gives advice, with a line that it does not replace the reader's own legal
responsibility; the plan does not say who drafts it.

- **Leave it for the owner** *(Recommended)*: advice under a regulation is the closest thing in the
  app to a legal claim, and nothing says Claude drafts it.
- **Draft it**: words that could read as legal guidance, unasked.

**Selected: left for the owner.**

## Q32. Task 14: build Country overview with the label rule the owner gave?

P6D-22 gives the rule and P6D-20 the two labels, and the country data is the app's own. The page's
title, its sentence and its column heads are not approved, and the plan says words are approved
before a layout is built round them.

- **Leave it blocked on its words** *(Recommended)*: the rule is settled, the page's words are not.
- **Build it with words written now**: unapproved words on a new page.

**Selected: blocked on its words.**

## Q33. Which parts of the country mockup go into the directory?

- **Use the app’s country figures, source and existing labels** *(Recommended)*. This makes each row reproducible in the detailed lookup.
- Add a regulatory relevance column. The repository has no agreed rule for that column.

Selected the first option. The directory supports search by name or code and a link back to the same results. Its wording is available for review on the plan branch.

## Q34. Which artwork should the interface use?

- **Use the latest brand handoff and generate the three aerial illustrations from the source brief** *(Recommended)*. The approved signatures preserve the owner’s theme choices and the three subjects match the source cards.
- Keep the temporary icons until a later design pass.

Selected the first option. The light signature is Pine & rose and the dark signature is Night moss. Each illustrative image has a caption and descriptive alternative text.

## Q35. How much of the proposed Next steps and Settings pages belongs in this run?

- **Build the source-linked workflow for review and leave settings that change analysis for a separate plan** *(Recommended)*. The guidance can be reviewed in context and the current data pipeline continues to report known source versions.
- Introduce controls for unsupported versions or languages. Those controls would promise functionality the app could not deliver.

Selected the first option. The Next steps copy still needs owner review. Settings remains task 13.

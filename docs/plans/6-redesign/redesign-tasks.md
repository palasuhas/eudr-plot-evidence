# Plan 6: the redesign from the mockups, tasks

*Written 2026-11-16 and revised the same day with the owner's answers. Plan: [`redesign.md`](redesign.md). The argument for every choice below is
there.*

**Purpose.** These are the steps from plan 5's pages to the layouts the owner picked from the
ChatGPT mockups, each checked for contrast, for unchanged words and on a phone.

**Summary.** An unattended run on 2026-11-16 built tasks 1 to 6, 8 and 9 on `plan/redesign`, merged
into `main` by PR #6 at `5f5f916` the same evening, after the owner's review; its answered questions are in [`redesign-questions.md`](redesign-questions.md).
Before that run: tasks 1 to 9 could be built. Task 10 waits for plan 4. Tasks
11, 12 and 14 each wait for words the owner approves, task 13 for a plan of its own, and tasks 7
and 15 hold steps only the owner can do. This plan's task 16 is the one review of the interface:
plan 5's task 9 is struck in its favour (P6D-16).

**Branches.** `plan/redesign` off `main`. Each task is `task/redesign/<n>-<slug>` off the plan
branch, merged back when its *done when* line is true. At the start of each task, `main` is
merged into the plan branch.

**The mockups** are in
[`../5-interface/chatgpt-design-brief/Chatgpt output/`](../5-interface/chatgpt-design-brief/).
Each task names its file. A mockup gives the layout only: no colour, word or number is copied
from one.

**Every page task also holds these.** `scripts/contrast.test.mjs` and
`scripts/result-colour.test.mjs` pass. The page's result text is unchanged, letter by letter, by
`scripts/result-text-browser.mjs` or the page's own browser check. The window does not scroll at
1440 by 900 and nothing scrolls sideways at 390. Before and after screenshots at 1440 and 390, in
both themes, from a fresh production build, are filed in `screenshots/` here with their commit.

## Progress

| # | Task | Status | Not verified |
| --- | --- | --- | --- |
| 1 | Colour: gradient, edge, accent, layers and the two result colours | done, merged into main (PR #6); colours approved by the owner | a real screen; a person |
| 2 | The theme switch from Odyss | Upper-right placement in PR #15 | A physical touch screen and screen reader |
| 3 | The shared pieces | done, merged into main (PR #6) | not seen on a page until tasks 4 to 9 |
| 4 | The lookup page | done, merged into main (PR #6) | result words letter by letter (the server was down) |
| 5 | The country result | done, merged into main (PR #6) | a country with no figures; a screen reader |
| 6 | The file check result | done, merged into main (PR #6) | a screen reader on the folds |
| 7 | The three source pictures | Built in PR #15 | Owner review of the selected illustrations |
| 8 | Sources and method | done, merged into main (PR #6); illustrations added in PR #15 | widths 768 to 1024; a screen reader |
| 9 | The phone | done, merged into main (PR #6) | a real phone; dark mode at 390 |
| 10 | Saved plots and sign-in | Local account and saved-plot journey verified in PR #15 | Physical devices and assistive technology |
| 11 | To-do: About Deforest Lens | done, merged (PR #12, `9c269b4`) | a person reading it; a screen reader; see *Progress notes* |
| 12 | Next steps | Built for copy review in PR #15 | Owner approval of the guidance |
| 13 | Analysis and language settings | blocked: a plan of its own, and open question 4 | — |
| 14 | Country overview | Built in PR #15 | Owner review of the directory and wording |
| 15 | The name and logo | Integrated in PR #15 | Public social-card rendering after release |
| 16 | The review | Public pages and local account journey verified in PR #15 | Physical devices, screen readers and deployed social preview |
| 17 | The result labels | done, merged (PR #12, `9c269b4`) | a green label, a real screen, a person; see *Progress notes* |

## Progress notes

### Guided workspace, 19 November 2026

The owner chose Guided workspace after trying two desktop layouts. The five lookup methods have labeled icons above the map. Clicking adds corners, Undo corner revises the boundary, and Finish boundary becomes available after three corners. Clicking the first corner also closes the boundary. The footer then offers Look up. Pan map and wheel zoom keep the finished boundary in view while the user explores.

Local production-build checks exercised both ways to finish, undo after closing, drag to pan, wheel zoom, a live forest lookup and focus after closing its result. The toolbar fit at 320, 390, 694, 900 and 1440 CSS pixels. Physical devices, manual screen-reader use and the deployed workflow still need verification.

On the PR #18 production build at `0395e8c`, a sealed browser signed up on the database labeled `local`. Hovering over the expanded account link showed the full email address. At a 900px viewport with coarse-pointer emulation, every collapsed sidebar link and button measured at least 44px on each axis. The icon labeled Sign out ended the session from the collapsed sidebar. The browser then tested an incorrect password and a successful sign-in. The check deleted the temporary account.

The final integrated source at `dee2047` passed CI and both sealed Chrome suites against a cold production build. Escape restored the previous boundary, Enter finished a draft, and two consecutive vertex edits changed the submitted coordinates. Collapsing the sidebar gave the map 168 px more width. The phone layout retained the compact heading and inset map. GitHub merged this source at `91cefa9`. Production verification covered the deployment status and public health endpoint. Physical devices, manual screen-reader use and the full interaction flow on production were not tested.

### Compact drawing controls and account verification, 19 November 2026

At narrow widths the drawing toolbar groups the outline, circle and reshape icons beside Clear drawing, drawing help and the labeled Look up action. Wider workspaces show the tool names. Hover and keyboard focus reveal labels that stay within the viewport. The account popup keeps its photograph on the left, including on phones. [Responsive review screenshots](screenshots/compact-controls/) show the toolbar and popup.

A browser created a temporary account on the database branch labeled `local`, looked up a 300 m circle, saved it, signed out and opened the saved link. The signed-out page asked for sign-in. After an incorrect password was rejected, the correct password restored access. Searching My plots by name returned the same plot ID and dated result ID. The check removed its temporary account and records. A separate browser check confirmed that Back after sign-out showed the signed-out page, including across full page loads.

### Account popup and workspace footer, 19 November 2026

Sign-in and registration share the illustrated popup. A visitor can switch between forms and dismiss the popup to return to an unfinished search. A direct sign-in link closes to the lookup. The theme switch stays in the upper-right corner. The compact footer keeps the privacy policy within reach as the content scrolls.

The desktop country directory scrolls its results while keeping search, column headings and pagination visible. On smaller screens and short windows the app uses a single reading pane. The lookup reserves space for the map above the footer. [Desktop and phone screenshots](screenshots/account-and-footer/) show build `d6b7a76` in both themes.

Browser checks covered dismissal, keyboard focus restoration, dark and light themes, mobile navigation, a point lookup and printing a real plot result on A4 and US Letter. The sign-in dialog passed the automated accessibility checks at 320, 390 and 1440 pixels. Verification used a signed-out browser. Real account creation, physical phones and screen readers remain for review.

### Second layout review, 19 November 2026

Three reviewers independently compared the working app with the selected mockups, Odyss’s implementation, and phone layouts. The lookup now has a larger heading, five equally sized mode choices, a muted basemap and a reading pane sized alongside the map. Measurement labels sit above the centre of the plotted bounds. The grouped rail, file checker, country directory, source cards, guidance pages and account forms use the selected light and dark brand assets and button treatments. The directory uses the EU classification already shown in the country lookup, with its source linked.

[Second-pass screenshots](screenshots/layout-review/) include a plot result with fixture data and a real country result. The prior design is in [the first-pass screenshots](screenshots/interface-polish/).

The production build, lint and 230 tests passed. Thirteen signed-out routes were checked at 1440 and 390 pixels in both themes. None overflowed horizontally and axe reported no WCAG A/AA violations in those checks. Browser checks covered plot and country results, the CSV and GeoJSON file flows, the phone result sheet, keyboard navigation and reduced motion. The sample evidence sheet prints on one A4 page and one US Letter page. Signed-in end-to-end flows and physical-device usability were outside this review.

### Interface autorun, 19 November 2026

The review build is on `plan/interface-polish`, based on main at `20147f2`. The build pictured here is `653dbe1`. The parallel branding chat supplied the current Deforest Lens artwork for both themes. This branch contains the app assets. The original design kit is managed in the shared checkout.

- Task 7 uses three 4:3 aerial illustrations generated with OpenAI ImageGen on 19 November 2026. Their subjects follow the repository brief. Each card identifies the picture as an illustration.
- Task 12 gives a four-step workflow with direct EU sources. Its text is ready for owner review before release.
- Task 14 searches 249 country and territory entries. Each row opens the existing country findings and preserves the search and page on return. All classifications use the shared result function. A workbook check found that China, India and Pakistan each have several rows at 30% canopy. Their annual figures now total those rows. Tests check all three against the 2025 workbook.
- Task 15 applies the light Pine & rose and dark Night moss signatures in the desktop rail and phone header. The home-screen icon, favicon and social preview use the supplied kit.
- Task 16 tested thirteen signed-out page paths at 1440 × 900 and 390 × 844 in both themes. Axe reported zero WCAG A/AA violations in those 52 checks. No viewport overflowed horizontally. A keyboard check covered the skip link, rail and theme switch. The production build, TypeScript, lint and 230 automated tests passed. Physical devices, assistive technology, signed-in workflows and LinkedIn’s rendering of a deployed link remain for review.
- The final screenshots are under [screenshots/interface-polish](screenshots/interface-polish/). The prior interface screenshots are in the parent folder. This run did not recapture every historical state before editing.
- Task 13 still needs its own approved functional plan. The current app has one release of each dataset. Supporting other releases, analysis boundaries and languages needs decisions about the underlying data and complete translated results.

### PR 15 review

Signing in from the account popup returns to the open workspace. The browser check confirmed that the filtered country URL and an unfinished search both survive sign-in, and that the rail shows the signed-in account. The directory names the EU regulation and labels its classifications as background. When Hansen has no country figures, the badge names the missing dataset.

### Task 1: Colour: gradient, edge, accent, layers and the two result colours

- **Status:** done, merged into main by PR #6 (`5f5f916`)
- **Landed:** 2026-11-16
- **Not verified:** **The owner approved the colours on 2026-11-16 in the PR review**, from screenshots of the final build in both themes and a swatch card of every layer, the accent, both buttons and the two result colours, not on the live app (Q7), the dark overlay `#383836` included. Q1 to Q7 answered without the owner. Dark overlay is `#383836`, not the drawn `#3B3B39`, which missed four floors (Q2). The result green and red exist as tokens only: no label is drawn, as a plot's rule and words are open (Q3). `scripts/contrast.test.mjs` holds every new pair and failed on a planted edge colour; `scripts/accent-use.test.mjs` (new) fails on a planted accent heading, icon and rail row; `scripts/result-colour.test.mjs` fails on a planted third colour in a label and on the result red outside one. In a sealed headless Chrome on a local production build: `shell-browser.mjs` and `file-check-browser.mjs` pass. **`result-text-browser.mjs` and `phone-browser.mjs` time out** waiting for a lookup: the JRC forest-map server did not answer a plain byte request within 30 seconds from this machine that day, so no lookup ran; task 1 changes no server code. Screenshots: before, plan 5's [home light](../5-interface/screenshots/task-4-home-light-1440.png) and [faults](../5-interface/screenshots/task-5-thirty-faults-light-1440.png); after, [home light](screenshots/task-1-home-light-1440.png), [home dark](screenshots/task-1-home-dark-1440.png), [faults light](screenshots/task-1-check-faults-light-1440.png), [check dark](screenshots/task-1-check-dark-1440.png). Not tried: a real screen, a person looking, the colours at 390 wide in dark mode, the plot outline drawn on the map in the new accent.

### Task 2: The theme switch from Odyss

- **Status:** done, merged into main by PR #6 (`5f5f916`)
- **Landed:** 2026-11-16
- **Not verified:** Q8 to Q10 answered without the owner; the wrap-up review restored the switches redrawing each other (P6R-1). `ThemeToggle.tsx` is Odyss's at `9711aa9`, with its `Tooltip.tsx` and `useExit.ts` (Q8) and three glyphs, read from GitHub; changed: colour, size and corner names (Q10), the storage key kept `eudr:theme` so a stored choice still applies, and three comment pointers into Odyss's docs written as plain names so this repo's link check reads them. **The rail's and the drawer's switches no longer redraw each other live** (Q9); after a reload they agree, and the check for that passes. The app now has two tooltips, Odyss's for the switch and its own `TIP` for glyph buttons (Q8). In a sealed headless Chrome on a local production build: `shell-browser.mjs` passes, with a new step that reaches all three glyphs by Tab and applies one by Enter, and its "Dark survives a reload, applied before the body was drawn" step (no flash); `motion-browser.mjs` passes, the theme crossfading over 480. Both checks now find a theme by its name (`aria-label`), not its words, since the glyphs have none. Screenshots: before, [task 1 home](screenshots/task-1-home-light-1440.png); after, [home light](screenshots/task-2-home-light-1440.png), [home dark](screenshots/task-2-home-dark-1440.png). Not tried: the switch's slide watched by a person, a touch screen, a screen reader, the phone drawer's switch opening by tap.

### Task 3: The shared pieces

- **Status:** done, merged into main by PR #6 (`5f5f916`)
- **Landed:** 2026-11-16
- **Not verified:** Q11 and Q12 answered without the owner. `ui.ts` holds TILES, TILE, FOLD, FACTS, STEPS and SUMMARY_TILE, each on `--tile`, a step past its container (Q11); `globals.css` holds the fold's height animation and the step strip's arrows. `icons.tsx` gains sixteen glyphs from Lucide 0.460.0 with its full ISC notice; whether they are every glyph tasks 4 to 9 need is known only as those tasks are built. `scripts/shared-pieces.test.mjs` (new) holds the pieces to the plan and fails on a planted tile in a tile; `motion.test.mjs` passes with no fifth length. The `region` helper moved to `scripts/jsx-region.mjs` so two checks share it. Also fixed here: an Odyss doc pointer in task 2's `Tooltip.tsx` that the link check reads only once the file is tracked, so `plan/redesign` failed `npm test` between the two merges. **No piece is on a page yet, so none was seen in a browser**: the fold's keyboard, height and reduced-motion behaviour is checked in task 6 (Q12). The build compiled the fold, arrow and tile rules.

### Task 4: The lookup page

- **Status:** done, merged into main by PR #6 (`5f5f916`)
- **Landed:** 2026-11-16
- **Not verified:** Q13 to Q17 answered without the owner. **The head is lower:** the map starts 199 pixels down at 1440 under Draw, from 244 before (Circle 267 to 222, File 282 to 238, Spot 267 to 222; at 390, Draw 450 to 428), measured by `scripts/lookup-head-browser.mjs` (new), which fails past 210. The tools carry Lucide glyphs with upright rules between them, the map is inset as a panel, and so is the result pane. After a lookup the map zooms to the plot, outlines it at 3 pixels and pins "About … hectares" above it, for a circle given by numbers too, which plan 5 left undrawn. The pane leads with the forest-map tile, then the yearly table, each with its source line inside it. No tick or coloured label (open question 2; Q15). **Every result was checked with a made-up answer, not a live lookup** (Q16): `scripts/plot-pane-browser.mjs` (new) answers the page's request inside the sealed browser and checks zoom, area tag, tile order, source lines, no window scroll at 1440 by 900 and no sideways scroll at 390, in both themes. **Not verified: the result's words letter by letter** (`result-text-browser.mjs` needs the JRC forest-map server, which did not answer all day), the evidence sheet printed from the new tiles, a spot's result, a file's pick-one list, a drawn shape by hand, how quiet the map looks on a real screen (Q17). `shell-browser.mjs` passes. Screenshots: before, [task 1 home](screenshots/task-1-home-light-1440.png) and plan 5's [home with result](../5-interface/screenshots/task-4-home-light-1440.png); after, [head](screenshots/task-4-head-dark-1440.png), result with made-up figures [light](screenshots/task-4-result-fixture-light-1440.png), [dark](screenshots/task-4-result-fixture-dark-1440.png), [phone light](screenshots/task-4-result-fixture-light-390.png), [phone dark](screenshots/task-4-result-fixture-dark-390.png).

### Task 5: The country result

- **Status:** done, merged into main by PR #6 (`5f5f916`)
- **Landed:** 2026-11-16
- **Not verified:** Q18 and Q19 answered without the owner. The country result now takes the map's place at full width (Q18): the background in its own tile, then one tile per dataset, side by side from 1024 wide and stacked below, each with its table and its source line under it, figures right-aligned. `result-text-browser.mjs --only=country` passes: the country's words and figures, put back into the old one-table order, match the saved copy exactly (Q19); the new `--only` flag runs one case, since the plot and spot cases need the JRC server, down all day. `scripts/country-browser.mjs` (new) passes in a sealed headless Chrome on a local production build: side by side at 1440 with the window still, stacked at 390 with no sideways scroll, both themes, each table sourced. `plot-pane-browser.mjs` still passes with the shared table style. No label on the country (open question 2). Screenshots: before, plan 5's result was in the pane (no country screenshot was kept); after, [light](screenshots/task-5-country-light-1440.png), [dark](screenshots/task-5-country-dark-1440.png), [phone light](screenshots/task-5-country-light-390.png), [phone dark](screenshots/task-5-country-dark-390.png). Not tried: a country with no TMF or no Hansen figures, a screen reader hearing the result arrive outside the pane, a person.

### Task 6: The file check result

- **Status:** done, merged into main by PR #6 (`5f5f916`)
- **Landed:** 2026-11-16
- **Not verified:** Q20 to Q23 answered without the owner. "The file" is a fold, open before a check and shut once a result is on screen; the result has the count chip with its glyph, three summary tiles (new words, Q20), one fold per plot with a fault, the first open (Q21), each fault beside its EU source, and the corrections as a fold, shut once the result arrives; each fold opens again. The page now runs the full width beside the rail. `file-check-browser.mjs` passes in a sealed headless Chrome on a local production build, with its layout part replaced (Q22): faults by plot with sources, the corrected download holding only the ticked change, the chip, the scrolling list, every block an even 16 pixels apart, three tiles, the folds shut and reopened, and the fold opening by Enter over 240 and shutting over 160. **It found the fold still moving under reduced motion**, fixed in the stylesheet and held by `shared-pieces.test.mjs` (Q23). The window does not scroll at 1440 by 900 and nothing scrolls sideways at 390. Screenshots: before, plan 5's [thirty faults](../5-interface/screenshots/task-5-thirty-faults-light-1440.png); after, [light](screenshots/task-6-check-light-1440.png), [dark](screenshots/task-6-check-dark-1440.png), [phone light](screenshots/task-6-check-light-390.png), [phone dark](screenshots/task-6-check-dark-390.png), [thirty faults](screenshots/task-6-thirty-faults-light-1280.png). Not tried: a screen reader on the folds, a fault with a very long "where" line, the CSV column picker inside the fold watched by a person.

### Task 8: Sources and method

- **Status:** done, merged into main by PR #6 (`5f5f916`); the illustrations added on plan/interface-polish
- **Landed:** 2026-11-16
- **Not verified:** Q24 to Q26 answered without the owner. Each source is a card: a glyph tile where its picture goes (Q25), its label, its name as a link, what it answers, and a facts row of version, coverage and licence; the services that learn roughly where a plot is are a numbered step strip with arrows (Q24). Every sentence is the page's wording from before; the mockup's "In brief" and headings are not taken (Q26). `method.test.mjs` and `shell-browser.mjs` pass. A scratch screenshot pass in the project's sealed headless Chrome found the page scrolling sideways at 390, from a version with no space to break at; fixed, and it no longer does; the window does not scroll at 1440 by 900. **No illustration caption yet**, since no picture is on the page (P6D-15 waits for task 7). Screenshots: before, plan 5's [method](../5-interface/screenshots/task-3-method-light-1440.png); after, [light](screenshots/task-8-method-light-1440.png), [dark](screenshots/task-8-method-dark-1440.png), [phone light](screenshots/task-8-method-light-390.png), [phone dark](screenshots/task-8-method-dark-390.png), [step strip](screenshots/task-8-method-foot-dark-1440.png). Not tried: a check that holds the sideways-scroll fix (the screenshot pass is not kept in the repo), widths between 768 and 1024 where five steps sit side by side narrowly, a screen reader on the numbered list.

### Task 9: The phone

- **Status:** done, merged into main by PR #6 (`5f5f916`)
- **Landed:** 2026-11-16
- **Not verified:** Q27 to Q29 answered without the owner. The drawer takes the mockup's rules under the app's name and over the foot, the name a size up; the wide rail is unchanged. The result sheet has a drawn handle and, at its foot, "Look up another" as a second-choice button that closes it (Q27). A spot's result is now a tile with the forest map's glyph, as the plot's is, its words unchanged in the screenshot. `phone-browser.mjs --fixture` passes in a sealed headless Chrome started 390 wide on a local production build (Q28): no page scrolls sideways at 390, 768, 900 or 1440, the drawer opens and closes, and the sheet closes by Escape, its close button, a tap above it and "Look up another", which is checked to be a second-choice button no wider than the window less 48. **The live run, without `--fixture`, was not possible** (JRC down). `lookup-head-browser.mjs` moved to its own ports, as it shared phone-browser's. Screenshots: before, plan 5's [drawer](../5-interface/screenshots/task-7-drawer-light-390.png) and [sheet](../5-interface/screenshots/task-7-sheet-light-390.png); after, [drawer](screenshots/task-9-drawer-light-390.png), [sheet with a made-up answer](screenshots/task-9-sheet-fixture-light-390.png), [check page](screenshots/task-9-check-light-390.png). Not tried: dark mode at 390 for the drawer and sheet, a real phone, a touch screen, a spot's words letter by letter. Seen and left: the close button's name label shows on the sheet's first focus and is cut off at the sheet's top edge, as in plan 5.

### Task 14: To-do: Country overview

- **Status:** blocked: the page's own words (Q32) and open question 3; the label rule and words are set (P6D-20, P6D-22, P6D-30)

### Task 10: Saved plots and sign-in (with plan 5's task 6)

Landed on `plan/redesign` on 2026-11-19, built on `task/redesign/10-saved-plots-and-sign-in`, and merged into `main` through PR #12 at `9c269b4` the same day. It is plan 5's task 6 as well, since both cover the same screens; the owner chose to build them together, a pane beside the list, and the sign-in card inside the frame, in the question panel the same day.

- **My plots** (`src/app/plots/frame.tsx`, `src/components/MyPlots.tsx`): a search field over a table (plot, size, last looked up, saved results) that scrolls inside its frame, and a reading pane beside it. Choosing a plot opens its results in the pane at its own address, `/plots/<id>`, its row marked. Below 768 wide the pane is the lookup's bottom sheet, whose second button reads "Back to my plots". Signed out, or with nothing saved, the page shows one sentence and no table or pane. The empty pane shows only from 768 wide. The "Last looked up" column hides below 640 wide.
- **One pane, one sheet.** The pane's look is `PANE` in `ui.ts`, and the lookup's `Sheet` and `PaneBody` are exported from `Workspace.tsx` with the sheet's second button named by the caller, so My plots and the lookup share them.
- **Sign in and sign up** are a card (`TILE`) inside the frame, the rail kept. The mockup's "Forgot password?" is not built: the app sends no email (2026-11-15).
- **Delete asks in the app's own dialog** (`src/components/Confirm.tsx`), Cancel first and holding the focus, for "Delete my account" and "Delete this plot" alike; `window.confirm` is gone from the app.
- **Reading width.** `READING` in `ui.ts` stops a paragraph near 70 characters, on the method, privacy and account pages; the sign-in card is narrower than that already.
- **A wrong address** opens `src/app/not-found.tsx` inside the frame: one sentence that nothing was lost, one grey button to Look up a plot, no red.
- **Fixed on the way, found by the checks.** The pane's close button had its name tag centred above it, so at the window's right edge it reached 28 pixels past the window on a phone and 1 at 900. `GlyphButton` takes `tip="end"` and the close button uses it; the lookup's sheet had the same fault but its check never opened the sheet on load.
- **Words written without the owner,** for approval: "Search your saved plots by name", "None of your saved plots has that in its name.", "Choose a plot to see its saved results here.", "Back to my plots", the column names "Plot", "Size, hectares", "Last looked up", "Saved results", "Cancel", "There is no page at this address", "Nothing you saved or looked up was lost.", "Go to Look up a plot". They are in `wording.ts`.
- **Seen and left, for the owner.** Pressing Cancel on "Delete my account" empties the password field, because React clears a form after its action runs; it did the same before this task with the browser's own confirm.
- **Checks.** `npm test` 212 pass, 0 fail; `npm run lint` clean; `npx next typegen` then `npx tsc --noEmit` pass; `npm run build` passes. In a sealed headless Chrome on a local production build, against the development branch `local` (its address checked to match `DEV_LOCAL_OWNER_URL`, not production): `saved-plots-browser.mjs` (rewritten for the table, search, pane, marked row and both dialogs, each Cancel beside its delete), `account-browser.mjs`, `sign-in-browser.mjs` and `interface-browser.mjs` (130 ok, signed in and out, with a wrong address and the window still on `/plots` and `/plots/<id>` at 1440 by 900) pass; so do `shell-browser.mjs`, `phone-browser.mjs --fixture`, `csp-browser.mjs`, `plot-pane-browser.mjs`, `motion-browser.mjs`, `evidence-sheet-browser.mjs`, `result-text-browser.mjs`, `country-browser.mjs` and `file-check-browser.mjs`. Every throwaway account was deleted. **`saved-plots-browser.mjs` failed about half its runs at one point,** on the delete after a Cancel; the cause was in the app, not the wait (see the review below), and after the fix it passed five runs in five. The wait for the empty list now allows 20 seconds, as the account steps do. **`preview-browser.mjs` was changed to answer the new dialog but not run:** it needs a Vercel preview.
- **Screenshots** (two test plots, live maps): [My plots](screenshots/task-10-plots-light-1440.png), [dark](screenshots/task-10-plots-dark-1440.png), [a plot in the pane](screenshots/task-10-plot-light-1440.png), [dark](screenshots/task-10-plot-dark-1440.png), [the delete dialog](screenshots/task-10-confirm-light-1440.png) (caught while it fades in), [phone list](screenshots/task-10-plots-light-390.png), [phone sheet](screenshots/task-10-plot-light-390.png), [sign in](screenshots/task-10-sign-in-light-1440.png), [dark](screenshots/task-10-sign-in-dark-1440.png), [phone](screenshots/task-10-sign-in-light-390.png), [no such page](screenshots/task-10-not-found-light-1440.png). The My plots pictures were taken before the table's frame was made as tall as its rows; it no longer runs to the window's foot. Before: plan 4 built these screens without screenshots.
- **The diff review** (`tc-diff-reviewer`, 2026-11-19, T10R-1 to T10R-13), each claim checked here before acting:
  - **T10R-1, fixed.** The first "Delete my account" on a page opened its dialog with no question and an empty second button: React holds back a state change made inside a form action until the action ends. A check that reads the dialog's words failed on it, then passed after `ask` drew the words with `flushSync` before opening.
  - **T10R-2, fixed.** On a phone, Cancel in a plot's delete dialog also closed the plot's sheet, since React passes a dialog's close up to the sheet around it. A new phone step failed on it, then passed once the sheet acts only on its own close.
  - **Found while checking the fixes, fixed.** A Cancel's close event can arrive after the dialog was opened again, and was read as "no" to the new question, so the next "yes" did nothing. The dialog now ignores a close event that comes while it is open.
  - **T10R-3, done:** the checks read the dialog's question and action words, and Cancel on a phone. **T10R-6, done:** a table row is marked `data-plot-row`. **T10R-8, done:** the unused `savedCount` is gone. **T10R-9, done:** the pane's and sheet's names and the loading lines are in `wording.ts`, and a saved plot's sheet is named "Saved plot", its close button "Close the saved plot", its second button marked `data-sheet-second`. **T10R-10, done:** `TIP_END` in `ui.ts`. **T10R-11, done:** a missing plot size shows Not available. **T10R-12, done:** `Confirm.tsx`'s header points to the checks that use it.
  - **T10R-4, noted, not fixed:** a plot opened at its own address on a phone is drawn in the wide pane first, then moves into the sheet and is drawn again. **T10R-5, not done:** a plot's page reads the list, then the plot, one after the other. **T10R-7, checked, no action:** the plot page's signed-out line stays as a guard.
- **Not verified:** a person using it; 768 to 1023 wide, where the table is squeezed beside the pane and scrolls sideways inside its frame; a screen reader on the table, the pane and the dialog; a real phone; a person with many saved plots.

### Task 11: To-do: About Deforest Lens

Landed on `plan/redesign` on 2026-11-19, built on `task/redesign/11-about`, and merged into `main` through PR #12 at `9c269b4` the same day.

- **What was built.** `/about`, in the rail after Sources and method as "About" with the info glyph. Laid out from the mockup "About Deforest Lens_ EUDR Evidence Guide": an "In brief" tile, "What it does" and "Who it is for" side by side from 1024 wide, and "How it works" as four columns from 1280. No word, tick or contact button is taken from the mockup; there is no "Get in touch" (P6A-3). The owner chose this task before task 10 in the question panel on 2026-11-19.
- **The words** are in `src/lib/about.ts`. `scripts/about.test.mjs` (new) reads [`about-words.md`](about-words.md)'s *The words* and fails on any difference, letter by letter; it fails on a planted changed word beside the real ones passing, and allows a legal conclusion's words only in the sentence that denies them.
- **One link, no word changed.** "Sources and method" in "The Sources and method page lists them all" links to that page. Without it the page had nothing to Tab to, and `interface-browser.mjs` failed its check that the next Tab after "Skip to the page" lands inside the page.
- **The words file's two open points, checked against the app.** The storage line holds: the privacy page says nothing is kept signed out, and `db/jobs/erase-inactive.sql` erases accounts not seen for 12 months. The lookup's File tab takes a pasted file ("Or paste a GeoJSON file, or choose one").
- **Three glyphs added** from lucide-static 0.460.0, read from unpkg: printer, users and lock, under the Lucide notice in `icons.tsx`.
- **Checks.** `npm test` 212 pass, 0 fail; `npm run lint` clean; `npx next typegen` then `npx tsc --noEmit` pass; `npm run build` passes. In a sealed headless Chrome on a local production build: `shell-browser.mjs` (the rail now lists About; `/about` in the frame, marked, the window still at 1440 by 900), `csp-browser.mjs`, `phone-browser.mjs --fixture` and `interface-browser.mjs`'s signed-out part for `/about` (no sideways scroll at 400, 900 and 1440 in both themes, skip link, Tab order, focus shown) pass; `/about` was added to each one's page list. **`interface-browser.mjs`'s signed-in part was not run:** it signs up a test account, and this worktree had no database settings.
- **Screenshots:** [light](screenshots/task-11-about-light-1440.png), [dark](screenshots/task-11-about-dark-1440.png), [phone light](screenshots/task-11-about-light-390.png), [phone dark](screenshots/task-11-about-dark-390.png). No before: the page is new.
- **Not verified:** a person reading the page; the glyph choices (a lock for "Kept only when you save", the info glyph for "AI only rewords"); a screen reader; a real phone; the signed-in rail with About in it.

### Task 17: The result labels

Landed on `plan/redesign` on 2026-11-19, built on `task/redesign/17-result-labels` from `main` at `ab55319`, and merged into `main` through PR #12 at `9c269b4` the same day.

- **What was built.** `src/lib/labels.ts` holds `resultLabels`, the one function that sets every label from the table above. A plot's two labels reuse `plotCategories` from `wording.ts`, the rule the AI summary is already given, so the label and the summary cannot disagree. `src/components/ResultLabel.tsx` only draws what it returns. The words are in `wording.ts`. Each label sits under its tile's heading: both tiles of a plot, the spot's tile, and the country's Hansen tile.
- **The owner's call on the open point (2026-11-19, question panel):** the label shows everywhere, on screen, on a saved result and on the printed evidence sheet. All three are drawn by the same `PlotResult`, so nothing extra was built for it.
- **Two readings, confirmed by the owner on 2026-11-19 in the question panel (T17-1, T17-2).** A red label carries the hectares beside it (P6D-24): the yearly figures as the table shows them, summed. The country's red label carries them too, since P6D-30 says a country uses a plot's label. A country with Hansen figures but none from 2021 on would read Not available rather than green; no country in the data is like that (223 countries, all 2021 to 2025).
- **A ceiling.** A loss smaller than 0.01 hectares rounds to 0 in the plot's table and so reads green, as the table does.
- **Checks.** `scripts/labels.test.mjs` (new) runs every row of the table, each red case beside the same input with no loss turning green, and fails on a legal conclusion's word. `result-colour.test.mjs` and `contrast.test.mjs` pass. `npm test` 208 pass, 0 fail; `npm run lint` clean; `npx next typegen` then `npx tsc --noEmit` pass; `npm run build` passes.
- **In a sealed headless Chrome on a local production build:** `plot-pane-browser.mjs`, `country-browser.mjs`, `phone-browser.mjs --fixture` and `evidence-sheet-browser.mjs` pass. `result-text-browser.mjs` now leaves the labels out of its reading, so it still holds every other word. With the live maps the spot and the country match the saved copy letter by letter. The plot matches too, except for two lines plan 4 added after the copy was saved ("Sum up in words: needs an account. Sign in" and "Sign in to save this plot and look it up again later."), so the full run failed. **Fixed the same day (T17-4):** the copy was saved again with `--save` against the live maps; the new copy differs from the old only by those two lines (spot and country unchanged, checked by code), and the full run passes.
- **Fixed in passing, to run the check.** `result-text-browser.mjs` looked for the country's name in an `h3`; plan 4's task 20 (`1075211`) made it an `h2`. One word in the check.
- **Seen and changed.** The long red label wrapped onto two lines at 390 and a fully rounded pill became an oval, so it takes the buttons' corner instead.
- **Screenshots** (made-up plot figures, live country): [plot light](screenshots/task-17-plot-fixture-light-1440.png), [plot dark at 390](screenshots/task-17-plot-fixture-dark-390.png), [country dark](screenshots/task-17-country-dark-1440.png), [country light at 390](screenshots/task-17-country-light-390.png). Before: task 4's and task 5's screenshots.
- **Not verified:** a green or grey Hansen label in a browser (only red was drawn; the rule for each is held by the check); a printed sheet seen on paper; a saved result with a label; a screen reader; a real screen or phone; a person looking.

## The wrap-up review, 2026-11-16

This section is here because the unattended run ended with a diff review and two security scans of
`plan/redesign` against `main`, and their findings are written nowhere else. It concludes that the
one High finding and five cheap ones were fixed on `task/redesign/wrap-up`, and the rest wait for the
owner or are optional. Ids are P6R-, the reviewer's own ids in brackets.

| Id | What was wrong | Outcome |
| --- | --- | --- |
| P6R-1 (H1) | The rail's and the drawer's theme switches no longer redrew each other (Q9). | Fixed: one effect in the copied switch; `shell-browser.mjs` now checks it and failed with the effect taken out. |
| P6R-2 (M1) | The last plot's outline and area stayed on the map after another result took the pane. | Fixed: drawn only while the plot's result holds the pane. |
| P6R-3 (M4) | A year one country dataset lacks vanished from its table instead of reading Not available. São Tomé and Príncipe has TMF for 2021 only. | Fixed: both tables cover every year either has; checked on São Tomé and Príncipe in a sealed headless Chrome. |
| P6R-4 (M5) | A plot's count of places to fix was the whole-file formula written twice. | Fixed: `plotPlaces` in `file-check.ts`, used by both. |
| P6R-5 (L2, L3, L7) | Two unused glyphs and an unused style string; a check exemption that no longer proved anything; a comment moved off its icon. | Fixed. |
| P6R-6 (M2) | The copied switch's "fold on a phone results page" can never switch on here, yet watches the page on phones. | Left for the owner: removing it changes Odyss's code (P6D-9). |
| P6R-7 (M3) | The country result has no close button and no phone sheet since it moved into the map's place (Q18). | Left for the owner, as the mockup intends. |
| P6R-8 (M6) | The file check states two counts twice: in a sentence and in a summary tile (Q20). | Left for the owner, with the tiles' words. |
| P6R-9 (M7, L5) | The two source-reading checks have gaps: comments can confuse the label search; the accent check does not follow shared class names. | Optional. |
| P6R-10 (L1, L6) | Parts of the copied Odyss files are unused here, and the switch's header describes Odyss. | Left for the owner (P6D-9). |
| P6R-11 (L4, L8, L9, L10) | A fixed answer written twice in two checks; method-page glyphs picked by position; a plot fold's open state tied to its position; utilities that override a shared string's. | Optional. |

The Next.js and Vercel security scans found nothing in the changed files. The Vercel scan said the
theme is stored under `odyss:theme`; that is wrong: the code stores `eudr:theme`
(`ThemeToggle.tsx`), and only Odyss's copied header comment names the old key.

## The PR review, 2026-11-16

This section is here because PR #6 was reviewed again before merging, with the owner present, and
its findings and the owner's answers are written nowhere else. It concludes that nothing Critical
or High was found, three quick fixes and three owner answers were applied on `plan/redesign`, and
the owner then approved the colours from screenshots of the final build (task 1's last step). It agrees
with P6R-6 to P6R-11 as written. Ids are P6V-.

| Id | What was wrong | Outcome |
| --- | --- | --- |
| P6V-1 | The reduced-motion rule named the fold's body in its shared list, so a browser without `::details-content` dropped the whole rule. | Fixed: a rule of its own; `shared-pieces.test.mjs` holds it and failed on the old stylesheet. |
| P6V-2 | `plot-pane-browser.mjs` claimed to check the zoom and the outline, and the outline leaving (P6R-2) had no check. | Fixed: it checks the zoom by the tiles the map asks for, and that a country result takes the old plot off the map; each failed on its planted bug. |
| P6V-3 | Two kinds of hover label: Odyss's on the theme switch, the app's own on every other glyph button. | Owner: keep both, as Q8 settled (P6D-9). |
| P6V-4 | The result green and red are built but on no screen yet. | No action: task 1 asks for them; the label waits for open question 2. |
| P6V-5 | Two headers still named the old palette. | Fixed. |
| P6V-6 | The light edge colours repeat the main button's. | No action: two roles, each held to its own floor by the contrast check. |
| P6V-7 | A fixed answer written twice in two checks. | Already P6R-11. |
| P6V-8 | "Changes Deforest Lens can make" always started shut. | Owner: open whenever a fix is on offer. Done; `file-check-browser.mjs` checks it. |
| P6V-9 | The summary tile "breaking none of those rules" pointed at no rules. | Owner: "breaking none of the EU's file rules". Done. |
| P6V-10 | The two theme switches keep separate open orders. | Optional, no action: the rail and the drawer never show together. |
| P6V-11 | The area tag would fail on a plot with no corners. | No action: the server refuses an outline under three corners (`geometry.ts`). |
| P6V-12 | Each fold's summary holds a heading, which some screen readers read without the fold's state. | Optional, left for task 16's screen-reader pass. |
| P6V-13 | Security, both scans. | Nothing found in the changed files. |

**The live runs no longer wait.** The JRC forest-map server answered on the evening of 2026-11-16:
`result-text-browser.mjs` passes for the plot, the spot and the country, word for word, and
`phone-browser.mjs` passes without `--fixture`. Not verified: the colours on a real screen, a screen
reader, a real phone, and Safari's handling of `::details-content`.

## The PR #12 review, 2026-11-19

This section is here because PR #12 (tasks 17, 11 and 10, with plan 5's task 6) was reviewed before
it merged, and its findings are written nowhere else. It concludes that nothing Critical or High was
found; twelve fixes landed on `plan/redesign` before the squash-merge at `9c269b4`, and four items
wait as the owner chose. The review ran a diff review, `/code-review`, two security reviews (Next.js
and React against the installed Next.js docs and react.dev; Better Auth against its own docs), and a
link and redirect audit, which the owner asked for. Ids are PR12-.

| Id | What was wrong | Outcome |
| --- | --- | --- |
| PR12-N1 | Closing a saved plot pushed `/plots` onto the history, so Back reopened the plot just closed. | Fixed: `router.replace`. |
| PR12-N4 | On a phone, the account, sign-in and privacy rows left the menu open on their own page. | Fixed, owner's word: they close it on click. |
| PR12-D1 | The saved-plots check printed ok even if the page's account delete left the row behind. | Fixed: it fails then. |
| PR12-D2, D3 | The 70-character width written by hand three times; Privacy's paragraphs under two width rules. | Fixed: `READING` in both. |
| PR12-D4 | A saved plot's size typed as always present, though the database can return none. | Fixed: `number \| null`. |
| PR12-D5 | One plot-size format written in three places. | Fixed: `plotHectares`. |
| PR12-D6 | The plots table's box was named "Plot" to a screen reader. | Fixed: "My plots". |
| PR12-D7 | A saved plot's phone sheet carried the lookup's `data-result-pane`. | Fixed: it carries `data-saved-pane`. |
| PR12-D8 | `TIP_END` was made by text-replacing `TIP`. | Fixed: both share one look. |
| PR12-CR1 | A saved plot's page read the plot only after the list. | Fixed: both reads start together. |
| PR12-A2 | No check pressed Escape in the delete dialog. | Fixed: `account-browser.mjs` does. |
| PR12-N2 | Signing in always lands on the lookup page. | Fixed on `fix/pr12-open-items`, merged through PR #14 at `e5a995d`: sign-in returns to the page it came from; the server accepts only this site's own paths (`src/lib/sign-in-path.ts`, `sign-in-path.test.mjs`). |
| PR12-N3 | An empty sign-in form for someone signed in. | Fixed on `fix/pr12-open-items`, merged through PR #14 at `e5a995d`, the owner's sentence: "You are already signed in as {email}. To use another account, sign out first." |
| PR12-S1 | A saved plot sends all its results to the browser. | Fixed on `fix/pr12-open-items`, merged through PR #14 at `e5a995d`: only the shown result goes, the others as dates (`shownPlot`, `saved-page.test.mjs`). |
| PR12-S2 | Back after sign-out may show cached plots. | Tested, does not reproduce, no fix: `sign-out-back-browser.mjs` on a local production build, Back within the app and across page loads both show the signed-out sentence (2026-11-19). |
| PR12-A1, CR2 | Account Cancel untested; a second confirm could hang. | Wrong: `saved-plots-browser.mjs` tests Cancel, and the open dialog blocks a second submit. |
| PR12-N5, D9, D10, A3 | An unknown plot answers 200; About's icons by position; the label rule's overloads; sign-up names a taken email. | No action: deliberate, or the owner's earlier choice. |

The four open items were closed after the merge, on `fix/pr12-open-items` (2026-11-19), merged into `main` through PR #14 at `e5a995d`. Checked
there: lint, the type check, 224 tests, the build, and `sign-out-back-browser.mjs` (S2, N2 and N3)
in a sealed headless Chrome on a local production build against the `local` database branch. Not
verified there: a cached list showing for under a second and a half before Back's page settles; Safari
and a real phone; the live site.

### PR #14's own review, 2026-11-19

PR #14 carried those fixes and was reviewed before it merged: a diff review, `/code-review`, a
Next.js security scan against the installed Next.js docs and OWASP's redirect guidance, and a Vercel
scan. Ids are PR14- and CR14-. One finding was High, and it was real: checked by running the code.

| Id | What was wrong | Outcome |
| --- | --- | --- |
| PR14-SEC-1 | A crafted sign-in link (`/.//evil.example`) sent the person to another site after signing in. | Fixed, the owner's choice: sign-in returns only to the lookup page, My plots, a saved plot (by id, with an optional result id) or the account page. The three spellings are in `sign-in-path.test.mjs`. |
| PR14-SEC-2, SEC-3 | `/sign-in/` and any other path of the site were accepted. | Fixed by the same list of pages. |
| PR14-1 | Signed out, a saved plot's Sign in link returned to My plots. | Fixed: the frame's link carries the plot and its result; the pane's unreachable link is gone. |
| PR14-2, PR14-3, CR14-2 | Sign-up forgot the page to return to, and showed an empty form to someone signed in. | Fixed, the owner's word: both forms share `SignedInOrForm.tsx`, and the link between them keeps the page. |
| PR14-4 | The return path was checked twice. | Fixed: `accountHref`. |
| PR14-5 | The removed-rule check counted a code named only in a comment. | Fixed: comments are stripped first. |
| CR14-1 | The rail's Sign in link drops the chosen result. | Left: the rail would need the address's query in every page's layout; the page's own Sign in link (PR14-1) carries it. |
| PR14-6 | Three other places still send a JSON request by hand. | Left for after the course (owner's list). |
| PR14-7 | The sign-in form loads apart from the page. | No action unless a blank moment is seen on a real phone. |

Checked after the fixes: lint, the type check, 224 tests, the build, and `sign-out-back-browser.mjs`
in a sealed headless Chrome against the `local` database branch, all passing. Not verified: the
sign-up form's return in a browser (by the source check only); Safari and a real phone.

Checked after the fixes: lint, the type check, 212 tests, the build, and seven browser checks in a
sealed headless Chrome (saved plots, account, shell, interface, phone, result text, map), and every
page and internal link answered on a local production build. Vercel's preview of the fixed branch
built. Not verified: Android's back gesture on a real phone, S2 in a browser, the live site after
the merge (its bot challenge answers scripted requests).

## Tasks

### 1. Colour: gradient, edge, accent, layers and the two result colours

**Done when** the main button runs `#4A2A55` into `#A44562` in both themes with white words at
4.5 to 1 or better on both ends. The second-choice button has a gradient border, with its own two
edge colours at 3 to 1 or better on its resting fill and its hover fill, in both themes. Canvas
is `#FAFAF7` and surface `#F4F1EA` in light mode. Raised and overlay are `#EBEBE9` and `#E0E0DE`
in light mode and `#2F2F2D` and `#3B3B39` in dark (P6D-12), each a step darker than the layer
under it in light mode and lighter in dark; if a value misses a floor, the nearest neutral that
passes is proposed to the owner. The accent is an aubergine that reaches 4.5 to 1 as link text
on every layer, in both themes, and links, the focus border and the plot's outline take it. A
result green and a result red exist as tokens, each at 4.5 to 1 as text and 3 to 1 as a glyph on
every layer a result sits on, and the red is not the error red. The owner has seen the accent,
the four layers and the two result colours on a real screen and approved them.
`scripts/contrast.test.mjs` holds every one of these and is seen failing on a planted miss. The
two copies of the dark values still match. No heading, icon or rail row carries the accent, and a
check fails on a planted one. `scripts/result-colour.test.mjs` allows the two result colours on a
label or tick and nothing else, and is seen failing on a planted third.

**Blocked by** nothing. Open questions 1 and 2 are asked at its start.

### 2. The theme switch from Odyss

**Done when** `src/components/ThemeToggle.tsx` is Odyss's file with only colour names changed,
and a comment at its head names the Odyss commit it was copied from. Any style or helper it
needs comes with it, under the same rule. A choice a visitor stored before the change still
applies. No flash of the wrong theme on load. `scripts/shell-browser.mjs` passes with it, and it
is reachable and usable by keyboard.

**Blocked by** 1.

### 3. The shared pieces

**Done when** the shared-style file holds a tile, a fold, a facts row, a step strip and a summary
tile, and the icons file holds every glyph tasks 4 to 9 need, copied from Lucide with its notice.
A fold is the browser's `<details>`: it opens by keyboard, its height animates on the plan's
lengths, and it is instant under reduced motion. Tiles in a column sit an even gap apart and no
tile sits inside a tile. `scripts/motion.test.mjs` passes with no fifth length.

**Blocked by** 1.

### 4. The lookup page

Mockups: "Plot Evidence Map Interface", "EUDR Plot Lookup in Europe", "Forest Plot Evidence
Lookup".

**Done when** the title, sentence, way picker and tool row take less height than today, measured
and recorded. After a lookup the map is zoomed to the plot, its outline is drawn, and its area
shows beside it. The result pane leads with the forest-map finding as a tile, then the yearly
table, each with its source line under it. A tick or coloured label appears only where the
owner has approved its rule and words (open question 2), is set by code, and names its map. The
drawing hint sits on the map. The map's own colours are quieter than the plot's outline.

**Blocked by** 3.

### 5. The country result

Mockup: "EUDR Evidence Lookup for Côte d’Ivoire" (P6D-4).

**Done when** a country result shows the background sentence above two yearly tables side by
side at 1440, stacked at 390, each with its own source line under it and right-aligned tabular
figures. The background is labelled as background and quoted as its source's. A label follows
the same footing as task 4's.

**Blocked by** 3.

### 6. The file check result

Mockup: "EUDR Plot Check Results Dashboard-2" (P6D-5).

**Done when** a checked file shows the count chip, three summary tiles, and one fold per plot
that lists each fault with its EU source. "The file" and the corrections section are folds, open
before a check and shut once a result is on screen, and each can be reopened. Every tile has the
same gap above and below. The corrected download still makes only the chosen changes:
`scripts/file-check-browser.mjs` passes.

**Blocked by** 3.

### 7. The three source pictures

**This one is the owner's.** Run
[`prompt-source-pictures.txt`](../5-interface/chatgpt-design-brief/prompt-source-pictures.txt),
pick three pictures, and put them in the folder it names.

**Done when** three pictures are in the repo, each recorded with the tool that made it and the
date, and open question 3 is answered.

**Blocked by** nothing.

### 8. Sources and method

Mockup: "EUDR Plot Evidence Sources and Method-1" (P6D-6).

**Done when** each source is a card with a picture, its name, what it is used for, and a facts
row of version, coverage and licence, and the method is a step strip. Each picture carries a
small caption saying it is an illustration (P6D-15). Every sentence is the page's present
wording. Until task 7 lands, an icon tile stands where each picture goes.
`scripts/method.test.mjs` passes.

**Blocked by** 3. The pictures wait for 7.

### 9. The phone

Mockups: "EUDR Plot Evidence Navigation Drawer", "EUDR Plot Evidence Result Panel".

**Done when** the drawer and the result sheet match tasks 2 to 5 at 390 wide, the sheet's
"look up another" is a second-choice button, and `scripts/phone-browser.mjs` passes.

**Blocked by** 2, 4.

### 10. Saved plots and sign-in

Mockup: "Saved Plots and Sign In Mockup".

**Done when** the two screens plan 4 built use the shared pieces and the mockup's layout: a
search field, a table-shaped list, and the result in the reading pane.

**Blocked by** nothing now: 3 is done, and [plan 4](../4-finish/finish-tasks.md)'s tasks 7 to 9
reached `main` by PR #9 at `4201094` on 2026-11-19. Plan 5's task 6 covers the same screens;
whichever lands second builds on the first.

### 11. To-do: About Deforest Lens

Mockups: "About Deforest Lens_ Transparent EUDR Evidence", "About Deforest Lens_ EUDR Evidence Guide".

**Done when** Claude has drafted the page's words in a file from what the app does (P6D-17),
the owner has approved them, the page is built from the shared pieces with those words, and it is
in the rail. It claims nothing the app cannot back, and no tick sits beside a claim.

**Blocked by** 3, and the owner's approval of the words.

### 12. To-do: Next steps

Mockup: "EUDR Next Steps Workflow Guide".

**Done when** the page gives the mockup's kind of advice (P6D-18) in words the owner has
approved, carries a line saying it does not replace the reader's own legal responsibility, links
each piece of advice to the EU page it rests on, and is in the rail.

**Blocked by** 3, and the owner's approval of the words.

### Account Settings, 20 November 2026

The sidebar opens Settings over the current page. Guests can choose their device theme. Signed-in visitors can open saved plots, change their password, sign out and review account deletion. Closing the dialog returns to the page underneath. Opening `/settings` directly and closing it returns to the lookup.

The reference was captured from Odyss’s Settings component with a sample account. The Deforest Lens screenshots show a disposable development account in a local production build. [Odyss reference](screenshots/2026-11-20-odyss-settings.png) · [Desktop](screenshots/2026-11-20-deforest-lens-settings.png) · [Phone in dark mode](screenshots/2026-11-20-deforest-lens-settings-phone.png).

The review branch passed the production build, lint and all 230 automated tests. Headless Chrome verified the collapsed sidebar and phone drawer, theme persistence, return after sign-in, password changes, sign-out and the link to the account deletion form. The browser check stopped at the password prompt for deletion. Physical devices, screen readers and a hosted preview remain unverified.

### 13. To-do: Settings

Mockups: "EUDR Plot Evidence Settings", "EUDR Plot Evidence Settings Dashboard".

**Done when** a plan of its own is written and approved for the mockup's list (P6D-19): which
checks run, data versions, the analysis area, the result toggles and a language. Each setting
does something real, a setting that changes a result says so on that result, and no setting can
hide a source line.

**Blocked by** that plan, and open question 4.

### 14. To-do: Country overview

Mockup: "EUDR Country Overview Dashboard".

**Done when** the page lists countries with a red "Tree-cover loss since 2021: Hansen map" or a
green "No tree-cover loss since 2021: Hansen map" label (P6D-20, P6D-30), set by task 17's code:
red if the Hansen map records any tree-cover loss in the country from 2021 on, green if none
(P6D-22). Each label names the Hansen map, every figure has its source line, and opening a row runs the country lookup. A check proves
the rule on one country of each colour. The mockup's "EUDR-relevant" column is built only if the
owner approves its words and its source.

**Blocked by** 1, 3, and open question 3.

### 15. The name and the logo

**This one is the owner's first.** Run
[`prompt-app-names.txt`](../5-interface/chatgpt-design-brief/prompt-app-names.txt), choose a
name, then run
[`prompt-logo-kit.txt`](../5-interface/chatgpt-design-brief/prompt-logo-kit.txt) with it.

**Done when** the chosen name and mark are in the rail, the page titles and the favicon, and
nowhere does the old name show to a visitor.

**Blocked by** nothing.

### 16. The review

**Done when** every page is shot before and after at 1440 and 390 in both themes, `axe-core`
has run on each in a sealed headless Chrome with its findings fixed or listed, the five-second
test has been answered for each screen, and the owner has looked at the app on a real screen and
a real phone. Every line of [plan 5's task 9](../5-interface/interface-tasks.md#9-the-review-of-the-interface),
which was plan 4's task 20, is true as well.

**Blocked by** 4 to 9. It replaces plan 5's task 9 (P6D-16).

### 17. The result labels

*Added 2026-11-18 from the owner's answers P6D-23 to P6D-31.*

The rule, in [`redesign.md`](redesign.md#what-the-owner-decided):

| Result | Line | Label | Colour |
| --- | --- | --- | --- |
| Plot | Hansen loss, any loss from 2021 on, even with part of the plot not covered (P6D-31) | Tree-cover loss since 2021: Hansen map | red |
| Plot | Hansen loss, whole plot read, none | No tree-cover loss since 2021: Hansen map | green |
| Plot | Hansen loss, no loss on the part read, part not covered | Part of the plot not covered | grey |
| Plot | Hansen map unreachable | Not available | grey |
| Plot | JRC 2020, any share forest | Forest at the end of 2020: JRC map | grey |
| Plot | JRC 2020, no forest, whole plot read | No forest at the end of 2020: JRC map | grey |
| Plot | JRC 2020, otherwise | Not available | grey |
| Spot | JRC 2020, forest / not forest | Forest at the end of 2020: JRC map / Not forest at the end of 2020: JRC map | grey |
| Country | Hansen country figures, any loss from 2021 on / none | as a plot's red / green | red / green |
| Country | No Hansen figures | Not available | grey |

**Done when** one function sets every label from the rule above, the pages only draw what it
returns, and each label sits on its line in the plot, spot and country results in task 1's result
colours. A check runs the function on every row of the table, and `result-colour.test.mjs` and
`contrast.test.mjs` pass. Every result's other words are unchanged, letter by letter.

**Not settled, and not asked:** whether the printed evidence sheet and a saved result carry the
label is the owner's.

**Blocked by** nothing. Plan 4, whose saved results and AI summary share the result pane, reached
`main` by PR #9 at `4201094` on 2026-11-19, so the labels are built beside them.

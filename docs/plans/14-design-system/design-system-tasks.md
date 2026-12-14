# Plan 14: one design system, tasks

*Written 2026-12-13. Plan: [design-system.md](design-system.md). The argument for every choice below is there.*

**Purpose.** Turn the owner's chosen scales into ten tasks, each checkable on its own, that end with
every screen on one system and a check that keeps it there.

**Summary.** Written 2026-12-13. All ten tasks are done and **shipped**: merged into `main` through
PR #72 as `e9d1b12` on 2026-12-14, after a final review (ids `PR72-`). Nothing in the code is off the scale but
eight named exceptions.

**Branches.** `plan/design-system` off `main`. Each task is `task/design-system/<n>-<slug>` off the
plan branch, in a worktree of its own, merged back when its done line is true; the `sp-land-a-task`
skill lands each. Merge `main` into the plan branch at the start of each task.

## Progress

| # | Task | Status | Not verified |
| --- | --- | --- | --- |
| 1 | Write the scales into the shared styles | done, merged into main | the new values on a real screen; no page uses them yet |
| 2 | The scale check, with today's strays listed | done, merged into main | inline styles in code are not read |
| 3 | The reference page | done, merged into main | on a real Vercel preview and the live site |
| 4 | Small pages: file check, account, settings, draw guide | done, merged into main | signed-in Settings; account-browser (no database) |
| 5 | The map's pieces | done, merged into main | the layer menu on a phone; the map's notes |
| 6 | Plot chat and the save form | done, merged into main | `ai-browser` not run (paid AI); the explanation box's look |
| 7 | Reading pages | done, merged into main | signed-in Account and My plots; `focus-ring-browser` (no database) |
| 8 | Landing page | done, merged into main | other palettes; real phones, Safari, Firefox |
| 9 | Lookup page | done, merged into main | DS-Q10 to Q12 answered without the owner; other palettes |
| 10 | Review and deliver | done, merged into main | print on paper |

## Progress notes

### Task 1: Write the scales into the shared styles

Done 2026-12-13 on `task/design-system/1-scales`, merged into `plan/design-system` the same day.
`main` was merged into the plan branch first (`275a52e`); its only clashes were the plan 13 and
plan 14 entries in `docs/status.md` and `docs/plans/README.md`, settled by keeping both.

- **`globals.css`** names two display sizes and the large corner. `display-lg`, the landing hero's,
  is `clamp(36px, 14cqi, 88px)`: it grows with the width of its column, as the hero does today,
  because a vw-based size first tried, `clamp(40px, 6px + 4.45vw, 88px)`, broke the hero onto
  three lines on a 768-pixel tablet, where its column beside the picture is narrower than on a
  phone. `display`, the landing sections' and the lookup title's, is
  `clamp(28px, 16px + 1.65vw, 40px)`. Each carries today's line height and letter spacing.
  `--radius-main` is 16 pixels.
- **`palettes.css`** names the figures' wash, `--figure-wash-from` and `--figure-wash-to`, with
  today's values in light and dark, in the block every palette takes; no palette overrides it, so
  all four keep Paper and moss's wash as before. `--map-jrc-forest` is `#4d9221`, once for all.
- **`screens.md`** holds the scale as one entry, *One scale for type, corners, gaps, weights,
  colours and shadows*, and `AGENTS.md`'s *Conventions* points to it.
- **`contrast.test.mjs`** measures the figure's ink, the label's result green, result red and
  muted, and body words against both ends of the wash, in all four palettes and both modes. All
  eight pass. Beside it, the same check run with the wash's second end set to `#7a7a7a` failed,
  naming all five words; the value was then put back.
- **The owner approved the two display sizes** on 2026-12-13 from pictures of the landing page and
  the lookup start page, today against proposed, at 1440, 768 and 390 pixels wide, light and dark
  ([landing, light](pictures/task-1-display-sizes-landing-light.webp),
  [landing, dark](pictures/task-1-display-sizes-landing-dark.webp),
  [lookup, light](pictures/task-1-display-sizes-lookup-light.webp),
  [lookup, dark](pictures/task-1-display-sizes-lookup-dark.webp)). They were drawn in a sealed
  headless Chrome over a production build of this branch, with the new sizes set on the headings by
  script, since no page uses them yet. Measured, light, today → proposed: the hero 68 → 68 at
  1440, 36 → 36 at 768 and 46 → 50 at 390; the sources heading 40 → 39.8 at 1440 and 26.4 → 28 at
  390; the lookup title 41.6 → 39.8 at 1440 and 28 → 28 at 390.
- **Left for task 8:** the three "How it works" step titles are not drawn at `display`. At that size
  "Read the evidence" wraps on a 768-pixel tablet, where it is 22.4 pixels today. A text size from
  the six is recommended for them instead.
- **Checks,** on this branch: `npm test`, 375 of 375 passing, none skipped; lint; the type check; the production build. The links check passes with the new links into `screens.md`.

**Not verified:** the new values on a real screen, since no page uses them until tasks 5 to 9; the
pictures' sizes are set by script, so the hero's short-window cap (`9svh`) was copied in by hand;
real phones, Safari and Firefox.

### Task 2: The scale check, with today's strays listed

Done 2026-12-13 on `task/design-system/2-scale-check`, merged into `plan/design-system` the same
day, after `main` was merged into the plan branch.

- **One reader.** The inventory script's reading code moved, unchanged in what it finds, into
  `scripts/design-reader.mjs`. `design-inventory.mjs` now calls it. The inventory page written
  after the move is byte-identical to the one written before it, on the same commit and build.
  Its line lookup was rewritten to halve a list of line starts instead of counting from the top,
  which took a read of `src/` from seconds to a quarter of one; the page stayed identical.
- **The scale's rules,** `onScale` in the same file: a text size, corner or shadow in a style file
  or class must be a named value (P14D-8), so one typed by hand is off even when its number is
  right; a gap is judged by its pixels against the list, 2 to 64; a weight must be 400, 500, 600
  or 700; every hand-typed colour is off. The display sizes count as named, as a class or a
  `var()`.
- **The check,** `scripts/design-scale.test.mjs`, runs under `npm test` with no build, since GitHub
  runs the tests first. It fails on a value off the scale that is neither a named exception nor on
  the list, saying the file, line and value, and fails when the list holds a stray the code no
  longer has, saying to take it off. Four tests: the real code passes; each exception is still in
  the code; on a copy with `font-size: 14px` added to `check.module.css` and a `rounded-[5px]` class
  in a new file it fails, naming both, and the copy without them passes; on a copy with one listed
  stray fixed it reports exactly that stray as fixed.
- **Five named exceptions,** from DS-Q1 and DS-Q6, written in the check with their reasons: the
  16-pixel dropdown on a touch screen (`globals.css`), the 16-pixel lookup text box on a touch
  screen (`LookupWorkspace.module.css`), the print page's `10pt`, the chat's source number at `.75em`,
  and the chat's fade mask, `#000`.
- **The starting count,** in `scripts/design-scale-strays.json`: **291 uses, as 166 entries, in 14
  files.** By kind: 236 gaps, 21 text sizes, 17 corners, 7 weights, 7 colours and 3 shadows (the
  five exceptions are not counted). By file, most are in `LookupWorkspace.module.css` (95),
  `editorial.module.css` (67), `landing.module.css` (41) and `PlotChat.module.css` (40).
- **Checks,** on this branch: `npm test`, 379 of 379 passing, none skipped; lint; the type check.
  The build was not rerun, since no app code changed.

**Not verified:** inline `style={{}}` values in code, which the reader has never read; a class
built from parts at run time, which a text search cannot see. The inventory page still sorts
values by its own older rules (any multiple of 4 counts as a gap on the scale, every weight
counts), so it and the check disagree on what is off the scale until task 10 moves the page onto
`onScale`.

### Task 3: The reference page

Done 2026-12-13 on `task/design-system/3-reference-page`, merged into `plan/design-system` the same
day, after `main` was merged into the plan branch.

- **Where it lives** (DS-Q9, P14D-9): an app page at `/design`. The owner chose it from four options
  in the question panel. `src/proxy.ts` answers 404 for it when `VERCEL_ENV` is `production`, so the
  public site never shows it; a laptop and Vercel's preview links do. It also tells search engines
  not to list it, and no menu links to it.
- **What it draws,** each with a line on when to use it: the eight text sizes, the five corners, the
  twelve gaps, the four weights, 42 colours (the 27 `--color-*` names plus the sidebar's, the chosen
  wash's, the figure wash and the JRC map green from `palettes.css`), the two shadows, and every
  shared look in `ui.ts`, drawn with the real class strings. Beside each value it prints what the
  browser measures (`src/app/design/Measure.tsx`), so it shows the styles as they are, in the theme
  in use. The list and its lines are in `src/app/design/scale.ts`.
- **Cannot drift:** `scripts/design-page.test.mjs`, under `npm test`, fails when `globals.css`,
  `palettes.css`, the scale check's gaps or weights, or `ui.ts` hold anything the page leaves out,
  or when the page lists something they dropped. Seen failing on a planted colour, a planted shared
  look and a dropped corner, beside the real code passing.
- **The gate:** `scripts/proxy.test.mjs` shows `/design` rewritten to the not-found page with
  `VERCEL_ENV=production`, beside it going through for `preview`, `development` and unset.
  `scripts/design-page-browser.mjs`, on a fresh production build of this branch, saw `/design`
  answer 404 as the public site beside `/` answering 200, then 200 as a preview, with no script
  errors. A first try sent the page to `/design/-/not-found`, which the gate caught again, and the
  server answered 500; the target is now `/-/not-found`.
- **Measured** at 1280 wide: the six fixed sizes 32, 24, 17, 15, 13, 12; corners 6, 8, 12, 16 and
  fully round; the twelve gaps; weights 400 to 700; all 42 colours and both shadows printed a value.
  At 390 wide the page does not scroll sideways.
- **Pictures**, light and dark: [1280 light](pictures/task-3-reference-light-1280.webp),
  [1280 dark](pictures/task-3-reference-dark-1280.webp), [390 light](pictures/task-3-reference-light-390.webp)
  and [its end](pictures/task-3-reference-light-390-end.webp), [390 dark](pictures/task-3-reference-dark-390.webp)
  and [its end](pictures/task-3-reference-dark-390-end.webp). The phone pictures are in two parts
  because Chrome takes no picture taller than about 16,000 pixels.
- **Checks,** on this branch: `npm test`, 383 of 383 passing, none skipped; lint; the type check; a
  production build. After the shadow fix below: 385 of 385, lint, the type check and a fresh build.

**Found and fixed, with the owner's yes** (2026-12-13, on `task/design-system/3-dark-shadows`):
the shadow classes ignored dark mode. Tailwind writes a shadow's value into its class when it builds
it, so the 16 places that use `shadow-card` or `shadow-float` (the map's note, buttons and menus,
the confirm and save dialogs, the file menu, the phone sidebar and result sheet, the main button,
the chosen option, the skip link) kept the light shadow in dark mode, where the card shadow should
be off and the float shadow deeper (owner, 2026-11-21). The theme now names each shadow as
`var(--shadow-card-value)` and `var(--shadow-float-value)`, set in `:root` and changed by both dark
blocks, and Tailwind keeps a `var()` as it is. No class name changed. `scripts/shadows.test.mjs`
asks Tailwind's own compiler what it builds for both classes, and fails on a shadow typed straight
into the theme, beside the real lines passing; it also holds both dark blocks to the values.
`contrast.test.mjs` now reads the light theme from both the theme and the plain `:root` block. On a
fresh build, `design-page-browser.mjs` saw the card class draw no shadow in dark mode and the float
class take the deeper one; the phone menu measured `rgba(46, 30, 34, 0.12)` and `0.26` before and
`rgba(0, 0, 0, 0.55)` and `0.75` after ([before and after](pictures/task-3-dark-shadow-menu-before-after.webp)).
The task's pictures above were retaken after the fix. Not seen: a map's controls in dark mode, which
need a lookup with the data keys this worktree lacks.

**Found, not fixed** (outside this task):

- **Four shared looks are used by no screen:** `STATUS`, `FACTS`, `FACT_LABEL` and `STEPS`.
  `FACTS`'s own note says three columns while its grid has two; the page draws it with the icon
  inside the label.
- **The "when to use" lines** for the 40, 48 and 64-pixel gaps are this session's reading of where
  the landing page uses them; no class uses them yet.

**Not verified:** a real Vercel preview link and the live site; whether Vercel asks a visitor to
sign in before a preview link (its Deployment Protection setting); a screen reader on the page.

### Task 4: Small pages: file check, account, settings, draw guide

Done 2026-12-13 on `task/design-system/4-small-pages`, merged into `plan/design-system` the same
day, after `main` was merged into the plan branch.

- **The four style files.** `AccountFrame.module.css` and `Settings.module.css` are deleted; their
  looks are classes, Settings' in a new `settings-looks.ts`. `check.module.css` keeps one "when
  this contains that" rule (the found h2, which the reading pages' `.page h2` would otherwise
  shrink) and print. `DrawGuide.module.css` keeps the guide's keyframes and timing only.
- **Two owner decisions in the question panel:** the pointer takes **float's version for a shape**,
  `--shadow-float-shape` in `globals.css`: float's two soft shadows as `drop-shadow()`s, without the
  rim, since a shape's outline is its rim. It is on `/design`, and `shadows.test.mjs` holds it to
  float in light and both dark blocks, beside a drifted value failing. The guide's animation **stays
  in its own file**, which adds a fourth allowed item to P14D-8: an animation of several parts on one
  timeline. The spotlight now dims with `--color-scrim`, and the guide's words take float like
  everything over the map.
- **Changes the owner asked for from the pictures** (recorded in
  [`screens.md`](../../decisions/screens.md#settings-fields-and-links-plan-14-task-4)): text fields
  take their card's colour, not the page shade (sign-in, sign-up, the file check's paste box);
  Settings is one flat list without group headings, one grey line per row only where it adds
  something (mockup 2 of two); the display mode switch is three icons on the lookup switch's track,
  in Paper and moss's wash when chosen; My plots, Privacy and Delete account are plain links; no
  button is stretched past its words, except the sign-in and sign-up button, which the owner kept
  wide. `settings-layout-browser.mjs` now checks that no action is stretched and that only buttons
  have an edge; `palettes-browser.mjs` and `shell-browser.mjs` find the switch by its name.
- **Wide buttons across the app,** measured on every page that opens without an account at 1280
  and 390 wide: only the sign-in and sign-up button, kept by the owner. The lookup's "Radius, metres"
  label spans its row (248 pixels for 121 of words); it is a label, in task 9's file.
- **Strays:** 291 in 14 files before, 275 in 10 after. The scale check's own example of a fixed
  stray moved to a lookup one, since the file check's is gone.
- **Pictures,** before and after at 1280 and 390 wide, approved by the owner one screen at a time:
  the file check ([light](pictures/task-4-file-check-light.webp), [dark](pictures/task-4-file-check-dark.webp)),
  sign-in ([light](pictures/task-4-sign-in-light.webp), [dark](pictures/task-4-sign-in-dark.webp)),
  Settings ([light](pictures/task-4-settings-light.webp), [dark](pictures/task-4-settings-dark.webp))
  and the draw guide ([light](pictures/task-4-draw-guide-light.webp), [dark](pictures/task-4-draw-guide-dark.webp)).
  Before is the plan branch at `75cf6f5`; after is this branch's last build.
- **Checks,** on a fresh production build of this branch: `npm test`, 386 of 386 passing, none
  skipped; lint; the type check; `file-check-browser`, `guide-browser` (with reduced motion),
  `palettes-browser` and `shell-browser` passing. `account-browser` stopped before loading a page:
  this worktree has no `.env.local`, because the main folder has none, so there is no database.

**Not verified:** Settings and the sign-in window as a signed-in person, and `account-browser` and
`settings-layout-browser`, all of which need the development database; the map's controls in dark
mode, which need the data keys; a screen reader on the icon-only switch.

### Task 5: The map's pieces

Done 2026-12-14 on `task/design-system/5-map-pieces`, merged into `plan/design-system` the same
day, after `main` was merged into the plan branch (only `docs/status.md` and `package-lock.json`
came in, without a clash).

- **Everything over the map takes float** (P14D-7): MapLibre's zoom buttons' box and the credit
  in `globals.css`, the forest-layer button, "Zoom to plot", the tick and the cross, and the map's
  two notes. Float's rim is their edge, so the buttons lost their own one-pixel line. The layer
  menu and the plot's area label already took float.
- **Three shared looks** in `ui.ts`, approved by the owner from the pictures: `MAP_GLYPH`, a square
  around an icon beside the zoom buttons (the forest layer, Zoom to plot), and `MAP_ROUND` and
  `MAP_ROUND_MAIN`, the cross and the tick. They are on `/design`. "Retry" in the layer menu takes
  `LINK`.
- **One solid hover on the map,** `--map-hover` in `palettes.css`: MapLibre's buttons typed it by
  hand as a colour mix, and the cross used the see-through `--color-hover`, so the map showed
  through it under the pointer, the fault plan 12's P12-13 fixed for the forest button. Both now
  share the named one; it is on `/design`.
- **Two owner decisions in the question panel** (2026-12-14): the legend swatch stays **square**,
  as the forest map's cells are, so its dead `rounded-sm` went rather than becoming a corner; and
  the zoom bar knob's 5-pixel shift, which centres it on its line, is a **named exception** in the
  scale check, the sixth, recorded in [`screens.md`](../../decisions/screens.md#one-scale-for-type-corners-gaps-weights-colours-and-shadows).
  The swatch draws with `--map-jrc-forest`; the zoom bar's track ends are fully round, as they
  were at 2 pixels on a 4-pixel line.
- **Strays:** 275 in 10 files before, 268 in 9 after. No map entry is left.
- **Pictures,** before and after at 1280 and 390 wide, approved by the owner on 2026-12-14:
  [close-up of the controls](pictures/task-5-map-closeup.webp), [light](pictures/task-5-map-light.webp),
  [dark](pictures/task-5-map-dark.webp). Before is the plan branch at `b961939`, after this
  branch's build; both from a production build in a sealed headless Chrome, with the lookup's
  fixture answer.
- **A check changed by this task:** `map-controls-browser` read the zoom-to-plot button's colour
  the moment it switched the theme, and the shared look's colour fade made it read a colour
  halfway. It now waits for every colour fade to end (fades only, since the loading ring turns for
  ever), then passes.
- **Checks,** on a fresh production build of this branch: `npm test`, 386 of 386 passing, none
  skipped; lint; the type check; `map-browser`, `map-controls-browser`, `credit-browser` and
  `drawing-tools-browser` passing.

**Found, not fixed:** the layer menu and the plot's area label keep a one-pixel line inside float's
rim, so their edge is drawn twice; left for task 10.

**Not verified:** the layer menu on a phone, since closing the phone's result sheet clears the
plot, so the phone pictures show drawing only; the two notes over the map, in no picture; real
phones, Safari and Firefox.

### Task 6: Plot chat and the save form

Done 2026-12-14 on `task/design-system/6-chat-and-save`, merged into `plan/design-system` the same
day, after `main` was merged into the plan branch (only task 5's own copies came in).

- **`PlotChat.module.css` is deleted.** Its looks are classes, named at the top of
  `PlotChat.tsx`; nothing in it was a kind P14D-8 lets a style file keep. Each gap and corner
  moved to the nearest step: the question bubble's corners to 12 with its small corner at 6, the
  "Try asking" pills and the Explain button fully round, the typing box 12. The fade at the
  conversation's foot is Tailwind's mask class, with no colour typed, so DS-Q6's `#000` exception
  went; the source number's `.75em` stays an exception, now in `PlotChat.tsx`. The typing box keeps
  its own ring off with an `!`, since the app's keyboard ring sits outside Tailwind's layers.
- **A quiet dropdown,** `FIELD_QUIET` in `ui.ts`, for the chat's AI model menu: borderless, small
  and as wide as its choice. Written as its own string rather than `FIELD` with overrides, since
  two classes for one property leave the winner to Tailwind's order. `dropdowns.test.mjs` accepts
  it beside `FIELD`; it is on `/design`.
- **The save form's title** is `text-17`, as the other dialog titles are; its `text-18` named no
  size, so it showed at 15.
- **Strays:** 268 in 9 files before, 227 in 7 after. No entry is left for the chat or
  `SavePlot.tsx`.
- **Pictures,** before and after, light and dark, approved by the owner on 2026-12-14: the chat at
  1440 ([desktop](pictures/task-6-chat-desktop.webp)) and in the phone's sheet at 390
  ([phone](pictures/task-6-chat-phone.webp)), with a question, its answer and the two source
  numbers, and the [save form](pictures/task-6-save-form.webp). Before is the plan branch at
  `b53d97a`, after this branch's build; signed in with a throwaway account on the development
  database, the answer and the AI's words the checks' fixtures.
- **The keys:** the main folder has no `.env.local`, so with the owner's yes (2026-12-14) the old
  `Capstone project` folder's, dated 2026-11-19, was copied into this worktree unread. Every
  signed-in check refuses any database but the development branch, and deleted its account.
- **Checks,** on a fresh production build of this branch: `npm test`, 386 of 386 passing, none
  skipped; lint; the type check; `chat-button-browser`, `touch-size-browser` and
  `save-dialog-browser` passing.

**Not run:** `ai-browser`, which makes three live AI requests on the owner's OpenRouter key; the
task lets it be reported instead.

**Not verified:** the AI explanation box and the phone's source note in the new looks, in no
picture, though `chat-button-browser` opens and shuts the note; the keyboard ring on the model
menu and the source numbers now sits 2 pixels out, as everywhere else, rather than 1; real phones,
Safari and Firefox.

### Task 7: Reading pages

Done 2026-12-14 on `task/design-system/7-reading-pages`, merged into `plan/design-system` the same
day, after `main` was merged in (only plan 14's own doc copies came in).

- **`editorial.module.css` is deleted.** Its 353 lines served 15 pages. The looks several pages
  share are classes in a new `src/components/page-looks.ts`, as Settings' are in
  `settings-looks.ts`: the frame (`PAGE`), the title and its line (`HEADING`), the narrowed reading
  page, the empty or signed-out notice, the back link, and a source's picture and its caption. Each
  page's own looks sit at the top of its file (the country list, Sources and method, About, Next
  steps, a country's page). Nothing in the file was a kind P14D-8 lets a style file keep: the
  "contains a picture or not" rules on the method page became a choice in the page's code, since
  the code knows which sources have a picture.
- **One new variant,** `roomy` in `globals.css`: a screen at least 1024 wide and 640 tall, where
  the country list scrolls between its search and its pages. It is the old file's one media query,
  named once rather than typed on ten classes.
- **Folds,** each gap to the nearest step (for a 6.4-pixel gap, 8 unless it sits inside a small
  mark): the page's foot 56 → 48; the method page's sections' spacing, a growing 24 to 36, now 32
  (24 on a phone); the source cards' 21 → 20; a services row's 15 → 16; the countries' row
  padding 18 → 20 across and 11 → 12 down; the Next steps steps' phone indent 54 → 48. The text
  that the old file sized by hand now takes its size's own line height: 12-pixel text 18 → 16.8
  tall, 13-pixel text 19.5 → 18.85, so the phone's country rows are a few pixels shorter.
- **The h2 rule.** Every page's titles still take the section size from the frame, as `.page h2`
  did; the method page's three section titles keep their 24 with an `!`, since a class on the
  heading cannot outrank the frame's rule otherwise. The file check's found heading keeps its own
  rule in `check.module.css`, whose note now points to `page-looks.ts`.
- **Measured, not only seen:** every element of the 11 pages that used the file was measured
  before and after, at 1440 and 390 wide, light and dark (32 properties each: sizes, weights,
  colours, gaps, corners, borders, shadows). No text size, weight, colour, shadow, display or
  position changed; no element was added or lost. Every difference is one of the folds above or a
  line height, plus three that draw nothing: a border colour on a side with no border, the method
  page's contents links' corner (they have no edge or fill), and the hidden "EU classification"
  words' screen-reader offset.
- **Strays:** 227 in 7 files before, 160 in 6 after (the file's 67 uses). No entry is left for it.
- **Pictures,** before and after, light and dark, from production builds in a sealed headless
  Chrome (before is this branch at `eb206fb`, after its build with the change): Sources and
  method ([desktop](pictures/task-7-method-1440.webp), [phone](pictures/task-7-method-390.webp)),
  the country list ([desktop](pictures/task-7-countries-1440.webp), [phone](pictures/task-7-countries-390.webp)),
  About ([desktop](pictures/task-7-about-1440.webp), [phone](pictures/task-7-about-390.webp)) and
  Next steps ([desktop](pictures/task-7-next-steps-1440.webp), [phone](pictures/task-7-next-steps-390.webp)).
  The owner approved them on 2026-12-14.
- **Checks,** on a fresh production build of this branch: `npm test`, 386 of 386 passing, none
  skipped (the links check among them); lint; the type check; `country-browser`,
  `result-text-browser --only=country`, `icon-align-browser`, `responsive-browser`,
  `motion-browser`, `phone-browser --fixture`, `shell-browser`, `file-check-browser`, `csp-browser`
  and `palettes-browser` passing. `interface-browser` passed every reading page signed out, then
  failed twice outside this task: Tab never leaves the lookup page (the same failure on the build
  before this task, at `eb206fb`), and its signed-in half needs the database. `phone-browser`
  without `--fixture` waits for a live map answer, which needs the data keys.

**Not run:** `focus-ring-browser` and `interface-browser`'s signed-in half, which need the
development database; this worktree has no `.env.local`.

**Found, not fixed:** on `/lookup`, signed out, Tab misses 20 of the page's 21 controls
(`interface-browser`), on this task's build and the one before it; left for task 9.

**Not verified:** the Account and My plots pages signed in; real phones, Safari and Firefox.

### Task 8: Landing page

Done 2026-12-14 on `task/design-system/8-landing`, merged into `plan/design-system` the same day,
after `main` was merged in (`AGENTS.md` kept the plan branch's version, which holds both main's
and task 4's lines).

- **`landing.module.css` is deleted.** Its 181 lines served only the landing page. Its looks are
  classes named at the top of `src/app/page.tsx`. Nothing in it was a kind P14D-8 lets a style
  file keep: its media queries became variants, and its three step pictures are a mask set by a
  class.
- **The growing sizes, onto the scale.** The hero title takes `display-lg` and "What the maps show"
  takes `display`. The hero title's old height cap moved into `display-lg` itself: it is now
  `clamp(36px, min(14cqi, 9svh), 88px)`, so on a short laptop screen it still shrinks to keep the
  three steps on screen. The step titles take 24 (32 on a large, tall screen), the introduction 17
  (24 there), the step text 15 (17 there), the buttons 17. On a phone the scale's own phone step
  applies: titles 26, the hero title 50 on a 390 phone (it was 46); the introduction and the buttons
  stay at 16 as before. The footer headings' weight 650 → 600.
- **Two new variants** in `globals.css`, replacing the old file's sizes that grew and shrank with
  the window: `wide`, a screen wider than 1024, where the introduction and the three steps fit the
  window's height; and `poster`, a screen at least 1280 wide and 832 tall, where the page's text
  and spacing take the next step up. `poster` first started at 720 tall, which pushed the steps
  below the fold at 1280×720 and 1280×800; 832 keeps them on screen.
- **Seen in the pictures:** at 1440 the two buttons now sit side by side (they were stacked, with
  their words at 20); the header links sit 40 further right, since the room kept for the
  light/dark switch is 64, the scale's largest gap, not 104; the "Sources" section's spacing is 64
  where it was 72 to 86. On a tablet the step titles are 24 (they were 22.4), and the gutters
  between the steps are 12 there, so "Read the evidence" stays on one line.
- **Measured, not only seen:** every element of the page was measured before and after at the four
  sizes below, light and dark. Beyond the changes above: gaps folded to the nearest step, the
  header's words keep the page's ink colour with an `!` (the palette's rail rule would otherwise
  give them the rail's body colour), and the logo keeps its size the same way.
- **Strays:** 160 in 6 files before, 119 in 5 after. No entry is left for the landing page.
- **Pictures,** before and after, light and dark, from production builds in a sealed headless
  Chrome (before is this branch at `5e4018b`): [1440×900](pictures/task-8-landing-1440.webp),
  [1280×600](pictures/task-8-landing-1280.webp), [768×1024](pictures/task-8-landing-768.webp) and
  [390×844](pictures/task-8-landing-390.webp). The owner approved them on 2026-12-14.
- **Checks,** on a fresh production build of this branch: `landing-fold-browser` passing at its 20
  sizes (it passed at all 20 before the change too); `npm test`, 386 of 386 passing, none skipped;
  lint; the type check; `palettes-browser`, `motion-browser`, `responsive-browser`, `shell-browser`, `csp-browser`, `font-browser` and `touch-size-browser` passing.

**Not verified:** palettes other than Paper and moss in the pictures; real phones, Safari and
Firefox.

### Task 9: Lookup page

Built 2026-12-14 on `task/design-system/9-lookup`, during the unattended run, after `main` was
merged into the plan branch. The owner approved the pictures the same day, and it merged into
`plan/design-system` then.

- **Every value is on the scale.** `LookupWorkspace.module.css` had 95 off-scale uses; it now has
  none but the 16-pixel text box under a finger, the scale's named exception. Its entry is gone
  from the check's list.
- **What the plan named:** the title takes the smaller display size (on a tablet beside the map and
  on a phone, 24); the start page's box and the result card take the large corner, 16; the figure
  boxes take the named wash from `palettes.css` instead of typed colours; table headings and the
  plot's size line are semibold, 600, not 650; the narrowest touch toolbar keeps its border instead
  of a shadow drawn inside.
- **The figures** take the smaller display size too, as DS-Q1's fold says for 28 (DS-Q11): 28 on a
  phone, about 38 to 40 on a laptop.
- **The insets** that grew with the window are steps: 24 beside the page's words, and round the map
  20 from 1280 wide, 16 below, 12 on a phone. The start page's room above the title still grows
  with the window's height; it is now the grid's first row, held by an empty box, not a padding.
- **Moved into classes** (DS-Q12): the help line, the radius buttons, the coordinate check box, the
  country's head and tables, the plot's printed size, the table caption and the two splitters.
  What stays in the file changes a part by the page's state (start page, open result or chat,
  touch, window size), or is print or the map library's own parts. One dead rule, `.hint`, used
  nowhere, is gone. The file is 745 lines (780 before).
- **Seen in the pictures:** the larger title beside a result (33 → 40 at 1440) and figures (28 →
  40); lighter table headings; the start page title a little smaller (41.6 → 40); on a phone the
  title 26 and the toolbar's words 14, the scale's phone step. Corners move by a pixel (9 → 8,
  7 → 6, 5 → 6). Spacing moves by one or two pixels.
- **Measured, not only seen:** every element of the four states (start page, plot result, point
  result, a country's page) at 1440×900, 1366×768 and 390×844, light and dark, before and after.
  No colour or element changed except as above; the start page's title sits where it was.
- **The scale check's self-test** used a lookup stray as its example; it now uses the loading
  line's, since the lookup has none left.
- **Strays:** 119 in 5 files before, 24 in 4 after.
- **Pictures,** before and after, light and dark, from production builds in a sealed headless
  Chrome, with made-up map answers (before is the plan branch at `e8d4c27`): the start page
  ([1440](pictures/task-9-start-1440.webp), [1366](pictures/task-9-start-1366.webp),
  [390](pictures/task-9-start-390.webp)), a plot result ([1440](pictures/task-9-plot-1440.webp),
  [1366](pictures/task-9-plot-1366.webp), [390](pictures/task-9-plot-390.webp)), a point result
  ([1440](pictures/task-9-point-1440.webp), [1366](pictures/task-9-point-1366.webp),
  [390](pictures/task-9-point-390.webp)) and a country's page
  ([1440](pictures/task-9-country-1440.webp), [1366](pictures/task-9-country-1366.webp),
  [390](pictures/task-9-country-390.webp)). The owner approved them on 2026-12-14.
- **Checks,** on a fresh production build of this branch: `npm test`, 386 of 386 passing; lint; the
  type check. 34 browser checks pass, signed in on the development database where they need it:
  `lookup-start`, `lookup-box`, `lookup-head`, `lookup-polish`, `lookup-intake`, `lookup-views`,
  `plot-pane`, `plot-queue`, `spot-map`, `drawing-tools`, `map-controls`, `map-rebuild`,
  `touch-size`, `shell`, `splitters`, `panes-motion`, `expand`, `outline`, `finish-place`,
  `result-actions`, `save-dialog`, `saved-plots`, `country`, `chat-button`, `evidence-sheet`,
  `guide`, `focus-ring`, `palettes`, `responsive`, `icon-align`, `sign-out-back`, `motion`, `csp`
  and `phone-browser --fixture` (it failed once waiting for a page to load, then passed twice).
- **Failing before and after alike,** on the plan branch without this task too: `circle` (the
  accent shows on the map before anything is drawn: 151 pixels before, 160 after), `credit` (the
  credit folds late), `result-text` (the time line reads "+5:30", this laptop's time zone),
  `rail-return` (waits for "Boundary ready"), `intake-preview --local` (waits for the database
  labels) and `interface` (below).

**Found, not fixed:** on `/lookup`, signed out, Tab misses 20 of the page's 21 controls, and signed
in it misses the radius's two buttons (which are out of the Tab order on purpose). Both fail the
same way without this task.

**Not run:** `ai-browser` and `plot-browser`, which spend live AI or map requests;
`lookup-browser` and `preview-browser`, which need a preview link.

**Not verified:** palettes other than Paper and moss; real phones, Safari and Firefox.

### Task 10: Review and deliver

Done 2026-12-14 on `task/design-system/10-deliver`, during the unattended run, after `main` was
merged into the plan branch.

- **The list of strays is gone.** The last 24 values in four files came onto the scale: the
  sidebar's rows and headings (gaps 10 → 8, side room 10 → 12), the loading line's gap, the page
  footer's gap, the dropdown's options, the palette chooser, the splitter's grip (round now), and
  the print sheet's margins and spacing (millimetres to pixels: 14 mm → 48, 2 mm → 8, 1 mm → 4,
  0.6 mm → 2). `scripts/design-scale-strays.json` is deleted; the check passes with none.
- **Two questions for the owner,** asked during the run and answered on 2026-12-14:
  - *A padding round a phone's notch or home bar,* "the larger of a step and the safe area", is
    judged by its step. The check now reads it so, and a self-test shows a step off the scale
    there still failing.
  - *The room kept for the floating theme switch* (104 pixels on the phone's top bar, 88 beside a
    pane's title) stays as named exceptions, places rather than gaps.
- **The exceptions are shared.** They moved from the check into `scripts/design-reader.mjs`, so
  the inventory page names the same ones. Eight values, each with its reason.
- **The inventory, rerun:** [inventory-after.html](inventory-after.html). It now judges text
  sizes, corners and gaps as the check does (task 1's version knew only "a multiple of 4"):
  **0** off the scale, against **57** in the first [inventory](inventory.html), and 7 named
  exceptions. Its two "classes that do nothing", `gap-4` and `m-4` on the reference page, are
  words in a sentence, not classes.
- **The review of the whole plan branch** (`tc-diff-reviewer`, every code change against `main`)
  found three things to fix, each checked here before fixing:
  - *DS10-R1:* the file check's table heading, which stays in view as the rows scroll, had taken
    the see-through wash of the shared table look; the rows showed through. It has its solid fill
    again.
  - *DS10-R2:* `design-page-browser` expected two shadows; the reference page has drawn three
    since the shape's shadow came in. It failed every run; it passes now.
  - *DS10-R3:* the landing header's room for the theme switch went from 104 to 64 in task 8.
    Measured here: under a finger, where the switch shows all three knobs (90 wide), "Sources"
    ran under it from 768 to 1100 wide. It has its 104 again, a named exception like the phone
    bar's; the gap is now 25 to 40 pixels. With a mouse it was never covered.
  - Also fixed: two shared looks, a prop and a text replace that nothing used (DS10-R5).
- **The review's other findings, not fixed** (suggestions, none breaks anything today):
  - *DS10-R4:* the check passes a misspelt named size or corner, a weight typed as `font-[650]`,
    and a size inside the CSS `font` shorthand. Nothing in the code does these now.
  - *DS10-R6:* the method page types its own section look; About and Next steps re-type the icon
    box; the map's inset is typed in four places beside `--map-inset`.
  - *DS10-R7:* the file check and Settings change a shared look by replacing words in it; if the
    look's words change, the replacement silently stops.
  - *DS10-R8:* the inventory page's prose still says gaps and weights have no written scale, it
    judges weights the old way, and its list of shared looks misses four.
- **The security scan** (`tc-nextjs-security-scanner`, every changed file) found nothing: no key,
  no new browser-visible variable, no new package, no server route or action changed, the
  security policy unchanged, and the inventory page escapes everything it reads.
- **`settings-layout-browser`** failed on its first run, the first since task 4 rewrote it: it
  named the Sign out button by every word inside it, hidden busy words too. It names it by its
  accessible name now, and passes.
- **Pictures:** the sidebar, before and after, light and dark, at 1440
  ([sheet](pictures/task-10-sidebar-1440.webp)): rows a pixel or two closer. The rest of task
  10's folds are print, a dropdown's options and a 2-pixel gap in the palette chooser.
- **Checks,** on a fresh production build of this branch: `npm test`, 386 of 386 passing; lint;
  the type check; the build. Browser checks passing, signed in on the development database where
  they need it: `shell`, `palettes`, `splitters`, `responsive`, `motion`, `csp`, `touch-size`,
  `focus-ring`, `icon-align`, `settings-layout`, `design-page`, `evidence-sheet`, `saved-plots`,
  `plot-pane`, `plot-queue`, `lookup-polish`, `lookup-head`, `sign-out-back`, `panes-motion`,
  `account`, `landing-fold`, `font` and `file-check`.

**Still failing, as before the plan:** `circle`, `credit`, `result-text`, `rail-return`,
`intake-preview --local` and `interface` (task 9's note). On `/lookup`, signed out, Tab still
misses most controls.

**Not verified:** the print sheet on paper; palettes other than Paper and moss; real phones,
Safari and Firefox; the Vercel preview, which the pull request builds.

### Pull request #72: final review and merge

Reviewed 2026-12-14 in a session of its own, at the owner's request, after `main` (docs only, up to
`317979e`) was merged into the plan branch. Four reviews ran at once: the diff reviewer,
`/code-review`, and the Next.js and Vercel security scanners. Each finding was checked against the
code; ids `PR72-`.

- **Fixed, no decision needed:**
  - *PR72-R1:* on the file check and a saved plot, the page frame's title size overrode the chat
    panel's title, which drew larger and lighter than on the lookup. It keeps its own size.
  - *PR72-R6:* the map's shared buttons darkened under the pointer while disabled ("Zoom to plot"
    before anything is drawn); before the plan they had no hover. Only an enabled button does now.
  - *PR72-C3:* the proxy's header still said the app has no accounts. The phrase is gone.
- **Fixed, by the owner's answers (2026-12-14):**
  - *DS10-R4, PR72-R8:* the scale check now fails a misspelt size or corner token in a style file,
    a weight typed as a number (`font-[650]`), a size inside the `font` shorthand, and a spacing
    class with no name on the scale (`p-(--inset)`, `gap-foo`). A new self-test adds each to a copy
    of the code and sees it fail, beside the right spelling of each passing. Two words in a sentence
    on the reference page ("gap-4,", "m-4,") were read as classes; a trailing comma now ends a word.
  - *PR72-R2:* the landing hero size was held to 9% of the window's height on every screen; the
    owner's convention of 2026-11-23 holds only desktops (wider than 1024) to it. Restored. Measured:
    40 pixels on a phone turned sideways (844×390), as on `main`; 65 at 1440×720.
  - *PR72-R3, PR72-R4, DS10-R8:* removed style rules that could never apply (the drawing toolbar
    always floats on the map, which switches off the container they asked about), the start page's
    empty box (hiding it moved nothing at four window sizes, measured), and a settings link's
    placement in a plain block. The inventory page now states the gap and weight scales, judges
    weights by them and draws the four looks it missed.
- **A fresh read of the fixes** (ids `PR72-F`), before the merge, found the scale check still
  passing a misspelt spacing variable (`gap-(--spacing-contrl)`, `var(--spacing-typo)`), now failed
  against the theme's spacing names (*F1*); the chat title still taking the frame's line height and
  letter spacing, now its own (*F2*); a weight inside the `font` shorthand unjudged (*F3*); two
  inert rules from the toolbar's old place in the page grid, removed (*F4*); and the inventory's
  headline skipping unbuilt weights (*F5*). All five fixed; the self-test now adds nine slips.
- **Left for a session of its own (owner, 2026-12-14):** DS10-R6, DS10-R7 and PR72-R7, looks typed
  in several places and two map hovers a shade apart. Fixing them moves screens the owner would see
  first.
- **Checked, no action:**
  - *PR72-S1 (Next.js scan), wrong:* `/%64esign` does not reach the design page on the live site. On
    a production build it answers 404 with the gate off too: Next does not match an encoded path.
  - *PR72-DEP-L1 (Vercel scan):* the page's gate reads `VERCEL_ENV`, which Vercel supplies when the
    project's system variables are on. Sign-in already reads `VERCEL_URL` from the same setting.
  - *PR72-R5:* the draw guide's darker shade is task 4's recorded choice, approved in its pictures.
- **Seen, not fixed (from before the plan):** a page frame sets every `h2` and `h3` in it to 17
  pixels, overriding a component's own size: the saved plot's "Results" heading, the country
  page's background label, a pane's title. It was the same with the old style file. Fixed after
  the merge: see [*the heading override*](#after-the-merge-the-heading-override).
- **Checks,** on a fresh production build of the fixed branch: `npm test` 387 of 387, lint, the type
  check and the build. 30 browser checks pass in a sealed headless Chrome, signed in on the development database where they need it: task 10's 23, and `map-controls`, `drawing-tools`, `lookup-start`, `chat-button`, `guide`, `phone` and `outline` for the screens the fixes touched. The six that fail on `main` without the plan were not rerun.
- **Deploy:** GitHub's checks and Vercel's preview passed on the last code commit `96a5516` before the merge. Squash-merged into `main` as `e9d1b12` on 2026-12-14. Vercel reports its production deployment of `e9d1b12` complete. The live site serves it, checked the same day in a sealed headless Chrome: the landing page's styles carry the new display size, and `/design` answers "Page not found", so Vercel supplies `VERCEL_ENV` there (PR72-DEP-L1 closed).

### After the merge: the looks still typed in several places

Done 2026-12-14 on `fix/shared-looks` off `main`, in a session of its own, as the owner asked when
landing PR #72; [PR #74](https://github.com/palasuhas/eudr-plot-evidence/pull/74) was
squash-merged into `main` as `74ba453` the same day. The owner chose this list for the record, over
a plan of its own.

- **DS10-R6:** the map, the result's column and the rows beside them use `--map-inset` by name
  instead of typed numbers, so the inset is set once at each width. The scale check now judges a
  style file's own named spacing by every value the file gives it. Its self-test shows a wrong
  value failing beside a right one passing. About and Next steps share `ICON_BOX` (page-looks.ts).
  The method page's section title is `SUBHEAD` at 24.
- **DS10-R7:** no shared look is changed by replacing its words. `OUTLINE_ICON`, `FIELD_AREA`,
  `FOLD_SUMMARY_LG`, `FRAME_TALL`, `LINK_DELETE` and `ROW_LINK_DELETE` are named variants, built
  from the look without its size or colour where they share the rest of it (`FRAME_TALL`, with
  no edge, shares only the scrolling), and the design page draws each one (owner
  approved the pictures). `OUTLINE_ICON` in ui.ts had the same flaw and was fixed too.
  `scripts/shared-looks.test.mjs` fails if a replacement comes back, or if a hover over the map is
  typed by hand.
- **PR72-R7:** Undo and Clear hover with `--map-hover-raised` (palettes.css): the map hover's step,
  taken from the raised box they rest on. The owner chose this from pictures, over the zoom buttons'
  hover, which lands about where these buttons rest in light mode and barely shows.
- **Pictures:** each changed screen was shot before and after in a sealed headless Chrome through
  `scripts/shoot.mjs`, the before set on an untouched copy of `main`. About, Next steps, Sources and
  method, the file check, Settings signed in and a lookup result at two widths match pixel for
  pixel. The only other differences were a throwaway account's e-mail address and the map's zoom
  slider caught mid-move. The lookup's map layout measures the same at 1440, 1024 and 390, light and
  dark.
- **Checks:** `npm test` 392 of 392, lint, the type check and the build pass. `design-page`,
  `drawing-tools`, `file-check`, `settings-layout`, `map`, `icon-align`, `shell`, `responsive`,
  `lookup-views` and `expand` pass in the browser, with the signed-in steps on the development
  database. `dropdowns.test.mjs` now imports `FIELD` rather than matching its text.
- **The heading override** (see *Seen, not fixed* above) goes to a session of its own (owner,
  2026-12-14).
- **Review (ids `PR74-`):** a diff review, `/code-review` and two security scans. The scans found
  nothing in scope. Nothing was Critical or High; all seven findings were fixed on the branch:
  - Undo and Clear's own grey hover, which a stronger rule always hid, is removed, and the guard
    now sees their rule (R1).
  - The scale check counts a named spacing's last value written without a semicolon (R2).
  - The ui.ts header and this record say `FRAME_TALL` is typed on its own (R3), and status.md no
    longer claims every screen matched pixel for pixel (CR1).
  - The design page's delete sample is a real link (CR3).
  - By the owner's answers: the guard fires only on names the shared-look files export, and its
    header says what it cannot catch (R4); the design inventory draws `LINK_DELETE` and
    `FIELD_AREA`, and `shared-pieces.test.mjs` imports the looks (R5).
  After the fixes, `npm test` passed 391 tests, plus `db-timeout`, which timed out under the full
  run's load and passes alone; lint, the type check and the build pass. GitHub's checks and
  Vercel's preview passed on the head `e922224`, and the owner said merge.
- **Not verified:** palettes other than Paper and moss; the static pages in dark mode; real phones,
  Safari and Firefox. The browser checks were not rerun after the review's fixes.

### After the merge: the heading override

Done 2026-12-14 on `fix/heading-fallback` off `main`, in a session of its own (owner), once PR #74
had merged, since both change `page-looks.ts`. [PR #75](https://github.com/palasuhas/eudr-plot-evidence/pull/75)
was squash-merged into `main` as `d23266e` the same day at the owner's word, after GitHub's checks
and Vercel's preview passed on its head `9ac5c4e`; Vercel reports its production deployment of
`d23266e` complete.

- **Why it went wrong:** the page frame (`PAGE` in `page-looks.ts`) styled the titles inside it
  with rules that weigh more than one class, so a title's own size lost. "Background for the
  country" on a country page asked for 15 and was drawn at 17.
- **The fix:** the frame's title look is now a fallback. Its rules are written `[:where(&)_h2]`,
  which Tailwind 4.3.3 compiles to `:where(.cls) h2`, weighing less than any one class, so a
  title's own size, weight, line height or letter spacing wins and a plain title still takes the
  frame's 17 at 600. The frame's line height rides on its size (`text-17/[1.3]`), so a title that
  sets only its size gets that size's own line height (review PR75-R1, below). The method page's
  section title and the chat's title no longer need their `!`.
- **Measured, not only seen:** the size, weight, line height and letter spacing of all 184 `h1`,
  `h2` and `h3` were read before and after in a sealed headless Chrome, through `shoot.mjs`: every
  page at 1280 and 390 wide, the file check with a file, and signed in on the development database
  a lookup result, the chat, the save dialog, My plots, a saved plot (also at 390), Account and
  Settings. Four titles change, and the owner approved their before and after pictures:
  "Background for the country" 17 → 15; the file check's "The file" title weight 600 → 500; My
  plots' pane title "Saved plot" 17 at 600 → 15 at 700, as the lookup's pane title; and "Saved
  results, newest first" 17 at 600 → 13 at 500. After the review, the same set was measured again
  with the chat opened on a saved plot too, and the owner approved a second set of pictures:
  those titles take their own size's line height (the background and pane titles 22.5, "Saved
  results" 18.85), and the method page's three section titles 31.2 → 28.8, their 24's own 1.2. The
  chat's title on a saved plot is 15 at 700 with a 22.5 line, as on the lookup.
- **Check:** `country-browser.mjs` now shows the background title at its own 15 and its own line
  height inside the frame, beside a plain title put in the same frame at 17 and weight 600. It
  failed on the build before the fix.
- **Checks,** after the review's fixes: `npm test` 392 of 392, lint, the type check and the build
  pass. `country`, `file-check`, `saved-plots`, `chat-button`, `icon-align` and `design-page` pass
  in the browser, the signed-in steps on the development database. Before the fixes `landing-fold`
  passed too, and `chat-button` timed out once waiting for a live map result and passed when run
  again.
- **Review (ids `PR75-` for the diff review, `CR` for `/code-review`):** a diff review,
  `/code-review` and a Next.js security scan against the installed `data-security.md` and
  `content-security-policy.md`. The scan found nothing. Nothing was Critical or High:
  - *PR75-R1, CR1, CR2:* the frame's `leading-` classes set `--tw-leading`, which every size class
    reads first, so the chat's title on a saved plot fell from a 22.5 to a 19.5 line and any title
    setting only its size kept the frame's line height. The owner chose to fix the frame, with new
    pictures (above). The first `/code-review` also placed the chat on the file check; it has none.
  - *PR75-R2, R4, R5, R7, CR3, CR5:* notes in `page-looks.ts`, `PlotChat.tsx` and this record that
    overclaimed or were out of date, reworded. *CR4:* the check compared size only; it now compares
    line height too.
  - *PR75-R3, R6,* by the owner's choice: the file check's found heading takes its 24 from a class,
    and its rule in `check.module.css` is gone; the country tables' titles take the frame's look,
    with only their colour on `TILE_TITLE`. Both measure the same as before.
- **Not verified:** palettes other than Paper and moss; real phones, Safari and Firefox; the error
  pages' titles in a state that throws.

## Tasks

Every screen task (4 to 9) follows the four steps in the plan's *Screens, one at a time*: pictures
before, fold, pictures after for the owner, then shorten the check's list and rerun that screen's
browser checks. Its done line names only what is particular to it.

### 1. Write the scales into the shared styles

Add the two display sizes, the 16-pixel corner, the figures' wash and the JRC map green to
`globals.css` and `palettes.css`, and write the scale as one decision entry in `screens.md`, with
`AGENTS.md`'s *Conventions* pointing to it. No screen changes look in this task.

**Done when**

- `globals.css` names the two display sizes, each with its smallest and largest value, and the
  large corner. The owner has seen the two display sizes drawn at desktop and phone width and
  approved their values.
- `palettes.css` names the figures' wash, in light and dark, for every palette, and the JRC green
  once for all.
- `screens.md` holds the scale: the eight sizes, the three text exceptions, the five corners, the
  gap list, the four weights, the two shadows and the styling rule of P14D-8, each with its reason.
- `contrast.test.mjs` covers the new wash against the text that sits on it, in every palette and
  both themes, and passes.
- `npm test`, lint, the type check and the build pass.

**Blocked by** nothing.

### 2. The scale check, with today's strays listed

A check in `scripts/` that fails on any off-scale text size, corner, gap, weight, shadow or
hand-typed colour, in a style file or a class, unless it is on a written list of today's strays.
It reads the code with the inventory script's reader, moved into a shared module both use.

**Done when**

- `scripts/design-scale.test.mjs` runs under `npm test` and passes on the plan branch.
- The list of strays names each value with its file, and its length is recorded in the progress
  notes as the starting count.
- Beside the check, the same check run on a copy with one new stray added (a `font-size: 14px` in
  a style file, and a `rounded-[5px]` class) fails, naming the file and value; and the same copy
  without them passes.
- `scripts/design-inventory.mjs` uses the same reader and its page shows the same counts as before
  the move.

**Blocked by** 1.

### 3. The reference page

One page that draws every scale value and shared look from the real code, in light and dark, with a
line on when to use each. Where it lives is the plan's first open question; this task asks it first.

**Done when**

- The owner has chosen where the page lives, recorded in the questions file as DS-Q9.
- The page shows the eight text sizes, five corners, gap list, four weights, every palette colour,
  both shadows and every shared look in `ui.ts`, each drawn with the app's own built styles.
- It is checked in light, dark and at 390 pixels wide, with pictures in the progress notes.
- It cannot drift from the code: it is drawn by the app or generated from it, and the generator, if
  any, runs in `npm test` or the build.

**Blocked by** 1.

### 4. Small pages: file check, account, settings, draw guide

`check.module.css`, `AccountFrame.module.css`, `Settings.module.css` and `DrawGuide.module.css`.
The draw guide's pointer takes the float shadow, and its spotlight uses the scrim colour.

**Done when**

- Each of the four files holds only what P14D-8 allows, or is deleted.
- The check's list holds no entry for any of them.
- The owner has approved the before and after pictures of the file check, sign-in, settings and the
  draw guide.
- `file-check-browser`, `account-browser` and `guide-browser` pass on a fresh build. A failure
  caused by this task is fixed; any other failure is reported and not fixed here.

**Blocked by** 2 and plan 13's pull request (#68) being merged or closed.

### 5. The map's pieces

The map rules in `globals.css` and the map's code in `PlotMap.tsx`. Every control over the map takes
float. The legend swatch uses the named JRC green, and its `rounded-sm`, which does nothing today,
becomes a scale corner. The map's three hand-made buttons (`PlotMap.tsx` near lines 899, 912 and
918) and its Retry button move onto shared looks, or get one if none fits, with the owner's
approval.

**Done when**

- No colour, corner or shadow in the map's rules or code is off the scale, and the check's list
  holds no map entry.
- The owner has approved pictures of the map in light and dark, with the zoom buttons, the credit,
  the layer menu and the drawing bar showing.
- `map-browser`, `map-controls-browser`, `credit-browser` and `drawing-tools-browser` pass on a
  fresh build.

**Blocked by** 2 and plan 13's pull request (#68).

### 6. Plot chat and the save form

`PlotChat.module.css` and `SavePlot.tsx`. The chat bubbles' corners and gaps fold. `text-18` in
the save form, which does nothing today, becomes a scale size.

**Done when**

- `PlotChat.module.css` holds only what P14D-8 allows, or is deleted, and the check's list holds no
  entry for it or `SavePlot.tsx`.
- The owner has approved pictures of a chat with a question, an answer and its sources, and of the
  save form.
- `chat-button-browser` and `ai-browser` pass on a fresh build, or are reported if they need a paid
  AI call.

**Blocked by** 2 and plan 13's pull request (#68).

### 7. Reading pages

`editorial.module.css`: About, Sources and method, Privacy, next steps and the countries pages.

**Done when**

- `editorial.module.css` holds only what P14D-8 allows, or is deleted, and the check's list holds no
  entry for it.
- The owner has approved pictures of two reading pages in light, dark and phone.
- `links.test.mjs` and the reading pages' browser checks pass.

**Blocked by** 2 and plan 13's pull request (#68).

### 8. Landing page

`landing.module.css`. Its 11 growing sizes move onto the two display sizes; its gaps and corners
fold.

**Done when**

- `landing.module.css` holds only what P14D-8 allows, and the check's list holds no entry for it.
- The owner has approved pictures at 1440×900, 1280×600, 768×1024 and 390×844, light and dark.
- `landing-fold-browser` passes at its 20 sizes.

**Blocked by** 2 and plan 13's pull request (#68).

### 9. Lookup page

`LookupWorkspace.module.css`, 772 lines: the start page, the intake row, the toolbar, the result and
its phone sheet. The title moves to the smaller display size, the lookup box and result card take
the large corner, the figures take the named wash, the table headings become semibold, and the
toolbar's outline becomes a border. If the first pictures show many changes, the task splits into
start and intake, then the result, before any code moves (the plan's third open question).

**Done when**

- `LookupWorkspace.module.css` holds only what P14D-8 allows, and the check's list holds no entry
  for it.
- The owner has approved pictures of the start page, a plot result, a point result and a country
  result, at 1440, 1366×768 and 390, light and dark.
- Every lookup browser check that plan 13 left passing still passes on a fresh build.

**Blocked by** 4, 5, 6, 7 and 8. The small files go first so the size of a fold's change is known
before the largest file is touched.

### 10. Review and deliver

**Done when**

- The check's list of strays is empty and deleted, and the check passes with none.
- The inventory, rerun on the plan branch, shows nothing off the scale outside the named exceptions,
  and its page is saved beside the first as `inventory-after.html`.
- A diff review and a security scan of the whole plan branch have run, and each finding is fixed or
  answered by the owner.
- `npm test`, lint, the type check and the build pass; a pull request from `plan/design-system` is
  open, with a Vercel preview.
- `docs/status.md`, `docs/plans/README.md` and this progress table are up to date.

**Blocked by** 9.

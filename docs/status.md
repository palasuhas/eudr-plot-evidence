# Status

_Updated 2026-11-26._

**Purpose.** Every session starts here, so it knows what is live, what is still open, and what
nobody has checked yet. This page holds the present only. Its history up to 2026-11-19, run by run,
is in [`archive/status.md`](archive/status.md).

**Summary.**

- **A sealed headless browser now has five conditions** (2026-11-26, owner's decision, carried from the owner's private agent kit; [PR #65](https://github.com/palasuhas/eudr-plot-evidence/pull/65), squashed into `main` as `31d24aa`). A session may start its own invisible browser without asking only if it has its own profile deleted afterwards, is headless, opens no control channel it does not need, never attaches to a browser it did not start, and is time-limited and ended by its process id. [Decision](decisions/process.md#a-sealed-headless-instance-needs-no-asking).
  - **What landed:** the rule in `AGENTS.md`, `process.md` and the glossary; `scripts/shoot.mjs` stops a browser run after ten minutes (`limit`) and refuses a server port that is not a whole number, checked by `scripts/throwaway-ports.test.mjs`.
  - **Checked:** GitHub's checks (tests, type check, lint, build) and the Vercel preview passed on `c7d1d90`; a hand run with a 4-second limit stopped a stuck run after 4.7 seconds and left no Chrome on its port.
  - **Open:** `docs/1_Idea and Research/C_Build Scripts/build_pdf.py` starts Chrome with no profile of its own and no time limit, so it does not meet the five conditions.
  - **Not verified:** whether any browser check runs longer than ten minutes; whether the hand run's temporary profile was deleted; the production deployment of `31d24aa`.

- **Publication notices merged; repository still private, second cleanup prepared for review** (2026-11-26, owner's word; [PR #63](https://github.com/palasuhas/eudr-plot-evidence/pull/63), squashed into `main` as `09d8f69`). The first approved rewrite completed on 2026-11-24 across 70 branches; the original checkout, private backup and conversation archive stay untouched. GitHub Support's cached-commit and PR-reference cleanup remains pending.
  - **What landed:** [third-party notices](../THIRD_PARTY_NOTICES.md) and licence copies, the country-data credit on Sources and method, the map credit folding after five seconds (OpenStreetMap's guidelines; the forest panel keeps three), the course brief and personal account record removed from the tree, career commentary removed from the research (its ranking now says those reasons are left out), and the owner's private repository paths, old account name and local folder paths replaced with plain words.
  - **Reviewed** before merging: a diff review, a security and licence check and `/code-review` (ids PR63-, FX-), fixed with the owner's four answers; a reviewer re-read every fix commit. All licence copies match their sources.
  - **Checked:** 353 tests, lint, the type check and a production build on the branch; GitHub's checks and the Vercel preview passed on `02de547`.
  - **Not verified:** `scripts/credit-browser.mjs` fails its first step ("the credit is not open a second after the map appears") on this branch and on `main` before it, so the five-second fold was not seen in a browser; the production deployment of `09d8f69`; whether exports and country pages carry the country-data credit.
  - **Branches tidied** (2026-11-26, owner's request): 68 merged or superseded branches deleted from GitHub; the seven without a pull request are in the private backup bundle. Left: `main`, `codex/deforest-lens-brand-kit` and `task/finish/25-presentation`, the only copies on GitHub of the brand kit and the presentation work (owner).
  - **Next:** refresh the local history-rewrite preview against `main` now that PR #63 and PR #64 are in, then ask the owner to approve its exact refs. [Scope and remaining gates](publication-cleanup.md).
  - **Existing security work:** PR #61's storage limits, bounded upstream reads and dependency fix remain. Intake remains disabled; no hosted database write or submission sync is part of this work.

- **The owner's own agent skills stay local; public skills are credited** (2026-11-25, owner's decision; [PR #64](https://github.com/palasuhas/eudr-plot-evidence/pull/64), squashed into `main` as `6967411`). The `sp-` skills, `screenshot-to-doc`, `slop-checker` and `tc-review-diff`, which `8227a81` had committed, are no longer tracked: `.gitignore` keeps them out and the owner's kit copies them in locally. The eleven public skills stay, credited in [`.claude/README.md`](../.claude/README.md); `senior-backend` now carries its MIT licence. [Decision](decisions/process.md#the-owners-own-skills-stay-local).
  - **Reviewed** before merging: a diff review, a security and licence check and `/code-review` (ids PR64-, H/M/L, C1-), fixed with the owner's four answers. The reviewing session wrote the fixes; a reviewer re-read the first fix commit, not the last wording commit (`ac20763`).
  - **Checked:** 353 tests, lint, the type check and a production build on the PR branch; GitHub's checks and the Vercel preview passed on `ac20763`.
  - **Still open for publication:** these files remain in history from `7dd7803` and `8227a81`, so the second history rewrite must drop them; PR #63 (merged) records the new skill policy in [`publication-cleanup.md`](publication-cleanup.md) and its history-rewrite table. Nine MIT skills have no copyright line upstream to carry.
  - **Not verified:** the production deployment of `6967411`; a legal view of the MIT notices.

- **Inside Deforest Lens HTML guide refreshed and made responsive** (2026-11-24, owner's request; [PR #58](https://github.com/palasuhas/eudr-plot-evidence/pull/58), `6dde1de`, and [PR #59](https://github.com/palasuhas/eudr-plot-evidence/pull/59), `d347f8a`). The local [illustrated guide](inside-deforest-lens.html) now includes coordinate extraction and the shipment preview, and distinguishes dated agent-access evidence from a current audit. Compact layouts keep the illustrations together on desktop, tablet, phone and landscape screens; the fence example uses one action selector.
  - **Checked:** isolated Chrome at 1366×768, 1024×768, 768×1024, 390×844, 320×568 and 844×390, with no horizontal overflow, script errors or missing diagram targets; phone and landscape screenshots; lookup animation; both blocked and successful fence outcomes. GitHub checks and Vercel previews passed before merging. Original and submission trees matched after the sync; local `main` was fast-forwarded to the merged guide. Closing checks: 344 tests passed, none failed, and the built-bundle secret scan skipped because this docs-only worktree had no build; the documentation-anchor check passed after the edits.
  - **Not verified:** physical devices, Firefox, Safari, screen readers or a fresh audit of live credentials. Earlier provider terms and hosted deletion/recovery checks remain unverified. The closing sweep inventoried and scanned all 428 tracked markdown files, then checked repository references and recorded progress; it does not rerun historical browser measurements or validate every external reference and vendored skill claim.

- **Architecture and app explanations updated** (2026-11-24, owner's request; [PR #57](https://github.com/palasuhas/eudr-plot-evidence/pull/57)). The architecture's
  diagrams and endpoint list now include AI coordinate extraction, local plot chat and the separate
  shipment backend preview. About, Sources and method, and Privacy distinguish saved plots from
  temporary shipment records and sign-in attempt counts. Shipment access expiry is separate from
  physical deletion; the existing hosted deletion and recovery-copy checks remain open. The About
  wording reference was updated with the page. Verified on the task branch: all 345 automated checks,
  lint, the type check and a production build. No live deployment, provider terms or diagram rendering
  was rechecked for this wording change.

- **Capstone review complete; submission syncing ended** (2026-11-24, owner's direction). No further updates to `TuringCollegeSubmissions/supala-AFA.BAI.CAP.1.1` are needed. The earlier identical-documentation rule has ended. In that repository, preview cleanup, production cleanup and backup remain disabled in GitHub Actions settings because their credentials were unavailable; `checks` remains active. The original repository's maintenance workflows were verified active. [Diagnosis and current policy](submission-maintenance.md). Future email delivery was not observed.

- **Plan 12, a lookup that fits, merged** ([PR #55](https://github.com/palasuhas/eudr-plot-evidence/pull/55), squashed into `main` as `27644ff` on 2026-11-24 at the owner's word, after GitHub's checks and Vercel's preview passed; [`plans/12-lookup-fit/`](plans/12-lookup-fit/lookup-fit.md)). The owner's thirteen lookup points and three added during the build, as eleven tasks: the start page's help line and its place nearer the middle; Swap trading the numbers in the box; MapLibre's zoom box, credit and i in the palette's colours, the i in the corner; the drawing tools without a panel; a two-line input row beside a result; window titles on the buttons' line; one row of result actions, the chat waiting for a summary (reverses the PR #50 review's M2); a result that fits 1366×768; the pictures and the summary scrolling into view. [Task evidence](plans/12-lookup-fit/lookup-fit-tasks.md).
  - **Reviewed twice.** Task 10's review (ids PR12-D, PR12-S), then a review of the PR by a fresh session: a diff review, `/code-review` and the Next.js and Vercel security scans (ids PR55-; nothing in scope for security). Its fixes, with the owner's four answers, are in the task list's *Review of PR #55* note: the Sources and method page names Chat more; one way to grey out every button style; dead inputs and a stale marker gone; closing the chat returns the keyboard to this plot's own Summarise; the file check's table says a spot's reading in its label's words (owner). Accepted as is (owner): Swap does not show for text mixing compass words with bare numbers (R9). The reviewing session wrote those fixes and nobody else read them; the owner chose to merge.
  - **Checked** on the PR head: 345 automated checks, lint, the type check and a production build; the `chat-button` and `file-check` browser checks after the review's fixes, and ten browser checks before them (task 10), the signed-in ones on the development database with throwaway accounts.
  - **Not verified:** a real AI provider (fixtures only); real browsers, phones, screen readers; the saved plot's window in a browser; the other browser checks after the review's fixes; the live site after the merge. Left for a follow-up: `lookup-views-browser` and `panes-motion-browser` (broken before plan 12), and the drawing-tools step in `expand-browser` and `plot-pane-browser` (stale since plan 11).
- **The last three stale browser checks match plan 11, merged** ([PR #54](https://github.com/palasuhas/eudr-plot-evidence/pull/54), squashed into `main` as `e9a7445` on 2026-11-23 at the owner's word, after GitHub's checks and Vercel's preview passed). `shell`, `result-text` and `sign-out-back` no longer wait for what plan 11 removed. `shell` checks the one drawing switch and the toolbar floating centred in the map. `sign-out-back` saves through the naming window, and now refuses to run unless `.env.local` names the development branch. `result-text`'s saved copy of the results' words was saved again from today's build (owner's choice), since the 2026-11-16 copy still said "S3". The PR body lists what the new copy accepts; no reading, figure or label was lost. One app fix, owner's choice: below 1024 pixels wide the "How to draw" note is again 32 pixels tall like Undo and Clear, after plan 11's floating toolbar had shrunk it to 28.
  - **Checked** on a production build of the branch, in the sealed headless Chrome: `shell`, `result-text` (live maps), `sign-out-back` (development database, throwaway account deleted), `drawing-tools` and `map-controls`; 344 automated checks; lint on the three files.
  - **Not verified:** `lookup-box-browser` fails on "the tile has the card shadow in light mode", which this PR does not touch; not run on `main` to confirm it fails there too. The note's size was measured, not looked at, in Chrome only. The site after the merge.

- **PRs #53, #52 and #51 reviewed and merged** (2026-11-23, at the owner's word, in that order). One fresh session reviewed all three: a diff review per PR, `/code-review` and the Next.js security scan (nothing in scope; no server file changed). It wrote the fixes below on each branch, and nobody else read them; the owner chose to merge anyway.
  - **Account deletion no longer hangs after the saved-plots journey** ([PR #53](https://github.com/palasuhas/eudr-plot-evidence/pull/53), squashed as `6029b05`; L11). The "are you sure?" dialog gave its answer only when the browser's late close event arrived. Asked again before then, the earlier question was never answered, so the account page's delete form never finished and React held every later page change behind it. The dialog now settles the earlier question before asking the next (`src/components/Confirm.tsx`). Review fixes (ids R53-): the new check step now waits for the password box to clear, so it fails at that step without the fix (R53-1); its last wait is back to the 10-second default (R53-3, owner); one `settle()` for both answer paths (R53-4).
  - **The AI model menu sits only in the chat** ([PR #52](https://github.com/palasuhas/eudr-plot-evidence/pull/52), squashed as `b492b65`). The row under a result reads Summarise, the chat icon and Save; signed in, the model menu sits under the chat's typing box beside the AI usage ring, and Summarise uses the model picked there (owner). Review fixes (ids R52-): the menu keeps its touch size when tapped (R52-1) and shows faint while switched off (R52-6); the lookup's header and the action row's dead menu style updated (R52-2, R52-3); a check that a signed-out chat has no menu (R52-5); plan 11 notes the move (R52-7). Left as is (owner): the menu can be changed while a summary runs; the summary still uses and labels the model it started with (R52-4).
  - **Nine older browser checks match plan 11's lookup** ([PR #51](https://github.com/palasuhas/eudr-plot-evidence/pull/51), squashed as `f8e4264`). Only check scripts changed. Review fixes (ids R51-): `lookup-start` counts no drop-down at all now #52 is in (R51-1); `outline` drags a finished outline's corner to prove it is ready to reshape (R51-2, owner); one shared "code read it" condition, `CODE_READ` in `scripts/shoot.mjs` (R51-5); comments and an always-true line tidied (R51-3, R51-4, R51-6).
  - **Checked:** on fresh production builds against the development branch: for #53, `account-browser` (it fails at the new step with the fix removed) and `saved-plots-browser` end to end, signed-out step included; for #52, `result-actions`, `lookup-polish`, `chat-button` and `ai-browser` (three live AI requests); for #51, rebuilt on `main` with #52 and #53 in, all nine changed checks (`lookup-start`, `outline`, `guide`, `map`, `focus-ring`, `phone`, `plot`, `lookup`, `evidence-sheet`, the map ones against the live maps). 344 automated checks, lint and the type check on each. GitHub's checks passed on each PR's last commit: before the merge for #53 and #51, two minutes after it for #52.
  - **Not verified:** the live site, and whether Vercel's deploys of the three merge commits went to production; a real phone, other browsers, or the touch-size fix (R52-1) on a touch screen, which is reasoned from the CSS. `scripts/saved-plots-browser.mjs` on `main` still carries the debugging catch ("Deletion return state") left from tracking down L11; named, not removed.

- **Plan 11, lookup polish, merged** ([PR #50](https://github.com/palasuhas/eudr-plot-evidence/pull/50), squashed into `main` as `8633c15` on 2026-11-23 at the owner's word, after GitHub's checks and Vercel's preview passed on the PR head `36bc645`). The owner's 24 UI points: one Look up that reads with code first, compact inputs, floating map tools, Zoom to plot, an upload and sample menu, one row of result actions (model, Summarise, chat, Save), a naming window for Save, three dividers to resize panes, and tidier Settings with the palette chooser hidden. [Task checks and gaps](plans/11-lookup-polish/lookup-polish-tasks.md), [verification and limits](plans/11-lookup-polish/verification.md).
  - **Reviewed before merging** by a fresh session: a diff review, `/code-review`, the Next.js and Vercel security scans and a sign-in check against Better Auth's docs (no data exposure; ids H1, M1–M5, L1–L11, S1–S6, PR50-). Fixed on the branch, with the owner's answers: Look up now says under the box, before it is pressed, that text code cannot read will go to the AI, and the Privacy page, Sources and method, `CLAUDE.md` and `code.md` say so (H1); a remembered sign-in action can no longer run late (M1); "Ask about this plot" opens the chat with no summary or account, as the chat needs no AI (M2, owner); Outline cannot be put down while corners are placed, and the unused Hand mode is gone (M3); the lost chat browser check is back and passing (M4); the intake check counts every request and its spot step, which had never matched, now does (M5); a too-large radius says so (L1); "Summarise" in British spelling (L5, owner); a failed summary offers to try again (L6); the Save window says saving clears the summary and chat (L10, owner); the browser checks share one development-database guard that never prints an address (L7) and the secrets check watches `DEV_LOCAL_OWNER_URL` (L8); dead code, headers, layout and wording tidied (L2–L4, S2, S4, S5, owner). The restored chat check found the new action row took the result under half beside the chat; the result's card now starts at 62%, keeping about 55/45, and on a phone or a very short window at least 45% (owner). The reviewing session wrote those fixes and nobody else read them.
  - **Checked:** 344 automated checks, lint, the type check and the build on `36bc645`; in a sealed headless Chrome over a production build, `lookup-intake`, `result-actions`, `save-dialog`, `splitters`, `settings-layout`, `drawing-tools`, `map-controls`, `plot-file`, `lookup-polish` and the restored `chat-button` browser checks, each green, the sign-in ones against the development database with throwaway accounts.
  - **Not verified:** a real AI provider (fixtures only); a real phone, Safari, Firefox or a screen reader; `saved-plots-browser`'s new signed-out step on `main` itself (it passed on PR #53's branch before that merged, with the deletion-hang fix that had stopped the check first); the live site after the merge.

- **A circle put back after the page returns is still a circle, merged** ([PR #49](https://github.com/palasuhas/eudr-plot-evidence/pull/49), squashed into `main` as `94318a1` on 2026-11-23 at the owner's word, after GitHub's checks and Vercel's preview passed on the PR head `500f217`). A circle drawn on the lookup, then left by the sidebar and returned to, used to come back as an outline with dozens of corner dots, and dragging its edge moved one corner (PR48-R1). The map now remembers whether a circle or an outline drew the shape and puts it back the same way.
  - **Reviewed before merging** by a fresh session: a diff review, `/code-review` and the Next.js and Vercel security scans (nothing in scope), ids PR49-. The app change needed nothing. Fixed in `scripts/circle-browser.mjs`: a fresh circle's no-dots check compared the circle with itself (R1); pixels counted only round the circle (R2, owner's choice); a resize must push both sides out more than 20 pixels, since the map's short frame hides any growth in height (R3, owner's second choice); a clear message if the circle is missing (R4). Repeated steps in the check (R5) and an unclear error if a sidebar link is renamed (R6) were left as is. The reviewing session wrote those fixes and nobody else read them.
  - **Checked:** 336 automated checks, lint, the type check and the build; `circle-browser` on a fresh production build of `500f217`, all steps green, and on a build without the fix, stopping at the restored circle (2359 accent pixels against 1287).
  - **Not verified:** a real phone, mouse or another browser; the live site after the merge.

- **Three PRs reviewed and merged** (2026-11-23, at the owner's word, in the order the owner chose, each after GitHub's checks and Vercel's preview passed on its head). One session reviewed all three with a diff review, `/code-review` on #46 and the Next.js and Vercel security scans (no data exposure in any; ids S46-, RV, CR-, PR47-, PR48-), fixed the findings and the owner's added requests on each branch, and merged them.
  - **[PR #48](https://github.com/palasuhas/eudr-plot-evidence/pull/48), a circle picked up is one ring**, squashed as `0da28d1`. A circle picked up with the Pointer shows no dot on each corner; dragging its edge resizes it, the pointer a resize arrow there. A circle restored after leaving the lookup page came back as an outline with corner dots (PR48-R1), fixed separately in PR #49, above. On a very large circle seen zoomed in, parts of the ring are out of reach of a grab spot (PR48-R2): accepted, for the owner to try by hand.
  - **[PR #47](https://github.com/palasuhas/eudr-plot-evidence/pull/47), dropdowns in one look and the owner's look round**, squashed as `4b05a69`. Every dropdown takes the field's box and the app's chevron, and with a mouse in Chrome or Edge an open list in the palette's colours; phones keep their own picker (owner's choice), its words 16 pixels under a finger so an iPhone does not zoom. Every card and tile (`TILE`, `FOLD`, `STEP`, `PANE`, the My plots list, the chat card) wears the lookup box's edge: `ui.ts` `CARD_EDGE`, `globals.css` `--color-card-edge`, the card shadow in light mode, a brighter edge in dark. On the start page the example sits a little lighter, as far as 4.5 to 1 allows (owner kept it readable), and Tab in the empty box puts it in, with a note and a drawn Tab key. The radius box steps ten metres with up and down buttons or the arrow keys. Drawing keeps one line of room under the boxes. No model menu on "Sum up in words"; the save line centred.
  - **[PR #46](https://github.com/palasuhas/eudr-plot-evidence/pull/46), the plot chat's round**, squashed as `83fa6b4`. A compliance, risk or legal question gets code's answer: the EUDR's cut-off date (31 December 2020, Regulation (EU) 2023/1115, Article 2), both maps' readings, Hansen's label, and a line that the maps are evidence, not a legal finding; it offers no Explain (review S46-1). Explain asks the AI what the evidence means, labelled "AI can make mistakes". A reply's maps are numbers (1 JRC, 2 Hansen): with a mouse a link with a tooltip, on a touch screen a tile with the map's name and its link (owner). The result's card and, on a desktop, the chat's card have Minimise; a minimised result's row is centred and names itself. Signed in, the model menu sits under the typing box, borderless (owner's choice over #47's bordered one), with a ring for today's AI use, read by a new GET on `/api/ai`.
  - **Checked:** on each branch's head before merging, the automated checks (338 on `83fa6b4`'s tree), lint, the type check and the build; in a sealed headless Chrome over a production build, `chat-button-browser` (Minimise, the centred row, a reopened chat, the touch tile under Chrome's touch emulation) and the new `lookup-box-browser` (Tab, the radius steps, the room while drawing, the card edge in all four palettes, light and dark); screenshots of the lookup, the result, the file check and a country page by eye; `ai-limit-check` on the development branch for the usage read (by #46's own session).
  - **Not verified:** real Safari, so the iPhone no-zoom fix is standard practice, not seen; a real phone, mouse or screen reader; anything signed in in a browser (the model row, the usage ring, Explain, the summary button, the "Saved as" line); the new Explain wording against a live model; `scripts/ai-browser.mjs`, fixed but not run (it makes paid AI calls); that the new checks fail without their fixes; the live site after the merges.
  - **Seen, not changed:** the main button (`FILLED`) and the segmented switch use `shadow-card`, which Tailwind writes out in full, so they keep their shadow in dark mode; `shadow-(--shadow-card)` would follow the mode.

- **The landing page fits a desktop screen merged** ([PR #44](https://github.com/palasuhas/eudr-plot-evidence/pull/44), squashed into `main` as `0434d55` on 2026-11-23 at the owner's word, after GitHub's checks and Vercel's preview passed on the PR head `72d0e90`). Asked for by the owner after a screenshot at 1440×709 showed the introduction filling the screen. Wider than 1024 pixels, the introduction's and the three steps' sizes are capped by the window's height, so the steps ("Choose a place", "Read the evidence", "Keep a record") show without scrolling; the picture never narrows below 20rem. Only sizes changed: wording, picture and order are untouched. 1024 pixels wide stays a tablet and is unchanged (owner, 2026-11-23).
  - **Reviewed before merging** by a diff review, `/code-review` and the Next.js and Vercel security scans (nothing in scope), ids PR44-. Fixed on the PR's branch: the picture vanishing on a window under about 368 pixels tall (PR44-C1), one named gap value (R1), the comment and header (R3, R9), laptop sizes added to the check (R7), its ports (R8). The owner kept the seven copied sizes (R2). The reviewing session wrote the fixes and nobody else read them.
  - **Checked** on local production builds of `origin/main` and `72d0e90`, in a sealed headless Chrome, with the new `scripts/landing-fold-browser.mjs`. Before: cut off at 1280×720, 1366×768, 1440×709 and 1536×864. After: all ten desktop sizes fit, from 1280×600 and 1366×657 (a laptop's visible page under Chrome's toolbars) to 2560×1440. A phone (390×844) and tablets (768×1024, 820×1180, 1024×768) measure the same before and after. 332 automated checks, lint, the type check and the build pass.
  - **Not verified:** real browsers and laptops; dark mode and the other palettes; the live site after the merge, and which Vercel deployment `0434d55` went to; a tablet wider than 1024 pixels or a phone held sideways. At short laptop heights a wide gap opens between the words and the picture; the owner has not judged that look.
  - **Left for a separate change** (owner's choice), since merged as PR #45, below.

- **Browser-check hygiene merged** ([PR #45](https://github.com/palasuhas/eudr-plot-evidence/pull/45), squashed into `main` as `dbb10da` on 2026-11-23 at the owner's word, after GitHub's checks and Vercel's preview passed on the PR head `17d155e`). Two findings from PR #44's review. `.gitignore` now names `/shots/`, the folder the browser checks write screenshots to by default, so they cannot be committed by mistake. `scripts/shoot.mjs` starts the check server with `-H 127.0.0.1`, so the local build, which runs with `.env.local` loaded, is reachable from this machine only, not from the network.
  - **Checked:** `git check-ignore` names the new rule; 332 automated checks pass; on local production builds, `pane-shots` and `landing-fold` ran green through `withServer`, none of their screenshots showed in `git status`, and `netstat` showed the server listening on `127.0.0.1` only.
  - **Not verified:** macOS and Linux. Nothing on the site changed. `pane-shots` measures the result pane's heading as an empty box in every row, probably a selector gone stale; not looked into.

- **The live address is now https://deforestlens.eu** (2026-11-23). The owner bought the domain at Spaceship and confirmed each step in the dashboards; a session filled the forms in through Claude in Chrome. In Vercel, `deforestlens.eu` serves Production, and `www.deforestlens.eu` and `eudr-plot-evidence.vercel.app` both forward to it with a permanent (308) redirect that keeps the page path. Spaceship holds two DNS records: `A @ 216.198.79.1` and `CNAME www 3cb25f67a8577c96.vercel-dns-017.com`. Production was redeployed from `a796df0` without code changes, so Vercel's `VERCEL_PROJECT_PRODUCTION_URL` names the new domain and sign-in (`src/lib/auth.ts`'s `allowedHosts`) trusts it. A sign-in made on the old address does not carry over, so people sign in once more.
  - **Checked:** both records answer from a public resolver (1.1.1.1); Vercel shows all three domains as Valid Configuration; the certificates verify; in Chrome, `www.deforestlens.eu` and `eudr-plot-evidence.vercel.app/lookup` land on `deforestlens.eu` and `deforestlens.eu/lookup`; after the redeploy, `/api/auth/get-session` answered 200 on `deforestlens.eu` (500 before it).
  - **Not verified:** an actual sign-in, sign-up or saved plot on the new address; that the uptime monitor and the nightly jobs still reach the site (if they use the old address, they now get a redirect); scripts that send requests (`curl`) meet Vercel's Bot Protection challenge on both addresses, as before.
  - **Still naming the old address:** `src/app/layout.tsx`'s `metadataBase`, which sets the address link previews use, and the default address in `scripts/ai-repeat-live.mjs`, `scripts/known-plots-live.mjs` and `scripts/sprite.test.mjs`. Changing those is a code change, left for a pull request.

- **The owner's map and result round merged** ([PR #43](https://github.com/palasuhas/eudr-plot-evidence/pull/43), squashed into `main` as `632efec` on 2026-11-22 at the owner's word, after GitHub's checks and Vercel's preview passed on the PR head `165805c`). Asked for by the owner in chat after using plan 10's lookup: each placed corner a dot, a tick and a cross beside the last corner to finish or discard an outline, a larger ghost cursor with the map dimmed round it only while the person is idle, a long zoom bar under the zoom buttons, a closed hand while the map is dragged, the forest layer's box above the zoom buttons; the result's column starting beside the title, the chat a little taller, "Try asking" as pills, figure boxes with an edge, and Satellite pictures widening the result to about two thirds. The decision is in [`screens.md`](decisions/screens.md#the-lookups-panes-drawing-and-guide).
  - **Reviewed before merging** by a fresh session (ids PR43-): a diff review, `/code-review` and the Next.js and Vercel security scans (nothing in scope). Fixed on the PR's branch: a slide mark left on the pane when Satellite pictures was pressed while expanded on a window 768 to 832 pixels wide (PR43-1, with an `expand-browser` step shown failing without the fix); the map's notes kept clear of the forest layer's box (PR43-2); the corner dots and the tick and cross no longer redrawn at every move (PR43-3, 4); the map-pixel counter hiding the tick (PR43-5); a rebuilt map resetting its corner count (PR43-6); comments, wording and small tidy-ups (PR43-8 to 15). The owner kept the guide's larger click ring, still under reduced motion (PR43-7), and confirmed the build's two readings of their words (PR43-16). A double-click on the tick finishes once without zooming (PR43-11, a new `outline-browser` step). The reviewing session wrote the fixes and nobody else read them.
  - **Checked** on a local production build of `165805c` in a sealed headless Chrome: 332 automated checks, lint, the type check, the build and 16 browser checks (`outline`, `circle`, `guide`, `expand`, `forest-baseline`, `plot-pane`, `map`, `rail-return`, `lookup-views`, `chat-button`, `pane-shots`, `csp`, `touch-size`, `finish-place`, `spot-map`, `phone --fixture`).
  - **Not verified:** a real mouse, phone or tablet; Safari and Firefox; a screen reader on the zoom bar, tick and cross; the tick and cross near the map's edge; the notes' new width (PR43-2) and the tick's size under a finger on a tablet, never seen on screen; why the chat's floor is 17rem, not recorded; the live site after the merge. `palettes` and `lookup-head` were not rerun and still fail, as recorded for `main` below.
  - **Seen by the owner:** a finished circle shows a handle on each of its many corners, a beaded ring. Older than PR #43. Fixed in [PR #48](https://github.com/palasuhas/eudr-plot-evidence/pull/48), merged as `0da28d1`.

- **Plan 10 merged** ([PR #42](https://github.com/palasuhas/eudr-plot-evidence/pull/42), squashed into `main` as `ac59871` on 2026-11-23 at the owner's word, after GitHub's checks and Vercel's preview passed on the PR head `7e25ea7`; built 2026-11-22 and 23; [`plans/10-lookup-layout/`](plans/10-lookup-layout/lookup-layout.md)). Built in an unattended run across two sessions (drawing and panes), all fifteen tasks: one layout with the result on the right; the chat behind "Ask about this plot", stacked under the result; Expand to half the screen; the result pane's faults fixed; outlines drawn with Terra Draw as map tools draw them; two drawing switches; a ghost-cursor guide; the circle drawing by tap on a phone and cleared by Clear; the footer's i button gone; the map credit folding after 3 seconds (now 5, PR #63); and, asked for during the run, 36-pixel square controls under a finger, Finish boundary below the map, and page transitions. Its decision entry for `screens.md` comes with the PR.
  - **Questions answered without the owner**, each with its options and reason, in [the questions file](plans/10-lookup-layout/lookup-layout-questions.md) (Q1 to Q9 and Q20 onward), for the owner to review. Among them: 3 seconds for the credit where OpenStreetMap names 5 (Q2; now 5 seconds, PR #63), and the chat button's colours (Q20).
  - **Reviewed** five times: the drawing track twice while it was built, then the whole plan by a diff review, `/code-review` and the Next.js and Vercel security scans (nothing in scope). The real findings are fixed; what was left and why is in task 12's note.
  - **Reviewed and tested again on 2026-11-23** by a fresh session (ids R42-, [the review](plans/10-lookup-layout/review/review-pr42.md)), in a headless Chrome at 768 to 1920 wide, in all four palettes light and dark, by keyboard and as a touch phone. Fixed on the PR's branch: a sidebar left folded when Expand was pressed while a lookup was on its way (R42-1), an old crossing-outline warning surviving a page return, a pane's slide mark outliving it, and the older stuck "Asking…" Explain. The owner, looking at the review's pictures, asked for and got: the result's column starting at the way switch's row; the tools or form on a row of their own under the switch, left-aligned; the chat as a card of its own under the result's; Satellite pictures and Print side by side where they fit; the drawing hint folding into "How to draw" on a narrow map; on a tablet the sidebar folding for a result and a one-line title; and the tools named Hand, Pointer, Outline and Circle everywhere. Two of the review's own findings were wrong and are recorded so. The phone sheet behind sign-in reads as intended. A map that cannot be reached shows a blank box with no message, older than plan 10, left for after the presentation.
  - **Checked** on a local production build of the review's commit: 332 automated checks, lint, the type check, the build and 25 browser checks (`credit`, `focus-ring` and `icon-align` passed on a second run alone after the map was slow to appear in a long run). `palettes` and `lookup-head` fail as the build session found on `main`, not rechecked on `main` by the review.
  - **Not verified:** a real phone, tablet or mouse; Safari and Firefox; a screen reader; anything signed in, so the Explain fix was never seen; whether the guide helps a first-time user; the live site after the merge, and which Vercel deployment `ac59871` went to.

- **Focus rings for the keyboard only merged** ([PR #40](https://github.com/palasuhas/eudr-plot-evidence/pull/40), `55a68ce`, and its check's follow-up [PR #41](https://github.com/palasuhas/eudr-plot-evidence/pull/41), `3694521`, 2026-11-21; GitHub's status, Vercel's included, reads success on both). Asked for by the owner after the lookup's radius field drew an outer ring when clicked: across the app an outer focus ring now shows only while the keyboard is in use, and a clicked text field keeps its own accent edge (owner's choice). The decision is in [`screens.md`](decisions/screens.md).
  - **Reviewed before merging** by a fresh session (ids FR- for the build, PR40- for the review): a diff review, `/code-review` and the Next.js and Vercel scans, which found nothing in scope. PR #41 makes `scripts/interface-browser.mjs` count a text box's keyboard ring when it is drawn on the frame around the box; its own review fixed three wording points.
  - **Checked** by those sessions on local production builds: the tests, lint, the type check and the new mouse-press browser check, which failed on the old styles and passes now. This session saw both PRs merged and their GitHub status, and nothing more.
  - **Not verified:** Safari, Firefox, a real mouse or a touch screen; anything signed in beyond the chat's box signed out; FR-4 to FR-7 never seen ringing after a click, so their change guards script focus only; the map credit button's two rings (PR40-R1) by eye.

- **Lookup polish merged** ([PR #38](https://github.com/palasuhas/eudr-plot-evidence/pull/38), `542e4e4`, 2026-11-21; Vercel reported its deployment of `542e4e4` a success), **with its brand kit change merged** ([PR #39](https://github.com/palasuhas/eudr-plot-evidence/pull/39), squashed into `codex/deforest-lens-brand-kit` as `08b4dc5`, 2026-11-21, after a review that refreshed the kit's board pictures and zip (PR39-01); the kit's main button colours are still the old ones). The owner's round on the lookup, each point chosen by the owner in chat or from pictures. The decisions are in [`screens.md`](decisions/screens.md#the-lookup-opens-as-a-start-page-with-three-ways-in) and [`screens.md`](decisions/screens.md#the-lighter-lookup-and-paper-and-moss-as-the-default).
  - **What it holds:** both switches one size (a 34-pixel track, 28-pixel knobs; an older rule had stretched the drawing tools to 38); the drawing toolbar at the right end of its row, its tools, Undo and Clear glyphs only; the corner count and Finish boundary above the map; in Paper and moss, the chosen method, drawing tool and sidebar page in the logo's rose-to-sage wash instead of the green fill and aubergine knobs; the main button aubergine and berry in dark mode too; the second-choice button's edge in the logo's rose to pine, in the app and the brand kit; a deeper shadow on floating layers, dark mode included; the start page's slower glide and quieter example text; clicking into its box changes nothing around it, as Odyss's does, and the keyboard alone rings it; in dark mode the box stands a step off the page, as Odyss's does.
  - **Reviewed before merging** by a diff review, `/code-review` and the Next.js and Vercel security scans (ids PR38-; the scans found nothing in scope). The fixes: the draw bar keeps room above its button, so the map's frame no longer clips the keyboard ring (measured 2.7 pixels with a mouse and 0 under a finger, now 8.3 and 5.6); the stray rule before the tools is gone; stale comments and the decision's "Why" match the logo wash; two dead style lines are gone; the toolbar's right-end check measures against its strip; a new contrast check reads the start box's colours from the stylesheet. The owner decided in the question panel: the example text in the start box at WCAG's 4.5 to 1, still smaller (PR38-3); icons only on touch screens too, the hint line naming the chosen tool (PR38-2); the deeper shadow kept on the map's plot label (PR38-4); the rule dropped (PR38-5); the checks added (PR38-10); and the merge in chat. The reviewing session wrote those fixes and nobody else read them. The diff reviewer's claim that PR #39 edits the same lines was wrong: #39 touches only the brand kit's own files. Pine and stone's dark box edge measures 1.87 to 1 against the box, under the decision's "about 2"; the check holds it at 1.8.
  - **Checked before merging,** on a local production build of the PR head: 327 automated checks, lint, the type check, the build and the `shell` and `lookup-start` browser checks, plus a measurement of the ring's room. GitHub's checks and Vercel's preview passed on the PR head `109bc83`. The README's screenshot was retaken from a local build of `542e4e4`.
  - **Not verified:** a real phone or a real mouse (every screenshot came from scripted clicks); the second-choice button in its real places (Save plot, the file check's downloads, the phone sheet); the other three palettes' sidebars by eye; the map label's deeper shadow in dark mode, never seen; anything signed in; the live site by eye. The brand kit's main button colours are still the old ones.

- **One look across the app merged** ([PR #37](https://github.com/palasuhas/eudr-plot-evidence/pull/37), `5e67243`, 2026-11-21). Asked for by the owner with Odyss as the bar and the ChatGPT mockups where they help; the owner chose every open point, in the question panel or from pictures in chat. The decisions are in [`screens.md`](decisions/screens.md#a-message-sits-where-it-is-met) and the three entries after it.
  - **What it holds:** every page but the lookup shares one frame and a left-aligned title at one spot; every link inside the app, the phone menu and the browser's Back and Forward slide the page, the sign-in and Settings do not, and the lookup's start page glides into its workspace; one loading look (a turning ring and a line, after 0.4 seconds, saying after 20 that the page did not load), every waiting button showing its wait, and a ring beside the theme switch for a page slow to arrive; every message sits where it is met; icons sit level with their words; Sources and method in three clear levels; a country's page leads with one figure box; the country list gives the Hansen label and its loss a column each; every map label is plain words behind a coloured dot, with no pill. The focus ring and tooltips show only for the keyboard; one scrim; one close button.
  - **Reviewed** in four rounds by fresh Claude reviewers while it was built (ids HM-, FX-, R3-, R4-), then before merging by a diff review, `/code-review` and the Next.js and Vercel security scans (ids PR37-; the scans found nothing). The fixes: a country whose map shows no loss reads 0 in the list, not Not available; the list's colours come from the label's one colour choice (`Tinted`), and the result-colour check now reads the pages; a printed country page no longer repeats its figure; both Choose file buttons ring for the keyboard only. The owner decided in the question panel that a country with no data keeps Not available in the loss column, that the whole-app failure page stays centred, and the merge in chat. The reviewing session wrote those fixes and nobody else read them. Left by the owner: HM-10 to HM-13; PR37-12 (the two Choose file buttons built two ways) and PR37-13 (four older focus rings that still use the browser's rule) as a later follow-up.
  - **Checked before merging,** on a local production build of the PR head's code: 319 automated checks, lint, the type check, the build and 15 browser checks (`country` with a new country-list step at four widths, `icon-align`, `plot-pane`, `lookup-start`, `file-check`, `csp`, `palettes`, `responsive`, `shell`, `lookup-head`, `lookup-views`, `spot-map`, `rail-return`, `motion`, `phone --fixture`). GitHub's checks and Vercel's preview passed on the PR head `ec85c53`; Vercel's deployment of `5e67243` was still running when this was written.
  - **Not verified:** anything signed in, so the sidebar's Sign out row, the saved-plot and account buttons' waits and the Account and My plots loading lines were never seen in a browser; `interface-browser` needs a database; a real phone, Safari and Firefox; a screen reader; how the slides and the glide feel to a person; the country-list step was not shown failing with its fix undone; which Vercel environment `5e67243` went to, and the live site. `scripts/result-text-browser.mjs`'s saved copy lacks the country's new head and list. Plan 5's records still say Back and Forward do not slide and that there is one keyframe: true of that plan, changed here.

- **The lookup's start page merged** ([PR #36](https://github.com/palasuhas/eudr-plot-evidence/pull/36), `55a5243`, 2026-11-21). Asked for by the owner with Odyss's lookup as the reference: `/lookup` opens with three ways in (Coordinates, File upload, Draw on map) as one switch and one box for typed, pasted or dropped coordinates and files; the map shows with a result, or under Draw on map, and once made is kept, hidden, on the start page. The circle, spot and country forms and the method drop-down left the lookup. **Read with AI** may be sent the pasted text and point at coordinates in it, a relaxing of the AI rules the owner chose; code keeps a number, its sign and its direction only as written in the text. The decisions are in [`screens.md`](decisions/screens.md#the-lookup-opens-as-a-start-page-with-three-ways-in) and [`code.md`](decisions/code.md#the-ai-may-point-at-coordinates-in-a-persons-own-text).
  - **Reviewed before merging** by a diff review, `/code-review` and the Next.js, Vercel and AI-and-reader security scans; nothing Critical or High. The owner decided the open points in the question panel and the merge in chat. The reviewing Claude session wrote the fixes and nobody else read them. Review ids M1 to M7 and L1 to L10 are on the PR's commits. The fixes: the AI's answer is dropped if it adds or leaves out a direction, loses a minus sign written as a dash, or takes half of a decimal-comma number; the AI's reading can be swapped like code's; the swap and a refusal belong to their own text and way, and a stale answer changes nothing; a pasted table with a column besides latitude and longitude is refused and pointed to the file check; minutes and seconds of 60 or more are refused; the body cap fits the 6,000-character limit, now kept once; the AI's answer is unwrapped without the slow pattern; an answer cut off for room says so. `PointLookup.tsx` and `CountryLookup.tsx` are now `SpotResult.tsx` and `CountryResult.tsx`. `/api/country` stays, for two checks (owner).
  - **Checked before merging,** on a local production build of the PR head: 318 automated checks, lint, the type check, the build, and 11 browser checks with made-up map answers (`lookup-start`, `spot-map`, `plot-pane`, `country`, `lookup-head`, `lookup-views`, `rail-return`, `shell`, `responsive`, `palettes`, `phone --fixture`). GitHub's checks passed on the PR head (they had failed on the PR as opened, on a broken link the review fixed), and Vercel's deployment of `55a5243` reported success.
  - **Not verified:** Read with AI with a real model; a lookup against the live maps from the new box; anything signed in; ten updated browser checks that need a database, an account or live services; dark mode, the other palettes and phones by eye; which Vercel environment `55a5243` went to, and the live site. A slow lookup abandoned by switching way still keeps "Look up" busy until it answers. The README's screenshot shows the old lookup and needs retaking.

- **The lighter lookup merged** ([PR #35](https://github.com/palasuhas/eudr-plot-evidence/pull/35), `250618c`, 2026-11-20). The owner chose Mockup B of a [lookup comparison](reference/approved-mockups/README.md#lookup-comparison-20-november-2026) and asked for the rest in the same session. The decision is in [`screens.md`](decisions/screens.md#the-lighter-lookup-and-paper-and-moss-as-the-default).
  - **What it holds:** Paper and moss as a fourth palette and the default; green for the sidebar's current page and the buttons' aubergine and berry for the lookup's chosen method and drawing tool, in that palette only; a 208-pixel sidebar with a chevron; the layout switch as two icons; every lookup method as one aligned row; a plot's result leading with one box per map and saying nothing twice; one sign-in line when signed out.
  - **Reviewed before merging** by a diff review, `/code-review` and the Next.js and Vercel security scans; the scans found nothing in scope. The same Claude session that wrote the PR wrote the fixes, and nobody else read them; the owner decided the open points and the merge in chat. Review ids R35-, CR- and PR35-DEP- are on the PR's second commit. The fixes: a box whose label cannot name its map shows its source's name; "Evidence for this plot" is kept for screen readers; a saved result's date line stays above the boxes; the paste box no longer lies over the file button between 768 and 1024 pixels wide; the layout switch takes the touch size on a touch screen.
  - **Checked before merging,** on a local production build of the PR head `b786f07`: 293 automated checks, lint, the type check, the build, and eight browser checks (lookup layouts and head, result pane, evidence sheet, phone, shell, fit at 13 widths, palettes). `palettes-browser` failed once and passed on an immediate rerun; the cause was not found. GitHub's checks passed and Vercel completed the PR's preview deployment.
  - **Not verified:** the site live after the merge, including which Vercel environment `250618c` went to; Paper and moss's dark colours, which are derived and not yet approved by the owner; a saved plot's page and anything signed in; a real phone, a screen reader, Safari and Firefox. `scripts/result-text-browser.mjs`'s baseline no longer matches, since the result leaves out lines it used to show on screen; it needs the live map servers to re-record. `scripts/lookup-browser.mjs` stops before opening a page (`ERR_MODULE_NOT_FOUND` for `src/lib/eu-file-rules`); whether that predates this PR was not looked at. The README's screenshot and `docs/screenshots/` show the earlier look.
  - **Left as they are** (owner told): the Circle method's "Look up" wraps to a second row between 768 and about 782 pixels wide; the Tab key reaches a result's two action buttons last; a pasted GeoJSON file shows one line.

- **Approved desktop redesign merged** ([PR #33](https://github.com/palasuhas/eudr-plot-evidence/pull/33), `d084021`, 2026-11-20). The homepage, sidebar lookup with plot chat, wide-map lookup and file checker implement [DL-01 through DL-04](reference/approved-mockups/README.md). Shell and eucalyptus was its default palette until PR #35; Settings offers Pine and stone and Fog and chalk in each Display mode (Light, Dark, System).
  - **Reviewed before merging** by a diff review, `/code-review` and the Next.js and Vercel security scans; the owner decided the open points in chat. A Claude session wrote the fixes on the PR's branch and a second, fresh reviewer read them. Review ids R33-, CR-, PR33-, DEP- and R33F- are on the PR's commits.
  - **What the review changed:** the chat asks the AI only when **Explain** is pressed, and a question names one year unless a range word sits right before it; the summary strip shows total loss since 2021; missing readings say "Not available"; the 2020 forest map's credit carries "© European Union, CC BY 4.0" again; the drawing toolbar stays centred with its tool names, as PR #32 set it; the forest layer starts on and the privacy text says so; `scripts/contrast.test.mjs` now measures all three palettes.
  - **Checked before merging,** on a local production build of the PR head: 287 automated checks, lint, type check, the build, and 12 browser checks (lookup layouts, toolbar, result pane, shell, palettes, map, file check, plot queue, forest layer with the genuine JRC tiles). GitHub's checks passed and Vercel completed the deployments of `3a7f05d` and `d084021`.
  - **Not verified:** the site live after the merge, including which Vercel environment `d084021` went to; Explain with a real signed-in account after the review's changes (`scripts/lookup-views-browser.mjs --live`); physical devices; the exact JRC reuse wording.
  - **The forest tiles have no rate limit of their own** (DEP-L1; accepted by the owner, 2026-11-20). Anyone can make the server fetch JRC forest tiles under `/api/basemap/forest-2020/`. The firewall's one rate-limit rule counts seven other addresses at 40 a minute, too few for map tiles, and Vercel's free plan has no room for another rule. What blunts it: Bot Protection's Challenge, which status.md records as covering every path but `/api/health` (not re-checked for this path), and the 30-day cache on each good tile. The background-map relay has the same exposure. Revisit if Vercel's usage page shows a jump in function time, or on a paid plan, where a 300-a-minute rule on that path is the plan.

- **Four more pull requests merged on 2026-11-20, none yet seen live.** Each was reviewed in a Claude session, fixed on its own branch, brought up to date with `main` and merged after GitHub's checks passed:
  - [PR #27](https://github.com/palasuhas/eudr-plot-evidence/pull/27) (`e0e004e`): the landing footer with the developer credit, a footer Sign in link and narrow-screen fixes. Its own intake and chat were removed, since the owner chose PR #29's.
  - [PR #24](https://github.com/palasuhas/eudr-plot-evidence/pull/24) (`a7407e5`): plot maps and country references grouped behind information buttons; each EU rule's citation prints. The country figures read "Hansen country figures (Global Forest Watch)" (owner).
  - [PR #25](https://github.com/palasuhas/eudr-plot-evidence/pull/25) (`96b1135`): Odyss surfaces for the sidebar, page and cards, approved by the owner as the new convention in [`screens.md`](decisions/screens.md#resting-surfaces-follow-odyss-hover-and-selection-keep-the-step).
  - [PR #29](https://github.com/palasuhas/eudr-plot-evidence/pull/29) (`3a475a4`): plan 9's shipment intake backend, **switched off**. Migration `0010` is not on production. Plan 9's tasks 9 to 11 (common country names, the shared map-layout cache, a production eraser every 6 hours) were built the same day and merged through [PR #34](https://github.com/palasuhas/eudr-plot-evidence/pull/34) at `7a411fd` after a diff and security review whose fixes the same session wrote (PR34-, SEC34-, CR34- ids, in the task list). Both erasers now run (2026-11-21): production's ended green twice on schedule with its notice that `0010` is not on production; preview's failed every run until the owner added its secret `PREVIEW_INTAKE_ERASER_URL`, then a manual run passed (`DELETE 0`, run 44884560908). Neither has yet been seen deleting an expired batch. The country code in the intake contract is now three letters (owner, 2026-11-20).
  - Checked locally before each merge: type check, lint, the full test run (250 at the last merge), a production build, and the browser checks each PR touched. **Not verified:** that Vercel deployed these commits to production, any of it on the live site, physical devices, and that `EVIDENCE_INTAKE_ENABLED` is unset in production.

- **Every agent now works in its own worktree** (owner, 2026-11-20, `f3b7f1d`). The rule is in [`AGENTS.md`](../AGENTS.md#one-worktree-per-task), read by Claude and Codex alike, and its reason in [`process.md`](decisions/process.md#each-task-gets-its-own-worktree). The main folder stays a clean copy of `main`. **Not verified:** that Codex follows the new section. The guard that would enforce it is plan 7's task 3, not built.

- **A concluded Codex session's uncommitted files are saved on [`salvage/codex-main-folder-2026-11-20`](https://github.com/palasuhas/eudr-plot-evidence/tree/salvage/codex-main-folder-2026-11-20)** (`2c22563`, 67 files, owner's choice, 2026-11-20), and the main folder was reset to `main`. Most are earlier drafts of what merged today. A few exist nowhere else: `src/app/homepage/` and two Settings screenshots. Not for merging as is.

- **Account Settings merged** ([PR #26](https://github.com/palasuhas/eudr-plot-evidence/pull/26), `04b8853`). The sidebar opens a dialog for the device theme, saved plots, password changes, sign-out and account deletion. A password change signs out other devices (owner, 2026-11-20, review PR26-1). `scripts/sign-in-check.mjs` and `scripts/shell-browser.mjs` cover it. The [review record and screenshots](plans/6-redesign/redesign-tasks.md#account-settings-20-november-2026) cover desktop and phone. Not yet seen on the live site.

- **Map icons and the country overview fixed, live at `e38993f`** (2026-11-20). [PR #28](https://github.com/palasuhas/eudr-plot-evidence/pull/28) (`e0b1a75`): every map logged *"Invalid sprite URL … must be absolute"* and drew no icons; `PlotMap` now gives MapLibre a full address (`src/lib/sprite.ts`). [PR #30](https://github.com/palasuhas/eudr-plot-evidence/pull/30) (`e38993f`): `/countries` reads its search and page number inside `<Suspense>`, so the dev server's blocking-route warning is gone. Vercel marked both commits' deployments complete and `/api/health` answered 200. [PR #31](https://github.com/palasuhas/eudr-plot-evidence/pull/31) (`b203fd4`, merged 2026-11-20 after review): `/countries/[code]` reads its address inside `<Suspense>`, so its warning is gone too, and `src/proxy.ts` answers an unknown code with a real 404 (checked by `scripts/proxy.test.mjs`). The review dropped the PR's `generateStaticParams`, which prebuilt nothing, and made the proxy decode the code as Next does. Checked on a local production build only; the live 404, the proxy's cold-start cost on Vercel and a broken escape such as `/countries/%E0%A4%A` (500 locally, on every path) were not looked at. One `npm test` check twice reported neither pass nor fail and passed on rerun; it was not tracked down. Neither fix was looked at on the live site.

- **Landing page live** ([PR #23](https://github.com/palasuhas/eudr-plot-evidence/pull/23), `9096abd`, 2026-11-20), shipped in the `e38993f` deployment above after Vercel's rate limit refused its own build. Visitors enter at `/` and choose **Look up a plot** to open `/lookup`; the workspace logo returns home. Review IDs PR23-R1 to R7 are on the PR. 14 browser checks passed on its local production build; the database-backed checks (account, sign-in, sign-out, saved plots, interface, AI) were not run, so the `/lookup` landings after sign-out and account deletion are untested.

- **Neutral interface shipped** ([PR #22](https://github.com/palasuhas/eudr-plot-evidence/pull/22), `7f24aa2`, live on production). The page and sidebar have neutral surfaces in both themes, page introductions are centred, and rapid navigation, result dismissal and dialog exits finish cleanly. Review IDs PR22-R1 to R8 are on the PR; the lookup's storage line and the Method page's no-conclusion line were kept (owner, 2026-11-20).

- **Lookup layout.** In the local production build of [PR #32](https://github.com/palasuhas/eudr-plot-evidence/pull/32) at `d768dab`, the desktop Draw map starts at 210 px at 1440 × 900, meeting its 210 px budget. The drawing controls stay centered on the map when results open at 768 and 1440 px. The privacy footer matches the workspace background at 390 and 1440 px.
- **Guided lookup is live.** [PR #18](https://github.com/palasuhas/eudr-plot-evidence/pull/18) merged into [PR #17](https://github.com/palasuhas/eudr-plot-evidence/pull/17), which shipped at `91cefa9`. Vercel completed the [production deployment](https://vercel.com/suhas-1596/eudr-plot-evidence/DtkUfA95LPzWDZfbLpymTpsbsPGX), and the public health endpoint returned HTTP 200 with `{"ok":true}`. [Browser verification](plans/6-redesign/redesign-tasks.md#guided-workspace-19-november-2026).

- **Phone lookup.** The previous phone layout used a shorter heading and introduction and gave the map a 12 px inset. In the local production build of `45a977f` at 390 × 844, the map started 240 px from the top in Draw mode, 309 px in Circle and Spot, and 451 px in File. The desktop Draw measurement was 251 px at 1440 × 900, above the lookup check’s default 210 px budget.

- **Interface update ([PR #15](https://github.com/palasuhas/eudr-plot-evidence/pull/15)).** The app includes the selected brand kit, illustrated source cards, a searchable country overview and the Next steps guide. The local review includes compact drawing tools and a split account popup. Sign-up, saving a plot and finding its result after signing back in were verified on the local development database. See [the review record](plans/6-redesign/redesign-tasks.md#interface-autorun-19-november-2026) for checks and outstanding owner decisions.

- **Deforest Lens v1 is live** at https://deforestlens.eu (first at https://eudr-plot-evidence.vercel.app, which now forwards to it), from `main`: plan 4 through
  [PR #9](https://github.com/palasuhas/eudr-plot-evidence/pull/9) at `4201094` and
  [PR #11](https://github.com/palasuhas/eudr-plot-evidence/pull/11) at `51a80e1` (2026-11-19),
  against production migrated through `0009`. A person can look up a point, a plot or a country,
  check and correct an EU plot file, make an account, save plots with their files, use the three
  AI helpers and print an evidence sheet. **Next is the presentation** (plan 4, task 25), before the course
  ends on 24 November.
- **The capstone is Deforest Lens, EUDR plot evidence,** chosen by the owner on 2026-11-12: what public forest
  maps and satellite pictures say about a farm plot since the end of 2020, and the EU plot file
  checked against the EU's format rules. Its plans and task lists are in [`plans/`](plans/README.md),
  its decisions in [`decisions/`](decisions/README.md), and its tracker in the atlas's
  Deforest Lens project section, kept in [`archive/atlas-2026-11-23/`](archive/atlas-2026-11-23/README.md)
  since the claude.ai page closed with the owner's account on 2026-11-23.
- **How far the results can be trusted** is in [`evaluation.md`](evaluation.md): ten made-up plots
  on the live site agree with the JRC and Hansen maps' own layers on all ten, and the owner
  hand-checked three of them.
- The stack: Next.js 16.4.6 on Vercel (`fra1`), Neon Postgres in Frankfurt through `pg` with
  hand-written migrations and row rules on every table, Better Auth, Neon Object Storage, OpenRouter,
  and a nightly backup to Cloudflare R2. How it fits together is in [`architecture.md`](architecture.md).

## Where things stand

- **Name:** the app is called **Deforest Lens** (owner, 2026-11-19), renamed from "S3" and "EUDR
  plot evidence" across the repo. "S3" left in the repo means Amazon's S3 storage protocol only. The
  live address is `deforestlens.eu` (2026-11-23, see the Summary); the GitHub repo and Vercel
  project keep their old names. The
  slides on `task/finish/25-presentation` were renamed the same day; the private explainer
  artifact was renamed "Inside Deforest Lens" and rewritten in plain words on 2026-11-21; the
  atlas's project section still says S3. The full brand kit and its design history (226 files) are
  on the branch `codex/deforest-lens-brand-kit`, pushed to GitHub on 2026-11-21 as a backup and not
  merged; `main` holds only the logos in `public/brand`.
- **Previous release:** [PR #15](https://github.com/palasuhas/eudr-plot-evidence/pull/15) shipped at `c5e9427`. Vercel marked the [production deployment](https://vercel.com/suhas-1596/eudr-plot-evidence/YNtLsANJEmui4sEH27YqYiLBRuoJ) complete and the public health endpoint returned HTTP 200. Earlier, Vercel reported its deployment of `e5a995d` (PR #14, after PR #13 at `5476923`)
  complete on 2026-11-19. Before PR #15, production ran `0f19f6c` (Vercel's status on the commit,
  2026-11-19), `/api/health` answers 200, and the owner looked at the live site the same evening. Before that, production ran `4201094`'s app code, and the commits
  between changed only docs and task 24's two live check scripts. The live checks passed on 2026-11-19 (`/setup-check` shows
  `production`, task 19's full browser run, pictures, plot and spot lookups, all six rate limits, a
  restart of production's compute). Vercel's Bot Protection is on **Challenge**, so scripted
  requests meet a challenge, except on `/api/health`, which the firewall rule *Let health checks
  through* lets through for an uptime monitor. Sign-ups share the one rate-limit rule (40 a minute
  per visitor). GitHub requires actions pinned to a full commit.
- **Database logins:** `app_user` (the app), `auth_service` (sign-in), `account_eraser` (the nightly
  erasure, which can only delete accounts unused for 12 months) and the owner role, on production
  and on dev `main`, `local` and `preview` (`db/roles.sql`).
- **Backups:** the `backup` workflow ran on demand on 2026-11-19 and its test restore matched every
  table; its first scheduled run passed on 2026-11-20, started by GitHub at 10:13 UTC, not 02:30
  (run 44717452147). A restore needs the three roles made
  first and Neon's two `cloud_admin` default-privilege entries skipped (plan 4, task 10).
- **Plan 4** (`plan/finish`): tasks 1–24 and 26–29 done and merged; task 25 (the presentation) started:
  outline approved; the slides rebuilt the evening of 2026-11-19 as a PowerPoint in the approved
  brand kit (`presentation/deforest-lens.pptx` on `task/finish/25-presentation`, Slidev removed),
  needing Public Sans installed to show as designed, not rehearsed;
  task 21's step 8 waits on plan 7's task 8. [`plans/4-finish/finish-tasks.md`](plans/4-finish/finish-tasks.md).
- **Plan 5, the interface:** one workspace with a rail, the map and a reading pane, a pistachio
  palette measured from photographs, Public Sans, and Odyss's design system without its look. It is
  in [`plans/5-interface/`](plans/5-interface/interface.md), 9 tasks, written 2026-11-16 from two
  studies kept beside it ([`odyss-design.md`](plans/5-interface/odyss-design.md),
  [`libraries.md`](plans/5-interface/libraries.md)). **Not approved as a whole.** **An unattended
  run on 2026-11-16 built tasks 1 to 5, 7 and 8, now on `main`:**
  five public-domain and CC0 pistachio photos measured by code; the tokens, Public Sans and the
  contrast, motion and result-colour checks; the rail, pane and shared controls, with the file
  check on its own page `/check`; the lookup as one workspace with the result in a pane; the
  file check's two sections; the phone's drawer and bottom sheet; and motion. Every result's words
  were checked unchanged, letter by letter. Its twelve answered questions are in
  [`plans/5-interface/interface-questions.md`](plans/5-interface/interface-questions.md), for the
  owner: the biggest is Q5, the photos show no violet, so the accent is a rose-mauve. **The owner
  approved the palette and the new words in chat on 2026-11-16 (Q1 to Q12), and every review point
  P5R-1 to P5R-21 is fixed or closed.** [PR #5](https://github.com/palasuhas/eudr-plot-evidence/pull/5)
  was reviewed the same day (P5D, CR5, P5S, DEP5; every finding fixed, or left for later by the
  owner, as plan 5's task list records) and squash-merged at `27c2bb3`. Task 6 was built on
  2026-11-19 as plan 6's task 10, merged into `main` through [PR #12](https://github.com/palasuhas/eudr-plot-evidence/pull/12) at `9c269b4`. No package was added. A ChatGPT brief for a brand kit and
  page mockups, with ten screenshots of the branch at `a9ec3d5`, is in
  [`plans/5-interface/chatgpt-design-brief/`](plans/5-interface/chatgpt-design-brief/). ChatGPT's 40
  mockups came back the same day, and [plan 6](plans/6-redesign/redesign.md) was written from the
  owner's picks among them: not approved as a whole. **The owner lifted the ban on
  result labels the same day** (P6D-21): a result may carry a coloured label or tick saying what a
  named map shows, never a legal conclusion. **The owner set every label's rule and words on
  2026-11-18** (P6D-23 to P6D-31): a plot is red or green from the Hansen map's loss since 2021,
  JRC's 2020 map gets a grey tag, and a country takes the same label on both pages. **Task 17 built
  them on 2026-11-19,** merged into `main` through [PR #12](https://github.com/palasuhas/eudr-plot-evidence/pull/12) at `9c269b4`: shown on screen, on saved results and on
  the printed sheet (owner, 2026-11-19); only a red label was seen in a browser. Plan 5's task 9 is struck for
  plan 6's review. **Plan 6's tasks 1 to 6, 8 and 9 are on `main`,** built by an unattended run on
  2026-11-16 and squash-merged by the owner's word through
  [PR #6](https://github.com/palasuhas/eudr-plot-evidence/pull/6) at `5f5f916` the same evening:
  the aubergine palette, Odyss's theme switch, the shared tiles and folds, and the lookup, country,
  file check, method and phone layouts from the mockups. Vercel reported its deployment of
  `5f5f916` complete; nobody opened it. The run's 29 answered questions are in
  [`plans/6-redesign/redesign-questions.md`](plans/6-redesign/redesign-questions.md), for the owner.
  The PR review found nothing Critical or High; its fixes and the owner's three answers are listed
  as P6V- in [`redesign-tasks.md`](plans/6-redesign/redesign-tasks.md#the-pr-review-2026-11-16).
  The plot, spot and country results read word for word as before the redesign, against the live
  JRC server, and the phone check passed live. The owner approved the colours from screenshots of
  the final build, not on the live app. PR #15 adds tasks 7, 12, 14 and 15 and records the browser checks for task 16. Task 13’s analysis and language settings await a separate plan. **Tasks 11 and 10
  were built on 2026-11-19 and merged into `main` through [PR #12](https://github.com/palasuhas/eudr-plot-evidence/pull/12) at `9c269b4` the same day:** the About page, in the
  words the owner approved on 2026-11-18 ([`about-words.md`](plans/6-redesign/about-words.md)); and,
  with plan 5's task 6, My plots as a searchable table beside a reading pane, sign-in as a card, one
  delete dialog with Cancel first, a reading width, and a page for a wrong address. A diff review of
  task 10 found two faults, both fixed and checked: the first account-delete dialog showed no words,
  and on a phone Cancel closed the plot. Not verified: the new words of task 10, which the owner has
  not approved; 768 to 1023 wide; a screen reader; a real phone. PR #12's review on 2026-11-19
  (PR12- ids, in [`redesign-tasks.md`](plans/6-redesign/redesign-tasks.md#the-pr-12-review-2026-11-19))
  found nothing Critical or High; twelve fixes landed before the merge, and four items wait (below).
  **Every plan's tracker table is now lean** (owner, 2026-11-19): `# | Task | Status | Not
  verified`, each record moved word for word under *Progress notes*.
- **Plan 7,** stronger fences for the coding agent, approved 2026-11-18. **Task 5 is done
  (2026-11-19):** GitHub's ruleset *Protect main* refuses deleting `main` or overwriting its
  history, with nobody able to bypass it, and was proven on a throwaway branch. The agent's login is
  still an admin that could remove the rule until task 6. Task 11 signs the Neon tool out right
  after submission (owner, 2026-11-19). The owner's tasks 6, 7 and 10 wait. Its open question is
  whether the agent may read the key box. Its task 8, the launch-key check, also closes plan 4's
  task 21 step 8.
- **Plan 8,** a menu of cheap AI models for the three AI helpers, so a person picks which model
  answers ([`plans/8-model-menu/`](plans/8-model-menu/model-menu.md)). Written and approved by the
  owner 2026-11-19. **Shipped the same day:** [PR #13](https://github.com/palasuhas/eudr-plot-evidence/pull/13)
  squash-merged at `5476923` after a diff and security review (PR13-, P13S- ids, every finding fixed
  or the owner's choice, in its task list). The menu holds Gemma 4 (the default) and GPT-6 Luna; the
  pick is not remembered. Not verified: the menu on the live site.
- **Shipped: [PR #21](https://github.com/palasuhas/eudr-plot-evidence/pull/21)**, squash-merged at
  `9a0c156` on 2026-11-20 after a diff and security review (PR21-, CR- ids, in the PR's description).
  Going back to Look up a plot from the rail no longer crashes the app ("Terra Draw is not enabled":
  Next keeps a left page hidden and re-runs its effects). A drawn outline comes back with the page,
  and a page that fails now shows its error inside the app with the rail kept (`src/app/error.tsx`).
  `scripts/rail-return-browser.mjs`, the spot check, build, lint, types and `npm test` passed
  locally. Not verified: Vercel's deployment of `9a0c156` was still running when this was written;
  the live site after it, a phone width, and the error screen beyond one hand-run proof.
- **Shipped: [PR #19](https://github.com/palasuhas/eudr-plot-evidence/pull/19)**, the spot map fix
  the owner found on the live site, squash-merged at `5e3c8b5` on 2026-11-20 after a diff and
  security review (PR19- ids, in the PR's description). After a Spot lookup the map zooms to the spot
  and pins it (SPOT-1). The Spot, Circle, Country and File boxes keep what was typed (SPOT-2,
  PR19-2). A refused spot takes the pin off (PR19-1), and the pin follows the light/dark theme
  (PR19-5). Vercel reported the deployment of `5e3c8b5` complete, and the live health endpoint
  answered 200. Before the merge, `npm test` (230 pass), the type check, lint, the build and five
  browser checks passed locally, `scripts/spot-map-browser.mjs` among them. Not verified: the pin on
  the live site, on a real screen or on a phone (the result sheet covers most of the map there); the
  "Looking up…" words possibly showing sooner now (PR19-3); FileCheck, SavePlot and DeleteAccount
  boxes still emptying after a send (PR19-7).
- **PR #12's open items** (sign-in returns to the page it came from, only one saved result sent,
  Back after sign-out, a signed-in visitor on sign-in) and plan 4's P4R-6 and P4R-11 shipped through
  [PR #14](https://github.com/palasuhas/eudr-plot-evidence/pull/14) at `e5a995d` on 2026-11-19. Its
  review found a real redirect to other sites after sign-in (PR14-SEC-1), fixed before the merge:
  sign-in now returns only to four listed pages. Sign-up keeps the page too. Recorded in
  [`redesign-tasks.md`](plans/6-redesign/redesign-tasks.md#pr-14s-own-review-2026-11-19).
- **This machine:** `.env.local` holds only dev owner strings (`DEV_LOCAL_OWNER_URL`,
  `DEV_MAIN_OWNER_URL`, `DEV_PREVIEW_OWNER_URL`), so no script has a default database; a run passes
  one as `OWNER_DATABASE_URL`. The Vercel, Neon and GitHub CLIs are signed in. Commits are signed as
  `palasuhas`. Node.js 26 runs here; GitHub Actions runs 24.

## Before submission, in order

The owner wants every open item below done before the course submission on 24 November, in this
order (owner, 2026-11-19). If time runs short, the bottom of the list goes first. The date of the
presentation itself is not recorded; if it is before 24 November, ranks 12 and 13 are at risk.

| Rank | Task | Why it sits here |
|---|---|---|
| 1 | The presentation (plan 4, task 25) | Graded, with a hard deadline; everything else feeds it. |
| 2 | A quick look at the live site | Done: the owner checked it, 2026-11-19. |
| 3 | Ask the course about the repo's home and Vercel's free plan (plan 1) | Answered by the owner, 2026-11-19: Vercel's free plan is fine; the submission repo is `TuringCollegeSubmissions/supala-AFA.BAI.CAP.1.1`; nothing is pushed there until the owner says go (owner, 2026-11-19). |
| 4 | The name and the logo (plan 6, task 15) | They go on the slides, the showcase page and the app. |
| 5 | The model menu (plan 8) | Done: merged through PR #13, 2026-11-19. |
| 6 | A saved plot's page sends all its results to the browser (PR #12, S1) | Done: merged through PR #14, 2026-11-19. |
| 7 | Back after signing out may show the plot list (PR #12, S2) | Done: tested, does not reproduce, no fix (PR #14). |
| 8 | Sign-in returns to the page it came from; no empty sign-in form when signed in (PR #12, N2 and N3) | Done: merged through PR #14, sign-up too. |
| 9 | The owner reads the README and the architecture page (plan 4, task 22) | Graders read the README. The owner read and approved the README, with its new *How it meets the course brief* section, on 2026-11-19; the architecture page is still unread. |
| 10 | GitHub's rule on `main` (plan 7, task 5) | Done: ruleset *Protect main*, proven, 2026-11-19. |
| 11 | The three source pictures, then the review on a real screen and phone (plan 6, tasks 7 and 16) | Illustrations and automated browser checks are in PR #15. Physical-device and screen-reader review remain open. |
| 12 | The Next steps, Settings and Country overview pages (plan 6, tasks 12 to 14) | Next steps and Country overview are in PR #15. Their wording is available for review. Analysis and language settings need their own plan. Account Settings merged in PR #26. |
| 13 | The rest of plan 7, stronger fences for the coding agent | Eleven tasks, several the owner's. |
| 14 | One request helper for the whole-file lookup; the unused `too-large` rule (plan 4, P4R-6 and P4R-11) | Done: merged through PR #14. |
| 15 | Ask Neon how long a deleted file stays recoverable (plan 4, SA10-6) | One email, then one sentence on the privacy page. |
| 16 | Branch protection so a failing check blocks a merge; email OpenFreeMap (plan 4, task 21 step 6; plan 3, Q8) | The rule is done (ruleset *Checks must pass*, admins may bypass, 2026-11-19); the email is drafted for the owner. |

## Open

Waiting on the owner:

- **The presentation** (plan 4, task 25): brief re-read and outline approved (2026-11-19); install
  Public Sans, run through the PowerPoint deck, the brag video, revoke the preview bypass secret, upload to the showcase, present before
  24 November.
- Plan 4: ask Neon how long a soft-deleted file stays recoverable (SA10-6); read
  the architecture page (task 22; the README was read and approved 2026-11-19). The wrap-up's P4R-6 and P4R-11 shipped in PR #14.
- Optional: email info@openfreemap.org about relaying its map (plan 3, Q8). The rule that a failing
  check blocks a merge is on (plan 4, task 21, step 6, 2026-11-19): ruleset *Checks must pass*
  requires `checks` on `main`, and repository admins may bypass it, so docs still go straight to
  `main` (owner, keeping P7D-1). The agent shares the owner's admin login, so it could bypass too
  until plan 7's task 6.
- From plan 1, settled by the owner on 2026-11-19: Vercel's free plan is fine, and the code goes to
  the owner's submission repo, `TuringCollegeSubmissions/supala-AFA.BAI.CAP.1.1`, on the owner's word.
  **Last submitted 2026-11-24** from `main` as of the commit that changed this line, with its whole
  history, merged on top of the submission repo's own history and its `CAP_afa.md`; it holds every
  PR merged by then, up to #55. The README's screenshot is the lookup under Draw on map, light mode, from a local build of `3694521`. A resubmit merges the latest `main` on top, never a force-push. The third-party PDFs and handbooks go too (owner,
  2026-11-19). The README maps the work to the brief's Case 2 steps and evaluation criteria, and explains the folders.
- Left from PR #14's review: the rail's Sign in link returns to a saved plot's newest result, not the
  one open (CR14-1); three places still send JSON by hand rather than through `post` (PR14-6).
- Plan 3's PR review left optional tidy-ups (RV3-4, 7, 8, 10, 12, 14, CR-6), listed in its task list.
- Found in session history on 2026-11-23, recorded nowhere else:
  - **The development storage keys expire around 2026-12-18.** The `local` and `preview` keys were
    made on 2026-11-18 with a 30-day expiry ([`finish-tasks.md`](plans/4-finish/finish-tasks.md));
    after that, saving files fails locally and on previews. Production's key was set to 365 days.
  - **L8, left by the owner** (PR #36's review, "Leave for now"): Read with AI asks OpenRouter for
    providers that don't keep data, not for zero data retention, and nobody has checked that the
    listed models have such providers. PR #36's commits carry L1 to L7, L9 and L10, not L8.
  - **PR #52's AI browser check rewrites five screenshots** in `docs/plans/8-model-menu/` on every
    run; they were put back by hand on 2026-11-23.
  - **For the owner (PR35-DEP-L1):** a mock-up showing the first letters of the owner's sign-in name
    was kept because the GitHub repo was private. The repo now also goes to the course submission
    repo, so whether to keep it is the owner's call again.
- Left from PR #50's review (2026-11-23):
  - Left as is, reported: the result's figure boxes use fixed rose and sage colours in every palette
    (L2, the palette's own knob colours are too pale behind dark mode's text); the old strip rules
    for the drawing toolbar in `LookupWorkspace.module.css` are still there under the new floating
    ones (L3, removing them needs a look at every layout).

## Not verified

- The scheduled backup of 2026-11-21: not started by 08:50 UTC. The one before began at 10:13 UTC,
  so a late start is likely and not yet a fault.
- The AI's live answers were read only by sessions; no person has used the live pages; nothing was
  tried with a screen reader, a real phone, Safari or Firefox.
- Whether an uptime monitor exists to call `/api/health`.
- Two task 23 page changes (the account-unreachable sentence, the AI summary reset) were never seen
  in a browser.
- Whether the Preview Copernicus rows hold the new client (inferred from pictures loading).
- A restore with real data volume: production has no real users yet.
- `npm audit`'s moderate findings are all in the lint tools (task 23); the live site has none. npm's
  held-back install scripts (`unrs-resolver`, esbuild for the Neon CLI) were not looked into.
- Every Neon fact in plan 1 comes from Neon's docs; the ones used since were checked against the
  projects themselves.

## Recent work on `main`

The code merges, newest first. Docs-only commits between them are in `git log`; the record of each
is in its plan's task list.

| Commit | Date | What landed |
|---|---|---|
| `8633c15` | 2026-11-23 | Plan 11, lookup polish, with its review's fixes (PR #50) |
| `94318a1` | 2026-11-23 | A circle put back after the page returns is still a circle (PR #49) |
| `0da28d1` | 2026-11-23 | A circle picked up is one ring (PR #48) |
| `4b05a69` | 2026-11-23 | Dropdowns in one look and the owner's look round (PR #47) |
| `83fa6b4` | 2026-11-23 | The plot chat's round: the EUDR cut-off answer, plainer Explain, Minimise (PR #46) |
| `dbb10da` | 2026-11-23 | Browser-check hygiene (PR #45) |
| `0434d55` | 2026-11-23 | The landing page fits a desktop screen (PR #44) |
| `632efec` | 2026-11-22 | The owner's map and result round: tick and cross, corner dots, zoom bar, the result beside the title (PR #43) |
| `ac59871` | 2026-11-22 | Plan 10, the lookup's panes, drawing and guide (PR #42) |
| `542e4e4` | 2026-11-21 | Lookup polish: one switch size, a right-hand drawing toolbar, the logo's colours for chosen things (PR #38) |
| `5e67243` | 2026-11-21 | One look across the app: page slides, loading states, message placement (PR #37) |
| `55a5243` | 2026-11-21 | The lookup's start page: three ways in and one box (PR #36) |
| `250618c` | 2026-11-20 | The lighter lookup: Paper and moss as the default palette, one-row lookup methods, a plot's result as one box per map (PR #35) |
| `9c269b4` | 2026-11-19 | Plan 6's tasks 17, 11 and 10 with plan 5's task 6: result labels, the About page, My plots and sign-in, and PR #12's review fixes (PR #12) |
| `51a80e1` | 2026-11-19 | Plan 4's task 24, known plots on the live site and `evaluation.md` (PR #11) |
| `4201094` | 2026-11-19 | Plan 4, tasks 3, 6 to 10, 16 to 23 and 26 to 29: accounts, saved plots, the AI helpers, backups, the security pass (PR #9); the live site |
| `f4f50e0` | 2026-11-17 | Plan 4, tasks 2, 4 and 5: firewall rules, the first migration, row rules through the pooler (PR #7) |
| `5f5f916` | 2026-11-16 | Plan 6, the redesign from the mockups, tasks 1 to 6, 8 and 9 (PR #6) |
| `27c2bb3` | 2026-11-16 | Plan 5, the interface, tasks 1 to 5, 7 and 8 (PR #5) |
| `b4d7b73` | 2026-11-16 | Plan 4, tasks 1 and 11 to 15: the EU file check and its helpers (PR #4) |

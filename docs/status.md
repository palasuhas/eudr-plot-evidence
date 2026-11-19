# Status

_Updated 2026-11-19._

**Purpose.** Every session starts here, so it knows what is live, what is still open, and what
nobody has checked yet. This page holds the present only. Its history up to 2026-11-19, run by run,
is in [`archive/status.md`](archive/status.md).

**Summary.**

- The approved logo wordmark for both themes is A2, Bricolage Grotesque 625. The kit includes outlined SVGs and raster exports. Public Sans remains the interface typeface.
- The [product design system and interface handoff](brand/final-brand-kit/design-system/index.html) uses a lower-left green-to-blue glow for dark-mode action buttons and packages the light and dark references, Public Sans, interface tokens, component specimens, and editable glyphs.
- The owner approved the [Deforest Lens brand kit](brand/final-brand-kit/index.html) on
  2026-11-19. Pine & rose is for light mode and Night moss for dark mode. Both marks use a
  lower-left glow and a transparent parcel cutout. App integration is tracked in
  [plan 6, task 15](plans/6-redesign/redesign-tasks.md#15-the-name-and-the-logo).

- **Deforest Lens v1 is live** at https://eudr-plot-evidence.vercel.app, from `main`: plan 4 through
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
  [Deforest Lens project section](https://claude.ai/artifact/1eFrp3jjs4V3zcmPf2mYXx).
- **How far the results can be trusted** is in [`evaluation.md`](evaluation.md): ten made-up plots
  on the live site agree with the JRC and Hansen maps' own layers on all ten, and the owner
  hand-checked three of them.
- The stack: Next.js 16.4.6 on Vercel (`fra1`), Neon Postgres in Frankfurt through `pg` with
  hand-written migrations and row rules on every table, Better Auth, Neon Object Storage, OpenRouter,
  and a nightly backup to Cloudflare R2. How it fits together is in [`architecture.md`](architecture.md).

## Where things stand

- **Name:** the app is called **Deforest Lens** (owner, 2026-11-19), renamed from "S3" and "EUDR
  plot evidence" across the repo. "S3" left in the repo means Amazon's S3 storage protocol only. The
  owner bought `deforestlens.eu`; it is not yet connected to Vercel, so the live address is still
  the `eudr-plot-evidence` one, and the GitHub repo and Vercel project keep their old names. The
  slides on `task/finish/25-presentation` were renamed the same day; the private "Inside S3"
  artifact and the atlas's project section still say S3.
- **Live:** Vercel reported its deployment of `e5a995d` (PR #14, after PR #13 at `5476923`)
  complete on 2026-11-19; nobody has opened it, and its bot challenge answers scripted requests with
  429, so whether production now runs it is not verified. Before that, production ran `4201094`'s app code, and the commits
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
  table; its first scheduled run is 02:30 UTC on 2026-11-20. A restore needs the three roles made
  first and Neon's two `cloud_admin` default-privilege entries skipped (plan 4, task 10).
- **Plan 4** (`plan/finish`): tasks 1–24 and 26–29 done and merged; task 25 (the presentation) started:
  outline approved and slides built in Slidev on `task/finish/25-presentation`, not rehearsed;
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
  the final build, not on the live app. Tasks 7, 12 to 16 wait on the owner. **Tasks 11 and 10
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
- **Plan 7,** stronger fences for the coding agent, approved 2026-11-18, nothing started. The owner's
  tasks are 5 (GitHub's rule on `main`, which can start now) and 6, 7, 10 and 11, which wait. Its
  open questions are whether the agent may read the key box, and how the Neon tool stops reaching
  the live database (task 11, P7D-11). Its task 8, the launch-key check, also closes plan 4's
  task 21 step 8.
- **Plan 8,** a menu of cheap AI models for the three AI helpers, so a person picks which model
  answers ([`plans/8-model-menu/`](plans/8-model-menu/model-menu.md)). Written and approved by the
  owner 2026-11-19. **Shipped the same day:** [PR #13](https://github.com/palasuhas/eudr-plot-evidence/pull/13)
  squash-merged at `5476923` after a diff and security review (PR13-, P13S- ids, every finding fixed
  or the owner's choice, in its task list). The menu holds Gemma 4 (the default) and GPT-6 Luna; the
  pick is not remembered. Not verified: the menu on the live site.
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
| 2 | A quick look at the live site | One minute; confirms what the presentation will show. |
| 3 | Ask the course about the repo's home and Vercel's free plan (plan 1) | The answer may change where Deforest Lens is submitted, and replies take days. |
| 4 | The name and the logo (plan 6, task 15) | They go on the slides, the showcase page and the app. |
| 5 | The model menu (plan 8) | Done: merged through PR #13, 2026-11-19. |
| 6 | A saved plot's page sends all its results to the browser (PR #12, S1) | Done: merged through PR #14, 2026-11-19. |
| 7 | Back after signing out may show the plot list (PR #12, S2) | Done: tested, does not reproduce, no fix (PR #14). |
| 8 | Sign-in returns to the page it came from; no empty sign-in form when signed in (PR #12, N2 and N3) | Done: merged through PR #14, sign-up too. |
| 9 | The owner reads the README and the architecture page (plan 4, task 22) | Graders read the README. |
| 10 | GitHub's rule on `main` (plan 7, task 5) | Ten minutes; stops anyone deleting or overwriting `main`'s history. |
| 11 | The three source pictures, then the review on a real screen and phone (plan 6, tasks 7 and 16) | The review needs the pictures first. |
| 12 | The Next steps, Settings and Country overview pages (plan 6, tasks 12 to 14) | The biggest new work; each needs the owner's words, and Settings needs a plan of its own. |
| 13 | The rest of plan 7, stronger fences for the coding agent | Eleven tasks, several the owner's. |
| 14 | One request helper for the whole-file lookup; the unused `too-large` rule (plan 4, P4R-6 and P4R-11) | Done: merged through PR #14. |
| 15 | Ask Neon how long a deleted file stays recoverable (plan 4, SA10-6) | One email, then one sentence on the privacy page. |
| 16 | Branch protection so a failing check blocks a merge; email OpenFreeMap (plan 4, task 21 step 6; plan 3, Q8) | Optional extras. |

## Open

Waiting on the owner:

- **The presentation** (plan 4, task 25): brief re-read and outline approved (2026-11-19); run
  through the slides, the brag video, revoke the preview bypass secret, upload to the showcase, present before
  24 November.
- Plan 4: ask Neon how long a soft-deleted file stays recoverable (SA10-6); read
  the README and the architecture page (task 22). The wrap-up's P4R-6 and P4R-11 shipped in PR #14.
- Optional: GitHub branch protection so a failing check blocks a merge (plan 4, task 21, step 6);
  email info@openfreemap.org about relaying its map (plan 3, Q8).
- Still open from plan 1: Vercel Hobby being non-commercial; when the repo moves to the course's
  GitHub organisation (it sits on the owner's account, with the third-party PDFs and handbooks in it).
- Left from PR #14's review: the rail's Sign in link returns to a saved plot's newest result, not the
  one open (CR14-1); three places still send JSON by hand rather than through `post` (PR14-6).
- Plan 3's PR review left optional tidy-ups (RV3-4, 7, 8, 10, 12, 14, CR-6), listed in its task list.

## Not verified

- Tonight's first scheduled backup (02:30 UTC, 2026-11-20).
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
| `9c269b4` | 2026-11-19 | Plan 6's tasks 17, 11 and 10 with plan 5's task 6: result labels, the About page, My plots and sign-in, and PR #12's review fixes (PR #12) |
| `51a80e1` | 2026-11-19 | Plan 4's task 24, known plots on the live site and `evaluation.md` (PR #11) |
| `4201094` | 2026-11-19 | Plan 4, tasks 3, 6 to 10, 16 to 23 and 26 to 29: accounts, saved plots, the AI helpers, backups, the security pass (PR #9); the live site |
| `f4f50e0` | 2026-11-17 | Plan 4, tasks 2, 4 and 5: firewall rules, the first migration, row rules through the pooler (PR #7) |
| `5f5f916` | 2026-11-16 | Plan 6, the redesign from the mockups, tasks 1 to 6, 8 and 9 (PR #6) |
| `27c2bb3` | 2026-11-16 | Plan 5, the interface, tasks 1 to 5, 7 and 8 (PR #5) |
| `b4d7b73` | 2026-11-16 | Plan 4, tasks 1 and 11 to 15: the EU file check and its helpers (PR #4) |

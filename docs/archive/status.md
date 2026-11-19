# Status, up to 2026-11-19 (record)

*Archived 2026-11-19 by the doc sweep: this is `docs/status.md` as it stood after plan 4 went live, kept word for word as the record. The present is in [`../status.md`](../status.md). Links in it are relative to `docs/`, so some no longer resolve from here.*

_Updated 2026-11-19._

**Purpose.** Every session starts here, so it knows what is live, what is still open, and what
nobody has checked yet. This page holds the present only.

**Summary.**

- **The capstone is Deforest Lens, EUDR plot evidence,** chosen by the owner on 2026-11-12. It shows what
  public maps and satellite pictures say about a farm plot's forest since 2020, and checks the EU
  plot file. The GFW Data API is parked to keep dependencies simple: v1 uses the JRC forest maps,
  Hansen tree-cover-loss tiles downloaded directly, and Sentinel-2. Deforest Lens's plan, tasks and decisions
  live in the atlas's *Deforest Lens project* section. The first idea, a footprint hotspot finder for food
  products, was paused by the owner on 2026-11-09 during the design brainstorm. Its idea and research
  stay in
  [`1_Idea and Research/Capstone Idea and Research.md`](1_Idea%20and%20Research/Capstone%20Idea%20and%20Research.md).
- The repo holds a Next.js 16.4.6 app (16.4.3 until plan 4's task 27), with the context kit fully installed, `CLAUDE.md`
  included. **Plan 2's skeleton is on `main`,** built by an unattended run on 2026-11-13 and
  merged by the owner through [PR #2](https://github.com/palasuhas/eudr-plot-evidence/pull/2) at
  `0a246a4` the same day: a JRC forest-map reader,
  safety headers, a per-request script policy, the page shell, the geometry door and checks on
  every pull request, and a point lookup that works end to end on a Vercel preview.
- The database is Neon, not Supabase, by the owner's brief of 2026-11-05, which is saved in
  [`2_Suhas's Briefs/`](2_Suhas's%20Briefs/2026-11-05-neon-brief.md). The research doc still says Supabase, because it is a
  dated record.
- **The brainstorm of 2026-11-07 to 09 researched open data across all industries:** climate,
  nature, supply chains, sourcing, reporting and compliance, and satellite and geodata. Everything it
  found is in a private page, the
  [Open Sustainability Data Atlas](https://claude.ai/artifact/1eFrp3jjs4V3zcmPf2mYXx): 259 sources
  with their licences, 43 app ideas, rules and dates, competing tools, source checks, corrections,
  open questions and a glossary. On 2026-11-10 the owner chose a new design for it and made this
  page the atlas, with no data changed: a catalogue with a pinned section list, one table per
  view, a reading pane for any row, a side-by-side comparison of two ideas, and light and dark
  modes in a fig palette. Later that day it gained a plain-language layer, at the owner's request:
  each idea opens with who it is for, the problem it solves and how the app helps; technical words
  carry a pop-up explanation; the section list and the reading pane collapse; and tables turn into
  cards on a phone. The research data itself is unchanged, and each idea keeps its original wording
  under "The technical detail". Later still that day, at the owner's request, 33 ideas were added
  so that each of the eight data areas has some, every idea gained a list of features it could
  have, what AI would do in it and how that helps, and the kind of project in Turing College's
  brief it matches. Five of the new ideas had their competing tools checked on the web. None of
  the five overtakes D1 or Deforest Lens. The check also found three free tools that compete with Deforest Lens, now
  listed in the atlas. In the comparison, the two idea menus stay in view and show each idea's
  coloured verdict label. The first ten ideas and `data.js` are unchanged. The
  [earlier dashboard](https://claude.ai/artifact/B5hHXEyir3cGwiEpTPp9H4) still exists and is no
  longer kept up. Two ideas are recommended: **D1, a VS answer kit for small suppliers**, and
  **Deforest Lens, EUDR plot evidence**. The owner chose Deforest Lens on 2026-11-12.
- **A footprint round on 2026-11-10 added a ninth data area, Product footprints,** at the owner's
  request, because footprints are the owner's own field and the first research had no area for
  them. Only the food app is parked; footprints of other products are not. The atlas now holds 273
  sources and 50 ideas. The seven new ideas are PF-1 to PF-7. The closest to footprints at scale
  is **PF-1, a parts-list footprint matcher**, ranked Workable: a count of its main open dataset,
  France's Base Carbone, found 552 current figures for goods outside food and farming, with only
  13 for metals and 16 for plastics and rubber. None of the seven is recommended.
- **The two checks before building Deforest Lens ran on 2026-11-12,** at the owner's request, and are in
  the atlas (version 14, rows K41 to K44). The JRC 2020 forest map can be read one small piece at
  a time over the web: one spot took about 0.7 seconds and under 25 KB, with no extra code
  library. WRI's terms for the GFW Data API leave commercial use unsettled: they ask for credit
  when the API is used in your own products, but say the services are offered for WRI's
  charitable mission and that users agree to use them for it. Later that day the owner parked the
  GFW API, so those questions no longer hold up Deforest Lens.
- **Deforest Lens is managed from the atlas** (version 16, 2026-11-12), at the owner's request, and the atlas
  now opens there. The *Deforest Lens project* section, first in the sidebar, had five pages, with Links added
  as a sixth in version 17: Home (days
  left, what to do next, decisions to make, the v1 checklist and risks), Tasks, Decisions, Sources,
  and a Board with a milestone timeline over a kanban of tasks. The owner ticks, drags and edits on
  the page; changes are saved with the page and Claude can read them. This file links there
  instead of repeating Deforest Lens's tasks. Scope as agreed: v1 is the plot lookup at several levels of land
  detail plus the EU file check; the other features go to v2. The milestone dates on the board are
  Claude's suggestions, labelled as such.
- **The Deforest Lens section has a Links page** (version 17, 2026-11-13), at the owner's request: 19 pages
  worth opening while building Deforest Lens, grouped as the EU's plot-file rules, forest maps, satellite
  pictures, the country risk list and tools. Each says in plain words what the page is and how it
  helps the project. The links live in the page's database, like the other Deforest Lens lists, so the owner
  can add or change them there. Only https addresses become clickable.
- **The Deforest Lens section shows each row's code** (version 18, 2026-11-13), at the owner's request, so
  codes said in chat (t06, d09, s06) can be found on the page: before each title on Home and the
  Board, and as a first column, "Code", on Tasks, Decisions, Sources and Links. Tested on a local
  copy with stand-in rows in a sealed headless Chrome; the live page with real rows was not opened.
- **The atlas's layers now step apart in both modes** (version 12, 2026-11-10), at the owner's
  request, after the comparison's idea menu opened in the same colour as the card under it. Each
  layer that sits on another is darker in light mode and lighter in dark mode, at every depth:
  page, card, control, menu, highlighted row. Only colours changed. The rule is the project's
  first approved convention.
  → [`decisions/screens.md`](decisions/screens.md#a-layer-steps-darker-in-light-mode-and-lighter-in-dark-mode)

## Where things stand

**`main` is on GitHub,** at
[`palasuhas/eudr-plot-evidence`](https://github.com/palasuhas/eudr-plot-evidence), private, since
2026-11-13. The owner created it on their personal account; it moves to the course's organisation
later. The same day the owner created the Vercel project `suhas-1596/eudr-plot-evidence`, linked to
the repository, so every push to `main` deploys and every other branch gets a preview. Functions
run in `fra1`, set by plan 2's task 3. The app code arrived with plan 2's merge, `0a246a4`. Vercel
made no deployment for that merge commit, though it deployed every earlier push to `main`; the
next push, `44eac99`, a docs commit, deployed the same code. On that deployment the live site
passed the lookup check, the safety headers with a fresh nonce per request, the health route and
the rate limit (429 on lookup 29). Besides `main`, `plan/scaffold` and `plan/plot-lookup` are kept
as the plans' records, and `plan/finish` stays open for plan 4's remaining tasks.

- **Commits are signed as `palasuhas`,** in the machine's global git config, at the owner's request
  on 2026-11-13. The first deployment was refused because its commits came from the owner's other
  GitHub account, and Vercel's free plan deploys only commits by the GitHub account linked to its
  login. The address is `palasuhas`'s GitHub no-reply address, so no inbox shows in the history.
- **Node.js 26 is the runtime.** It became the long-term support line on 2026-10-28. Vercel builds
  with 26.x, and this machine runs 26.13.1 since 2026-11-13, installed at the owner's request after
  its checksum and OpenJS Foundation signature checked out. Nothing in the repo pins the version:
  `package.json` has no `engines` field, and GitHub Actions runs 24 (checked 2026-11-13).
- **`sp-autorun-a-plan` is ready for plan 2** (the owner's calls on 2026-11-13). It allows a sealed
  headless Chrome on `CLAUDE.md`'s four conditions (`778d396`), and lets a task push its own
  `task/` and `plan/` branches and open a pull request into the plan branch (`08c2e0f`). `main`
  stays out of its reach. Its wrap-up scan now exists: Odyss's `tc-security-scan` commands and its
  Next.js and Vercel scanners were copied from GitHub and fitted to Deforest Lens (`a313557`); the Supabase
  scanner stayed behind.
- **The GitHub repositories are the source for reuse.** At the owner's request, Odyss and
  rekhas-kitchen are read from their private repositories on GitHub, not from
  copies on this computer. Plan 2 lists what to take from each as R1 to R11, and names R1, R2 and R7
  in the tasks that bring them in.

- **The kit:** what was copied, changed and left out, and why, is in
  [`archive/claude-context-kit-2026-11-02/installation.md`](archive/claude-context-kit-2026-11-02/installation.md).
  Changed on 2026-11-06: a subagent's time budget is now checked, not enforced, and the two theme
  checks waited in `scripts/pending/`; the contrast check left it with plan 2's colour tokens on
  2026-11-13, and the motion check waits for the design's motion tokens. On
  2026-11-06 too, the repo's `sp-` skills were made to match the global copies, which are the ones that run on
  the owner's machine.
  → [`decisions/process.md`](decisions/process.md#the-repos-skill-copies-match-the-global-ones)
- **The Impeccable design plugin** (`impeccable@impeccable` 4.8.2, by Paul Bakaus) is installed for
  this project only, by the owner's choice on 2026-11-10. It is switched on in
  `.claude/settings.local.json`, which git ignores. Its three hooks run its program at session start,
  after each file edit and at session end, in every session in this folder. The project has no
  `PRODUCT.md`, so the plugin's step that proposes design directions refuses to run. One can now
  be written for Deforest Lens.
- **Plan 1, the foundation:** two Neon projects, database roles and row rules, sign-in, storage and
  backups. It is in [`plans/1-foundation/`](plans/1-foundation/foundation.md), written for the food
  app and **superseded on 2026-11-15 by plan 4**, which builds its design for Deforest Lens.
  The kit parts of its task 2 are done early.
- **Plan 2, the scaffold:** Deforest Lens's skeleton, from the repo and Vercel project to a point lookup that
  reads the JRC forest map on a preview. No database or sign-in: plan 1 waits. Odyss's headers,
  script policy, secret check and theme toggle are adapted. It is in
  [`plans/2-scaffold/`](plans/2-scaffold/scaffold.md), written 2026-11-13 from a `tc-ai-architect`
  review. **The owner approved it on 2026-11-13.** The same day an unattended run landed tasks 2 to 7
  and task 9's secret check on `plan/scaffold`, merged into `main` through PR #2 at `0a246a4`. Task 8 passed on its Vercel preview once the owner created a bypass secret, and is merged too. The
  wrap-up reviews found nothing Critical; the owner ruled on their findings the same day and the
  fixes are in, `server-only` among them, the one new package. A firewall rule limits the lookup
  to 30 calls a minute per visitor (task 10), checked on the preview. The eight questions the run answered
  for the owner are in
  [`plans/2-scaffold/scaffold-questions.md`](plans/2-scaffold/scaffold-questions.md); the owner
  overruled the first, so the task list is copied to `main` after each task.
- **Plan 3, the plot lookup:** outline, point with a circle and country, with GFC2020, TMF, Hansen
  and Sentinel-2 pictures, each line labelled evidence or background. It is in
  [`plans/3-plot-lookup/`](plans/3-plot-lookup/plot-lookup.md), written 2026-11-13. **The owner
  approved it the same day** and settled its open questions: the three map packages go in only if
  each passes five safety checks; the basemap's tiles come through Deforest Lens's own server, so OpenFreeMap
  never sees the visitor; the country lookup uses JRC TMF and Hansen's country file, if its terms
  allow; an own LZW decoder if Hansen needs one; an outline size cap measured in task 1; one plot
  picked per lookup from a file. **An unattended run on 2026-11-13 landed tasks 1 to 7, 9 and 10 on
  `plan/plot-lookup`, and they reached `main` on 2026-11-14** through
  [PR #3](https://github.com/palasuhas/eudr-plot-evidence/pull/3) at `49ee0aa`, after a diff and
  security review whose fixes went onto the branch first. The merge came before task 8's firewall
  rules, which the plan had asked for first; the owner published them on 2026-11-17 as plan 4's
  shared rule. A plot drawn on a map, a circle or a GeoJSON file is
  looked up in GFC2020 and Hansen, with satellite pictures on request, a country lookup and a
  sources page. JRC TMF is read for countries only, the owner's choice after the run (Q4): its
  download cannot be read in pieces. Task 8 is done (2026-11-17); task 11's checks passed on a preview through plan 4's task 19
  (2026-11-18), but for one gap its task list names. The
  nine questions the run answered are in
  [`plans/3-plot-lookup/plot-lookup-questions.md`](plans/3-plot-lookup/plot-lookup-questions.md).
  Before it was written the owner ruled on plan 2's three open recommendations: a
  drawable map from the start (MapLibre, Terra Draw, OpenFreeMap); JRC, Copernicus and the Hansen
  tile host may learn roughly where a plot is, Element 84 never; satellite pictures only on click,
  behind a rate limit with no bot check. Its first task is atlas task t13.
- **Plan 4, finishing Deforest Lens v1:** every requirement of the course's brief, mapped task by task: the EU
  plot-file check (s06) with a corrected download, a CSV reader and whole-file lookup; accounts and
  saved plots on Neon with Better Auth, row-level security and "delete my data", folding in plan 1's
  design; three AI features through OpenRouter for signed-in people (s11, s12, s13); the evidence
  sheet (s07); then plan 3's last two tasks, an interface review, the README, a security pass, the
  reviewed pull request, known plots run on the live site, and the talk. It is in
  [`plans/4-finish/`](plans/4-finish/finish.md), 25 tasks (27 since 2026-11-17), written 2026-11-15 and **approved by
  the owner the same day**, with its open questions settled: Neon kept (the owner asks the STL), Case
  2, 20 AI calls a day, accounts erased after 12 months unused, GDPR terms checked and stated, outline
  and slides for the talk. This closes atlas decision d07 and reverses d08, both updated in the atlas
  with scope rows s12 and s13 moved to v1. Still open: the talk's date. **An unattended run on
  2026-11-16 landed tasks 1 and 11 to 15 on `plan/finish`, and they reached `main` the same day**
  through [PR #4](https://github.com/palasuhas/eudr-plot-evidence/pull/4) at `b4d7b73`, a merge
  commit, after a diff and security review whose fixes went onto the branch first: the EU's file
  rules written down, the file check with its card, the corrected file, the CSV reader, the
  evidence sheet and the whole-file lookup. Vercel deployed `b4d7b73` to production. The review's
  findings and fixes are recorded in plan 4's task list. Its eight answered questions, confirmed by the owner
  the same day, are in [`plans/4-finish/finish-questions.md`](plans/4-finish/finish-questions.md).
  Tasks 2 and 3, the owner's, were done on 2026-11-17, and task 26 was added that day.
- **Three rival tools were tried by hand on 2026-11-13** (atlas task t06, now closed): Polygon One,
  WHISP and EUDR Tools, with made-up plots only. The file check is crowded; Deforest Lens's difference is named
  maps, pictures and no verdict. The record is
  [`1_Idea and Research/deforest-lens-competing-tools.md`](1_Idea%20and%20Research/deforest-lens-competing-tools.md).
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
  owner, as plan 5's task list records) and squash-merged at `27c2bb3`. Task 6 waits for plan
  4's sign-in and saved plots. No package was added. A ChatGPT brief for a brand kit and
  page mockups, with ten screenshots of the branch at `a9ec3d5`, is in
  [`plans/5-interface/chatgpt-design-brief/`](plans/5-interface/chatgpt-design-brief/). ChatGPT's 40
  mockups came back the same day, and [plan 6](plans/6-redesign/redesign.md) was written from the
  owner's picks among them: not approved as a whole. **The owner lifted the ban on
  result labels the same day** (P6D-21): a result may carry a coloured label or tick saying what a
  named map shows, never a legal conclusion. **The owner set every label's rule and words on
  2026-11-18** (P6D-23 to P6D-31): a plot is red or green from the Hansen map's loss since 2021,
  JRC's 2020 map gets a grey tag, and a country takes the same label on both pages. **Task 17 built
  them on 2026-11-19,** on `plan/redesign`, not merged into `main`: shown on screen, on saved results and on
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
  the final build, not on the live app. Tasks 7, 12 to 16 wait on the owner; tasks 10 and 11
  can be built now that plan 4 is on `main`. **The About page's words were approved by the owner
  on 2026-11-18** with four changes, in
  [`plans/6-redesign/about-words.md`](plans/6-redesign/about-words.md).
- **`CLAUDE.md`'s two food-app rules were rewritten for Deforest Lens** on 2026-11-13 with the owner's approved
  wording (atlas task t11, closed): code finds every file error and map reading, the AI only rewords
  it; and no result shows a verdict, risk label, grade, score, seal or badge.
- **Deforest Lens v1 gets a database and sign-in after all** (owner, 2026-11-15), reversing atlas decision d08
  of 2026-11-13, so that it meets the course's brief: a signed-in person saves plots and their dated
  results. Plan 4 builds it to plan 1's design, and plan 1 is superseded. The atlas's d08 says so.
- **Decisions made with the owner on 2026-11-05, recorded in plan 1:**
  - Neon replaces Supabase entirely.
  - Sign-in is Better Auth, in the app's own tables.
  - Backups go nightly to Cloudflare R2.
  - Two Neon projects keep production apart, with one shared preview branch.
  - Drizzle is the ORM (reversed 2026-11-17: plain SQL through `pg`, no ORM), and the AI text
    holds no numbers.
  - Each user gets a daily limit on AI calls.
  - The product name is still open. Its working name is `eudr-plot-evidence` since 2026-11-13,
    the owner's choice, replacing `footprint-hotspot-finder`.

## Open

Waiting on the owner:

- Deforest Lens's own tasks, decisions and risks are in the atlas's
  [Deforest Lens project section](https://claude.ai/artifact/1eFrp3jjs4V3zcmPf2mYXx). Read them
  there; this file does not repeat them. The course ends 24 November.
- D1, N1 and the footprint ideas stay in the atlas. Their checks before building (the EFRAG email
  for D1, the UK and Base Carbone files for PF-1) matter only if one of them comes back.
- **Plan 4 is live (2026-11-19).** PR #9 was merged on the owner's word at `4201094`, and
  https://eudr-plot-evidence.vercel.app runs it: accounts, saved plots with their files, the three
  AI helpers, the evidence sheet and the nightly backup workflow, against production migrated to
  `0009`. After the merge the live site could not reach its database: both Production database
  strings were not plain `postgresql://` addresses (Vercel's logs: `ENOTFOUND base`). The owner
  re-pasted them, tested hidden first, and the session redeployed. Then, at `4201094`:
  `/setup-check` shows `production`, task 19's full browser run passed every step with a throwaway
  account deleted afterwards, pictures load, plan 3's plot and spot lookups pass, and all six
  limited routes answer 429. Task 21's steps 1 to 5 and task 23's review are done; the record is
  in [`plans/4-finish/finish-tasks.md`](plans/4-finish/finish-tasks.md).
- **The owner's next steps:** (production's compute was restarted the same day and the site
  answered at once; the sign-up limit and Bot Protection in Log mode were added too, and GitHub's
  pinned-actions rule is on); task 10's backup ran on demand and its test restore matched (its first scheduled run is
  tonight); task 24 is done and merged into `main` through PR #11 at `51a80e1` (2026-11-19): ten made-up plots looked up on the live site agree with
  the JRC and Hansen viewers' own layers on all ten, with the EU files, the AI three times, row security
  and delete my data, in [`evaluation.md`](evaluation.md); the owner switched Bot Protection to Challenge the same day
  (scripted requests now meet a challenge), and added a firewall rule, *Let health checks through*, that bypasses it for `/api/health` only, so an uptime monitor still reaches that route (seen: a script gets 200 there and 429 `challenge` on `/` and `/api/lookup`); the owner hand-checked KP03, KP05 and KP10, all consistent; PR #11's review made the two live scripts' checks stricter, and the known plots ran again at 14:19 UTC with the bypass header, 10 of 10 with the same numbers (the AI script was not rerun, on the owner's word). Next is task 25 (the talk), before 24 November. Task 21's step 8 waits on plan 7's task 8. `.env.local` holds only dev owner
  strings (`DEV_LOCAL_`, `DEV_MAIN_`, `DEV_PREVIEW_OWNER_URL`), so no script has a default
  database. This machine has the Vercel, Neon and GitHub CLIs signed in; older notes below that
  say otherwise are out of date. Not verified: the AI's live answers were read only by a session,
  and nothing was looked at by a person.
- Plan 4, approved 2026-11-15, starts with the owner's steps:
  - **Task 2 is done** (2026-11-17). The OpenRouter key comes from the owner's organisation, which
    sets its limit: 33, with about 18.69 left and no monthly reset, by OpenRouter's own figures. The
    owner pasted it into `.env.local`, and on 2026-11-18 into Vercel's Preview scope (by the
    owner's word); Production's was added on 2026-11-19 and seen there with the Vercel CLI. The owner also published one shared rule, *Rate limit the lookup* (plan 4's rename was not made), 40 calls a minute per visitor on `/api/lookup`,
    `/api/pictures`, `/api/file-check`, `/api/spreadsheet` and `/api/ai` (plan 3's task 8,
    FIN-SEC-L6, P4S-M2), and the session's check passed on the live site. Steps are in
    [`plans/4-finish/finish-tasks.md`](plans/4-finish/finish-tasks.md).
  - **Task 3 is done** (2026-11-17): the STL accepts Neon. `eudr-plot-prod` (`muddy-boat-01440213`)
    and `eudr-plot-dev` (`hidden-base-33086419`, branches `main`, `local`, `preview`) are in
    Frankfurt on Postgres 18, Free plan; the 1 CU cap is not possible on Free. **Task 26 was added
    the same day** (owner): each saved result keeps its original file in a private Neon bucket, set
    up in the console, read with Amazon's S3 client. Neon's docs were read to check the setup; what
    they change is in plan 4's *Settled on 2026-11-17*.
  - **Task 4 is done, on `main`** (2026-11-17, through PR #7): the owner made the two
    roles on dev `main`, the session applied migrations 0001 to 0003 there, and the owner reset
    `local` and `preview` from it. PR #7's review added `0004` (a saved result cannot be edited,
    owner), applied the same way: dev `main`, `local` and `preview` hold 0001 to 0004, and since the
    second unattended run 0005 and 0006 too (`local` by the session, `main` and `preview` by the
    owner in Neon's SQL Editor, 2026-11-17). Plain SQL replaced `drizzle-kit` (owner), with `pg` 8.23.1, and the
    migrator writes only to a host named with `--on`. `OWNER_DATABASE_URL` in `.env.local` is now `local`'s owner
    string; dev `main`'s is no longer there. **Task 27 was added** (owner): the Next.js 16.4.6 security upgrade, on
    its own.
  - **Task 5 is done, on `main`** (2026-11-17, through PR #7): `src/lib/db.ts`'s one
    helper, `asUser`, sets the user's id per transaction over `app_user`'s pooled string
    (`APP_DATABASE_URL`, `local`, in `.env.local`). `scripts/row-rules-check.mjs` passes 20 of 20 on
    `local`: B cannot read, change, delete or forge A's plot or result, nobody edits a saved result,
    an AI-call count only goes up, an error undoes everything, and the id never leaks into a later
    transaction. No ORM (owner): plain SQL through `pg`. Next is task 6, the three environments
    shown apart.
  - **[PR #7](https://github.com/palasuhas/eudr-plot-evidence/pull/7) merged into `main` at
    `f4f50e0`** (2026-11-17), with tasks 2, 4 and 5, after a diff review and three security scans
    (PR7-1 to PR7-20). The owner chose the fixes, which the reviewing session wrote and nobody else
    read before the merge. Carried: PR7-17 to task 6, PR7-9 to task 7, PR7-10 to task 21; all in
    plan 4's task list.
  - The date of the owner's talk, which sets the deadline for tasks 24 and 25.
  - **From the third unattended run, 2026-11-18** (tasks 8, 9, 26, 16, 17, 18 and the wrap-up):
    **[PR #10](https://github.com/palasuhas/eudr-plot-evidence/pull/10) is merged into
    `plan/finish` at `13aed75`** (2026-11-18), after a diff review, three security reviews and a
    code review (RV10, SEC10, DEP10, SA10, CR10). The owner answered four decisions and chose every
    optional item; the reviewing session wrote every fix, and nobody else has read them. Their
    record is in plan 4's task list under *The review of pull request 10*. Still the owner's: ask
    Neon how long a soft-deleted file stays recoverable (SA10-6), and the AI model (Q17). Done on
    2026-11-18: migration 0007 on dev `main` and `preview` (the owner), `preview`'s setup label
    (it reads `preview`), the third run's four findings (task 28), and task 21's line for plan 7's
    launch-key check (step 8).
  - **From the fourth unattended run, 2026-11-18** (tasks 28, 19, 20, 21's code parts and 22, then a
    wrap-up review): all on `plan/finish`, recorded in plan 4's task list, with Q20 to Q25 answered
    without the owner in [`finish-questions.md`](plans/4-finish/finish-questions.md). `plan/finish`
    was pushed for task 19's preview and again when the session concluded, at `335da33`, so
    **PR #9 now carries this run's work too**, which its reviews have not seen; a comment on the PR
    lists it. Waiting on the owner:
    - **Task 19 passes on the preview** since the owner fixed Preview's `AUTH_DATABASE_URL` the
      same afternoon (it reached another branch than the app's, so saving and the AI failed); the
      Côte d'Ivoire outline was pasted, not drawn. The drawn square's lookup failed to answer in 2
      of 5 preview runs, cause unknown. The wrap-up's fixes have not been on a preview.
    - **Q22 is settled (task 29):** the file check's 17 sentences with a number word were reworded
      and the AI told the plain swaps; "Explain in plain words" went from 17 refusals in 72 tries
      to none. The owner has not yet read the new sentences one by one.
    - **Q24:** task 21's step 4a needs a database role only the owner creates, on `local` first.
    - Mark atlas milestones k09 and k10 once task 19 passes; read the README's new sections and the
      architecture page's database picture; add which MCP servers the sessions used, if any.
  - **[PR #9](https://github.com/palasuhas/eudr-plot-evidence/pull/9)** (`plan/finish` into
    `main`, now holding PR #10 too) was reviewed on 2026-11-18 (RV9, SEC9, DEP9, SA9, CR9): `main`
    merged in, every finding fixed on `plan/finish` or answered by the owner, checks green,
    recorded in plan 4's task list on `plan/finish`. **Merged into `main` on 2026-11-19 at `4201094`** (see the top of this page). The owner had first chosen to wait before merging:
    the live site's new features need task 21's Production settings, and merging puts the nightly
    backup on `main`. The owner did task 10, step 1 on 2026-11-18 (the R2 bucket
    `eudr-plot-backups` in the EU with its 30-day rule, a key for it alone, and the `backup`
    environment limited to `main` with its five secrets), so a nightly run would now make and
    upload the backup, then fail at the erasure until production's `UPLOADS_*` secrets exist (task 21,
    step 4; production was migrated on 2026-11-18 evening). The owner
    added `/setup-check` to the firewall rule on 2026-11-18 (task 2, step 4); the rate-limit check
    passed on the `plan/finish` preview for all six paths. A second review the same day, at the
    owner's choice limited to what changed since `8e3ae0e`, found one stale comment, RR9-1, fixed
    at `9b10bc0` with checks green; asked again, the owner still chose to merge after task 21.
  - **From the unattended run of 2026-11-16** (its eight answered questions were reviewed and
    confirmed by the owner the same day, with Q8's pointer added):
    decide the wrap-up's open items: how the whole-file lookup should share the one request helper
    (P4R-6), and whether to drop the unused `too-large` rule (P4R-11). Optional tidy-ups left by
    choice: P4R-7, 9, 10, 13 to 16 and FIN-SEC-L5, listed in plan 4's task list under the wrap-up.
- Plan 3, from its unattended run of 2026-11-13:
  - PR #3's review left these by choice, all optional tidy-ups: the build script's country-name
    cleaner differs from the app's (RV3-7), licence credit lines repeated in the components (RV3-8),
    helpers exported but used only in their own file (RV3-10), the corners' bounding box worked out
    in four places (RV3-12), "90 days" typed apart from `RECENT_DAYS` (RV3-14), and Hansen's map files
    read one after another rather than together (CR-6). A single-spot lookup still reads up to 4 MB
    before refusing over 1 KB (RV3-4): the server cannot tell a spot from a plot before reading.
  - Email info@openfreemap.org to confirm relaying its map fits its terms (Q8).
- The one word for the Agribalyse entry used in place of a product ("stand-in", "proxy" or "match")
  is needed only if the food app comes back.
- Still open from plan 1, now carried by plan 4 (an email sender was ruled out and the GDPR terms go
  to plan 4's task 9, both on 2026-11-15):
  - Vercel Hobby being non-commercial;
  - when the repo moves to the course's GitHub organisation. It sits on the owner's personal
    account for now, with the third-party PDFs and course handbooks in it, as the owner chose on
    2026-11-13.

Waiting on the owner, from plan 2's unattended run:

- Revoke the preview bypass secret in Vercel when no more preview checks are planned (plan 4, task
  25); a new one can be made at any time.
- Branch protection on GitHub, if a failing check should block a merge (plan 4, task 21, optional).
  The workflow runs, but nothing yet makes it required.
- Before launch: a separate Copernicus client for Preview (plan 4, task 21), so a leaked preview
  cannot spend the live site's allowance. `CDSE_CLIENT_SECRET` is marked Sensitive in both scopes
  (owner, 2026-11-13).
- Plan 7, stronger fences for the coding agent, approved 2026-11-18, nothing started. The
  owner's tasks are 5 (GitHub's rule on `main`, which can start now) and 6, 7, 10 and 11, which wait.
  Its open questions are whether the agent may read the key box, and how the Neon tool stops
  reaching the live database (task 11, added 2026-11-19, P7D-11). Task 5 is a different rule from
  the optional branch protection above: it blocks force-pushes and deleting `main`, not an
  unchecked merge.

## Not verified

**The fourth unattended run of plan 4, 2026-11-18, on `plan/finish`, Node.js 26.13.1:** tasks 28,
20, 21's migration lock and 22 merged into `plan/finish`, task 19's check script and record too
(task 19 itself blocked). `npm test` 196 of 196, lint, type check and build pass after the wrap-up's
fixes. On `local` against that build: saved plots 23, result files 14, the migration lock 4, and in
a sealed headless Chrome the saved-plots (9), interface (every page at three widths and by Tab
alone), shell, AI, file-check, plot-queue, country, CSP and account checks. On the `plan/finish`
preview at `6b22f31`: headers, nonce, health, the country, point, circle and outline lookups with
pictures, the drawn plot, sign-up, and the six rate limits pass; after the owner fixed Preview's
`AUTH_DATABASE_URL`, `preview-browser.mjs` passed every step, saving and the three AI jobs included.
Not verified: the wrap-up's fixes on any preview; a screen reader, a real phone, Safari or Firefox;
why the drawn square's lookup sometimes never answers there; every fix was written by the run, and
no person has read them.

**PR #9's review, 2026-11-18, on `plan/finish` at `8e3ae0e`, not merged into `main` (the owner chose
to wait for task 21; task 10, step 1 was done by the owner the same day):** `npm test` 195 of 195 after a build, lint, type check and
build pass; GitHub's checks and Vercel's preview build pass. On `local` against that build: setup
check, row rules 21, sign-in 16, saved plots 21, delete account 10, result files 13, erasure 10, and
the sign-in, account, saved-plots and shell browser checks. Not verified: nothing ran on a preview,
production or a real bucket; the storage key fix (DEP9-1) is shown against a stand-in server only;
the one session lookup per page render was not measured by counting database reads; whether the
owner's GitHub plan allows environment rules on a private repo; the fixes were written by the
reviewing session and nobody else has read them.

**The third unattended run of plan 4, 2026-11-18, on Node.js 26.13.1:** tasks 8 (saved plots), 9
(delete my data, the account and privacy pages) and 26 (each saved result keeps its plot file in
Neon Object Storage, migration 0007, `@aws-sdk/client-s3` 3.1166.0) merged into `plan/finish`.
Tasks 16, 17 and 18 (the AI module through OpenRouter with "Explain in plain words", "Find the
location columns" and "Sum up in words") were done on stacked branches and reached `plan/finish`
through PR #10 at `13aed75` after its review (2026-11-18). On
`local`, where the run applied 0007 and wrote back `local`'s setup label (the owner's reset for the
bucket had cleared it): saved plots 20 of 20, delete-account 8 of 8, result files 13 of 13, the
erasure 9 of 9, the AI daily limit 5 of 5, sign-in and row rules pass; `npm test` passes; every
browser check named in the task rows passes in a sealed headless Chrome on a local production
build. Live AI requests for the run cost under a tenth of a cent in all. 0007 reached `preview` and
`main` and `preview`'s label was seen on 2026-11-18. **Waiting for the owner:** whether the
AI model is right (Q17: the key's guardrail blocks Anthropic's current models, so it is OpenAI's
GPT-6 Luna). The questions are Q14 to Q19 in [`finish-questions.md`](plans/4-finish/finish-questions.md).

**The Inside Deforest Lens page and plan 7, 2026-11-18:** the page was looked at in a sealed headless Chrome
at 1280, 720 and 390 wide, in both themes, with no script error and no sideways scroll. Not
verified: how it looks in the claude.ai viewer, its play button, and its tooltip in dark mode.
Plan 7's rule forms come from Claude Code's documentation and were never tried here, and that a
merge into `main` goes live rests on this file's own record of `b4d7b73`.

**PR #7's review fixes, 2026-11-17, on `plan/finish` at `0546e1f`, merged into `main` at `f4f50e0`,
on Node.js 26.13.1:** `npm test` 172 pass and 1 skipped; lint and type check pass; the build passes on
its retry after Next.js's security reminder (task 27). `scripts/row-rules-check.mjs` 20 of 20 on
`local` as `app_user` over the pooler, 19 of 20 before `local` took 0004 (only that line failed).
Not verified: the dropped-connection crash the fix prevents (read in node-postgres's docs, not
reproduced); `preview`'s list of applied migrations after its reset; the fixed firewall check was not
re-run on the live site; and nobody but the reviewing session read its fixes before the merge.

**Plan 4's task 4, 2026-11-17, on `task/finish/4-migration-and-roles`, merged into `plan/finish` at
`2e8d481`:** `npm test` 173 of 173 pass; lint, type check and build pass, the build only on a retry
after Next.js's security reminder (task 27). On `eudr-plot-dev`, migrations 0001 to 0003 are applied
on `main`, `local` and `preview`, each with 0 tables lacking forced row-level security, and
`scripts/rls.mjs --show-failure` flagged exactly its probe table. Not verified: anything as `app_user`
or through the pooler (task 5); the 0002 and 0003 rules were tried as the owner only, in rolled-back
transactions.

**The second unattended run of plan 4, 2026-11-17, on `plan/finish`, on Node.js 26.13.1:** tasks 27
(Next.js 16.4.6), 6 (`/setup-check` and the pool's connection timeout), 7 (sign-in with Better Auth,
migration 0005) and task 10's step 2 (the nightly backup workflow and the 12-month erasure, migration
0006) merged into `plan/finish`, not `main`. `npm test` 175 of 175; lint, type check and build pass.
On `local`, as the run applied 0005 and 0006 there: the row-rules check 21 of 21, the sign-in check
16 of 16, the erasure check 5 of 5, `scripts/rls.mjs` all protected, `/setup-check` shows `local`.
In a sealed headless Chrome on a local production build: the sign-in, shell, motion, CSP,
plot-pane, file-check, country, lookup-head and result-text checks pass; phone passes with its
fixture, its live run timing out while JRC's map server did not answer. **Done by the owner the same evening:** migrations 0005 and 0006 on `eudr-plot-dev`'s `main` and
`preview`, `BETTER_AUTH_SECRET` in `.env.local` and Vercel's Preview, and `preview`'s label. The
preview of `plan/finish` at `b4f3a7a` then showed `preview` on `/setup-check`, and its sign-in routes
answered: no session 200, a wrong password 401, a foreign origin 403. The owner also approved
`@vercel/functions` (Q9), now on both pools. Task 10's R2 bucket and GitHub secrets were done by the
owner on 2026-11-18. Each task's row in plan 4's task list says what else was not verified; the run's questions
are Q9 to Q13 in [`finish-questions.md`](plans/4-finish/finish-questions.md).

**The firewall check, 2026-11-17, on the live site `eudr-plot-evidence.vercel.app`:**
`plan/finish`'s `scripts/rate-limit-check.mjs` passed: each of the five limited routes answered
the app first, then 429, and Vercel refused request 41. That run predates PR #7's stricter first
answer (PR7-6); it reached `main` with the PR. Not verified: a preview, the window's reset after 60 seconds, and the rule's
exact condition in the dashboard, which the session did not see. The OpenRouter key in `.env.local`
was accepted by OpenRouter's key-information route; its copy in Vercel was not seen.

**The latest run, 2026-11-16, PR #6's review fixes on `plan/redesign` at `b614382`, just before
its merge, on Node.js 26.13.1:** `npm test` 170 of 170 pass; `npm run lint` no problems; `npx next
typegen` then `npx tsc --noEmit` pass; `npm run build` passes. In a sealed headless Chrome on a
local production build, the plot-pane, file-check, phone, shell, country, lookup-head, motion and
result-text checks pass, the last two against the live JRC server; the two new plot-pane steps
were each seen failing on a planted bug. GitHub's check passed on `b614382`, and Vercel reported
its deployment of `5f5f916` complete; neither was opened. Not verified: the colours on the live
app (the owner approved them from screenshots), a real phone, a screen reader, Firefox or Safari,
including Safari's `::details-content`; each task's row in plan 6's task list says the rest.

**The run before, 2026-11-16, PR #5's review fixes on `plan/interface` at `cafe0c9`, just before
its merge, on Node.js 26.13.1:** `npm test` 158 of 158 pass; `npm run lint` no problems; `npx next
typegen` then `npx tsc --noEmit` pass; `npm run build` passes. In a sealed headless Chrome on a
local production build, the CSP, shell, file-check, phone, motion, result-text, font, map, lookup,
plot, plot-queue and evidence-sheet checks pass; the map and phone checks only on a rerun, after a
timed-out wait on the first (`plot-browser.mjs` and `lookup-browser.mjs` need
`--import ./scripts/bundler-resolve.mjs`). GitHub's check passed on the PR's last commit
`5015055`, and Vercel reported its preview as built; the preview was not opened, and the
production deployment of `27c2bb3` was still building when last looked at. Not verified: anything
seen by a person, how any movement feels, a real phone, a screen reader, Firefox or Safari; each
task's row in plan 5's task list says the rest.

**The latest run, 2026-11-16, PR #4's review fixes on `plan/finish` at `0d78e50`, just before its
merge, on Node.js 26.13.1:** `npm test` 141 tests, 140 pass and 1 skipped as before; `npm run lint`
no errors and the one known warning; `npx next typegen` then `npx tsc --noEmit` pass; `npm run build`
passes. `scripts/evidence-sheet-browser.mjs`, `scripts/file-check-browser.mjs` and
`scripts/plot-queue-browser.mjs` passed in a sealed headless Chrome on a local production build.
GitHub's check on the PR failed only on the link check, from plan 5's draft on `main` (`862e872`);
the plan 5 session fixed it in `258565d`, and the check was not re-run. Vercel reported the preview
of `0d78e50` and the production deployment of `b4d7b73` as successful; neither was opened. Not
verified: a real Excel CSV file in its own encoding; a person's own Ctrl+P; Vercel's actual reply to
an upload over 4.5 MB; the live site, whose two new routes have no firewall limit yet.

**The run before, 2026-11-16, the unattended run of plan 4 on `plan/finish`, on Node.js 26.13.1:**
`npm test` 138 of 138 pass; `npm run lint` no errors and the one known warning; `npx tsc --noEmit`
and `npm run build` pass. In a sealed headless Chrome on local production builds,
`scripts/file-check-browser.mjs`, `scripts/evidence-sheet-browser.mjs` and
`scripts/plot-queue-browser.mjs` passed. Not verified: anything on a Vercel preview or against the
live firewall rule; the file check's timing on Vercel (measured on the dev machine only); an
evidence sheet with satellite pictures loaded, or printed from dark mode; the v1.5 EU PDF, never
compared (Q1); every new screen by a person, at phone width or in dark mode.

**The latest run, 2026-11-14, on `plan/plot-lookup` at `d8e29ab`, PR #3's review fixes, just before
its merge, on Node.js 26.13.1:** `npm test` 110 of 110 pass, the bundle check included once built;
`npm run lint` no errors and the one known warning; `npx next typegen` then `npx tsc --noEmit` pass;
`npm run build` passes. `scripts/map-browser.mjs` and `scripts/plot-browser.mjs` passed in a sealed
headless Chrome on a local production build: a square drawn and looked up, every request to the
app's own address, no script error. Not verified: the satellite pictures with real images (the
review's copy had no Copernicus keys, so both read Not available); the review's two map fixes by
hand in a browser (a pasted file with a corner off the map; looking up an outline still being
drawn); the merge commit's Vercel deployment, which reported success but was not opened; the
security scanners' citations of Vercel, MapLibre and OWASP pages, written from memory.

**The run before, 2026-11-13, on `plan/plot-lookup` at the wrap-up of plan 3's unattended run, on
Node.js 26.13.1:** `npm test` 109 of 109 pass; `npm run lint` no errors and the one known warning;
`npx next typegen` then `npx tsc --noEmit` pass; `npm run build` passes. The plot, map, spot, CSP
and shell browser checks passed in a sealed headless Chrome on a local production build. Nothing
of plan 3 has run on a Vercel preview. Each task's row in plan 3's task list says what else was not
tried.

**An earlier run, 2026-11-13, on `plan/scaffold` at the session-end sweep, on Node.js 26.13.1
locally and 24 in GitHub Actions:** `npm test` 50 of 50 pass; `npm run lint` no errors and one
warning (an unused floor in the contrast check); `npx next typegen` then `npx tsc --noEmit` pass;
`npm run build` passes. The CSP, shell and lookup browser checks passed in a sealed headless Chrome
on a local production build; the lookup check, the safety headers and the rate limit also passed
on task 8's Vercel preview at `6b3b230`. After the merge, the same checks passed on the live site at
`44eac99`. Each task's row in the task list says what else was not tried.

**The last run, 2026-11-06, on `kit/finish-install` before its merge:**

- `npm test`: 3 of 3 checks pass. The link check found 78 pointers, all resolving; its floor is 75.
- `npm run lint`: no errors and 5 warnings. All 5 come from the parked contrast check's lists, which
  are not configured yet.
- `npx next typegen`, then `npx tsc --noEmit`: passed. Without the type generation, the check fails
  on `LayoutProps`, so CI in plan 1, task 3 has to run them in that order.
- `npm run build`: passed.
- After the merge, `npm test` was run again on `be800f9`: 3 of 3 pass. Lint, the type check and the
  build were not re-run there; the merged tree is the branch's tree.
- On `a449a97`, `npm test`: 3 of 3 pass. The link check counts 68 pointers against a floor of 65,
  lowered from 75 because the project skill copies' links are gone. Lint, the type check and the
  build were not re-run, as no code they cover changed.

**The brainstorm's research, 2026-11-07 to 09:**

- Most licences in the atlas rest on research agents' readings of official pages. Claude re-checked
  23 claims at the source; each row in the atlas says how it was checked.
- Most legal dates come from law-firm and consultancy summaries, not Official Journal texts.
- Nothing was downloaded or test-built, so formats and file sizes come from documentation.
- The new atlas page was rendered only as a local copy in a sealed headless Chrome, with the real
  data, at 1440 wide and at 400×860, in light and dark. Every section opened with the row count
  its data holds, a row opened in each table, a search returned results, and no script error or
  sideways scroll showed. The published page itself was not opened by a session. The widths
  between phone and desktop, a screen reader, a real touch device and a contrast measurement were
  not tried.
- The plain-language version of the page (version 5) was rendered the same way, as a local copy in
  a sealed headless Chrome with the real data, at 1440×900, 900×1000 and 400×860, in light and
  dark. Every view loaded with no script error and no sideways scroll, a pop-up explanation
  showed, the section list collapsed, and the Back button returned to the previous view. The
  published page itself was not opened by a session. A screen reader, keyboard-only use, a real
  touch device and a contrast measurement were not tried.
- A doubt about the two checks above: on 2026-11-10 a session found that a local copy of the
  page lacks the tag that sets a phone's width, so a headless Chrome told to act as a phone drew
  it 980 wide, not 400. Whether those two earlier checks at 400×860 ran that way is not known.
  That session's own phone-width checks were re-run in a plain 400-wide window and passed.
- The page still leaves out one thing the earlier dashboard had: a full-screen button per table.
  The reading pane can be widened instead.
- The plain-language text for each idea restates the research data in simpler words. The owner has
  not checked it against the original wording, which stays beside it.
- The atlas's glossary definitions rest on its own data and general knowledge, not on official
  texts. That includes the 61 terms added with the plain-language layer.
- Of the 33 ideas added on 2026-11-10, 28 had no research at all. Their verdicts are Claude's
  judgement from the atlas's own source list, and the atlas marks them "Not researched".
- The other five (RP-1, SC-1, CE-1, SD-1, SC-2) had only their competing tools and one licence
  checked, by Claude alone with standard web search. Three pages could not be read: Net Zero
  Compare's EUDR Tools (refused), euets.info (no connection) and the Access2Markets statistics
  page (no content). TARIC, ITC Trade Map, eLCA and Global Nature Watch were not opened.
- The feature lists and the AI uses for all 43 ideas are suggestions written by Claude. Nothing
  in them was tested against the data or against a model. Two AI uses, for SI-2 and SI-3, rely
  on a model reading satellite pictures, and the atlas marks them as untested. Twelve ideas are
  marked as ones where AI adds little.
- The comparison's two idea menus now stay in view while it scrolls (version 8). That was checked
  the same way at 1440, 900 and 400 wide.
- Those two menus are now the page's own, not the browser's, so that each idea shows its coloured
  verdict label (version 9). Opening, picking, Escape and a click outside were checked the same
  way at 1440 wide in light and dark and at 400 wide in light. Arrow keys, a screen reader and a
  real touch device were not tried. Good and Workable share one colour, as they do everywhere on
  the page.
- Each idea now names the kind of capstone project in Turing College's brief it matches, in the
  ideas table (with a filter), the reading pane and the comparison (version 10). The case names
  come from the handbook in `docs/3_Course Brief/`, which was made from the brief; the brief
  itself was not read. Which case each idea falls under is Claude's judgement: 33 ideas match
  Case 2 (AI automation), 3 Case 1 (RAG assistant), 2 Case 3 (document search), 2 Case 4
  (multi-modal), and 12 are marked as an own idea, some alongside a case. Cases 5 and 6 are left
  out, because the handbook says any idea can be built as a paid product or a phone app. The
  change was checked the same way at 1440 and 400 wide, in light mode.
- The page with the added ideas and AI uses (version 10) was rendered as a local copy in a sealed headless
  Chrome at 1440×900 and 400×860, in light mode. All 43 ideas listed, the new filters worked, an
  idea's reading pane and the comparison showed the feature lists, and no script error or
  sideways scroll showed. That full pass was last run on version 8; versions 9 and 10 had only
  the checks named above. Dark mode was tried for the comparison menus only. The widths in
  between and the published page itself were not tried.

**The footprint round, 2026-11-10:**

- Three research agents had 20 minutes each and all ran out of time, so the round is partial.
  About half the vendors were seen in search results only, and six were not found.
- Claude read 15 of the agents' claims at the source. One was wrong: an agent could not find
  ÖKOBAUDAT's licence wording, which is on its database page. The atlas lists each check.
- No EUR-Lex text and no ISO page could be read. The rule dates in this area rest on Commission
  pages, a national ministry or secondary sources.
- Base Carbone was downloaded and counted by code. Nothing else was downloaded or test-built. The
  UK conversion-factor file was not opened.
- The seven footprint verdicts are Claude's judgement. They do not weigh that footprints are the
  owner's own field.
- Version 13 was rendered as a local copy in a sealed headless Chrome at 1440×900 and 400×860, in
  light and dark, with the other session's new colours merged in. Every view loaded with the row
  count its data holds, PF-1 opened in the reading pane and in the comparison, a search found it,
  and no script error or sideways scroll showed. Early runs of the check failed three steps now
  and then, because the check did not wait for the page to draw; once it waited, three runs in a
  row passed. The published page itself was not opened. Colour contrast was not measured.
- The layered colours (version 12) were rendered as a local copy in a sealed headless Chrome at
  1440×900 only, in light and dark: the Summary, the ideas table and the sources table each with
  a row open, and the comparison with its menu open. No script error showed. The contrast figures
  were worked out by code from the colour values, not read from the screen. By that sum every
  text pairing reaches 4.5 to 1 except one: in dark mode, a "Drop" or "Weak" label on the
  menu's selected row comes to 4.13. Phone and tablet widths, hover states, the browser's own
  filter dropdowns, keyboard use and a screen reader were not tried with the new colours.
- The dark-mode menu keeps a drop shadow, which `reference/theme-dark.md` advises against. It was
  left as it was.

**The two Deforest Lens checks, 2026-11-12:**

- The forest map was read by a Python script with only the standard library. On 2026-11-13 a
  throwaway Node.js script, kept outside the repo, read JRC's single 38 GB file
  (`JRC_GFC2020_V4_COG.tif`): BigTIFF, DEFLATE with no predictor, 1024-pixel tiles, covering 80° N
  to 60° S. It returned 1 in the Amazon, 0 in the Sahara and 0 in the mid-Atlantic, each tile in
  about 60 to 70 ms. The app's own reader is not written yet. Large outlines spread over many
  tiles, and steady use of the JRC server, were not tried.
- The map's full tile index is about 110 MB, so plan 2's "header and tile index kept in memory, a
  few kilobytes" does not hold for the single file. That script read each index entry by its own
  range request instead. Task 2 settles which way the reader works.
- That the value 1 means forest is inferred from a deep-Amazon tile (99% ones) and a Sahara tile
  (all zeros), not read from JRC's documentation.
- WRI has two terms pages: one on wri.org, effective 16 Apr 2024, and an older one on
  globalforestwatch.org. Which governs the Data API is not stated. Only WRI can settle commercial
  use, the limits and how plot outlines are treated.
- The steps for requesting a GFW key come from the API's own description file, not from a key
  actually requested.
- Atlas version 14 was rendered as a local copy in a sealed headless Chrome at its default size,
  in light mode only. It loaded with no script error and showed the new Summary line and Deforest Lens text.
  Phone width, dark mode and the published page itself were not tried.

**The Deforest Lens Links page, version 17, 2026-11-13:**

- Tested as a local copy in a sealed headless Chrome with a stand-in for the page's database: 15
  scripted checks passed at 1440 wide in light and dark and at 400 wide, covering every row
  showing, links opening in a new tab, a non-https address shown as Not available beside a working
  one, the reading pane, the Kind filter, adding a link, search, and Home, Board, Sources and the
  ideas table still working. The published page was not opened by a session.
- Each link was fetched once by script on 13 Nov and answered. EUR-Lex returned a holding page
  instead of the text, so its row has no "last checked" date. The pages' contents were not all
  read: only the title page of the EU's v1.5 PDF, and the EU Forest Observatory showed no map viewer
  in its page text.

**The Project: Deforest Lens tracker, 2026-11-12:**

- Version 15 was tested as a local copy in a sealed headless Chrome, at its default size in light
  mode, with a stand-in for the page's database. A scripted pass of 20 steps passed: the section
  and its eight views showed, a task was added, marked done and deleted, the open-task count
  followed, an unsaved change survived a refused "discard", and the other sections still worked.
  The real database was not driven from the page; Claude wrote the starting entries itself and
  read each list back.
- The published page was not opened by a session. Phone width, dark mode, keyboard use and a
  screen reader were not tried with the new forms.
- The starting entries restate this chat and the atlas. The AI features and region-level lookup
  are marked Undecided, because the owner has not ruled on them.
- Version 16, the simpler Deforest Lens section, was tested the same way with a stand-in database: 27 scripted
  steps passed, covering the page opening on Deforest Lens, ticking tasks and features from Home and the
  Tasks table, editing a risk and a milestone, moving a card by arrow key and by drag and drop,
  adding a task, search, and the competing-tools link. The published page was not opened, and
  phone width, dark mode and a screen reader were not tried. Claude removed the GFW-only entries
  from the lists (five tasks, four risks, one source, the WRI contact and four dates that duplicate
  the atlas's Key dates).

Everything else the tree cannot settle:

- Nothing checks colour contrast or motion until the two parked checks return.
- `npm install` reported 8 moderate vulnerabilities, and npm held back the install script of
  `unrs-resolver`. Neither was looked into.
- Every Neon fact in plan 1 comes from Neon's docs, read 2026-11-05. On 2026-11-17 the two projects
  were created and Neon's docs read again by a research agent; the session re-checked four of its
  claims at the source (the CLI package, console roles getting BYPASSRLS, the `pg` driver on Vercel,
  storage keys covering a whole branch). Since then, tasks 4 and 5 ran against `eudr-plot-dev`, recorded under their own entry above. Neon CLI 9.3.2 is installed
  globally on the owner's machine; 9.6.0 was younger than npm's seven-day `min-release-age`, and
  esbuild's install script was left blocked, so whether every CLI command works without it is untested.
- `docs/decisions/README.md` names `archive/decisions.md`, which exists only once a decision is
  reversed.

## Recent work on `main`

Newest first, one line each. The reasoning behind each is in [`decisions/`](decisions/); this is the
index.

| Commit | What |
| --- | --- |
| inside-deforest-lens | `inside-deforest-lens.html` and its private [Inside Deforest Lens](https://claude.ai/artifact/8nDM9cJgViJFqu7XBVPW9Q) artifact brought up to the live app and reworded for any non-technical audience (2026-11-19): a second drawing for sign-in, saving and the nightly backup, the AI's three rules, six limits in numbers, the road from a branch to the live site, and plan 7 drawn as today's fences beside the planned ones. **Found while checking: the Neon tool on this laptop is signed in as the owner and lists `eudr-plot-prod`, so the live database is no longer behind a lock.** `agent-access.md` says so since the same day, and plan 7 gained task 11 for it (owner, P7D-11). Not tried: whether the tool would hand out a working key. The page was looked at in a sealed headless Chrome at three widths and both themes, not in the claude.ai viewer |
| plan 7 | [Plan 7, stronger fences for the coding agent](plans/7-agent-fences/agent-fences.md), written from A1 to A5 with the owner's ten choices (P7D-1 to P7D-10): `main` keeps docs and small merges and loses force-pushes and deletion; code that reaches `main` without a pull request fails a check and emails the owner; the agent gets one smaller GitHub key for every project on the laptop, renewed every 90 days; the `vercel` tool is signed out after plan 4's runs; the key box is measured before it is decided. Found while planning: the agent's GitHub login is the owner's, with admin rights, not a collaborator's as `agent-access.md` says. Approved by the owner 2026-11-18, nothing started, 10 tasks, one open question |
| `814d38e` | `inside-deforest-lens.html` replaced by an illustrated second version, kept as a new private [Inside Deforest Lens](https://claude.ai/artifact/8nDM9cJgViJFqu7XBVPW9Q) artifact: the app as a house of windows and doors, one lookup played step by step, the agent's key rack, and a game showing which fence stops which action. It loads Motion and Rough Notation from a CDN; nothing was added to the app. Looked at in a sealed headless Chrome at three widths and both themes, not in the claude.ai viewer (2026-11-18). The first version's artifact, linked in the row below, still exists |
| `553524d` | `architecture.md` gains an endpoints table; new `agent-access.md` on what a coding agent can reach and what stops it; `inside-deforest-lens.html` draws both as one picture page, kept as the private [Inside Deforest Lens](https://claude.ai/artifact/SPacviER2psNNBjEQ1V156) artifact (2026-11-18). Five ways to tighten the agent's access, A1 to A5, wait for the owner |
| `f4f50e0` | Plan 4's tasks 2, 4 and 5 merged through PR #7 after a diff and three security reviews; its fixes stop a dropped database connection crashing the server, hide a malformed connection string, make saved results unchangeable (migration 0004), tighten the firewall check and grow the row-rules check to 20 |
| `4ec498d` | `samples/`: sample files to try the app by hand: a clean plot file, one plot per file-check fault, a broken file and a CSV with bad rows; each checked against the app's code, not in a browser |
| `e40655b` | `architecture.md` brought up to date: the three pages (look-up, `/check`, `/method`), the routes still without a rate limit, and a new section on uploading a file (`2a57a24`, `e40655b`) |
| `b4d7b73` | Plan 4's tasks 1 and 11 to 15 merged through PR #4 after a diff and security review; its fixes cap the CSV reader while it reads, check ISO codes against the written list, stamp sheets with the server's time, print point plots as full sheets, and add a built file's download |
| `9c0a592` | `status.md`: the atlas's d07, d08, s12 and s13 updated to match plan 4; docs swept at session end in the commit after it |
| `caba169` | `CLAUDE.md`: the Neon design is now built by plan 4, and Deforest Lens v1 stores saved plots (owner, 2026-11-15) |
| `bac9bb3` | Plan 4, finishing Deforest Lens v1, written and approved: every requirement of the course brief mapped to a task; Neon and sign-in from plan 1's design, which it supersedes; atlas d08 reversed |
| `49ee0aa` | Plan 3, the plot lookup, merged through PR #3 after a diff and security review; its fixes are one shared `send` and `Source` for the lookups, a guard on map-file grid sizes, and basemap tiles skipping the proxy |
| `0088f37` | `CLAUDE.md`: a named source's own classification may be quoted (plan 3, Q3); the owner's rulings copied |
| `4ddbf6e` | Plan 3's task list and questions copied from `plan/plot-lookup` after each task (`4ddbf6e` to `741bf3a`, six commits) |
| `44b5cfc` | `status.md`: garbled characters from `880aaf6` undone |
| `f58e83f` | Plan 3 approved by the owner, its open questions settled |
| `9ceadd0` | Plan 3, the plot lookup, written from the owner's answers; docs swept at session end |
| `4138783` | `CLAUDE.md`: the two food-app rules rewritten for Deforest Lens (atlas t11) |
| `70c79b8` | Three rival EUDR tools tried by hand, recorded in `1_Idea and Research/deforest-lens-competing-tools.md` |
| `738efad` | Plan 2's task list copied from `plan/scaffold` after each task (`5d93fe9` to `738efad`, nine commits) |
| `98a2486` | `CLAUDE.md`: a finding explains itself to the owner |
| `e24da7c` | Docs swept at session end |
| `f66476b` | Plan 2, task 2: "Not available" tested outside the map, not over the sea |
| `52bd3eb` | Plan 2: progress rows for tasks 1, 2 and 9, and the reuse table R1 to R11 |
| `a313557` | Odyss's security scan commands and its Next.js and Vercel scanners, fitted to Deforest Lens |
| `08ce531` | `eudr-plot-evidence` recorded as the working name |
| `08c2e0f` | `sp-autorun-a-plan` lets a task push its own task and plan branches |
| `25ed6ed` | `status.md`: the GitHub repo, the Vercel project, `palasuhas` as author; first Ready deployment |
| `eabbd11` | `architecture.md`: four diagrams of Deforest Lens's design, from plan 2, in rekhas-kitchen's layout |
| `778d396` | `sp-autorun-a-plan` allows a sealed headless Chrome |
| `0f46e05` | The free UI tools guide (PDF, 3 Oct 2026) filed in `docs/4_Tool Guides/`, with a README |
| `6b8e2c0` | `status.md` pointed at `aa3a1d1` |
| `aa3a1d1` | Plan 2 approved by the owner; docs swept at session end (plan 1 waits for saved plots) |
| `949883e` | `status.md` pointed at `6658e64` |
| `6658e64` | The atlas's Deforest Lens Links page recorded (version 17) |
| `2c63aa9` | `status.md` pointed at `0324e61` |
| `0324e61` | The owner's stateless Deforest Lens v1 recorded (atlas d08); plan 1 waits |
| `a843ddc` | `status.md` pointed at `da49c8b` |
| `da49c8b` | Plan 2, the Deforest Lens scaffold, written from a `tc-ai-architect` review; plan 1 cross-referenced |
| `bf5f815` | `status.md` pointed at the session-end commit |
| `5ec14f3` | Docs swept at session end for Deforest Lens: `CLAUDE.md`'s project text, plan 1's hold, the decisions index, the glossary |
| `d025720` | `status.md` pointed at `27cf77c` |
| `27cf77c` | Deforest Lens recorded as the capstone, the GFW API parked, and the atlas's simpler Deforest Lens section (version 16) |
| `c4f7ffb` | `status.md` pointed at `845c2f3` |
| `845c2f3` | The atlas's Project: Deforest Lens tracker recorded (version 15); Deforest Lens's tasks now live there |
| `a34f9a9` | `status.md` pointed at `72d6b1c` |
| `72d6b1c` | The two Deforest Lens checks recorded (atlas version 14): the forest map reads over the web; GFW's terms leave commercial use unsettled |
| `860be8f` | `status.md` pointed at `157a0f0` |
| `157a0f0` | The owner's "not yet" on a footprint idea joining the shortlist recorded, at session end |
| `09bbb60` | `status.md` pointed at `d7cbbfe` |
| `d7cbbfe` | The atlas's layered colours recorded (version 12), with what was not checked |
| `c439d75` | `status.md` pointed at `92590a0` |
| `e4aa1e5` | The layering rule for screens recorded as the first convention, in `decisions/screens.md` |
| `92590a0` | The atlas's footprint round recorded: a ninth area, seven ideas, Base Carbone counted |
| `eeb0888` | `status.md` pointed at `9871ef5` |
| `9871ef5` | `status.md` swept at session end: summary, test depth, a doubt on earlier phone-width checks |
| `4ff7952` | `status.md` pointed at `e2a9682` |
| `e2a9682` | The atlas's course-case tag per idea recorded |
| `fc03ba6` | `status.md` pointed at `d2500b8` |
| `d2500b8` | The comparison menus' coloured verdict labels recorded |
| `857332b` | `status.md` pointed at `9148313` |
| `9148313` | The comparison's pinned idea menus recorded |
| `7527d59` | `status.md` pointed at `7f973f0` |
| `7f973f0` | The atlas's AI uses for all 43 ideas recorded |
| `989dcbd` | `status.md` pointed at `073d8bb` |
| `073d8bb` | The atlas's 33 added ideas, feature lists for all 43 ideas and the rival check of five recorded |
| `2a72768` | `status.md` pointed at `8cc38b9` |
| `8cc38b9` | The atlas's plain-language layer, pop-up explanations and collapsible panels recorded |
| `5ba4b18` | `status.md` pointed at `3b93717` |
| `3b93717` | The catalogue atlas page recorded as the atlas; the earlier dashboard kept but no longer kept up |
| `0e46003` | `status.md` pointed at `7eb76e3` |
| `7eb76e3` | The atlas redesign (version 5) and the project-only Impeccable plugin recorded |
| `b766252` | `status.md` pointed at `63b0418` |
| `63b0418` | The brainstorm recorded: food app paused, research atlas linked, direction open; `.superpowers/` ignored |
| `1afc495` | `status.md` pointed at `19f5eb3` |
| `19f5eb3` | `sp-conclude-session` checks every request before concluding; three doc details corrected by the sweep |
| `c3bf69f` | `status.md` pointed at `a449a97` |
| `a449a97` | The repo's five differing `sp-` skill copies matched to the global ones; link-check floor 75 → 65 |
| `8047a28` | `status.md` pointed at `a1cc9ef` |
| `a1cc9ef` | The project's own `docs/` folders numbered and renamed to the owner's naming rules, each with a README |
| `6f42730` | `status.md` pointed at the live commit |
| `c5ea988` | `docs/` sorted into `research/`, `course-brief/` and `tools/`; eco-score source list added; two eco-score PDFs tracked |
| `13c4e1c` | Docs swept at session end |
| `be800f9` | Kit install finished: doc templates filled, Next.js index rebuilt, `npm test` wired, theme checks parked, subagent rule softened, Neon brief saved |
| `ef85e2d` | `CLAUDE.md` added |
| `f4fb295` | Plan 1 marked on hold; the no-numbers decision recorded |
| `f0f437e` | Next.js 16.4.3 scaffold, the context kit, the research docs and plan 1 |

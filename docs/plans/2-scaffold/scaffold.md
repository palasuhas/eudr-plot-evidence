# Plan 2: the scaffold

*Written 2026-11-13. Tasks: [`scaffold-tasks.md`](scaffold-tasks.md). Nothing here is repeated there.*

*Approved by the owner on 2026-11-13 and built the same day: all ten tasks merged into `main`
through PR #2 at `0a246a4`. **Shipped.** It rests on five recommendations listed under* Open
questions*: two were settled in the plan, and the owner ruled on the other three on 2026-11-13 (see
plan 3's summary).*

**Purpose.** Before anyone can look up a farm plot, the app has to exist somewhere a reviewer can open
it, and the riskiest part of Deforest Lens has to be shown to work: reading the EU's forest map for one spot
from the app's own server. This plan builds that skeleton. At its end, a person opens a preview link,
types one coordinate, and sees whether the JRC map says that spot was forest at the end of 2020, with
the source named beside it. Nothing more, but every later feature grows from it.

**Summary.**

- **No database and no sign-in yet.** Version one stores nothing about a plot, which is also the
  strongest answer to plot locations being commercially sensitive (decision d04). Plan 1 waits until
  saved plots arrive.
- **Every map read happens on the server.** It keeps the satellite key off the browser, gives untrusted
  input one place to be checked, and stops the forest-map servers seeing the user's address beside the
  plot.
- **Odyss lends its safety plumbing, not its product.** Its security headers, per-request script
  policy, secret-leak check and theme toggle are copied or adapted. Its Supabase, sign-in and
  spreadsheet code stay behind.
- The skeleton is done when a point lookup works end to end on a Vercel preview, with checks running
  on every pull request.

The architecture comes from a review by the `tc-ai-architect` agent on 2026-11-13, which read the
atlas's Deforest Lens decisions, plan 1 and the Odyss repository. Claude checked its claims about Odyss and the
Next.js docs against the files.

## The shape

The skeleton is a thin line through every layer the finished app will have, so each later feature
adds to a layer instead of inventing one. The layers below are the ones v1 needs; nothing is built
for a later version.

### Pages and routes

- **An entry page.** In this plan it holds one coordinate form. Drawing, upload and country lookup
  join it in later plans.
- **A lookup route on the server.** It takes the coordinate, checks it, reads the forest map and
  returns the value with its source.
- **A health route** that calls nothing outside the app, so an uptime check never wakes or spends
  anything.
- The method and sources page, the result view and the printable sheet come with the features that
  fill them.

### Where the code splits

Each part has one job, so a source can be added or swapped without touching the rest.

| Part | Its one job |
|---|---|
| Geometry intake | Every shape, drawn or uploaded, goes through the same server-side parser and size cap. One path, so a check of it covers both. |
| One reader per source | Returns a value or "Not available", plus the source's name, version, date and link. GFC2020 is the first; TMF, Hansen and Sentinel-2 follow. |
| Assembler | Labels each line as evidence for this plot or background for the country (scope s05). Arrives with the second source. |
| Wording | One place for fixed text, including "Not available" in full, never shortened. |

### Caching

Only data that holds no location is ever cached: each map file's header and tile index, a few
kilobytes kept in the server's memory, and the EU country risk list built into the app. Nothing keyed
by a plot goes into a shared cache. Next.js 16's `use cache` is in-memory per serverless instance and
often lost between requests (`node_modules/next/dist/docs/01-app/03-api-reference/01-directives/use-cache.md`),
and `use cache: remote` would put plot locations in a third-party store.

### What comes from Odyss

All paths are in Odyss's private GitHub repository; read them there, not from a copy
on the owner's computer (owner, 2026-11-13). Claude opened each file named here.

| Odyss file | Here | Why |
|---|---|---|
| `next.config.ts` headers and `poweredByHeader`, `scripts/headers.test.mjs` | Copy | Nothing in them depends on Odyss's data. |
| `src/proxy.ts` | Adapt | Keep the fresh script nonce per request. Drop the Supabase sign-in gate. |
| `vercel.json` | Adapt | Odyss runs in `dub1` with git deploys off. Deforest Lens needs `fra1` and a preview on every push. |
| `scripts/ai-key.test.mjs` | Adapt | Point it at the Copernicus secret. It plants a leak to prove it can fail. |
| `src/components/ThemeToggle.tsx` and the layout's theme script | Adapt | The three-way toggle carries over. Odyss's colour values do not; Deforest Lens gets its own. |
| `src/app/global-error.tsx` | Adapt | Wording and links only. |
| `src/components/NotAvailable.tsx`, `NOT_AVAILABLE` in `src/lib/format.ts` | Adapt | Odyss shows "n.a."; this project's rule is "Not available" in full. The one-constant pattern stays. |
| `src/lib/ai/` (`request.ts`, `openrouter.ts`, `admit.ts`, parts of `numbers.ts`), `Captcha.tsx`, `Tooltip.tsx`, `Popover.tsx` | Later | Each arrives with the first feature that needs it. |
| `src/lib/supabase/`, sign-in, account, `ingest.ts`, `export.ts`, `read-errors.ts` | Leave | About a database, accounts or Odyss's own tables, none of which v1 has. |

### More to reuse, from Odyss and rekhas-kitchen

A second look on 2026-11-13, at the owner's request, read the private Odyss and
rekhas-kitchen repositories on GitHub. The owner asked for these to be used where they fit; each
names the task that brings it in. Only file headers were read for most, so each is checked again
when its task copies it.

| # | From | Here | Why |
|---|---|---|---|
| R1 | Odyss `scripts/effects.test.mjs` | Copy in task 5 | Blocks a one-line React effect whose return value becomes its clean-up, which crashed Odyss in production. |
| R2 | Odyss `src/lib/waiting.ts`, `src/components/Waiting.tsx` | Copy in task 8 | Nothing for a fast answer, words after 0.4 s, a timer after 3 s. A map read takes about 0.1 to 0.7 s. |
| R3 | Odyss `src/lib/countries.ts` | Later, country lookup | Turns any spelling of a country into one code and never guesses. Fed by the EU risk list, not Odyss's data. |
| R4 | Odyss `src/lib/privacy.tsx` | Later, method page | One list of outside services and what each receives: the answer to who may learn a plot's location. |
| R5 | Odyss `src/app/robots.ts`; `fromElsewhere` in `src/lib/ai/guard.ts`; `Captcha.tsx` | Later | Search-engine rules at launch; refusing other sites' pages and a bot check with the satellite route. |
| R6 | Odyss `scripts/serve.mjs`, `scripts/playwright-run.mjs` | Leave | `scripts/shoot.mjs` here already serves a build and drives a sealed headless Chrome. One way to do each thing. |
| R7 | rekhas-kitchen `src/lib/order.ts` | Follow the approach in task 7 | Takes `unknown`, trusts nothing the browser sends, refuses in plain words. The approach, not the code. |
| R8 | rekhas-kitchen `next.config.ts` | Leave | Weaker headers than Odyss's, which win. |
| R9 | rekhas-kitchen `.github/workflows/nightly-copy.yml` | Later, plan 1 | A nightly database copy; it keeps the copy on GitHub, where the Neon brief says Cloudflare R2. |
| R10 | rekhas-kitchen Payload, Stripe, bag, webhook, brand files | Leave | A shop's features; Deforest Lens has none. |
| R11 | A CI workflow | Write in task 6 | Neither repository has one to copy. |

rekhas-kitchen's [`docs/architecture.md`](../../architecture.md) layout is already reused.

## The order

The order front-loads the two things that could sink the schedule: the owner's accounts, which take
calendar time, and reading the forest map from Node.js, which is untested (risk r04). The owner's
first task and the map reader can run side by side, because neither needs the other. The repo
settings and page shell come next, because every later check runs against them. The end-to-end
lookup on a preview comes last, because it needs all of them.

1. The owner creates the GitHub repository and the Vercel project. In parallel, the forest map is read
   from Node.js.
2. Repo settings, safety headers, the script policy and the page shell.
3. Checks on every pull request.
4. The geometry intake for a point.
5. The point lookup, end to end on a preview.
6. The owner's Copernicus account, alongside any of the above, so the next plan can fetch pictures.

The plans after this one follow the atlas's milestones: the plot lookup for an outline and a point
(with TMF, Hansen and Sentinel-2), then the EU file check and the evidence sheet.

## Deliberately not in this plan

- **The map and drawing.** MapLibre, a drawing add-on and a basemap are three new dependencies, one
  perhaps needing a key. The skeleton proves the server path with a typed coordinate; the map is a
  decision for the owner before the next plan.
- **TMF, Hansen and Sentinel-2 readers, the country lookup, the EU file check and the evidence sheet.**
  These are v1's features, built on the skeleton in later plans.
- **Neon, sign-in, storage and backups.** Plan 1's ground. Nothing in v1 is saved, so it waits for the
  "re-check saved plots" feature (scope s08).
- **AI features.** Decision d07 is open. When one is chosen, Odyss's wrapper and allowance code come
  with it.
- **A bot check on the satellite route.** The route does not exist yet. It is needed before pictures
  go live, because without sign-in anyone could spend the free allowance.
- **Playwright.** The end-to-end check uses a sealed headless browser through a script, as the
  project already allows. A test framework arrives when a feature needs one.

## Open questions

These shape the plan. Only the first has been ruled on by the owner.

- **Stateless v1.** Should v1 store nothing, with plan 1 waiting? The review recommends yes.
  *Decided 2026-11-13: yes, by the owner (atlas decision d08).*
- **Who may learn a plot's location?** JRC's server, Copernicus and the fallback Element 84 each see
  roughly where a plot is when the app reads from them. Decision d04 only rules out GFW. The review
  recommends allowing JRC and Copernicus, as EU public bodies, saying so on the method page, and using
  Element 84 only with the owner's explicit yes.
- **Own map reader or the `geotiff` package?** An own reader is a few dozen lines if the map files use
  a compression Node.js already reads. Task 2 finds out; a package needs a decision entry first.
  *Settled 2026-11-13 by task 2: the map is DEFLATE, which Node.js reads, so the reader is the
  project's own code.*
- **The map stack** for drawing plots, before the next plan.
- **Guarding the satellite allowance without sign-in.** The review recommends pictures only on click,
  plus a bot check such as Cloudflare Turnstile, which Odyss already uses.
- **Region lookup** (d03) and **which AI features** (d07) stay open from the atlas.
- From plan 1, still open: whether the repo belongs in the course's GitHub organisation, and Vercel
  Hobby being for non-commercial use.
- **Things only a test can settle:** whether the Hansen and TMF files can be read in small pieces like
  GFC2020; whether JRC's server allows reads from a browser; Vercel Hobby's time limit for a
  function; the EU's file-size limit for a plot file.

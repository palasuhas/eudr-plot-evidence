# Code, and how it is checked

**Purpose.** Code that looks right and a check that passes can still be wrong, and the person who
owns the app often cannot read the code to tell. This file records why the code is shaped the way it
is, and what a check has to do before it proves anything. Like [`process.md`](process.md), every
entry was learned on a previous project, and each is carried here because the lesson was about
building, not about that project's subject matter.

**Summary.**

- A check proves something only beside a control: the same operation succeeding, the same statement
  the app sends.
- Nothing happens on the user's behalf, and a missing value is shown as missing, never guessed.
- One way per job and one word per idea, with no new dependency for a few lines.
- Comments say why, and every file opens with a header a non-developer can read.

Every entry is the same three things: **the decision, the reason, and what it cost.** Append this
project's own code decisions here, or split them into a file per topic when this one gets long. The
rules belong in [`../../AGENTS.md`](../../AGENTS.md) under *Correctness*, *Code shape* and
*Framework and sources*, or in `.claude/rules/` once those grow.

---

## Every non-trivial step leaves a check

**Decision.** Every non-trivial step leaves behind one runnable assert-based check under `scripts/`,
named `*.test.mjs` and picked up by `npm test`. Node's own test runner and `assert`, no framework, no
fixtures. Trivial one-liners get nothing.

**Why.** The defects that matter most in an app render as a screen that looks right: a silently
wrong number, a list showing the wrong rows, text quietly lost. Looking at the screen cannot catch
them, which makes a check the only instrument that sees them. One check per step, written while the
reason for it is still in mind, costs minutes. The same check written later requires reconstructing
what the step was supposed to do.

**No framework, because the runtime already does it.** Node 24 runs `node --test` and strips
TypeScript types itself, so a check needs no loader to run TypeScript. What node cannot resolve is a
path alias or an import written without its extension, and
[`../../scripts/bundler-resolve.mjs`](../../scripts/bundler-resolve.mjs) is the 40-line hook that
closes that gap. A framework would be a dependency for something the runtime already does, and a
framework's configuration is the part of a test suite that rots.

**Cost.** A check per step is a file per step, and some of them will never fail. The ones that never
fail are not the waste they look like: they are why a refactor can be reviewed by running something
rather than by reading everything.

## A refusal proves nothing without the same operation succeeding

**Decision.** A check that something is refused also shows the same operation succeeding, under the
same role, beside it. A control on a neighbouring operation does not count.

**The gap it came from.** Found reviewing a pull request's own diff, 2026-09-22. A database isolation
test asked user B to fail at reading, changing and deleting user A's rows, and B failed every time.
The file opened with positive controls, and all of them were reads. Every row it tested had been
inserted by the database owner, a role that bypasses row-level security, so no write policy was ever
exercised by an ordinary signed-in user. Delete the insert policies, or make them refuse everybody,
and all fifteen assertions still passed. The suite would have been green over a database no
signed-in user could write a row to.

**Why this class of test needs it.** "Nothing happened" is the result of a correct refusal and of a
broken everything: an empty table, a missing grant, the wrong database, a deleted policy. The
assertion cannot tell them apart. A test asserting a value carries its own control; one asserting an
absence does not, and needs a control on the same operation.

**A control nobody has seen fail is itself uncontrolled.** The fix was proved by breaking it: one
expected count was changed from `1` to `99`, the run failed with the right message, and it was put
back.

**Cost.** Nine more assertions and a second set of ids, and a teardown that removes rows written
under the policy as well as rows written around it. The file is longer than what it proves, which is
the usual shape for this kind of proof.

## A check of a fix sends the statement the fixed code sends

**Decision.** When the code under test is a statement the app sends (a query, an update, a request),
the check copies it: its columns, its values, and what it leaves out. It asserts on what that
statement leaves behind, not on a statement merely shaped like it.

**The gap it came from.** Found reviewing a pull request's diff, 2026-09-22. A migration let a caller
keep a row's `updated_at`, reading "kept" as "differs from the row's current value". The app kept the
row's own value, which the trigger could not tell from sending none, so it stamped today and the row
still jumped up the list. The check passed throughout: it sent a date two days back, which differed
and was kept. It proved the trigger did what the trigger said, never what the app did.

**The rule underneath.** A check written from the fix's description tests the description. One
written from the call site tests the bug.

**Cost.** The check must change whenever the call does. That is the point of it.

## Untrusted input is checked by the parser that will use it

**Decision.** Untrusted input is validated by the parser that will consume it, never against a list
of the shapes it must not have.

**The bug it came from.** Found reviewing a pull request's own diff, 2026-09-22. A sign-in redirect
took a `?next=` path and first denied hostile prefixes: no leading `//`, no leading `/\`, and so on.
But the URL parser deletes tab, line feed and carriage return before parsing. So `/⇥//evil.example`
starts with one harmless slash, passes the list, and resolves to `https://evil.example/`. Three
characters and six spellings got through, and the test file's six hostile strings all passed.

**Why the list could never be finished.** It denies spellings, but what it guards is a parse.
Backslashes were on it because someone remembered; control characters were not because nobody did.
Every browser normalisation, now or later, is an entry missing.

**So the check asks the parser.** `new URL(next, base)`, the same parser the caller uses next, and
the value is kept only if its origin is ours. It asks the same question the caller asks, so the two
cannot disagree. For the same reason it returns what the parser saw, not the string it was given.

**Cost.** A `try`/`catch`, because the parser throws on input no resolution can save. And the value
comes back in the parser's normalised spelling, which is correct but a change. The tests keep the six
original spellings and six built from character codes 9, 10 and 13, because a regression here is
silent.

## Nothing happens on the user's behalf

**Decision.** Nothing saves itself, calculates itself or creates itself. A record exists because it
was saved; a number appears because it was asked for.

**Why.** Three behaviours on one project came out of one mistake:

- An "Untitled project" was created on load: a row in someone's list for work they never did.
- Deleting the last project created a replacement at once, so the screen looked unchanged, which
  read as a broken button.
- A table appeared the moment a file was dropped, with a guessed column mapping applied. The guess
  was usually right, which was the problem: numbers appeared before anyone had checked which columns
  produced them.

Each put a number or a record in front of the user that they had not asked for or checked. A second
project, a notes app, reached the same rule from the other side: no autosave, because a save the
user did not ask for is a save nobody checked.

**Cost.** One extra click, and a changed input that clears the result rather than keeping numbers
from a mapping that has moved.

## A value the source does not have is not a value

**Decision.** Never invent, interpolate, average or estimate a value that is not in the source. Show
it as *not available*, on screen and in every export. What is exported equals what is on screen,
including the empty rows.

**Why.** An estimate and a fact look identical once they are in a table cell. Every tempting
fallback produces a number that looks exactly like a real one, and a plausible invented number is
the one failure that survives review and reaches whoever the file is sent to. *Not available* is a
correct answer a reader can act on. The export half is the same rule read from the other end: the
moment an export drops the empty rows, the file and the screen disagree, and the file is the one that
travels.

**Cost.** Uglier screens, and rows that come back empty where a less careful tool would fill them.

## One way to do each thing

**Decision.** One path per job. Two paths doing one job are one path not yet merged, and they get
merged while they are still twins. A predicate written out at two call sites counts.

**Why.** Two code paths doing one job do not stay identical. A fix lands in one, the other keeps the
bug, and the bug now reproduces only on some routes. That is the most expensive shape a defect can
take, because the report and the code disagree about whether it exists. Merging twins costs minutes;
after they diverge it costs a rewrite.

**Cost.** Some code is more general than one caller needs, and a genuinely different second case has
to be argued for rather than forked quietly.

## No new dependency for what a few lines do

**Decision.** No new dependency for what a few lines do. No state library and no UI kit unless a
decision entry argues for one.

**Why.** A dependency's cost is not its install size. It is that every future reader has to know it
too, and that it brings an upgrade treadmill and a second place for data to be stale. A state library
in a small app mostly wraps what the framework already does. [`../../scripts/shoot.mjs`](../../scripts/shoot.mjs)
is the example: it drives a headless Chrome over the DevTools protocol in about 340 lines, because
Node has shipped a WebSocket client since version 22.

**Cost.** Hand-written code where an import would have been one line, and a few wheels reinvented
slightly worse than the library's.

## The server's own code is marked server-only

**Decision.** Added 2026-11-13, at the owner's word. Code that reads an outside source or will hold a
key starts with `import 'server-only'`, so a page that pulls it into the browser by mistake fails the
build instead of shipping. The `server-only` package (0.0.1, React's own marker) is the one
dependency this adds. `npm test` runs with `--conditions=react-server`, the condition Next's server
build uses, so the checks can still load that code.

**Why.** The wrap-up review of plan 2 (finding N1, 2026-11-13) found nothing stopping a future
browser component from importing the forest-map reader or the lookup. Next.js's data-security guide
asks for this marker on the server's data layer. Writing it by hand would mean a build plugin, far
more than a few lines, and the Copernicus key's reader in the next plan needs the same guard.

**Cost.** A package of two files and no code of its own. Every way of running server code outside
Next, the tests and the live map script, has to pass the server condition, or the import throws.

## The map uses MapLibre and Terra Draw

**Decision.** Added 2026-11-13, at the owner's word (plan 3, task 6). The entry page's map uses three
packages, each pinned to an exact version: `maplibre-gl` 6.16.0 draws the map, `terra-draw` 1.39.0
lets a person draw an outline or a circle on it, and `terra-draw-maplibre-gl-adapter` 1.5.0 joins the
two. Each passed the plan's five checks, recorded below as run on 2026-11-13.

**Why.** A map that pans, zooms and draws vector tiles is many thousands of lines of WebGL, and
drawing and reshaping a polygon with corner handles is thousands more. Neither is a few lines.

**Since plan 10 (2026-11-22).** The outline is drawn with Terra Draw's polygon mode too, as the
circle was, where until then the app placed corners itself and drew them on a layer of its own
(owner, P10D-7). Terra Draw draws the line to the cursor, marks the corner that would close the
outline, and takes Enter, Escape and undo. Three things map and CAD tools do that it lacks, dragging
a corner while the outline is open, closing it from Finish boundary, and reopening a finished
outline at its last corner, reach into its private parts in `OutlineMode` (`src/components/PlotMap.tsx`),
so an upgrade past 1.39 rechecks them with `scripts/outline-browser.mjs`.

### maplibre-gl 6.16.0

- **Licence:** BSD-3-Clause. Its 23 new dependencies are each MIT, ISC, BSD-2-Clause, BSD-3-Clause
  or MIT-or-Apache-2.0.
- **Maintained by a known publisher:** the MapLibre organisation, github.com/maplibre/maplibre-gl-js.
- **npm audit:** `npm audit --omit=dev` finds 0 vulnerabilities after all three are installed.
- **No install script:** none in it or in any of its new dependencies.
- **Pinned:** `"maplibre-gl": "6.16.0"` in `package.json`, with its integrity hash in the lockfile.
  6.17 and 6.18 exist but were younger than this machine's npm seven-day `min-release-age`, which
  was left on.

### terra-draw 1.39.0

- **Licence:** MIT. No dependencies of its own.
- **Maintained by a known publisher:** James Milner, github.com/JamesLMilner/terra-draw.
- **npm audit:** 0 vulnerabilities, as above.
- **No install script.**
- **Pinned:** `"terra-draw": "1.39.0"`, with its integrity hash in the lockfile.

### terra-draw-maplibre-gl-adapter 1.5.0

- **Licence:** MIT. No dependencies; Terra Draw and MapLibre are its peers.
- **Maintained by a known publisher:** James Milner, in Terra Draw's repository.
- **npm audit:** 0 vulnerabilities, as above.
- **No install script.**
- **Pinned:** `"terra-draw-maplibre-gl-adapter": "1.5.0"`, with its integrity hash in the lockfile.

**Cost.** About 1.1 MB of map code and a 0.5 MB worker file, loaded only in the browser on the entry
page. MapLibre's worker needs `worker-src 'self'` in the script policy. Three packages to upgrade
together, as the adapter follows both of the others.

## The database is reached with pg, and migrated with plain SQL

**Decision.** Added 2026-11-17, at the owner's word (plan 4, task 4). The app and its scripts reach
Neon with `pg` 8.23.1 (node-postgres). Migrations are hand-written SQL files in `db/migrations/`,
applied in order by `scripts/migrate.mjs`, a short runner of the project's own. `drizzle-kit` is not
used. `pg` passed plan 3's five checks, recorded below as run on 2026-11-17.

**Why.** Neon's Vercel guide recommends a standard TCP driver with a pool on Fluid compute over its
own serverless driver, and `pg` holds the real transaction that the row rules need. `drizzle-kit`
pulls in `esbuild`, whose install script fails plan 3's checks; and this migration is mostly roles,
grants and forced row-level security, which a generator would not write in full anyway. In task 5
the owner also chose **no ORM**: queries are short parameterised SQL through `pg`, behind
`src/lib/db.ts`'s one helper, because Deforest Lens has a handful of them and Better Auth can use a `pg` pool
directly. `@types/pg` 8.23.1 (MIT, DefinitelyTyped, types only, no install script, a dev dependency)
came with it so TypeScript can check the helper.

### pg 8.23.1

- **Licence:** MIT. Its 13 new dependencies are each MIT or ISC.
- **Maintained by a known publisher:** Brian Carlson, github.com/brianc/node-postgres.
- **npm audit:** `npm audit --omit=dev` finds one moderate issue, in Next.js 16.4.3 (GHSA-mfr8-8qww-v76h,
  fixed in 16.4.6), there before `pg`; none in `pg` or its dependencies.
- **No install script:** none in it or in any of its new dependencies.
- **Pinned:** `"pg": "8.23.1"` in `package.json`, with its integrity hash in the lockfile. It was the
  newest version older than this machine's npm seven-day `min-release-age`, which was left on.

**Cost.** Table shapes live in SQL only, so any TypeScript types for them are written by hand and can
drift; `scripts/rls.test.mjs` checks the SQL files for forced row-level security, not the types. The
runner has no "down" migrations: a mistake is fixed by a new file.

## The shipment checks run on PGlite, an in-memory Postgres

**Decision.** Added 2026-11-20, at the owner's word (review PR29-C3). `@electric-sql/pglite` 0.5.15
is a dev dependency. `scripts/intake-test-db.mjs` applies every migration to a fresh in-memory
database for each run, so the shipment queue, ownership, citation and chat checks run in `npm test`
and in GitHub's checks.

**Why.** Before this, those checks were skipped unless a PGlite install was named by hand, so CI
passed without them and a regression in ownership or citations would have gone through. A dev
database in CI would need a connection string as a GitHub secret. PGlite needs no key, reaches no
database, and runs the real migrations with their row-level security.

### @electric-sql/pglite 0.5.15

- **Licence:** Apache-2.0. It has no dependencies of its own.
- **Maintained by a known publisher:** ElectricSQL, github.com/electric-sql/pglite.
- **npm audit:** `npm audit --omit=dev` finds nothing; it is a dev dependency and never reaches the
  app's bundle.
- **No install script.**
- **Pinned:** `"@electric-sql/pglite": "0.5.15"`, released 2026-11-03, with its integrity hash in the
  lockfile.

**Cost.** PGlite is Postgres in WebAssembly, not Neon: a difference in Neon's own behaviour, or in
the roles' real logins, is not caught here. `scripts/intake-lifecycle-check.sql` on a dev branch
stays the check for that.

## Sign-in is Better Auth, on a pg pool

**Decision.** Added 2026-11-17 by plan 4's unattended run, task 7, with the owner's go-ahead for
this one package given before the run. Deforest Lens's accounts use `better-auth` 1.7.19, pinned exactly, on a
`pg` pool connected as `auth_service`. Its tables live in the `auth` schema (migration 0005), with
row-level security forced like every other table. Email and password only, rate limits stored in the
database, telemetry stated off. It passed plan 3's five checks, recorded below as run on 2026-11-17.

**Why.** CLAUDE.md names Better Auth for sign-in, with its data in the app's own tables, and the
owner's brief keeps every person's data in Deforest Lens's own Neon project. Better Auth takes a `pg` pool
directly, so no ORM came with it (owner, 2026-11-17). A few lines would not do this job: password
hashing, session cookies, origin checks and rate limits are where a home-made sign-in goes wrong.

### better-auth 1.7.19

- **Licence:** MIT. Its 19 new dependencies are each MIT too: its own `@better-auth/*` packages,
  `better-call`, `@better-fetch/fetch`, `@noble/hashes`, `@noble/ciphers`, `jose`, `kysely`,
  `nanostores`, `defu`, `rou3`, `set-cookie-parser`, `@standard-schema/spec`.
- **Maintained by a known publisher:** the Better Auth project, github.com/better-auth/better-auth;
  npm lists one maintainer, `bekacru`, and 1.7.19 was published from GitHub Actions through npm's
  trusted publishing. It released 1.7.17 to 1.7.25 between 4 and 14 November 2026.
- **npm audit:** `npm audit --omit=dev` finds 0 vulnerabilities after the install.
- **No install script:** none in it or in any of its new dependencies (`hasInstallScript` is unset
  for all 20 in the lockfile).
- **Pinned:** `"better-auth": "1.7.19"` in `package.json`, with its integrity hash in the lockfile.
  Published 2026-11-10 00:24 UTC, it was the newest release older than this machine's npm seven-day
  `min-release-age`, which was left on; 1.7.20 was a few minutes short of seven days.

**Cost.** Its optional peer packages (Prisma, Drizzle, MongoDB and others) are listed but not
installed. It bundles adapters Deforest Lens never loads. Its table shapes come from its own generator, so an
upgrade that changes them needs a new migration written by hand, checked with the same generator.
Its rate limits apply only to requests through `/api/auth/*`, not to `auth.api` calls made on the
server, so the forms post to those routes. Sign-up says when an address is already taken, which an
app that sends no email cannot avoid.

## Idle database connections are closed before Vercel suspends a function

**Decision.** Added 2026-11-17, at the owner's word (plan 4, task 6, Q9). Both database pools, the
app's and the sign-in one, are handed to `attachDatabasePool` from `@vercel/functions` 3.11.1,
pinned exactly. It passed plan 3's five checks, recorded below as run on 2026-11-17.

**Why.** On Vercel's Fluid compute a function instance can be suspended between requests while its
pool still holds idle connections to Neon; they then linger until Neon drops them. The helper keeps
the instance alive just long enough for `pg`'s own ten-second idle timeout to close them. Off
Vercel it does nothing.

### @vercel/functions 3.11.1

- **Licence:** Apache-2.0. Its 17 new dependencies are Apache-2.0, MIT or ISC.
- **Maintained by a known publisher:** Vercel, github.com/vercel/vercel, released by Vercel's
  release bot.
- **npm audit:** `npm audit --omit=dev` finds 0 vulnerabilities after the install.
- **No install script:** none in it or in any of its new dependencies.
- **Pinned:** `"@vercel/functions": "3.11.1"` in `package.json`, with its integrity hash in the
  lockfile. Published 2026-11-09, older than this machine's npm seven-day `min-release-age`, which
  was left on; 3.11.2 and 3.11.3 were too new.

**Cost.** Eighteen packages for one helper, most of them pulled in by Vercel's sign-in token library
(`@vercel/oidc`), which Deforest Lens does not use. The helper recognises a `pg` pool by `idleTimeoutMillis` in
its options and silently does nothing for a pool it does not recognise, so
`scripts/db-timeout.test.mjs` checks that both pools, the app's and sign-in's, made by the one
`makePool` in `src/lib/db.ts` (PR #9's review, RV9-1), are attached. It is marked experimental.

## Saved plot files are kept in Neon Object Storage, through Amazon's S3 client

**Decision.** Added 2026-11-18, as the owner chose on 2026-11-17 (plan 4, task 26). The plot file
each saved result came from is kept in a private `uploads` bucket in Neon Object Storage, reached
through `@aws-sdk/client-s3` 3.1166.0, pinned exactly, from one server-only module,
`src/lib/storage.ts`. It passed plan 3's five checks, recorded below as run on 2026-11-18.

**Why.** Deforest Lens is about evidence, so a saved result should show exactly what was checked. Neon's
storage speaks the S3 protocol, and Amazon's client is the one Neon's documentation uses; the owner
preferred it to the one-person `files-sdk` Neon's guide suggests. Neon's documentation lists every
operation Deforest Lens uses (put, get, list, delete one or many) as supported, path-style addressing only.

### @aws-sdk/client-s3 3.1166.0

- **Licence:** Apache-2.0. Its 25 new dependencies are Apache-2.0, apart from one MIT and one 0BSD.
- **Maintained by a known publisher:** Amazon Web Services, github.com/aws/aws-sdk-js-v3, released
  by Amazon's own accounts.
- **npm audit:** `npm audit --omit=dev` finds 0 vulnerabilities after the install.
- **No install script:** none in it or in any of its new dependencies (checked in a clean folder).
- **Pinned:** `"@aws-sdk/client-s3": "3.1166.0"` in `package.json`, with its integrity hash in the
  lockfile. Published 2026-11-10, older than this machine's npm seven-day `min-release-age`, which
  was left on; newer releases come almost daily and were too new.

**Cost.** Twenty-six packages for four operations. A storage key opens every bucket on its Neon
branch and the branches made from it, not one bucket. Neon expires nothing by itself, so every
deletion of a plot, an account or an unused account deletes its files in code, and a database
restore does not bring back files, nor does the nightly backup copy them.

## The presentation's slides are a PowerPoint built by a script, in a folder of their own

**Decision.** Added 2026-11-19, as the owner chose that day (plan 4, task 25), and changed the same
evening: the owner first picked Slidev, then asked for the deck to be redone as PowerPoint in the
approved brand kit, and for Slidev to be removed. `presentation/build-deck.cjs` writes
`presentation/deforest-lens.pptx` with pptxgenjs, from the approved outline in
`docs/presentation.md`. The folder has its own `package.json` and lockfile. Nothing in it is part of
the app: the app's build, checks and Vercel deployment never read that folder.

**Why.** A PowerPoint file is what the course's showcase and any presenting computer open without
setup, and it carries the brand kit's logos, colours and icons. Writing it from a script keeps the
slides as text in git beside the outline, so a figure can still be traced from slide to outline to
source, and a restyle is one rebuild. A folder of its own keeps the package out of the app's install.

### pptxgenjs 4.0.1

- **Licence:** MIT.
- **Maintained by a known publisher:** gitbrent/PptxGenJS on GitHub, the common library for writing
  PowerPoint files from JavaScript.
- **npm audit:** 2 high findings, both in `image-size` (loops on crafted JXL, HEIF or ICNS images).
  Not fixed: the script only reads the brand kit's own PNG and SVG files, on this laptop.
- **Install scripts:** none.
- **Pinned:** the exact version in `presentation/package.json`, with the lockfile. 4.0.1 was
  published 2025-06-26.

**Cost.** 19 packages. The deck's font is Public Sans, so the computer that shows it needs Public
Sans installed, or PowerPoint swaps in another font and the text may wrap differently. Anyone who
edits the slides runs `npm ci`, then `npm run build`, inside `presentation/`.

## The React Compiler memoises the screens

**Decision.** Approved by the owner on 2026-12-13 in the question panel (plan 13, task 6, Q4),
after plan 13's unattended run proposed it on 2026-11-27; the owner asked for the compiler (P13D-2). `reactCompiler: true` in `next.config.ts`
runs the React Compiler over the browser's code at build time, through one new development
package, `babel-plugin-react-compiler` 1.0.0. The compiler does what hand-written `useMemo`,
`useCallback` and `memo` did, so those are gone from every component it compiles, but for the few
that guard behaviour rather than speed: a value an effect runs on, a ref callback, the print copies
(owner, 2026-12-13, Q6). `scripts/react-compiler.test.mjs` runs every file in `src/` through it,
fails if it leaves any component out, and names each memo kept on purpose with its reason.

**Why.** Telling React by hand which work to keep between renders is easy to get wrong in both
directions: a missing memo redraws too much, and a wrong list of inputs shows stale values. The
compiler works it out from the code, the same way every time; Next.js 16 supports it as a stable
option, though not on by default. It is thousands of lines of analysis, not a few.

### babel-plugin-react-compiler 1.0.0

- **Licence:** MIT. One dependency, `@babel/types`, already installed for the lint tools.
- **Maintained by a known publisher:** Meta's React team, github.com/facebook/react.
- **npm audit:** no advisory against it or its one dependency (2026-12-13). On that day `npm audit`
  lists two in other packages, already on `main`: `cross-spawn` through `@vercel/functions`, and
  `minimatch` through the lint tools.
- **No install script.**
- **Pinned:** `"babel-plugin-react-compiler": "1.0.0"` as a development dependency, with its integrity
  hash in the lockfile. It runs only while building; nothing of it ships but the code it writes.
- **Babel:** the check uses the copy of Babel inside Next.js (`next/dist/compiled/babel/core`), so
  no Babel package is added for it.

**Cost.** Builds take longer, as Next.js warns: the compiler runs through Babel beside Next's own
compiler. Code must keep to shapes the compiler can read: it does not yet handle a `try` with a
`finally` or with no `catch`, a choice inside a `try`, an `import()` inside a component, or a
function used before it is declared. Plan 13 moved five such shapes out of their components (Q3);
the installed lint rules do not report them, so the check, not lint, catches the next one. A
component the compiler compiles now relies on it for what a memo held before, so an upgrade of the
compiler reruns the browser checks, `map-rebuild-browser.mjs` among them.

## One shape for one idea

**Decision.** One word per idea, everywhere: stored fields, types, variables and screen labels alike.
The project writes its vocabulary into `CLAUDE.md` as a list of *this word, never those*. Any value
written in two places names the other in a comment.

**Why.** This is a rule about search, not about taste. If one idea is `collection` in the database,
`folder` in a component and *notebook* on screen, no single search finds every place it lives, and a
change to it will be incomplete in a way that looks finished. The twin-value comment exists for the
same reason: the second copy is invisible at the moment someone edits the first, and a comment is the
cheapest thing that can be in two places at once.

**A new word is a new idea, or it is forbidden.** On one project `archive` was on the forbidden list
until it came off by becoming a second state (put away on purpose) rather than a second name for the
first (trash). One idea must not acquire three names; two ideas may have two.

**Cost.** Occasional awkward names where the natural English word on screen is not the project word,
and the project word wins. Words that have to be explained twice earn an entry in
[`../glossary.md`](../glossary.md).

## A comment says why, and a file's header says it to a non-developer

**Decision.** Added 2026-09-28, at the user's word. A comment in any file explains why the code is the
way it is: what it guards against, what breaks without it, or what was tried first. It never repeats
what the code does. Every code file opens with a header in three parts, in this order:

- `PURPOSE`: one paragraph on why the file exists, in terms of what a person using the app gets. No
  code, no role names, no jargon.
- `SUMMARY`: two to four plain bullets on what it does, readable by someone deciding whether to accept
  a change to it.
- `THE DETAIL, FOR DEVELOPERS`: each name the file defines or touches, one or two lines each, the
  reason and nothing the code already shows. Then its check, if it has one, and its `→` links.

A comment below the header is one or two lines too. The history belongs in git and `docs/decisions/`.

**Why.** The code already says what it does, so a comment that repeats it goes stale and adds nothing.
The reason is the part a reader cannot recover. The header's first two parts exist because the owner
decides whether to accept a change and does not read every language it is written in. A migration was
the first case: it is read by someone deciding whether to push it, and a push changes the one
database the project has.

**It was one sentence first.** The same day, the headers opened with one plain sentence and went
straight into technical entries. The user found that still too technical to read, so the purpose and
the summary were split out above the detail, and the detail was cut to a line or two per entry.

**What it corrected.** Rewriting the first four migrations' headers found stale claims of two kinds:
two said the platform grants nothing on a new table, which a later migration had already disproved,
and two described a storage layer the app no longer used. Comments drift, and rewriting them for a
reader who cannot check the code is what surfaced it.

**Cost.** A new file follows the shape from the start. Bringing existing files over is one task of
its own, on its own branch, never piecemeal inside an unrelated change, because converting a file's
comments inside other work hides the other work in its diff.

**How the sweep proved it changed no code.** On the project this came from, the sweep was 61 files
in four batches, merged 2026-09-30 as one pull request. A checker compared each file with its
comments stripped, before and after, so "comments only" was a measured claim. A diff hygiene review
then found false claims in the new comments and lost reasons, fixed before the merge. The rewrite is
where stale comments surface, so the new text needs that review as much as code does.

**Amended here 2026-11-05.** JSON and generated files carry no header.
→ [`installation.md`](../archive/claude-context-kit-2026-11-02/installation.md#a-code-files-header-skips-json-and-generated-files)

## The installed version beats the remembered version

**Decision.** Before writing framework code from memory, check the pinned docs for the version
actually installed: the index in [`../reference/`](../reference/), then the docs bundled inside the
installed package, then the official article. For any dependency, scan the changelog for breaking
changes before implementing against it.

**Why.** Next.js 16 and React 19 moved APIs, defaults and file conventions, and remembered patterns
are a specific, recurring source of bugs, the worst of which compile. Code written from an older
mental model looks idiomatic, passes review, and misbehaves at a runtime boundary nobody thought to
test. The `next` package ships version-matched docs on disk, so the correct answer is one file read
away. A pinned index is what stopped one project's drift, which is why this kit carries it.

**Cost.** A reading step before writing, on work that often feels too small for one. Sometimes the
docs confirm exactly what memory said, and the read was pure overhead: the price of not knowing in
advance which case you are in.

## A reference file is built to, not averaged with

**Decision.** When the user points at a reference file (a mockup, a screenshot, a brand kit, a spec),
build to that file strictly, and report where it and the spoken request disagree instead of
splitting the difference.

**Why.** When a mockup and a sentence disagree, averaging them produces something neither party asked
for and hides the conflict, so the disagreement is discovered at review with the evidence gone.
Building to the file and naming the conflict puts the decision back with the person who owns it. The
file is also the only half of the pair that is still legible next week.

Measured source material is held to the same standard. The theme and type references in
[`../reference/`](../reference/) describe other applications and make no claim about this one.

**Cost.** More questions, and sometimes a build that is deliberately wrong in a way the user has to
resolve before it can be right.

## The AI may point at coordinates in a person's own text

**Decision.** One AI job is sent a person's own words and may see where a plot is. Look up first uses code, and sends the text to the AI only when code could not read it as coordinates at all (owner, plan 11, 2026-11-23), after sign-in when needed. Before Look up is pressed, a line under the box says the text will go to the AI (owner, review of PR #50, 2026-11-23), so nothing leaves without the person knowing. A text code read but found wrong, such as a bad radius, is never sent. What was typed survives sign-in, and the person confirms the coordinates the AI found before any map is searched. The AI answers by pointing: for each coordinate it
copies the numbers as they are written, with a compass direction where the text gives one. Code
keeps a number only if it finds it written in the person's text with its own sign, and a direction
only if the text writes it beside that number, as N, S, E or W or the English word. It works out any
minutes and seconds itself, and drops the whole answer if one number or direction fails. A number
that touches a decimal comma is not taken as a whole number (owner, 2026-11-21, after review PR36). The page then shows what was read, and the
person looks it up or not. It is for signed-in people, inside the same daily limit as the other AI
buttons. Every other AI job is as before: it rewords what code found, and is never sent a location.

**Why.** Suhas asked on 21 November 2026 for a box that takes whatever people paste, with code
reading first and the AI stepping in only when needed, and chose this shape from three in the
question panel. The two rules it bends exist for one reason each
([plan 4](../plans/4-finish/finish.md#what-the-ai-is-sent-and-why-never-a-location)): the AI must
not invent a figure, and a plot's location must not leave without the person choosing. Both reasons
still hold here. The AI supplies no number of its own, since a number not in the text is refused,
and the text leaves only on a button press, with the privacy page and the method page saying so.
Asking by itself whenever code failed was the third shape offered, and was turned down because it
would send a person's text without their choosing.

**Cost.** The sentence "the AI never sees where a plot is" is no longer true of the whole app, and
three places had to say so: `CLAUDE.md`, the privacy page and the method page. Code cannot check a
direction the AI read from a word such as "south", only that the number beside it is in the text, so
the line under the box is the last check and it is the person's. With a decimal comma, the first
half of "52,52" passes as a whole number. A text over 6,000 characters is not sent. Not yet tried
with a real model: the checks in `scripts/ai.test.mjs` answer with recorded text. The request asks
OpenRouter for providers that don't keep data, not for zero data retention, and nobody has checked
that the listed models have such providers; the owner left this as it is (L8, review of PR #36).

**Since plan 13** (owner, 2026-11-27). Only the lines with numbers or directions are sent: the
server keeps a line only if it holds a digit, a compass word (N, S, E or W standing alone, or north,
south, east or west) or a coordinate word (lat, lon, long, latitude or longitude), and the AI's
numbers are checked against those lines alone. Where lines are dropped between two that are sent, a
line holding only "…" marks the place, so a direction or a minus sign that was lines away from a
number is still not read as written beside it (review P13-S1). A paste with no such line is answered "no
coordinates found" without asking the AI or counting a request. A name or an address on a line of
its own no longer leaves the server, but a line with a phone or ID number still does; masking those
is a step of its own, not taken. A label in another language on a line of its own, such as
"Breite", is dropped, so the AI may read a pair in the wrong order; the person confirms the
coordinates and can Swap them. [Plan 13](../plans/13-ai-and-checks/ai-and-checks.md#read-with-ai-sends-only-what-it-needs).

**Since the review of PR #68** (owner, 2026-12-13). The AI's numbers and directions are checked
against the whole pasted text again, not the lines sent: a lone lowercase "s" on a line of its own
was dropped before the check and let an answer in the other hemisphere through (PR68-1). A capital
followed by a full stop, as in "Maria S. Lopez", no longer keeps a line (PR68-2), and "long" keeps
one only as a label before a colon (PR68-3). The lookup page runs the same line test, so a paste
with no such line shows "could not read" with no AI notice and no sign-in asked (PR68-4).

# Plan 2: the scaffold, tasks

*Written 2026-11-13. Plan: [`scaffold.md`](scaffold.md). The argument for every choice below is there.*

**Purpose.** These are the steps from an empty Next.js app to a point lookup that works on a Vercel
preview, each with a check that proves it.

**Summary.** The owner approved the plan on 2026-11-13. Task 1 and the owner's part of task 9 are
done. The rest ran unattended on 2026-11-13; all ten are done and merged into `main` through PR #2 at `0a246a4`, and the questions answered without the owner are in [`scaffold-questions.md`](scaffold-questions.md). Tasks 1 and 9 are the owner's alone, but for task 9's secret check. Tasks 1, 3 and 6 also stand in for parts of plan 1's tasks 1, 2 and 3, which say so;
whichever plan runs first does the work once.

**Branches.** `plan/scaffold` off `main`. Each task is `task/scaffold/<n>-<slug>` off the plan
branch, and is merged back when its *done when* line is true. At the start of each task, `main` is
merged into the plan branch.

## Progress

| # | Task | Status | Not verified |
| --- | --- | --- | --- |
| 1 | GitHub repository and Vercel project | done, by the owner | a branch preview; the repo is still personal |
| 2 | The forest map read from Node.js | done, merged into main | live timings only from the owner's machine |
| 3 | Repo settings, safety headers, health route | done, merged into main | headers checked in the config only |
| 4 | Per-request script policy | done, merged into main | its browser check ran once, outside `npm test` |
| 5 | Page shell | done, merged into main | the motion check parked |
| 6 | Checks on every pull request | done, merged into main | no branch protection |
| 7 | Geometry intake for a point | done, merged into main | the 4 MB cap on Vercel's own limit |
| 8 | Point lookup, end to end on a preview | done, merged into main | the failure message; keyboard and screen reader |
| 9 | Copernicus account and key | done, merged into main | the token asked for from the owner's machine only |
| 10 | A limit per visitor on the lookup | done, merged into main | tried on a preview only |

## Progress notes

*Each task's full record, moved here from the table on 2026-11-19 word for word, so the table stays a glance (owner, 2026-11-19).*

### Task 1: GitHub repository and Vercel project

- **Status:** done, by the owner
- **Landed:** 2026-11-13: [`palasuhas/eudr-plot-evidence`](https://github.com/palasuhas/eudr-plot-evidence), private; Vercel project `suhas-1596/eudr-plot-evidence`; first deployment Ready at `25ed6ed`
- **Not verified:** The course's teaching lead was not asked first: the owner chose a personal repository, to move to the course's organisation later. A branch preview has not been seen yet, only a production deployment.

### Task 2: The forest map read from Node.js

- **Status:** done, merged into main
- **Landed:** 2026-11-13: `src/lib/sources/gfc2020.ts`, own reader with Node's `zlib`, no new package. Offline check `scripts/gfc2020.test.mjs` replays 90 KB recorded from the real file. Live script `scripts/gfc2020-live.mjs`: Amazon forest 431 ms (header read included), Sahara not forest 86 ms, north of 80° Not available 0 ms.
- **Not verified:** Value 1 = forest is now read from JRC's own QGIS style for version 4 (0 "Non-forest", 1 "Forest"), not from a written report. The live timings come from the owner's machine, not from Vercel's `fra1`. Spots on a tile edge, a tile left out of the file, and many lookups in a row were not tried. Q1–Q4 answered without you. Earlier: checked early, 2026-11-13, by a throwaway script: the map is one 38 GB file, DEFLATE-compressed, which Node's own `zlib` reads. The sea reads 0, like the Sahara, so the done-when now tests "Not available" outside the map's coverage instead (owner, 2026-11-13). The coverage, 80° N to 60° S, was read from the file's header, not JRC's documentation.

### Task 3: Repo settings, safety headers, health route

- **Status:** done, merged into main
- **Landed:** 2026-11-13: package renamed `eudr-plot-evidence`; `vercel.json` in `fra1` with git deploys on; `.env.example` with the two Copernicus names; Odyss's four headers and `poweredByHeader: false` with its `scripts/headers.test.mjs` copied; `/api/health` with `scripts/health.test.mjs`; the project's own README. Tests, typecheck, lint (5 old warnings, 0 errors) and build pass. The headers check was seen failing with `X-Content-Type-Options` removed, and the health check with an import of the map reader added.
- **Not verified:** The headers were checked in the config, not on a served response; task 4's browser check and a preview will show them served. `fra1` takes effect only on the next Vercel deployment, not yet seen. The health route is prerendered at build time, so it proves the deployment serves, not that a function runs. Q1 answered by the owner.

### Task 4: Per-request script policy

- **Status:** done, merged into main
- **Landed:** 2026-11-13: `src/proxy.ts` adapted from Odyss without its sign-in gate; the root layout renders per request (Q5). `scripts/csp-browser.mjs`, run by hand after a build, against a production build in a sealed headless Chrome: two requests got different nonces; all 20 script tags carried the request's nonce; the four safety headers were served and no `X-Powered-By`; the page loaded with no violation; an inline script without the nonce was refused while the same script with it ran.
- **Not verified:** The browser check is not in `npm test`, since it needs a build and Chrome; it ran once, on this branch's build. A first try at the control injected the scripts through DevTools, which the policy exempts, so both ran; the check now writes them into the HTML through a pass-through server. The layout has no inline script of its own yet; task 5's theme script is the first. Not tried on a Vercel preview. Q5 answered without you.

### Task 5: Page shell

- **Status:** done, merged into main
- **Landed:** 2026-11-13: root layout with the app's name, the three-way theme switch (Q6) and its early theme script, stamped with the nonce; placeholder colour tokens for page, card, control and menu; `global-error.tsx` in this project's words; `NotAvailable` showing the one `NOT_AVAILABLE` wording; Odyss's `scripts/effects.test.mjs` copied. The parked contrast check passed against the tokens and moved to `scripts/`, with a new test that each layer steps darker in light mode and lighter in dark mode, seen failing once with one layer made lighter. `scripts/shell-browser.mjs`, against a production build in a sealed headless Chrome: light and dark at 1440 and 400 wide with no script error, refused script or sideways scroll; choosing Dark survived a reload and was applied before the body. Screenshots looked right.
- **Not verified:** The parked motion check stays in `scripts/pending/`: it failed five of eight tests, since the app has no durations, curve or keyframes yet. The browser checks are not in `npm test` and ran once, on this branch's build. Keyboard use, a screen reader, and a browser that refuses storage were not tried. `global-error.tsx` was built, not seen: nothing made the frame fail. The colours are placeholders. Q6 answered without you.

### Task 6: Checks on every pull request

- **Status:** done, merged into main
- **Landed:** 2026-11-13: `.github/workflows/checks.yml` runs `npm ci`, `npm test`, `next typegen` then `tsc`, lint and build on every pull request, Node 24, read-only token. Pushed `plan/scaffold` and `task/scaffold/6-ci`; [PR #1](https://github.com/palasuhas/eudr-plot-evidence/pull/1) into `plan/scaffold`. The workflow passed on `bbbd3a7` (1 min 27 s); a planted failing test at `ece1336` failed `npm test` ([run](https://github.com/palasuhas/eudr-plot-evidence/actions/runs/43426189212)); reverted at `d3b6f32`. Vercel also built a preview of the branch.
- **Not verified:** The pass after the revert is recorded on PR #1, not in this row, which was committed with it. Branch protection, which would make a failing check block a merge, is a repository setting for the owner and was not changed. The browser checks and the live map script are not in the workflow.

### Task 7: Geometry intake for a point

- **Status:** done, merged into main
- **Landed:** 2026-11-13: `src/lib/geometry.ts`: `readBody` refuses a body over 4 MB by its declared size and again by counting the bytes that arrive; `parsePoint` takes `unknown` and accepts a number or plain decimal text, latitude −90 to 90 and longitude −180 to 180. `scripts/geometry.test.mjs` shows a valid point accepted beside twelve bad inputs refused in sentences (out of range both ways, text, "12abc", "1e2", empty, infinity, missing, an array, nothing), plus a body that is not JSON, one over 4 MB declared and undeclared, and one just under 4 MB read.
- **Not verified:** No route uses it yet; task 8 wires it. The 4 MB cap was tested in Node, not against Vercel's 4.5 MB limit on a deployment. The EU file rules' precision for coordinates is left to the file check, as the plan says.

### Task 8: Point lookup, end to end on a preview

- **Status:** done, merged into main
- **Landed:** 2026-11-13: lookup route through the geometry door and the map reader (`src/lib/lookup.ts`); entry-page form showing what the map labels the spot, the source with version and year, and that one spot is not a plot; Odyss's waiting rule (Q8). `scripts/lookup.test.mjs` runs whole lookups offline on the recorded map bytes. Wrap-up review fixes at the owner's word: `server-only` on the lookup and the map reader (N1); a 1 KB body limit and 413 for too large (N3, D5); a tile-size cap (N4); the offset size read from the file (D2); "never sent" told from "the server did not answer" (D1); one map-failure message kept (D4); sentences and types shared with the server (D3); duplicate helpers merged, unused exports and starter pictures removed (D6, D7). **On the preview at `6b3b230`**, through the owner's bypass secret: `scripts/lookup-browser.mjs` in a sealed headless Chrome saw deep Amazon "Forest" and Sahara "Non-forest", each with the source line, and no script error; the page carried all four safety headers, no `X-Powered-By`, and a different nonce on two requests; `/api/health` answered `{"ok":true}`.
- **Not verified:** Blocked earlier the same day on the bypass secret (Q7), until the owner created it. The "server did not answer" message was not seen in a browser; nothing made the server fail. Keyboard use and a screen reader were not tried. Vercel's 4.5 MB limit was not reached on purpose. Q7, Q8 answered without you.

### Task 9: Copernicus account and key

- **Status:** done, merged into main
- **Landed:** 2026-11-13, owner: account, OAuth client, `CDSE_CLIENT_ID` and `CDSE_CLIENT_SECRET` in `.env.local` and in Vercel's Production and Preview; a token request answered HTTP 200. 2026-11-13, session: `scripts/cdse-secret.test.mjs`, adapted from Odyss's `ai-key.test.mjs`, in `npm test`; it failed with a browser file reading `NEXT_PUBLIC_CDSE_CLIENT_SECRET` planted, and passed once it was removed.
- **Not verified:** The token was asked for from the owner's machine only, not from Vercel. The bundle check compared the build against the key's name only: the run's worktree has no `.env.local`, so the value check runs only in the owner's checkout. No code reads the key yet; the Sentinel-2 reader in the next plan is its one allowed reader.

### Task 10: A limit per visitor on the lookup

- **Status:** done, merged into main
- **Landed:** 2026-11-13, owner: a Vercel firewall rule, *Rate limit the lookup*, published: path equals `/api/lookup`, fixed window of 60 seconds, 30 requests per IP address, then 429. Session: `scripts/rate-limit-check.mjs` on task 8's preview answered 400 twenty-eight times, then 429 on lookup 29, two lookups having been made in the same minute by task 8's check.
- **Not verified:** The rule counts every method to that path, not only POST: the owner left the method condition out on the session's advice, since the path takes only POST. Tried on a preview, not on the live site, which does not have the lookup yet. Vercel counts per region, so traffic through several regions could pass more than 30 a minute.

### 1. GitHub repository and Vercel project

**This one is the user's.** It is also plan 1's task 1 and the first step of plan 1's task 7.

1. Create a private, empty GitHub repository, with no README or licence. Check: its page says
   "Private" and shows the empty-repository quick setup.
2. Give the session its URL. The session adds it as `origin` and shows `git remote -v`. Check: the
   URL printed is the one you created.
3. Approve the first push of `main`. Check: `gh repo view` lists the latest commit.
4. Create a Vercel project from the repository, on the Hobby plan. Check: its first deployment from
   `main` succeeds.

**Done when** the repository holds `main`, `origin` points at it, and a push to a branch produces a
Vercel preview URL.

**Blocked by** nothing. Ask the course's teaching lead (STL) first whether the repository belongs in
the course's GitHub organisation.

### 2. The forest map read from Node.js

This is the atlas's task t08, with t07 folded in.

- A reader for JRC GFC2020 that takes one coordinate, finds the right tile, fetches only the bytes it
  needs with an HTTP range request, and returns the value or "Not available", with the source's name,
  version, date and link.
- The file's header and tile index are kept in the server's memory; nothing keyed by a coordinate is.
- The meaning of the value 1 is confirmed in JRC's own documentation, and the link written into the
  reader's header (task t07, risk r05).
- The compression the file uses is recorded. If Node.js's own `zlib` reads it, the reader is the
  project's own code. If not, the owner hears before the `geotiff` package is added, and a decision
  entry is written.

**Done when** an offline check, run by `npm test` against bytes recorded from the real file, returns
forest for a deep-Amazon spot and not forest for a Sahara spot, and "Not available" for a spot
outside the map's coverage, north of 80° or south of 60°. A spot over the sea reads not forest,
because the map stores the sea as 0, like bare land (owner's choice, 2026-11-13). A live script kept outside `npm test` returns the same three answers from JRC's server, and
its timing is written in the progress row.

**Blocked by** nothing.

### 3. Repo settings, safety headers, health route

Also the remaining parts of plan 1's task 2.

- `package.json` renamed from `footprint-hotspot-finder` to `eudr-plot-evidence`, the working name
  the owner gave on 2026-11-13. It matches the GitHub repository and the Vercel project.
- `vercel.json` sets `"regions": ["fra1"]`, with git deploys on.
- `.env.example` lists every variable, with no values.
- The security headers and `poweredByHeader: false` from Odyss's `next.config.ts`, with its
  `scripts/headers.test.mjs` adapted.
- `/api/health` answers without importing any code that reaches outside the app.
- The scaffold's README is replaced by the project's own: what Deforest Lens does, the problem, how to run it.

**Done when** `npm test`, `npx next typegen` then `npx tsc --noEmit`, `npm run lint` and
`npm run build` all pass on the task branch. The headers check has been seen failing once with one
header removed, and the health check once with a deliberately bad import.

**Blocked by** nothing.

### 4. Per-request script policy

Odyss's `src/proxy.ts`, adapted: a fresh nonce on every request, stamped on Next's scripts and the
layout's own, and the Supabase sign-in gate removed. The map's tile hosts are added when the map
arrives, not now.

**Done when** a check shows every page response carrying a policy with a nonce that differs between
two requests, and an inline script without the nonce refused while one with it runs (the control),
in a sealed headless browser against a production build.

**Blocked by** 3.

### 5. Page shell

- The root layout, with the three-way theme toggle and its early theme script adapted from Odyss.
- Colour tokens on `:root`, stepping darker in light mode and lighter in dark mode for each layer, as
  `decisions/screens.md` requires. The values are placeholders until the design is chosen.
- `global-error.tsx` adapted from Odyss, in this project's words.
- One "Not available" constant and the component that shows it, in full words.
- Odyss's `scripts/effects.test.mjs` copied in (R1 in the plan), so a one-line effect never ships.

**Done when** the build passes and a sealed headless browser shows the entry page in light and dark,
at 1440 and 400 wide, with no script error and no sideways scroll. The two parked checks in
`scripts/pending/` are tried against the tokens; if they pass they move into `scripts/`, and if not,
the progress row says why.

**Blocked by** 3.

### 6. Checks on every pull request

Also plan 1's task 3. A GitHub Actions workflow runs `npm ci`, `npm test`, `npx next typegen` then
`npx tsc --noEmit`, `npm run lint` and `npm run build` on every pull request.

**Done when** this task's pull request shows the workflow passing, and a commit with a deliberately
failing test, pushed and then reverted, showed it failing once.

**Blocked by** 3. (Task 1 is done.)

### 7. Geometry intake for a point

The one server-side door every shape will come through. In this plan it takes a point; outlines and
uploads use the same door in the next plan.

- A request body over 4 MB is refused in the app's own words, before Vercel's 4.5 MB limit refuses
  it in Vercel's.
- A coordinate is parsed as numbers in range: latitude −90 to 90, longitude −180 to 180. The EU file
  rules' precision requirements arrive with the file check, read from the live TRACES page.
- Every refusal says what was wrong in plain words.
- It follows rekhas-kitchen's `src/lib/order.ts` (R7 in the plan): it takes `unknown` and trusts no
  value the browser sends.

**Done when** a check sends a valid point and a set of bad ones (out of range, text, an oversized
body) and shows the valid one accepted beside each refusal.

**Blocked by** 3.

### 8. Point lookup, end to end on a preview

- A lookup route takes a point through task 7's intake and task 2's reader.
- The entry page has a form for one coordinate. The answer shows the value in words, the source, its
  version and date, and that this is evidence about one spot only.
- Every number on the page comes from code; nothing on it reads as a verdict.
- The form's wait follows Odyss's `waiting.ts` and `Waiting.tsx` (R2 in the plan).

**Done when** a script drives the preview URL in a sealed headless browser, enters the deep-Amazon
and the Sahara spots, and sees the right answer and the source line for each. The progress row
records the preview's commit.

**Blocked by** 2, 4, 5, 7. (Task 1 is done.)

### 9. Copernicus account and key

**This one is the user's.** It is the atlas's task t05. The next plan uses it for before-and-after
pictures; it sits here because an account takes calendar time.

1. Create a Copernicus Data Space account. Check: you can sign in to its dashboard.
2. Create an OAuth client for Sentinel Hub. Check: the dashboard lists it.
3. Put its id and secret in `.env.local`, and in Vercel's Preview and Production environments. Check:
   `vercel env ls` lists both names in both scopes.
4. The session runs a script that obtains a token on the server and prints only whether it worked.
   Check: it says it worked.

The session also adapts Odyss's `scripts/ai-key.test.mjs` to the Copernicus secret: it fails if the
secret's name appears in any browser code.

**Done when** the token script succeeds, and the secret check passes and has been seen failing once
against a planted leak.

**Blocked by** nothing.

### 10. A limit per visitor on the lookup

**This one is the owner's,** added 2026-11-13 at the owner's word, from the wrap-up review's finding
N2. Anyone can call the lookup, and each call makes the server ask JRC's server for map data, so one
visitor calling it thousands of times could get the app blocked by JRC and push up Vercel's usage.
Vercel's firewall counts requests per visitor and answers "too many requests" past a limit, with no
code in the app. The Hobby plan includes one such rule and a million allowed requests.

1. In Vercel, open the project, then **Firewall** → **Configure** → **+ New Rule**. Name it
   *Rate limit the lookup*. Under **If**, add *Request Path* equals `/api/lookup`; no method
   condition is needed, since that path takes only POST. Add **Rate Limit**: Fixed Window, **60**
   seconds, **30** requests, keyed by **IP Address**, then **Too Many Requests (429)**. Save it.
   Check: the rule is listed.
2. Select **Review Changes**, then **Publish**. Check: the rule shows as active on the Firewall page.
3. Once task 8's preview can be reached (its bypass secret set in your terminal) or the app is live,
   run `node scripts/rate-limit-check.mjs <that address>`. It sends 31 lookups the app refuses, so
   none reaches JRC. Check: it prints `ok` with the lookup Vercel refused.

**Done when** the check prints `ok`: the first lookup answered by the app with its own refusal, and
a later one refused by Vercel with 429.

**Blocked by** nothing for steps 1 and 2. Step 3 needs task 8's bypass secret, or the plan merged
into `main`.

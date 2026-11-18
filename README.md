# EUDR plot evidence

**Purpose.** The EU's deforestation regulation (EUDR) asks anyone selling cocoa, coffee, soy, palm
oil, cattle, rubber or wood in the EU to show where it was grown, and that the land was not forest
cleared after 2020. Small exporters and farmer groups rarely have a mapping specialist to check that.
This app shows what public forest maps and satellite pictures say about a farm plot since the end of
2020, and checks the plot file against the EU's format rules. Every number traces to a public source,
and nothing on screen reads as a verdict.

**Summary.**

- A plot drawn on a map, given as a circle around a point, or pasted or uploaded as GeoJSON is
  looked up in two maps: JRC's 2020 forest map (the share labelled forest) and the Hansen tree
  cover loss map (hectares lost each year since 2021). Each line names its map.
- Satellite pictures from late 2020 and the last 90 days load only when asked for.
- A country lookup shows the EU's own country list and two datasets' yearly loss, as background.
- A single coordinate can still be looked up on its own.
- A plot file, or a spreadsheet saved as CSV, is checked against every rule on the EU's own GeoJSON
  page. Each fault is listed by plot with the EU page that states it; faults with one right fix can
  be corrected in a downloaded copy, and every plot in a file can be looked up in one go.
- A plot's result prints as a one-page evidence sheet, with every source and the lookup's date.
- Nothing about a plot is stored unless a signed-in person saves it. Every map read happens on the
  server. With an account (Better Auth, on Neon), a person can save a plot with each dated result and
  the file it came from, look it up again, delete it or the whole account, and ask an AI, through
  OpenRouter, to explain a file's errors, find a spreadsheet's location columns or sum up a plot;
  every AI text is labelled AI-generated. The privacy page says what is kept.
- Where things stand is in [`docs/status.md`](docs/status.md); the current plan is in
  [`docs/plans/4-finish/`](docs/plans/4-finish/finish.md). Every source is listed
  on the app's own sources page, `/method`.
- Sample plot files and a spreadsheet to try the app by hand are in [`samples/`](samples/README.md),
  each with what it should show.

## Running it

You need Node.js 24 or later. Copy `.env.example` to `.env.local` and fill in the values.

| Command | What it does |
|---|---|
| `npm ci` | Installs exactly the versions in the lockfile |
| `npm run dev` | Development server on port 3000 |
| `npm test` | Every check in `scripts/*.test.mjs`, offline |
| `npm run lint` | ESLint |
| `npx next typegen`, then `npx tsc --noEmit` | Type check |
| `npm run build` | Production build |
| `node --conditions=react-server --import ./scripts/bundler-resolve.mjs scripts/gfc2020-live.mjs` | Asks JRC's live server about three known spots; needs the internet |
| `node scripts/build-countries.mjs` | Rebuilds the country data from the EU list, JRC TMF and Hansen; run when a source publishes a new edition |
| `npm run build`, then `node scripts/plot-browser.mjs` | Looks up two plots in a sealed headless Chrome against a local build; needs the internet and spends about 4 Copernicus units |
| `npm run build`, then `node --env-file=.env.local scripts/setup-check.mjs local` | Checks that a local build reaches the `local` database branch and no other |
| `npm run build`, then `node --conditions=react-server --import ./scripts/bundler-resolve.mjs --env-file=.env.local scripts/sign-in-check.mjs` | Signs a throwaway account up, out and in on `local`, and checks the sign-in tables are closed to the app's own role; `scripts/sign-in-browser.mjs` does the same through the pages in a sealed headless Chrome |

### Three environments, three databases

Each copy of the app reaches its own Neon branch, so nothing done on a laptop or a preview can touch
real people's data. The page `/setup-check` shows the label stored in the branch it reached.

| Where the app runs | Neon project and branch | Where its database strings come from | `/setup-check` shows |
|---|---|---|---|
| Your machine (`npm run dev` or a local build) | `eudr-plot-dev`, branch `local` | `.env.local`: `APP_DATABASE_URL` (`app_user`, pooled), `AUTH_DATABASE_URL` (`auth_service`, pooled), and `OWNER_DATABASE_URL` (the owner role, direct, for migrations only) | `local` |
| A Vercel preview | `eudr-plot-dev`, branch `preview` | Vercel's Preview environment: `APP_DATABASE_URL` (`app_user`, pooled) and `AUTH_DATABASE_URL` (`auth_service`, pooled), type Secret | `preview` |
| The live site | `eudr-plot-prod`, branch `production` | Vercel's Production environment: `APP_DATABASE_URL` and `AUTH_DATABASE_URL`, pooled, type Secret, set at launch | `production` |

Each environment also has its own `BETTER_AUTH_SECRET`, which signs sign-in cookies. The owner
role's string is never in Vercel. Each branch's label is one row in `app.setup_check`,
written once with the owner role, for example `insert into app.setup_check (label) values ('preview');`
on the `preview` branch.

## Sources

The forest map is JRC's Global Forest Cover 2020, version 4, © European Union, reused under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0). See
[forobs.jrc.ec.europa.eu/GFC](https://forobs.jrc.ec.europa.eu/GFC). Tree cover loss is Hansen
GFC-2025-v1.13, CC BY 4.0, credit Hansen/UMD/Google/USGS/NASA. Pictures contain modified
Copernicus Sentinel data. The background map is OpenFreeMap, © OpenMapTiles, data from
OpenStreetMap. Every source, the country data's included, is on the app's `/method` page.

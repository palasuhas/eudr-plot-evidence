# EUDR plot evidence

**Purpose.** The EU's deforestation regulation (EUDR) asks anyone selling cocoa, coffee, soy, palm
oil, cattle, rubber or wood in the EU to show where it was grown, and that the land was not forest
cleared after 2020. Small exporters and farmer groups rarely have a mapping specialist to check that.
This app shows what public forest maps and satellite pictures say about a farm plot since the end of
2020, and checks the plot file against the EU's format rules. Every number traces to a public source,
and nothing on screen reads as a verdict.

**Summary.**

- Today it answers one question for one typed coordinate: did JRC's 2020 forest map show forest
  there? The answer names the map, its version, year and link.
- Drawing or uploading a plot, more maps, satellite pictures and the EU file check come in later plans.
- Nothing about a plot is stored. Every map read happens on the server.
- Where things stand is in [`docs/status.md`](docs/status.md); the build plan is in
  [`docs/plans/2-scaffold/`](docs/plans/2-scaffold/scaffold.md).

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

## Sources

The forest map is JRC's Global Forest Cover 2020, version 4, © European Union, reused under
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0). See
[forobs.jrc.ec.europa.eu/GFC](https://forobs.jrc.ec.europa.eu/GFC).

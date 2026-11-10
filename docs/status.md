# Status

_Updated 2026-11-10._

**Purpose.** Every session starts here, so it knows what is live, what is still open, and what
nobody has checked yet. This page holds the present only.

**Summary.**

- **The capstone's direction is open again.** The first idea, a footprint hotspot finder for food
  products, was paused by the owner on 2026-11-09 during the design brainstorm. Its idea and research
  stay in
  [`1_Idea and Research/Capstone Idea and Research.md`](1_Idea%20and%20Research/Capstone%20Idea%20and%20Research.md).
- The repo holds a fresh Next.js 16.4.3 app, with the context kit fully installed, `CLAUDE.md`
  included. It has no app code yet.
- The database is Neon, not Supabase, by the owner's brief of 2026-11-05, which is saved in
  [`2_Suhas's Briefs/`](2_Suhas's%20Briefs/2026-11-05-neon-brief.md). The research doc still says Supabase, because it is a
  dated record.
- **The brainstorm of 2026-11-07 to 09 researched open data across all industries:** climate,
  nature, supply chains, sourcing, reporting and compliance, and satellite and geodata. Everything it
  found is in a private dashboard, the
  [Open Sustainability Data Atlas](https://claude.ai/artifact/B5hHXEyir3cGwiEpTPp9H4): 259 sources
  with their licences, 10 app ideas, rules and dates, competing tools, source checks, corrections,
  open questions and a glossary. On 2026-11-10 its page was rebuilt to be easier to read, with no
  data changed: a section list on the left, a Summary first, a reading panel on the right for any
  row, and a full-screen view for each table. Two ideas are recommended: **D1, a VS answer kit for small suppliers**, and **S3, EUDR
  plot evidence**. The owner has not chosen yet. Plan 1 waits for that choice.

## Where things stand

**The live commit is `7eb76e3` on `main`**, made 2026-11-10. It records the atlas redesign and the
Impeccable plugin in this page. No app code has changed since
`be800f9`, the squash-merge of `kit/finish-install`, which finished the kit's install. No branch is
open. There is no remote yet: creating the GitHub repository is the owner's task 1 in plan 1.

- **The kit:** what was copied, changed and left out, and why, is in
  [`archive/claude-context-kit-2026-11-02/installation.md`](archive/claude-context-kit-2026-11-02/installation.md).
  Changed on 2026-11-06: a subagent's time budget is now checked, not enforced, and the two theme
  checks wait in `scripts/pending/` until the design writes its colour and motion tokens. The same
  day, the repo's `sp-` skills were made to match the global copies, which are the ones that run on
  the owner's machine.
  → [`decisions/process.md`](decisions/process.md#the-repos-skill-copies-match-the-global-ones)
- **The Impeccable design plugin** (`impeccable@impeccable` 4.8.2, by Paul Bakaus) is installed for
  this project only, by the owner's choice on 2026-11-10. It is switched on in
  `.claude/settings.local.json`, which git ignores. Its three hooks run its program at session start,
  after each file edit and at session end, in every session in this folder.
- **Plan 1, the foundation:** two Neon projects, database roles and row rules, sign-in, storage and
  backups. It is in [`plans/1-foundation/`](plans/1-foundation/foundation.md), written and on hold.
  The kit parts of its task 2 are done early.
- **Decisions made with the owner on 2026-11-05, recorded in plan 1:**
  - Neon replaces Supabase entirely.
  - Sign-in is Better Auth, in the app's own tables.
  - Backups go nightly to Cloudflare R2.
  - Two Neon projects keep production apart, with one shared preview branch.
  - Drizzle is the ORM, and the AI text holds no numbers.
  - Each user gets a daily limit on AI calls.
  - The product name is still open; `footprint-hotspot-finder` is its working name.

## Open

Waiting on the owner:

- **Choose the capstone's direction:** D1 (VS answer kit), S3 (EUDR plot evidence), or N1 (a
  nature-sensitive sites check, with N2 folded in), or bring the food app back. The atlas's Summary
  and App ideas sections hold each idea's data, blockers and competing tools. The course ends
  24 November.
- Before building D1: email EFRAG (digital-reporting@efrag.org) about reusing its VS template, and
  check the Annex II size columns in the EUR-Lex PDF. Before building S3: test reading the JRC
  GFC2020 file over the web, and read the GFW Data API terms.
- `CLAUDE.md`'s *Project* section and its stand-in rules still describe the food app. Rewrite them
  once the direction is chosen.
- The one word for the Agribalyse entry used in place of a product ("stand-in", "proxy" or "match")
  is needed only if the food app comes back.
- Approve or revise plan 1 once the direction is chosen.
- Plan 1's own open questions:
  - an email sender for sign-in;
  - GDPR agreements with Neon and Vercel on free plans;
  - Vercel Hobby being non-commercial;
  - whether the repo belongs in the course's GitHub organisation.
- Whether the third-party PDFs in `docs/1_Idea and Research/` and the course handbooks in
  `docs/3_Course Brief/` may sit in a repository before it is pushed anywhere.

Waiting on work, after approval (plan 1, task 2):

- `vercel.json` with the Frankfurt region, and `.env.example`.
- The health route that never touches the database.
- The project's own README, replacing the scaffold's.

## Not verified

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
- The atlas page, rebuilt to version 5 on 2026-11-10, ran only in a headless stand-in for the
  dashboard shell, with the real data, at 1440×900 and 420×860. The dashboard's own check has not
  judged version 5: its last record, at 10:19 UTC, says the owner's tab was hidden. Real fonts, dark
  mode, a screen reader and a real touch device were not tried. One known flaw: with the reading
  panel open on the Summary, the page scrolls about 300px.
- The atlas's glossary definitions rest on its own data and general knowledge, not on official
  texts. One tooltip is known to be wrong: an open question about CBAM's Annex II shows the
  definition of the VS Annex II.

Everything else the tree cannot settle:

- Nothing checks colour contrast or motion until the two parked checks return.
- `npm install` reported 8 moderate vulnerabilities, and npm held back the install script of
  `unrs-resolver`. Neither was looked into.
- Every Neon fact in plan 1 comes from Neon's docs, read 2026-11-05. Nothing has run against Neon.
- `docs/decisions/README.md` names `archive/decisions.md`, which exists only once a decision is
  reversed.

## Recent work on `main`

Newest first, one line each. The reasoning behind each is in [`decisions/`](decisions/); this is the
index.

| Commit | What |
| --- | --- |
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

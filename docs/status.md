# Status

_Updated 2026-11-06._

**Purpose.** Every session starts here, so it knows what is live, what is still open, and what
nobody has checked yet. This page holds the present only.

**Summary.**

- The capstone is a footprint hotspot finder for food products. The idea and its research are in
  [`1_Idea and Research/Capstone Idea and Research.md`](1_Idea%20and%20Research/Capstone%20Idea%20and%20Research.md).
- The repo holds a fresh Next.js 16.4.3 app, with the context kit fully installed, `CLAUDE.md`
  included. It has no app code yet.
- The database is Neon, not Supabase, by the owner's brief of 2026-11-05, which is saved in
  [`2_Suhas's Briefs/`](2_Suhas's%20Briefs/2026-11-05-neon-brief.md). The research doc still says Supabase, because it is a
  dated record.
- **The next session brainstorms first:** how the app should be designed, its unique selling point,
  and the advantage it gives its users. Plan 1 waits until that is settled, then is approved or
  revised.

## Where things stand

**The live commit is `19f5eb3` on `main`**, made 2026-11-06. It made `sp-conclude-session` check
every request in the conversation before concluding, in the repo and the global copy, and fixed
three doc details the session-end sweep found. No app code has changed since
`be800f9`, the squash-merge of `kit/finish-install`, which finished the kit's install. No branch is
open. There is no remote yet: creating the GitHub repository is the owner's task 1 in plan 1.

- **The kit:** what was copied, changed and left out, and why, is in
  [`archive/claude-context-kit-2026-11-02/installation.md`](archive/claude-context-kit-2026-11-02/installation.md).
  Changed on 2026-11-06: a subagent's time budget is now checked, not enforced, and the two theme
  checks wait in `scripts/pending/` until the design writes its colour and motion tokens. The same
  day, the repo's `sp-` skills were made to match the global copies, which are the ones that run on
  the owner's machine.
  → [`decisions/process.md`](decisions/process.md#the-repos-skill-copies-match-the-global-ones)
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

- The design brainstorm: app design, unique selling point, user advantage. Next session.
- The one word for the Agribalyse entry used in place of a product: "stand-in", "proxy" or "match".
  Chosen in the brainstorm, then written into `CLAUDE.md` and the glossary.
- Approve or revise plan 1 after the brainstorm.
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

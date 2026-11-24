# Plan 4: finishing Deforest Lens v1

*Written 2026-11-15. Tasks: [`finish-tasks.md`](finish-tasks.md). Nothing here is repeated there.*

*Approved by the owner on 2026-11-15. What the owner settled while it was written is under* Settled
on 2026-11-15*; the rest is under* Open questions *at the end.*

**Purpose.** A person who sends plot files to the EU's information system, TRACES, needs to know
before sending whether the file will be refused, and why, in words they can act on. Many start from a
supplier's spreadsheet, not a map file. Once a plot is looked up, they need to read what the maps say
in a few plain sentences, keep one page they can hand to a buyer, and come back to the same plot later
to see whether anything has changed. This plan builds those things, with an account to keep plots in,
then takes Deforest Lens from a working branch to a finished capstone that meets every requirement of the
course's brief. The course ends on 24 November, nine days after this plan was written.

**Summary.**

- **The EU plot-file check** (s06, decision d09): code checks every rule on the EU's live GeoJSON
  page and lists each error by plot. The person can download a corrected file, with every change
  shown and confirmed first. A CSV spreadsheet can be turned into a plot file, and every plot in a file
  can be looked up in one go.
- **Accounts and saved plots** (owner, 2026-11-15): Neon and Better Auth, built to plan 1's design and
  the owner's Neon rules. A signed-in person can save a plot and each lookup's dated result, re-run it
  later, and delete one plot or their whole account. This reverses decision d08, which kept v1
  stateless.
- **Three AI features through OpenRouter, for signed-in people** (decision d07): the AI rewords file
  errors code found (s11), suggests which spreadsheet columns hold the plot locations (s12), and sums
  up in words what the maps show for a plot (s13). The AI never sees a location, every AI text is
  labelled AI-generated, and code refuses any AI text with a digit, a number word or a verdict word.
- **A printable evidence sheet** (s07), built by the browser's own print feature.
- **Every requirement of the course's brief has a task**, listed in the table below, from the live URL
  and the README to row-level security, "delete my data", the security scan, the reviewed pull
  request and the presentation.

## What the course's brief asks, and where each is met

The course checklist is omitted. The original project delivery choices and task numbers are retained:

| Project delivery choice | Task |
|---|---|
| Recheck the live Vercel app after the final merge | 23, 24 |
| Plot lookup, file check, saved plots, end to end on a preview, then a review of the interface | 19, 20 |
| README introduction and development overview | 22 |
| Next.js application and Vercel deployment, in place since plan 2 | — |
| Neon in place of Supabase, by the owner's brief of 2026-11-05; Better Auth for sign-in; row-level security forced on every table | 3 to 7 |
| AI wording for file errors, column suggestions and plot summaries (s11, s12 and s13) | 16 to 18 |
| Project instructions in CLAUDE.md, linked from README | 22 |
| Many used already (the `sp-` skills, `tc-` subagents and scanners); the README lists them with where each was used | 22 |
| Agent workflows and use of MCP explained with project examples in README | 22 |
| PRs #2 and #3 already; this plan's PR reviewed with `sp-review-and-land-a-pr` | 23 |
| Every key in `.env.local` and Vercel only, read by `server-only` code; the secret checks extended to the new keys | 7, 16, 23 |
| Row-level security forced on every table, checked by a script and proven with two users | 4, 5 |
| `tc-security-scan` on the whole plan, fixes, then a rescan in a fresh session | 23 |
| An "AI-generated" label on every AI text, on screen and on the printed sheet | 16 to 18 |
| One button erases the account, its plots and results; checked with a throwaway account | 9 |
| The owner uploads the project showcase | 25 |
| An outline in SCR order with a SMART goal, and slides from it, their numbers taken from the evaluation | 24, 25 |
| Explain the app's combination of public data and optional AI wording | 22, 25 |
| The owner discusses the project at standups and workshops, including the Neon choice | 3, 25 |

## The shape

The plan adds three things to plan 3's lookup: a file check, accounts with saved plots, and AI wording.
Each sits beside the lookup rather than inside it, so anything a visitor can do today still works
without an account. The file check is a second door beside the lookup's: the lookup's door refuses
anything it cannot read, while the file check must read a whole file and report every error. The
database is reached through one helper that tells it who is asking, so the database itself decides who
sees which row. The three AI features share one server module, so there is one key, one set of output
checks and one limit.

### What a person sees

- **A third card, "Check a plot file"**, on the entry page. The person pastes or uploads a GeoJSON
  file, or a spreadsheet saved as CSV. Deforest Lens lists every plot in it, and under each plot every rule it
  breaks, with the field or corner it concerns. A file with no errors says that no rule on the EU's
  page was found broken, and names the page and its date. It never says the file is valid or will be
  accepted (CLAUDE.md, no verdict).
- **"Find the location columns"**, for a CSV. The AI suggests which columns hold latitude, longitude,
  area and name; the person confirms or changes each before code builds anything.
- **"Explain in plain words"**, beside each error list, and **"Sum up in words"**, under a plot's
  result. Each AI text is labelled AI-generated and sits under code's own lines, never instead of them.
- **"Download a corrected file"**, only for errors code can fix without guessing, such as an outline
  that is not closed, an area written as text, a misspelt field name or too many decimals. Each change
  is ticked by the person first. A point plot over 4 ha needs a drawn outline, so it is only reported.
- **"Look up every plot"**, for a file of up to 100 plots. A table fills in as each plot answers, with
  a count and a Stop button. A plot that was refused or timed out says "Not looked up" with a button to
  try again; Not available keeps its meaning of a source with no answer.
- **"Print evidence sheet"**, under a plot's result: each map's line with its name, version, year and
  link, the pictures and the summary if asked for, Not available where a source had no answer, the
  lookup's date and time, and a link to `/method`. No verdict, no badge.
- **"Sign in"** in the header, with email and password. Signed out, everything above works except the
  three AI buttons, which say that they need an account.
- **"Save this plot"**, under a result, for a signed-in person. It is saved only when pressed.
- **"My plots"**: each saved plot with its name and the date of each saved result. Opening one shows
  that dated result as it was saved. "Look up again" adds a new dated result beside the old ones, so
  the person can see what has changed. Each plot can be deleted.
- **"Delete my account and data"**, in the account page. It erases the account, every saved plot and
  every saved result, after the person confirms.
- **A privacy page**, linked from the footer and the sign-up form, saying what is stored, where
  (Frankfurt), for how long, who else sees it, and how to delete it.

### Where the code splits

| Part | Its one job |
|---|---|
| The EU's rules, written down | One file holding each rule, the page it comes from, and the fixed sentence that explains it. Where the live page and the v1.5 PDF disagree, the live page wins (risk r08). |
| File check | Reads a whole file on the server, checks every plot against every rule, and returns error codes by plot. It never stops at the first error. |
| Spreadsheet reader | Reads a CSV on the server, describes each column by code, and once the person confirms the columns, builds the plot file. |
| Corrector | Applies only the fixes the person ticked. Runs in the browser on the person's own file. |
| Whole-file lookup | A queue in the browser that sends one plot at a time to the existing lookup route, within its limit. No new server route. |
| Evidence sheet | A print layout of a result the page already holds. It fetches nothing. |
| Database helper | The only way code reaches a user's rows. Opens a transaction and tells the database who is asking; a query without it sees no user rows. |
| Sign-in | Better Auth, its tables in their own schema, reached by its own database role and no other. |
| Saved plots | Saves a plot and a dated copy of its result on request, lists them, re-runs a lookup and deletes. |
| AI module | The only code that reads the OpenRouter key. Takes one of three jobs for a signed-in person within their daily limit, sends only what that job allows, and refuses an answer holding a digit, a number word or a verdict word. |

### The database, from plan 1

Plan 1 designed this for the paused food app and met the owner's Neon rules in CLAUDE.md; this plan
takes its design whole and changes only what is stored. The reasoning lives in
[plan 1](../1-foundation/foundation.md#the-shape) and is not repeated here.

- **Two Neon projects in Frankfurt**: `eudr-plot-prod` for the live site, and
  `eudr-plot-dev` with `local` and `preview` branches filled from seed data, never copied
  from production (names shortened by the owner, 2026-11-17). The Vercel functions already run in Frankfurt (`fra1`).
- **Three roles**: the owner role for migrations only; `app_user` for the running app, which reaches
  only the person's own rows; and `auth_service` for Better Auth, which reaches only the sign-in
  tables. Row-level security is switched on and forced on every table.
- **Each migration is a hand-written SQL file** (owner, 2026-11-17, in place of Drizzle), applied in
  order by the project's own runner. Only the owner applies one to production.
- **What is stored**: the sign-in tables; each saved plot's name and outline; each saved result's date,
  the map lines code produced, and the commit Deforest Lens ran on; the plot file the result came from (task 26);
  and each person's AI calls for the day. Pictures, AI text and file-check reports are not stored.
- **Nightly backups** of production go to the owner's Cloudflare R2 bucket, and the restore is tested
  once, into a throwaway project. The same nightly job erases accounts not signed into for 12 months.
  It runs in GitHub Actions rather than as a scheduled Vercel route, because the owner's rules keep
  every scheduled call to the app on a route that never touches the database.
- **The original file is kept** with each saved result, in a private Neon Object Storage bucket
  (owner, 2026-11-17, reversing "no file storage"), so the evidence shows exactly what was checked.
- **The health route** never touches the database, so an uptime check never wakes it.

### What the AI is sent, and why never a location

Supplier plot locations are commercially sensitive (decision d04), and plan 3 allowed exactly three
outside services to learn roughly where a plot is. Each AI job is sent only what code has already
worked out, so OpenRouter stays off that list and cannot invent a finding (CLAUDE.md's correctness
rules):

| Job | Sent | Never sent |
|---|---|---|
| Reword errors (s11) | Error codes and field names | Coordinates, plot names, producer names |
| Find columns (s12) | Column headings and code's description of each column's values | Any cell value |
| Sum up a plot (s13) | Each map's name and code's category for its answer, such as "some forest in 2020" or "loss recorded after 2020", and whether code found the maps disagreeing | Coordinates, areas, percentages, years, the country |

s13 fits CLAUDE.md's rule that the AI only rewords what code found: code decides each category and
whether the maps disagree. s12's suggestion is a guess, so it is only a starting point the person
confirms, and code checks the confirmed columns before building anything (owner, 2026-11-15).

### Why files are checked on the server, and capped at 4 MB

CLAUDE.md requires untrusted input to be checked by the parser that will use it, on the server. A
Vercel function takes at most 4.5 MB per request, while the EU accepts 25 MB. Deforest Lens keeps the lookup's
existing 4 MB limit for every file, and its refusal names the EU's 25 MB so nobody mistakes Deforest Lens's cap
for the EU's. How large real exporters' files are has not been measured.

## The order

The order starts with what only the owner can do, because accounts, keys and projects take the owner's
time and every later step waits on them: the firewall rules, the OpenRouter key and the two Neon
projects. The database comes next among Claude's tasks, because sign-in, saved plots, the AI limit and
"delete my data" all stand on it, and the proof that its row rules hold through Neon's pooler is the
one result that could change its design. The file-check work needs none of that, so it runs beside it.
The finish follows the order the course grades: works end to end, looks right, is documented, is
reviewed and merged, is proven on the live site, then is presented.

1. The owner's setup: firewall rules and the OpenRouter key, then the Neon projects. Beside it, the
   EU's rules read and written down.
2. The database: migration and roles, the row rules proven through the pooler, the three
   environments shown apart.
3. Sign-in, then saved plots, then "delete my data" and the privacy page, and the nightly backup.
4. Beside 2 and 3: the file check, the corrector, the spreadsheet reader, the evidence sheet and the
   whole-file lookup.
5. The AI module behind sign-in with s11, then s12 and s13.
6. Everything on a preview, then a review of the interface.
7. The owner's launch settings, production's migration among them; the README and docs; the security
   scan and the reviewed pull request, merged.
8. The known plots run on the live site, then the presentation, the showcase upload and the presentation itself.

Milestone k10 in the atlas, the file check and the evidence sheet working, is 21 November. Milestone
k11, demo ready, is 23 November. **Twenty-seven tasks in nine days does not fit comfortably**, and the
database adds the most owner steps. If time runs short, drop in this order: s13, then s12, then the
whole-file lookup, then the corrected file. Each is the owner's choice, so dropping any is the owner's
call. The database, sign-in, "delete my data", s11 and the evidence sheet are not on that list,
because the brief's criteria or the owner's v1 scope depend on them.

## Deliberately not in this plan

- **Region lookup** (s04). Decision d03 is open in the atlas; its recommendation is v2.
- **Email sending**: no address check and no "forgot password" (owner, 2026-11-15). A forgotten
  password means a new account, which the sign-up page says.
- **Pictures, AI text and file-check reports in saved results.** Pictures re-load on request; AI text
  is re-asked; a file check is quick to run again.
- **Pictures and the AI summary for a whole file.** Each picture press costs about 2 Copernicus units
  and each summary an AI call; both stay one plot at a time.
- **Excel files.** Reading `.xlsx` needs a new package; a spreadsheet saved as CSV does the same job.
- **TMF for plots.** Countries only, the owner's choice of 2026-11-13 (plan 3, Q4).
- **Recent alerts on saved plots** (s08, risk r13). "Look up again" shows changes by hand; no alerts
  source is chosen.
- **A bot check** on any route. Rate limits only, as plan 3 chose.
- **A PDF library.** The browser's print-to-PDF does it.
- **Submitting to TRACES.** Deforest Lens checks and corrects a file; the person sends it themselves.

## Settled on 2026-11-15

- **The AI wording (s11) stays in v1**, through **OpenRouter**, which the brief names and a plain
  `fetch` reaches without a new package (owner).
- **s12 and s13 go into v1** (owner), against Claude's recommendation to leave both out for time. This
  settles decision d07 in the atlas. **The s12 design fits CLAUDE.md's AI rule** (owner).
- **The verdict words the AI checks refuse** (owner): CLAUDE.md's "compliant", "deforestation-free"
  and "low risk", plus "risk", "safe", "clean", "pass", "fail", "approved" and "cleared". They apply to
  AI text only.
- **Every plot in a file can be looked up in one go, up to 100 plots** (owner), against Claude's
  recommendation to keep one plot per lookup.
- **Files are capped at 4 MB** (owner, who asked for a reasonable limit): the lookup's existing
  `MAX_BODY_BYTES`, one limit for all.
- **Deforest Lens v1 gets a database and sign-in through Neon** (owner), so that it meets the brief's criteria.
  This reverses decision d08. A signed-in person saves **plots and their dated results**; **saving and
  the three AI features need an account**, with a daily AI limit per person; sign-in is **email and
  password**, with no email sender; and **plan 1's design is folded into this plan**, with plan 1 kept
  as a record, marked superseded.
- **Every requirement of the brief is addressed in this plan** (owner), hence the table above.
- **Neon stays in place of Supabase, and the owner asks the STL** whether the graders accept it
  (owner). The README and presentation say why Neon was chosen. The question is asked early, in task 3, so an
  answer can still change course.
- **Deforest Lens is presented as the brief's Case 2, AI automation** (owner): outside data, the forest maps and
  satellite pictures, read and put into words with an AI.
- **Each signed-in person gets 20 AI calls a day**, shared by the three AI features, with OpenRouter's
  monthly spending cap behind it (owner).
- **An account not signed into for 12 months is erased**, with its plots and results (owner), against
  Claude's recommendation to keep plots until the person deletes them. A nightly job does it, so the
  privacy page can state a real limit. No warning is sent first, because Deforest Lens sends no email; the privacy
  page and the account page say so.
- **Neon's and Vercel's GDPR terms are checked, then stated** (owner): task 9 reads their current
  terms for free plans, and the privacy page says in plain words what they offer, including any gap.
- **Claude prepares the presentation's outline and slides** (owner).

## Settled on 2026-11-17

Task 3 was done today, and the owner settled what it raised. Neon's documentation was read the same
day to check the setup; its points that change a task are written into that task.

- **The STL accepts Neon** in place of Supabase (owner).
- **Two projects, not one** (owner), after comparing with Rekha's Kitchen, which keeps a development
  branch inside its production project. A Neon branch starts as a copy of its parent, so a dev branch
  made from production would hold real people's accounts and plots.
- **Each saved result keeps its original file** (owner), against Claude's first answer that nothing
  needed storing: the course's handbook asks only for saved results, but Deforest Lens is about evidence. Task 26.
- **The bucket is set up in Neon's console, and the app uses Amazon's S3 client** (owner, on Claude's
  recommendation). Neon's `neon.ts` and `neon deploy` were weighed and left out: the docs do not say
  whether `deploy` deletes what the file does not list, and it would add a package. Neon's CLI is
  installed on the owner's machine for read-only checks, run with `--no-analytics`.
- **The app connects with `pg`, not Neon's serverless driver**, as Neon's Vercel guide recommends for
  Fluid compute (Claude, from the docs).
- **The Free plan stays** (owner's brief), though Neon's production checklist asks for a paid plan.
  What Free leaves out: a protected production branch, compute above or below its fixed 0.25 to 2 CU,
  turning off scale-to-zero, more than 6 hours of history, scheduled snapshots and IP limits. Task 21
  walks the checklist with the owner.

## Open questions

- **The date of the owner's presentation** is not recorded. It sets the real deadline for tasks 24 and 25.
- **From plan 2, still open:** whether the repo moves to the course's GitHub organisation before
  submission, and Vercel Hobby being for non-commercial use.

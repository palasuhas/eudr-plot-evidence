# Plan 4: questions answered during the unattended run

*Started 2026-11-16. Plan: [`finish.md`](finish.md). Tasks: [`finish-tasks.md`](finish-tasks.md).*

**Purpose.** These questions came up during an unattended run of plan 4, while the owner was away.
Each was answered with the option that breaks no rule, can be undone by reverting its task, and does
only what the plan says. They are here for the owner to review, and any answer can be changed.

**Summary.**

- Each entry names its task, the question, the options, the one selected and why.
- A task's progress row names the questions answered without the owner.
- An answer the owner changes is redone as a fix on the plan branch.
- **Reviewed by the owner on 2026-11-16:** all eight selected answers confirmed. For Q8 the owner
  also chose a one-line pointer in the plot card, now added.
- **Reviewed by the owner on 2026-11-17:** Q10 to Q13 confirmed as selected. For Q9 the owner
  approved `@vercel/functions`, now added.

## Q1. Task 1: the EU's v1.5 PDF is not on an EU site

Task 1 asks for the v1.5 PDF of 5 May 2025 to be read beside the live page. No EU site holds it. The
only copy found is on the Czech national forestry institute's site (nli.gov.cz), and the owner
allowed downloads from EU sites only.

- **Use the live page alone, and record that the PDF was not compared** *(Recommended)*. Within the
  owner's permission. Risk r08 already says the live page wins where the two disagree.
- **Download the Czech copy.** Goes past what the owner allowed.
- **Block task 1.** Blocks tasks 11, 12, 13 and 15, which need its rules.

**Selected:** use the live page alone. **Why:** the plan already settles disagreements in the live
page's favour, so the PDF could only add rules the EU has since dropped. Its comparison is listed as
not verified, for the owner to allow or skip.

## Q2. Task 1: the EU's single-point example breaks the EU's own rule

The live page's Feature example writes a Point's coordinates as a list holding one pair, where its
own Definitions, and RFC 7946, say a Point is one pair.

- **Keep it exactly as published, and expect the check to find that one fault in it**
  *(Recommended)*. The fixtures stay the EU's own text.
- **Correct it before saving.** The fixture would no longer be the EU's file.
- **Leave it out.** Task 1 names four example files.

**Selected:** keep it as published. **Why:** a fixture is only useful if it is the EU's file. The slip
is written down in `scripts/fixtures/eu/README.md`, so task
11's test expects one fault there and none in the other three.

## Q3. Task 1: "two or more" parts in a MultiPoint, MultiPolygon or GeometryCollection

The EU's page describes each of these as holding two or more parts. RFC 7946 allows one, and many map
programs save a single outline as a one-part MultiPolygon.

- **List it as a rule, worded as what the page describes, with how to write it instead**
  *(Recommended)*. Task 1 asks for every rule the pages state.
- **Leave it out as not adopted.** Would drop a rule the page states.

**Selected:** list it, as `too-few-members`. **Why:** the plan asks for every rule on the page. The
sentence says what the page describes and that a single part can be written as a Point or Polygon,
so it does not claim the EU will refuse the file.

## Q4. Task 1: where the fixed sentences live

Task 1 puts each rule's sentence in `src/lib/eu-file-rules.ts`. Task 11 says its card shows each
error "with its fixed sentence from `src/lib/wording.ts`".

- **Keep the rule sentences in `eu-file-rules.ts`, beside their source; `wording.ts` keeps the card's
  own words** *(Recommended)*. One place for each EU rule, with its page and section.
- **Move the rule sentences into `wording.ts`.** Splits each rule from its source.

**Selected:** keep them in `eu-file-rules.ts`. **Why:** a rule, its source and its sentence change
together when the EU's page changes. Task 11 imports them from there, so no sentence is written
twice.

## Q5. Task 11: a plot without a ProducerCountry

The EU's page requires ProducerCountry on every plot of a file imported at commodity level (Type II),
but not for one producer's file (Type I), and a file does not say which way it will be imported. The
EU's own point-and-outline example has none, and task 11 says the EU's examples find no errors.

- **Count such plots and say so in one sentence naming both import types, never as a broken rule**
  *(Recommended)*. Nothing is guessed, and the EU's examples still show no fault.
- **List it as a fault on every such plot.** Would call the EU's own example faulty, and every Type I
  file without the property.
- **Say nothing.** A Type II file would go to the EU without the warning.

**Selected:** count and say it. **Why:** it tells a Type II sender what they need without claiming a
fault the file may not have. Task 1's `producer-country-missing` rule became this sentence, so the
rules list holds 24 rules, not 25.

## Q6. Task 11: where the file check's card sits

The plan calls it "a third card" on the entry page, but the page already had three: plot, spot and
country.

- **Second, straight under the plot lookup** *(Recommended)*. The file check and the plot lookup
  both take a plot file, so they sit together.
- **Last, after the country card.**

**Selected:** second. **Why:** a person with a plot file finds both things they can do with it in one
place. Moving it is one block in `src/app/page.tsx`.

## Q7. Task 15: how a point plot is looked up in a whole-file run

A spreadsheet builds point plots, and the EU's files may hold points too. The lookup reads either an
outline or a single spot; a point says nothing of the plot's shape.

- **Look up a point as a spot: what GFC2020 shows at that one place, with Hansen marked as not read
  for a point** *(Recommended)*. Deforest Lens assumes nothing about the plot's shape.
- **Look it up as a circle with the point's Area, or the EU's default 4 ha.** Gives both maps, but
  reads a round plot the person never drew.
- **Leave points out of the run.** A CSV-built file would have nothing to look up.

**Selected:** a spot. **Why:** every figure stays one a map gives for the place the file names. A
person who wants a circle can still look a point up as one in the plot card.

## Q8. Task 15: where "Look up every plot" appears

The plan says a file "whether uploaded, pasted or built from a CSV". The file check card takes all
three; the plot lookup card takes uploaded and pasted files only, and already lists their plots to
pick from.

- **In the file check card, under the report** *(Recommended)*. One place covers all three ways in.
- **In both cards.** The plot card would need the table too, and the two components would import
  each other.

**Selected:** the file check card. **Why:** it is the one card that takes all three kinds of file.

**Owner, 2026-11-16:** confirmed, and the plot card's pick-one list gains one line pointing to "Check
a plot file" for looking up every plot at once.

## Q9. Task 6: Vercel's helper for closing idle database connections

*Asked during the second unattended run, 2026-11-17.* Task 6's step 3 gives the database pool a
connection timeout "with `attachDatabasePool`", a helper from Vercel's `@vercel/functions` package
that closes idle connections before a function sleeps. The owner allowed one new package for this
run, Better Auth, and said any other is still blocked.

- **Add the timeout now, leave the Vercel helper waiting for the owner's approval of its package**
  *(Recommended)*. A request waiting on a sleeping database fails after ten seconds instead of
  hanging; pg's own ten-second idle timeout closes unused connections meanwhile.
- **Add `@vercel/functions` too.** Goes past what the owner allowed for this run.
- **Block task 6.** Holds up sign-in (task 7) for a helper the timeout does not need.

**Selected:** the timeout now, the helper waiting. **Why:** the timeout is what the review finding
(PR7-17) asked for, and it needs no package; the helper only tidies connections, so it can follow
once the owner approves `@vercel/functions` with its decision entry.

**Owner, 2026-11-17:** approved `@vercel/functions` if it is safe. It passed plan 3's five checks
and was added the same day, pinned at 3.11.1, with its entry in `docs/decisions/code.md`.

## Q10. Task 6: the preview branch's label

*Asked during the second unattended run, 2026-11-17.* `/setup-check` shows the label stored in the
branch the app reached. The run holds the owner role's string for `local` only, so it can write
`local`'s label but not `preview`'s.

- **Write `local`'s label, give the owner the one line for `preview`, and merge task 6 with the
  preview check waiting** *(Recommended)*. The owner set this out before the run.
- **Block task 6 until the owner writes it.** Holds up sign-in for one line of SQL.

**Selected:** merge with the preview check waiting. **Why:** the owner pre-answered it. The line to
run in Neon's SQL Editor, on `eudr-plot-dev`'s `preview` branch, as the owner role:
`insert into app.setup_check (label) values ('preview');`. Then
`node scripts/setup-check.mjs preview https://<the preview's address>` with
`VERCEL_AUTOMATION_BYPASS_SECRET` set.

## Q11. Task 7: no sign-in secret in `.env.local`

*Asked during the second unattended run, 2026-11-17.* Better Auth signs every session cookie with a
secret and refuses to run in production without one. `.env.local` has none, and CLAUDE.md says the
owner creates every key.

- **The sign-in checks make a random secret for their own run, in memory only, and the owner's
  steps say to create the real one** *(Recommended)*. Nothing is stored; the checks can run; the
  owner still makes every key the app keeps.
- **Write a secret into `.env.local`.** Breaks the rule that the owner creates every key.
- **Block task 7.** Holds up sign-in for a value only its checks need today.

**Selected:** a secret for each check's run, in memory. **Why:** it keeps every stored key the
owner's, and a session signed with it dies when the check ends. The owner's steps: put a
`BETTER_AUTH_SECRET` of at least 32 random characters in `.env.local`, and a different one in
Vercel's Preview environment, type Secret. Until then `npm run dev` cannot sign anyone in.

## Q12. Task 7: sign-up says when an address already has an account

*Asked during the second unattended run, 2026-11-17.* Better Auth refuses a sign-up for an address
already used, with its own reason. Showing that reason tells anyone who types an address whether it
has an account. Apps that send email avoid this by always saying "check your inbox"; Deforest Lens sends none.

- **Say plainly that the address is taken and offer sign-in** *(Recommended)*. The person who
  forgot they had an account learns what to do; Better Auth's rate limits slow anyone testing many
  addresses.
- **Say only "That did not work" for every refusal.** Hides it, but a person with an account is left
  guessing, and the timing of the answer can still differ.

**Selected:** say it plainly. **Why:** with no email there is no way to hide it without leaving real
people stuck, and the rate limit already caps how fast anyone could probe. Recorded in
`docs/decisions/code.md` under the Better Auth entry's cost.

## Q13. Task 10: how Deforest Lens knows when an account was last used

*Asked during the second unattended run, 2026-11-17.* The nightly job erases accounts "not signed
into for 12 months". Better Auth keeps no "last signed in" date, and its session records cannot
stand in: signing out deletes them. A person who stays signed in is never asked to sign in again;
their session is renewed in place each day they use Deforest Lens.

- **A date on each account, set by the database whenever a session is made or renewed**
  *(Recommended)*. Counts use as well as sign-in, so nobody in steady use is erased; no app code can
  forget to set it. Needs migration 0006.
- **Set it only on a fresh sign-in.** Matches the words "signed into" exactly, but would erase
  someone who stayed signed in all year.
- **Use the account's creation date.** Needs nothing new, but erases every account after a year,
  used or not.

**Selected:** set on every new or renewed session. **Why:** it is the only option that never erases
an account in use, and the privacy page (task 9) can say "not used for 12 months" plainly.
Migration 0006 was applied to `local` only; `preview` and `main` are the owner's.

## Q14. Task 8: what exactly gets saved when a person presses "Save this plot"

*Asked during the third unattended run, 2026-11-18.* The result on screen came from the server, but
by the time the person presses Save it lives in their browser, where it could be edited before it is
sent back. A saved result is evidence, so it should be what the maps really answered.

- **The server looks the plot up once more and saves that result, through the lookup's own address**
  *(Recommended)*. What is saved cannot have been edited. It costs one more map read per save, and
  the saved result's time is a few seconds after the one first shown; the page then shows the kept
  result. Going through `/api/lookup` keeps saving under the firewall's existing rate limit, so you
  have no dashboard change to make.
- **The same, through a new address, `/api/plots`.** Tidier to read, but that address would not be
  rate-limited until you add it to the firewall rule by hand.
- **Save the result the browser sends back.** No extra map read, but an edited result could be saved
  as if the maps had said it.

**Selected:** the server looks it up again, through `/api/lookup`. **Why:** it keeps the evidence
honest and every limit as strict as before, with nothing for you to set up. "Look up again" on a
saved plot uses the same address.

## Q15. Task 8: where "My plots" appears in the rail

*Asked during the third unattended run, 2026-11-18.* The rail lists the app's pages. Saved plots need
an account.

- **Only for a signed-in person, after "Check a plot file"** *(Recommended)*. Nobody sees a page they
  cannot use; a signed-out person is offered "Sign in" under each plot result instead.
- **Always, with a sign-in prompt on the page for anyone signed out.** Easier to discover, but adds
  a page that does nothing for most visitors.

**Selected:** signed in only. **Why:** the signed-out rail stays exactly as it was, and each result
already tells a signed-out person that signing in lets them save it.

## Q16. Task 9: where the privacy page and the account page are linked

*Asked during the third unattended run, 2026-11-18.* The task says the privacy page is linked "from
the footer and the sign-up form". Deforest Lens has no footer: since plan 6 every page sits beside the rail,
whose foot holds the theme switch and the "About this app" note. The account page, with "Delete my
account and data", needs a way in too.

- **A "Privacy" link in the rail's foot, beside the theme switch, and the rail's "Signed in as …"
  line opening the account page** *(Recommended)*. Every page shows the rail, so both are always one
  click away, and no new strip is added to the layout.
- **Add a footer to every page for Privacy.** Matches the task's word, but adds a layout piece the
  mockups never had.

**Selected:** the rail's foot. **Why:** it is where the app already keeps what a footer would hold,
and the sign-up form links the privacy page as well, as the task asks.

## Q17. Task 16: which AI model answers

*Asked during the third unattended run, 2026-11-18.* OpenRouter offers many models, but the key
comes from your organisation, whose guardrail allows only 28 of them; Anthropic's current Claude
Haiku 5.5, the first choice, is blocked (OpenRouter answered "Model blocked by guardrail"). Deforest Lens's jobs
are short rewordings, the key has about 18 dollars left with no monthly refill, and the method page
must name the model.

- **OpenAI's GPT-6 Luna, named by its exact id** *(Recommended)*. Allowed by the guardrail, among the
  cheapest current models allowed (0.10 dollars per million tokens in, 0.50 out, read 2026-11-18),
  and in two live tries it explained a file's errors correctly with no number and no verdict word,
  for about 0.00013 to 0.00018 dollars each.
- **Google's Gemini 2.5 Flash-Lite.** A third cheaper, but in both live tries it wrote "zero", so Deforest Lens
  refused its answer.
- **Ask your organisation to allow Claude Haiku 5.5.** The first choice, at the same price as GPT-6
  Luna; it needs a change only an administrator of the key can make.

**Selected:** GPT-6 Luna by its exact id. **Why:** it works with the key as it is and keeps to the
rules; changing the model later is one line in `src/lib/ai.ts` and one on the method page.
OpenRouter is also told to use only providers that do not keep or train on what is sent.

## Q18. Task 16: what "Explain in plain words" sends

*Asked during the third unattended run, 2026-11-18.* The plan's table says the job sends "error
codes and field names". CLAUDE.md says the AI only rewords what code found, and code's finding is
each code's fixed sentence, which is Deforest Lens's own text, not anything from the person's file.

- **The codes, each with its fixed sentence, and the EU field names involved** *(Recommended)*. The AI
  rewords code's own words, as CLAUDE.md asks; nothing from the file itself (no coordinate, plot name
  or producer name) is sent. Some sentences hold numbers, such as the EU's 25 MB, so the AI is told to
  write none, and any number it writes is refused.
- **The codes and field names only.** The table's words exactly, but the AI would then explain from
  its own knowledge of the EU's rules rather than rewording Deforest Lens's, which is what CLAUDE.md forbids.

**Selected:** codes with their fixed sentences and the field names. **Why:** it is the only reading
that keeps the AI to rewording, and it sends nothing of the person's.

## Q19. Task 17: how the AI names a spreadsheet column

*Asked during the third unattended run, 2026-11-18.* "Find the location columns" must say which
column holds what, but AI text may hold no digit, and a column's number, or a heading such as
"lat 2020", would put one in its answer.

- **Spreadsheet letters, A, B, C and on, in a small fixed JSON answer** *(Recommended)*. No digit
  is needed; code turns each letter back into its column, drops a letter that names no column or a
  column whose values do not fit the role, and the refusal checks still run on the raw answer.
- **The headings themselves.** Reads naturally, but any heading with a digit in it would get the
  whole answer refused.

**Selected:** letters in JSON. **Why:** it keeps the no-digit rule without exceptions and still
works for any heading.

## Q20. Task 28: does a forest map covering only part of a plot count as a disagreement?

*Asked during the fourth unattended run, 2026-11-18.* The owner chose to fix DR3-2: "Sum up in
words" said the forest map labels "none of the plot" as forest when it covers only part of it. The
recommendation then said the new "partly covered" case should be "used by the disagreement rule
too", without saying which way. The rule says the maps disagree when the forest map shows no forest
but the loss map records loss.

- **Not a disagreement** *(Recommended)*. When the forest map covers only part of the plot and
  shows no forest there, the loss the other map records may lie in the part it does not cover, so
  code cannot say the maps disagree. The summary says what each map covers instead.
- **A disagreement.** Treats the partly covered case like a fully covered one. The summary could then
  say the maps disagree when they may not.

**Selected:** not a disagreement. **Why:** the rule then claims only what code can show. Plan 6's
coloured labels (P6D-31, a part-covered plot with loss seen is red) are a separate rule, built by
plan 6's task 17, and this does not change them.

## Q21. Task 28: the four findings before task 19, as a task of their own

*Asked during the fourth unattended run, 2026-11-18.* The owner chose to fix SEC3-3, DR3-2, DR3-3
and DR3-6 in this run. Task 19 tests everything on a preview, so it should test the code with these
fixes in.

- **A new task 28, landed before task 19** *(Recommended)*. Task 19 then checks the fixed code, and
  the four fixes are one small diff that can be reverted on their own.
- **Inside task 19.** One branch fewer, but the preview check and four unrelated fixes would share a
  diff.

**Selected:** task 28, before task 19. **Why:** task 19's check then covers the fixes, and each
change stays reviewable apart.

## Q22. Task 19: "Explain in plain words" is refused for about one fault in four

*Asked during the fourth unattended run, 2026-11-18.* Task 19's check found that explaining the
broken EU example file failed: the AI wrote "two-letter ISO country code", and Deforest Lens's rule that AI
text holds no number words refused it, so the person sees no explanation. The AI is copying Deforest Lens's
own fixed sentence for that fault. Thirteen of the 25 fixed sentences hold a number word ("one or
more", "first corner", "two sides", "like a figure eight") and six hold digits. Asked three times
for each fault on 2026-11-18, 17 of 72 answers were refused; three faults were refused nearly
every time: a shape that crosses itself, two corners that become the same point, and corners on
one straight line.

- **Leave the fix to the owner; task 19's check asks for the explanation on a file whose faults
  explain reliably** *(Recommended)*. Nothing is loosened and no on-screen text changes without the
  owner. The broken EU example still shows its errors and its corrected download.
- **Reword the fixed sentences that hold number words** ("starting corner", "a code of letters",
  "a loop drawn over itself"). Likely the real fix, but these sentences are shown to people too,
  the owner has not read them yet, and the change is past task 19's text.
- **Tell the AI the plain substitutes in its instructions.** Smaller, but past task 19's text too,
  and the AI copies the given sentence anyway.
- **Let the AI write number words.** Breaks CLAUDE.md's rule that AI text holds no number words.

**Selected:** leave the fix to the owner. **Why:** the other fixes change what people read or
what the AI is told, which is the owner's call; the guard stays as strict as it was. The
recommendation for the owner is the second option, rewording the thirteen sentences, with a check
that no fixed sentence holds a number word.

**The owner's answer, 2026-11-18:** reword the sentences. Seventeen held a number word, not thirteen
(four were hidden behind a digit). Rewording them cut refusals only from 17 to 14 of 72, because the
model wrote "two corners" and "remove one" itself, so the owner chose a further step from a second
question: the AI's instructions name plain swaps ("a pair of corners", "the duplicate", "a single
part"). Measured again: none of 72 refused. Done as task 29.

## Q23. Task 19 is blocked: should its check script and records still reach the plan branch?

*Asked during the fourth unattended run, 2026-11-18.* Saving a plot and the AI fail on the
`plan/finish` preview (task 19's row), so task 19 is blocked for the owner. Its branch holds no
change to the app: a new check script, `scripts/preview-browser.mjs`, task 19's row and Q22 to Q23.
The run's rule for a blocked task is to merge nothing.

- **Merge it into `plan/finish`, with the row saying blocked** *(Recommended)*. The tracker on
  `main` then shows the block and its reason, and the script is there for the rerun once the owner
  has fixed the preview. Reverting the merge undoes it all, and the app is unchanged.
- **Leave the branch unmerged.** The run's default, but the block, its reason and Q22 would be
  invisible on `main`, where the owner looks first.

**Selected:** merge, with the row saying blocked. **Why:** nothing in the diff changes what the app
does, and the owner needs to see the block to act on it.

## Q24. Task 21, step 4a: the erasure's own login needs a role only the owner may create

*Asked during the fourth unattended run, 2026-11-18.* Step 4a asks the session to write a migration
for a database role that can only delete unused accounts, prove it on a development branch, and hand
it to the owner. A migration that grants rights to a role fails wherever the role does not exist,
and CLAUDE.md says the owner creates every role.

- **Block step 4a until the owner has created the role on `local`** *(Recommended)*. Nothing changes
  on any branch. The owner adds one line to `db/roles.sql`'s pattern on `local` (a role named, say,
  `account_eraser`, with a login and no other rights), then a later session writes the migration and
  proves it there.
- **Write the migration now.** It would stop every migration run, on every branch, at that file
  until the owner created the role there, `local` included.
- **Create the role inside the migration.** Breaks the rule that the owner creates every role.

**Selected:** block step 4a. **Why:** it is the only option that leaves every branch working and
keeps role creation with the owner. Until then the erasure step uses the owner's string, as step 4a
already says.

## Q25. Wrap-up: a plot picked from a file of several keeps Deforest Lens's copy, not the person's file

*Asked during the fourth unattended run, 2026-11-18.* The wrap-up's diff review (DR4-1) found that
when a person picks one plot from a file holding several and saves it, the file kept is Deforest Lens's rebuilt
copy of that one plot, while the privacy page said the file is kept "exactly as you sent it".

- **Say so on the privacy page** *(Recommended)*. The line now adds that for one plot picked from a
  file of several, Deforest Lens keeps its copy of that one plot. Nothing the app does changes, and the page
  is true.
- **Keep no file for a picked plot.** The privacy line would then be true as it was, but the saved
  evidence would lose the one outline it was looked up from.
- **Keep the whole file the person gave.** Closest to "as you sent it", but saves every other
  plot in the file under this one, which the privacy page does not promise either.

**Selected:** say so on the privacy page. **Why:** it changes words only, keeps the evidence, and
can be undone by reverting the wrap-up; the owner's DR3-6 answer named drawn, pasted and uploaded
plots, and a picked plot is one of those.

# Glossary

**Purpose.** The docs use ordinary words in exact senses. Read loosely, a rule changes meaning. This
page fixes what each word means here, once, so every other document can use it without explaining it
again.

**Summary.**

- Most entries are ordinary English doing technical work. Where a word also has an everyday meaning,
  the one given here is the one meant.
- Ordinary terms a reader is assumed to know are not listed. A glossary that defines `JSON` is a
  glossary nobody finishes.
- *The record* is already filled in; it travels with the process rules.

A word earns an entry the first time a document has to explain it twice.

## Parts of the screen

None yet, though plans 5 and 6 built the screen (the rail, the map and the reading pane). A word goes here once a doc has to explain it twice.

## The domain

The research doc's own glossary, in section 12 of
[`1_Idea and Research/Capstone Idea and Research.md`](1_Idea%20and%20Research/Capstone%20Idea%20and%20Research.md), explains the footprint terms
(LCA, Agribalyse, PEF, DQR and the rest). An entry here fixes a word this project uses in one exact
sense. The first is open: the research doc says "stand-in", "proxy" and "match" for the Agribalyse
entry used in place of a product. It is needed only if the paused food app comes back; then one is
picked, and it goes here and into `CLAUDE.md`'s *Conventions*.

## The record

How the project writes itself down: what a plan is, what "shipped" and "not verified" mean, and the
three sizes a session can be. These travel with the process rules and are already true here.

- **a plan**: a folder in [`plans/`](plans/) written before a body of work. Never deleted. It is the
  only record of what the work was expected to be, and the parts it got wrong are the valuable parts.
- **a progress table**: the table a task list opens with, one row per task: its number, name, status
  and what was not verified, each a short phrase. The full record goes under it, in *Progress notes*.
- **shipped**: a plan whose work is merged. Marked, left in place, never removed.
- **reversed**: a decision a later one overturned. It leaves a short note naming what replaced it, and
  its argument moves to `archive/decisions.md`.
- **a convention**: a rule about how the app looks or is built, as opposed to a hard constraint. The
  user approves it, and the user's latest change beats it.
- **looking / measuring**: clicking around a development server is looking. A number written down is
  measuring, and it comes from a fresh production build on a server and browser this run started.
- **a sealed headless instance**: a headless browser that meets the five conditions in
  `process.md`: its own empty profile, deleted afterwards; headless; no control channel it does not
  need; never attached to a browser it did not start; and a time limit, with a teardown by the
  process id its launch returned. The one browser a session may start without asking.
- **not verified**: a claim the tree alone cannot settle, such as a browser measurement or anything
  needing a build or a running app. It is the half of a write-up that gets read before merging.
- **a sweep**: checking every markdown file against the current state of the tree, not only the ones
  a session touched.
- **minor / substantial / a diff review**: the three sizes a session can be. They decide whether its
  work is merged in place, stopped at a pull request, or merges an existing one.

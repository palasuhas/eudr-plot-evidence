# docs

**Purpose.** A question about this project should take one hop to answer: what the rules are, why a
thing is built the way it is, what a body of work was meant to be, or where a number comes from.
This page is that hop, grouped by the question you are asking.

**Summary.**

- **Start with [`status.md`](status.md)**: the live commit, what is open, and what is not verified.
- The rules are in [`../CLAUDE.md`](../CLAUDE.md). The reason for each is in [`decisions/`](decisions/README.md).
- Anything under `archive/` is the record, not the current rule.
- Headings in `decisions/` are link targets for code comments, so rename one only on purpose.

## "What is this project?"

The idea came first and was researched before any code, so these are the place to start. Each
numbered folder has a README saying what every file in it holds.

| | |
|---|---|
| [`1_Idea and Research/`](1_Idea%20and%20Research/README.md) | The footprint hotspot finder and the research behind it. Start with `Capstone Idea and Research.md`. The ideas it beat, every eco-score source link, the documents other people wrote, and the script that rebuilds a doc's PDF sit beside it. |
| [`2_Suhas's Briefs/`](2_Suhas's%20Briefs/README.md) | The owner's briefs, word for word. They are the owner's own writing: read, never edited. |
| [`3_Course Brief/`](3_Course%20Brief/README.md) | Turing College's capstone brief, as a handbook and a deck in light and dark. |
| [`4_Tool Guides/`](4_Tool%20Guides/README.md) | Guides to free tools and libraries and their licences, each a dated snapshot. |

**How the folders are named.** The folders made for this project's own material are numbered by
importance, and their subfolders are lettered `A_`, `B_`… when they form no sequence. Words are
separated by spaces, and a name says what the folder holds in four or five words at most. These
names follow naming rules the owner set on 2026-11-06. The kit's folders
(`decisions/`, `plans/`, `reference/`, `screenshots/` and `archive/`) keep their names for now, as
Suhas decided the same day.

## "What am I allowed to do?"

The rules and their reasons are kept apart, so the rules stay short enough to read every session.

| | |
|---|---|
| [`../CLAUDE.md`](../CLAUDE.md) | The rules, stated as rules. No reasoning, no exceptions buried in prose. |
| [`decisions/`](decisions/) | Why each rule exists: the decision, the reason, and what it cost. One file per topic, [indexed here](decisions/README.md). |
| [`glossary.md`](glossary.md) | The words this project uses in a particular way. |

## "Why is this built this way?"

Every choice with a cost has a decisions entry. The files in [`decisions/`](decisions/), one row per file, described in this project's own words.

| Looking for | File |
|---|---|
| How sessions work, what gets written down, what is never touched | [`decisions/process.md`](decisions/process.md) |
| What the code may look like, and how a check proves anything | [`decisions/code.md`](decisions/code.md) |
| How the app's parts fit together, in diagrams | [`architecture.md`](architecture.md), drawn from plan 2, checked against the built code, and redrawn on 2026-11-17 for the three pages and file upload, and on 2026-11-18 for accounts, the database and sign-in (plan 4, task 22) |
| What a coding agent can reach, and what stops it | [`agent-access.md`](agent-access.md), checked on `main` on 2026-11-18 and again after launch on 2026-11-19 |
| Both of the above as one picture page, for a non-technical reader | [`inside-deforest-lens.html`](inside-deforest-lens.html), a copy of the private [Inside Deforest Lens](https://claude.ai/artifact/8nDM9cJgViJFqu7XBVPW9Q) page, redrawn on 2026-11-18 as a house, a key rack and a fence game, and brought up to the live app for any non-technical audience on 2026-11-19; open it in a browser |
| Where this project changed the kit's rules, and why | [`archive/claude-context-kit-2026-11-02/installation.md`](archive/claude-context-kit-2026-11-02/installation.md) |

## "What was this work supposed to be?"

| | |
|---|---|
| [`plans/`](plans/) | One body of work per plan, written before it was built, each in a folder of its own: the plan, its `-tasks.md` task list, and a `questions.md` if building it raised any. Indexed in [`plans/README.md`](plans/README.md). **A plan is never deleted.** |

## "What happened before?"

| | |
|---|---|
| [`archive/claude-context-kit-2026-11-02/`](archive/claude-context-kit-2026-11-02/README.md) | Where this setup came from: the kit's README and transfer prompt, and the record of how it was installed here. |

Past sessions move to `archive/status.md`, and reversed decisions to `archive/decisions.md`, once
there are any. **Nothing in `archive/` is current**, except where `CLAUDE.md` cites the install
record for a rule. Read it for the argument, not for the rule.

## "What does it actually look like?"

| | |
|---|---|
| [Product design system](brand/final-brand-kit/design-system/index.html) · [Approved logo guide](brand/final-brand-kit/index.html) · [Download the kit](brand/final-brand-kit.zip) | Deforest Lens uses Pine & rose in light mode and Night moss in dark mode. Both marks have a lower-left glow and a transparent parcel cutout. |
| [Brand design archive](archive/brand/) | Earlier logo studies, naming and design prompts, comparison boards, and superseded kits. |
| [`screenshots/`](screenshots/README.md) | The app as built, one folder per body of work. The design is judged against these, not against the mockups. None here yet: each plan files its own, such as [`plans/6-redesign/screenshots/`](plans/6-redesign/screenshots/). |

## "Where does this number come from?"

| | |
|---|---|
| [`evaluation.md`](evaluation.md) | Ten known plots on the live site against the JRC and Hansen maps' own layers, the EU's example files, each AI job three times, row security and delete my data (plan 4, task 24, 2026-11-19). |
| [`reference/theme-light.md`](reference/theme-light.md), [`reference/theme-dark.md`](reference/theme-dark.md) | Two real applications sampled pixel by pixel, and the rules that fall out. Source material about other apps; it makes no claim about this one. |
| [`reference/type-and-space.md`](reference/type-and-space.md) | Four shipped design systems read out of the live DOM: type scale, leading, tracking, control height, spacing. Same disclaimer. |
| [`reference/UI_LIBRARIES_AND_REDESIGN_RESEARCH_V2.md`](reference/UI_LIBRARIES_AND_REDESIGN_RESEARCH_V2.md) | Free UI libraries judged for another of the owner's apps, 2026-11-13, added by the owner as source material. Re-judged for this app in [`plans/5-interface/libraries.md`](plans/5-interface/libraries.md). Its companion PDF is in [`4_Tool Guides/`](4_Tool%20Guides/README.md). |
| [`reference/nextjs.md`](reference/nextjs.md) | The pinned index of the Next.js 16.4.6 docs bundled with the installed package, naming the page for each topic. Rebuilt when `next` is upgraded. |

---

## Two rules about this folder

The user's own writing and the headings here are both easy to damage and hard to put back.

**A document that is the user's own writing is read in a sweep like any other, and written to in
none.** `CLAUDE.md` names it by its path, so there is no guessing which file that is.
→ [`decisions/process.md#the-users-own-writing-is-off-limits`](decisions/process.md#the-users-own-writing-is-off-limits)

**Headings are load-bearing.** Code comments point into `decisions/` by heading name. Rewrite a body
freely; rename a heading only on purpose. `npm test` runs `scripts/links.test.mjs`, which fails on any
pointer that resolves to no heading.

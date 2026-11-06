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

The idea came first and was researched before any code, so these are the place to start.

| | |
|---|---|
| [`research/Capstone Idea and Research.md`](research/Capstone%20Idea%20and%20Research.md) | The footprint hotspot finder: what it does and for whom, the law, the open data, the competitors, how it works, and its sources. Its PDF is rebuilt from it. It is a dated record: it still says Supabase, which Neon replaced on 2026-11-05. |
| [`research/Capstone Ideas.md`](research/Capstone%20Ideas.md) | The capstone ideas ranked against the course brief, and why this one was chosen on 2026-11-05. |
| [`research/eco-score-sources.md`](research/eco-score-sources.md) | Every source link behind the eco-score research, from two research files, in one list. |
| `research/source-documents/` | Documents other people wrote that the research drew on: the Siemens x Quantis x BCG report and its summary deck, a manual on eco-score product information, and a Utopia article on Lidl's eco-score. |
| [`briefs/`](briefs/) | The owner's briefs, word for word. They are the owner's own writing: read, never edited. |
| `course-brief/` | Turing College's capstone brief, as a handbook and a deck in light and dark. |
| `tools/build_pdf.py` | Rebuilds a doc's PDF from its Markdown. |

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
| [`screenshots/`](screenshots/README.md) | The app as built, one folder per body of work. The design is judged against these, not against the mockups. None yet. |

## "Where does this number come from?"

| | |
|---|---|
| [`reference/theme-light.md`](reference/theme-light.md), [`reference/theme-dark.md`](reference/theme-dark.md) | Two real applications sampled pixel by pixel, and the rules that fall out. Source material about other apps; it makes no claim about this one. |
| [`reference/type-and-space.md`](reference/type-and-space.md) | Four shipped design systems read out of the live DOM: type scale, leading, tracking, control height, spacing. Same disclaimer. |
| [`reference/nextjs.md`](reference/nextjs.md) | The pinned index of the Next.js 16.4.3 docs bundled with the installed package, naming the page for each topic. Rebuilt when `next` is upgraded. |

---

## Two rules about this folder

The user's own writing and the headings here are both easy to damage and hard to put back.

**A document that is the user's own writing is read in a sweep like any other, and written to in
none.** `CLAUDE.md` names it by its path, so there is no guessing which file that is.
→ [`decisions/process.md#the-users-own-writing-is-off-limits`](decisions/process.md#the-users-own-writing-is-off-limits)

**Headings are load-bearing.** Code comments point into `decisions/` by heading name. Rewrite a body
freely; rename a heading only on purpose. `npm test` runs `scripts/links.test.mjs`, which fails on any
pointer that resolves to no heading.

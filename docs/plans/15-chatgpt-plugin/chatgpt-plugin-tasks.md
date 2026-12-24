# Plan 15: country facts inside ChatGPT, tasks

*Written 2026-12-24. Plan: [chatgpt-plugin.md](chatgpt-plugin.md). The argument for every choice below is there.*

**Purpose.** Turn the plan into ten tasks, each checkable on its own, that end with a published
country plugin or a recorded reason for stopping.

**Summary.** **Parked by the owner on 2026-12-24**, with nothing started, until OpenAI's features are
available in the EU: [when to review it](chatgpt-plugin.md#when-to-review-this-plan). On reopening, task 1, the owner's answer on the exception, blocks everything that
is built. Five tasks are the owner's, in whole or in part: 1, 2, 8, 9 and 10.

**Branches.** `plan/chatgpt-plugin` off `main`. Each task is `task/chatgpt-plugin/<n>-<slug>` off the
plan branch, in a worktree of its own, merged back when its done line is true; the `sp-land-a-task`
skill lands each. Merge `main` into the plan branch at the start of each task.

## Progress

| # | Task | Status | Not verified |
| --- | --- | --- | --- |
| 1 | Approve the exception | parked | — |
| 2 | Check the OpenAI account | parked | — |
| 3 | The answer ChatGPT receives | blocked by 1 | — |
| 4 | The address ChatGPT calls | blocked by 3 | — |
| 5 | The card | blocked by 4 | — |
| 6 | Privacy, terms and support pages | blocked by 1 | — |
| 7 | Review and merge, switched off | blocked by 2, 4, 5, 6 | — |
| 8 | Open the firewall and switch it on | blocked by 7 | — |
| 9 | The trial | blocked by 8 | — |
| 10 | Submit to OpenAI | blocked by 9 | — |

## Progress notes

None yet.

## Tasks

### 1. Approve the exception

**This one is the owner's.** The owner accepts, changes or refuses the text in
[the exception to approve](chatgpt-plugin.md#the-exception-to-approve). A session then writes the
approved text down.

**Done when** the approved wording, dated, is in `AGENTS.md` under *Correctness*; an entry in
`docs/decisions/code.md` gives its reason and its cost; and `npm test`'s link check passes. If the
answer is no, this plan and its row in the plans index say so, and nothing else is done.

**Blocked by** nothing.

### 2. Check the OpenAI account

**This one is the owner's**, walked through one small chunk at a time. It needs no code. It finds out
early whether a private trial is possible and whether the owner can publish.

**Done when** these are written down, each with the date seen:

- whether the owner's ChatGPT account offers "Add custom MCP server", and which plan it is on;
- whether OpenAI's developer dashboard lets the owner verify their identity, and whether it asks for money;
- that the OpenAI project used has global, not EU, data residency, since OpenAI refuses the latter;
- whether OpenAI's current pages, or its support, say published plugins work in Germany.

If Germany is excluded, the plan stops here for the owner to decide.

**Blocked by** nothing.

### 3. The answer ChatGPT receives

A server-only function that turns `lookupCountry`'s answer into the tool's facts and sentences,
reusing the site's own wording in `src/lib/wording.ts`.

**Done when** a check in `scripts/*.test.mjs` shows all of these:

- for every country in the data file, each figure and class equals `lookupCountry`'s, and any total equals a separate sum in the check;
- every figure sits beside its dataset, unit, version and link, and the answer says "Background for the country";
- a missing dataset says "Not available", beside a country that has it;
- "Congo" alone asks which one, beside "Republic of the Congo" and "DRC" answering;
- an unknown name is refused, beside a known one answering;
- no sentence of ours holds "compliant" or "deforestation-free", or calls a country low risk without naming the regulation in the same sentence.

**Blocked by** 1.

### 4. The address ChatGPT calls

The route `/api/mcp`, with one read-only tool and no sign-in. A setting, off unless set, controls it.
The package is chosen as the plan says, with its decision entry.

**Done when**

- with the setting on, MCP's own test tool (MCP Inspector) lists one tool and gets Ghana's facts from a local production build; with it off, the same request gets 404;
- a check sends the messages an MCP client sends: the handshake, the tool list and a call;
- a request with a wrong shape or over the size limit is refused, beside a good one answering;
- a check proves the route's code imports nothing that reads the database, a session, a key or a plot;
- the three hints OpenAI requires on a tool (read-only, destructive, open-world) are set, with the reason for each;
- `docs/decisions/code.md` has an entry for the package, naming the version and what was rejected;
- lint, type check, `npm test` and the build pass.

**Blocked by** 3.

### 5. The card

**Done when**

- the card shows the facts from task 3, the background label, each source and a link to the country's page on `deforestlens.eu`;
- its declared policy allows no outside site, and it makes no network request;
- a country with a missing dataset shows "Not available", beside one with both;
- it reads well at phone and desktop width, in light and dark, in pictures the owner has approved;
- its text and colours pass the project's contrast check, and it works with a keyboard;
- every figure is also in the tool's text, so a person without the card loses nothing.

**Blocked by** 4.

### 6. Privacy, terms and support pages

OpenAI asks for four public addresses: website, support, privacy and terms. The site has a privacy
page and no terms page. The session drafts; the owner approves the words, since they speak for the
owner. The session is not a lawyer, and the draft says so to the owner.

**Done when** the privacy page says what the plugin receives, that Deforest Lens stores none of it,
and that the chat itself is OpenAI's; a terms page and a support address chosen by the owner are
reachable while signed out; and *Sources and method* says that ChatGPT's own words are not ours.

**Blocked by** 1.

### 7. Review and merge, switched off

**Done when** a diff review and a security review have run on the pull request in a fresh session;
each finding is fixed or has the owner's verdict; `docs/architecture.md` describes the address; and
the merged live site answers 404 at `/api/mcp`, seen in a browser.

**Blocked by** 2, 4, 5 and 6.

### 8. Open the firewall and switch it on

**This one is the owner's**, walked through one small chunk at a time. The session writes the check
script first.

1. Count the firewall rules in use. The free plan allows three.
2. Widen *Let health checks through* to include `/api/mcp` and `/.well-known/openai-apps-challenge`, by exact path.
3. Turn the setting on in Vercel's Production environment and redeploy.

**Done when** the script, run against the live site, gets Ghana's facts from `/api/mcp` with no
challenge; still meets a challenge on `/` and `/api/lookup`; and still gets 200 from `/api/health`.
Turning the setting off and redeploying has been shown once to stop the tool, and the minutes it took
are written down.

**Blocked by** 7.

### 9. The trial

The ten questions and the pass mark are written into this folder before the first answer is seen. The
owner asks them in ChatGPT, or in OpenAI's playground if task 2 found no private access.

**Done when** all thirty answers are saved with their date and the model's name; a script or a second
reader has compared every figure in them with the data file; each is marked for wrong figures,
missing dataset names and legal conclusions; and the owner has written go, try option B, or stop. On
stop, the setting is off and the plan is closed with the reason.

**Blocked by** 8.

### 10. Submit to OpenAI

**This one is the owner's.** It is public and under the owner's name. The session prepares the text,
the icon, the five positive and three negative test cases and a script for the demo video. It
presses nothing.

**Done when** OpenAI has proved the domain is ours; the owner has submitted and OpenAI has answered;
if accepted, one person who did not build it has got a country's facts in ChatGPT, in Germany; and
`docs/status.md` says what is live, how to switch it off, and that changing the tool's name,
description or inputs is checked by OpenAI again. If refused, OpenAI's reason is recorded and the
setting is off until the owner decides.

**Blocked by** 9.

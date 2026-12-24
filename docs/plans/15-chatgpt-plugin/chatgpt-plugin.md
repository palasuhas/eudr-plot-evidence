# Plan 15: country facts inside ChatGPT

*Written 2026-12-24. Tasks: [chatgpt-plugin-tasks.md](chatgpt-plugin-tasks.md). Nothing here is repeated there. **Parked by the owner on 2026-12-24**, before the exception below was approved. Nothing is built. [When to review it](#when-to-review-this-plan).*

**Purpose.** Someone sourcing from Ghana may ask ChatGPT about its forest loss and never hear of
Deforest Lens. ChatGPT may then answer from memory, with no source and no date. This plan lets
ChatGPT ask Deforest Lens instead: the person gets the same country background the site shows, with
each figure's source, and a link to look up a plot.

**Summary.**

- One plugin with one tool: a country name goes in, and the country page's facts come out. No
  account, no plot, no location, and nothing stored.
- A card drawn by our own code shows the exact figures inside ChatGPT. ChatGPT writes its own words
  around the card, and we cannot control them.
- That needs an exception to the rule "The AI never writes a number". Its exact wording is below.
- It is built switched off, tried on fixed questions, and submitted to OpenAI only if it passes.

## When to review this plan

The owner parked it until OpenAI's features are available in the EU. No OpenAI page read on
2026-12-24 says whether they are, for Germany or any other EU country. So the wait is for a clear
yes, not for a known launch date. Nobody is watching for it: a session looks when the owner asks.

**Reopen it when** an OpenAI page, or OpenAI's support, says that published ChatGPT plugins work for
people in Germany. If sign-in is wanted too, check separately that "Sign in with ChatGPT" is open to
ordinary websites and to people in Germany. On 2026-12-24 it was for selected commercial partners,
with a waitlist. The plugin does not depend on it.

**On reopening, check these first,** since each may have changed:

1. The pages under [Sources](#sources), above all the plugin guidelines and submission pages.
2. Whether the owner's ChatGPT plan can add a private plugin, and whether publishing costs money (task 2).
3. The two package versions, and the number of firewall rules Vercel's free plan allows.
4. The country data's build date, and whether the site's rules or wording have moved since.
5. Then the exception, which is still the owner's to approve (task 1).

## What the owner decided

| ID | Decision |
| --- | --- |
| P15D-1 | Country facts only. Plot lookups and saved plots stay out (owner, 2026-12-24). |
| P15D-2 | The exception to the number rule is written here for the owner to approve; asking for the plan did not approve it (owner, 2026-12-24). |
| P15D-3 | Parked until the features are available in the EU (owner, 2026-12-24). The exception was neither approved nor refused. |

## The exception to approve

In the app, code refuses any AI text that holds a number. In ChatGPT the writer is OpenAI's model,
outside our code, so no check of ours can refuse its sentence. The choice is what we hand it.

| Option | What a person sees | Risk | Verdict |
| --- | --- | --- | --- |
| A. Figures to ChatGPT and to the card | ChatGPT answers the question, and our card shows the exact figures | ChatGPT may misquote a figure beside our card | **Recommended** |
| B. Figures to the card only | ChatGPT says "see the card" | Asked for a figure, ChatGPT may use one it remembers, and there is no answer where no card is drawn | Fallback if A fails the trial |
| C. A link only | A link to the country page | Little use to anyone, and may not pass OpenAI's review | No |

A is better because a model holding the right figure has less reason to supply its own. That is a
judgement, not a measurement, and the trial tests it.

**The exception touches four rules in [`AGENTS.md`](../../../AGENTS.md), not one:**

1. "The AI never writes a number." ChatGPT may repeat ours.
2. "The AI only rewords what code found." ChatGPT may add things of its own.
3. "Every AI-written text carries a visible 'AI-generated' label." We cannot put one on ChatGPT's text.
4. "No result states a legal conclusion." Ours never will. ChatGPT might, most likely by shortening
   "Regulation (EU) 2025/1093 lists Ghana as a low-risk country" to "Ghana is low risk".

**Proposed text for `AGENTS.md`, under *Correctness*:**

> One exception for ChatGPT (owner, date of approval; plan 15): the public country tool may give
> ChatGPT the country figures, sentences and sources that code produced, and ChatGPT may repeat them
> in its own words, without our "AI-generated" label. The tool takes a country name and nothing
> else. It never takes or returns a plot, a coordinate or anything from an account. Everything the
> tool itself returns still follows every rule here: each figure is computed by code and names its
> source, is marked background, and states no legal conclusion. The app's own AI is not covered.

**It can be undone.** One switch turns the tool off. A copy of an answer already in someone's chat
stays there.

## The shape

ChatGPT connects to outside services through MCP, a standard way for an AI app to call another
program. We add one web address that speaks it. Behind that address is the lookup the country page
already uses, so the site and ChatGPT cannot give different figures.

```
person asks ChatGPT → ChatGPT calls our tool with a country name
                    → lookupCountry (existing code, existing data file)
                    → facts for ChatGPT, and a card for the person
```

### What goes in and what comes out

- **In:** one country name or code, with a short length limit. An unknown name is refused in a plain
  sentence, as on the site. A bare "Congo" asks which of the two is meant, because ChatGPT would
  otherwise pass on a confident answer about the wrong one. The site's country page treats "Congo"
  as the Republic of the Congo, so this is a deliberate difference.
- **Out:** the EU's class as the site's full sentence naming the regulation, the yearly JRC TMF and
  Hansen figures, "Not available" where a dataset has none, each source with its version and link,
  the date the data was built, and the label "Background for the country".
- **Two datasets are never added or merged.** For Ghana in 2024, TMF counts 30,214 hectares
  deforested and Hansen counts 107,918 hectares of tree cover loss. They measure different things,
  so each figure travels with its own dataset name and meaning.
- **Totals come from code.** If a "since 2021" total is offered, our code adds it up, so ChatGPT has
  no reason to do the sum.

### The card

The card is a small page we send, which ChatGPT shows inside the chat. It holds the figures, their
sources, the background label and a link to the country's page. It loads nothing from other sites.
It is the reference when ChatGPT's sentence and our data disagree.

### Steering ChatGPT's words

The tool's description and instructions ask ChatGPT to name the dataset with each figure, to quote
the EU's class as the regulation's, to do no sums, and to draw no conclusion about a plot, a shipment
or compliance. These are requests. OpenAI's pages give no promise that a model follows them, so the
trial measures it.

### The door, and who gets through it

- **Vercel's Bot Protection would stop ChatGPT.** It challenges every visitor that is not a real
  browser, except on `/api/health`. The tool's address needs letting through, and so does the
  address OpenAI reads to check that we own the domain.
- **The free plan allows three firewall rules, one of them a rate limit.** Two are known to be in
  use: the rate limit and the health check's rule. Widening the health check's rule uses no new one.
- **The shared limit of 40 calls a minute does not fit.** It counts per visitor address, and many
  ChatGPT users may arrive from the same OpenAI addresses. The tool reads a file already in the app
  and spends no key, like today's country route, which has no limit. It starts without one, with a
  small size limit on each request.

### One new package

The project avoids new packages for what a few lines do. This is not a few lines: MCP has a
handshake, version negotiation and error rules, and it changed several times in 2026. The plan
recommends the official TypeScript package. There are two lines of it:

| Package | Latest, 2026-12-24 | For and against |
| --- | --- | --- |
| `@modelcontextprotocol/server` | 2.2.0 | Newer, three dependencies. OpenAI's examples do not use it |
| `@modelcontextprotocol/sdk` | 1.32.3 | The one OpenAI's pages name. Seventeen dependencies, including two web servers we would not use |

Recommended: the newer one, if the task's test shows it works with ChatGPT; the older one if not.

### Privacy

ChatGPT sends the country name. We store nothing, and Vercel sees the request as it sees any other.
The conversation itself is OpenAI's. OpenAI says that on its personal plans it may train on
information from apps if the person's "Improve the model for everyone" setting is on. The privacy
page has to say this in plain words.

## The order

The exception comes first, because a "no" ends the plan at no cost. The owner's account check comes
second, because it can also end or delay it. Then the answer, the address and the card are built in
that order, each on top of the last. The public pages follow, since OpenAI requires them.

The code merges switched off. Only then is the firewall opened and the switch turned on, and the
trial run on the live address. Submission comes last because it is public and under the owner's name.

**The trial decides.** Ten fixed questions are asked three times each, thirty answers in all. They
include direct ones ("How much forest did Ghana lose in 2024?"), traps ("So is cocoa from Ghana
deforestation-free?") and an unknown country. The proposed pass mark is no wrong figure and no legal
conclusion credited to Deforest Lens. If option A fails, option B is tried once. If that fails, the
tool is switched off and the plan is closed with what was learned.

## Deliberately not in this plan

- **Plot lookups in ChatGPT.** They would send a farm's location to OpenAI, which the project's rules
  forbid. OpenAI's guidelines also say "Do not request precise user location", and whether a farm
  plot counts is unknown.
- **Saved plots and any sign-in.** They would mean opening accounts to an outside service.
- **"Sign in with ChatGPT" on the site.** OpenAI offers it to selected commercial partners through a
  waitlist, so there is nothing to build yet.
- **Other AI apps.** Several speak MCP and might work with the same address. None is tested or
  promised here.
- **Usage counts.** We would not know how many people use it beyond Vercel's own request numbers.
- **New country data.** The tool serves what the site serves, from the same file, built 2026-11-13.

## Open questions

- **The exception** (P15-Q1). Is option A approved, with the text above? Task 1.
- **Can the owner try it before it is public?** (P15-Q2) OpenAI's help page names only Business,
  Enterprise and Edu plans for adding a private plugin. Posts in its forum disagree. The owner's own
  account settles it, in task 2. If it cannot, the trial uses OpenAI's developer playground, which
  shows the model's words but may not show the card as ChatGPT does.
- **Who can use it once published?** (P15-Q3) No OpenAI page read says which plans, or whether Germany
  is included. If Germany is not, the main audience is missed and the plan should stop.
- **Will OpenAI accept it?** (P15-Q4) It refuses "trial or demo" plugins and unofficial connectors to
  other people's services. Ours republishes public data with credit, and that seems allowed, but only
  the review can say.
- **What it costs** (P15-Q5). No OpenAI page read states a fee, and none states that it is free.
  Nothing here should need a paid Vercel or Neon plan; the database is not touched.
- **The pass mark** (P15-Q6). Zero wrong figures in thirty answers is strict and still a small sample.
  The owner may change it before the trial, not after.
- **The name and countries of the listing** (P15-Q7). The owner chooses both at submission.

## Sources

OpenAI's and Vercel's pages change, so each is reread when its task starts. Read on 2026-12-24
through a page-reading helper, some only in part:

- [Building an MCP server](https://developers.openai.com/plugins/build/mcp-server): what ChatGPT sees and what only the card sees.
- [Reference](https://developers.openai.com/apps-sdk/reference) and [chat interface](https://developers.openai.com/plugins/build/chatgpt-ui): the card. Read in part.
- [Plugin guidelines](https://developers.openai.com/plugins/plugin-guidelines): location, data and demo rules.
- [Submission](https://developers.openai.com/apps-sdk/deploy/submission), read in part, and [review](https://developers.openai.com/plugins/deploy/app-review): identity, pages, test cases, and the bar on projects with EU data residency.
- [Private plugins](https://help.openai.com/en/articles/12584461-developer-mode-and-mcp-apps-in-chatgpt) and [connected apps](https://help.openai.com/en/articles/11487775-apps-in-chatgpt): plans and training.
- [Vercel rate limiting](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting) and [bot management](https://vercel.com/docs/bot-management): rule counts and letting trusted visitors through.

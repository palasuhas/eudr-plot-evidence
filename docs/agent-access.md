# What an AI agent can reach

**Purpose.** Claude Code and other coding agents work on this project from the owner's laptop. This
page shows, in pictures, what such an agent can see, what it can change, and what actually stops it
from doing something it should not. The owner can then decide which doors to lock, rather than
trusting that a rule written in a file will always be obeyed.

**Summary.**

- An agent runs as the owner on the owner's laptop. It can read and change any file the owner can,
  run any command, and use every tool the owner is already signed in to: GitHub, Vercel, Neon and
  git.
- Three kinds of fence hold it back. A **lock** is something the agent has no key for. A **gate** is
  the app asking, or checking, before an action. A **promise** is a rule in `CLAUDE.md` that the
  agent reads and follows. Only a lock still holds when an agent makes a mistake.
- Until launch the production database was behind a lock: no key to it sat on the laptop. Since
  2026-11-19 the `neon` tool is signed in as the owner and can see the production project, so that
  lock is open. Most other
  things the project rules forbid, such as committing code to `main` or deploying to production,
  are held back only by a gate and a promise.
- Checked on 2026-11-18 on `main`, and again on 2026-11-19 after launch. The section "What is not verified" says what was not.

## The picture: one laptop, many keys

This picture answers "what can the agent touch". Read it as a workshop. The agent stands in the
middle; each arrow is a key it holds, and the label says whose name the key is in. Green is a
service outside the laptop. The dashed grey box was a lock until 2026-11-19; its arrow says what
reaches it now.

```mermaid
---
config:
  theme: base
  themeVariables:
    fontFamily: ui-sans-serif, system-ui, Segoe UI, sans-serif
    fontSize: 14px
    lineColor: "#888780"
    edgeLabelBackground: "#FFFFFF"
  flowchart:
    curve: linear
    nodeSpacing: 30
    rankSpacing: 50
    wrappingWidth: 260
---
flowchart TB
    owner("Owner<br/>Picks the permission mode, answers prompts")

    subgraph laptop["The owner's laptop: the agent runs here, as the owner"]
        agent("Claude Code<br/>Reads, writes, runs commands")
        files("Project files<br/>Code, docs, tests, migrations")
        env(".env.local<br/>Every key the app uses locally")
        rules("CLAUDE.md and skills<br/>Rules the agent reads")
        browser("Browsers<br/>Built-in pane, Playwright")
    end

    github("GitHub repository<br/>Branches, pull requests, merges")
    vercel("Vercel project<br/>Deploys, settings, keys")
    neondev("Neon development project<br/>Branches local, main, preview; owner role")
    maps("Map and picture servers<br/>JRC, Hansen, Copernicus")
    neonprod("Neon production<br/>No connection string on the laptop")

    owner --> agent
    agent --> files
    agent --> env
    agent --> rules
    agent --> browser
    agent -- "gh, signed in" --> github
    agent -- "vercel CLI, signed in" --> vercel
    agent -- "keys in .env.local" --> neondev
    agent -- "keys in .env.local" --> maps
    agent -. "neon CLI, signed in since launch" .-> neonprod

    classDef person fill:#F1EFE8,stroke:#888780,color:#2C2C2A
    classDef own fill:#FFFFFF,stroke:#B4B2A9,color:#2C2C2A
    classDef used fill:#E1F5EE,stroke:#0F6E56,color:#085041
    classDef locked fill:#F1EFE8,stroke:#888780,color:#5F5E5A,stroke-dasharray: 5 4
    class owner person
    class agent,files,env,rules,browser own
    class github,vercel,neondev,maps used
    class neonprod locked
    style laptop fill:#EEEDFE,stroke:#534AB7,color:#3C3489
```

- **The agent is not a separate user.** It runs inside the owner's Windows account, so the laptop
  cannot tell its actions from the owner's. Whatever the owner's account can open, it can open.
- **`.env.local` is an ordinary file to it.** The file stays out of git, which keeps the keys off
  GitHub, but the agent can read it like any other. It holds the Copernicus key, the Vercel preview
  bypass secret and a Vercel token, the sign-in secret, the file-storage keys, an AI service key,
  the app's two development database logins and three development owner logins. It holds no
  production owner login (key names read on 2026-11-19, values not).
- **GitHub, Vercel and Neon are signed in already.** The `gh` tool is signed in as the owner, with admin
  rights on the repository (checked 2026-11-18; this page first said "a collaborator"), and the
  `vercel` tool as the owner too. Since launch the `neon` tool is signed in as the owner as well,
  and lists both Neon projects (2026-11-19). Anything those tools can do, the agent can do
  without a password.
- **The production database was the one real lock, and it is open today.** Its connection string
  is not on the laptop: it was pasted in once, for the launch migration, and deleted afterwards
  (owner, 2026-11-17; gone by 2026-11-19). But the signed-in `neon` tool sees the production
  project and has a command that prints a connection string. That command was not run against
  production. [Plan 7](plans/7-agent-fences/agent-fences-tasks.md)'s task 11 closes the lock again.

## What stops what

This section answers "if the agent tried this, what would stop it". The left column is an
operation; the right says which fence holds and how strong it is.

```mermaid
---
config:
  theme: base
  themeVariables:
    fontFamily: ui-sans-serif, system-ui, Segoe UI, sans-serif
    fontSize: 14px
    lineColor: "#888780"
  flowchart:
    curve: linear
    nodeSpacing: 30
    rankSpacing: 40
    wrappingWidth: 260
---
flowchart LR
    act("The agent decides<br/>to do something")
    promise("Promise<br/>Does a CLAUDE.md rule forbid it?")
    gate("Gate<br/>Does the permission mode ask or block?")
    lock("Lock<br/>Does it hold a key?")
    done("It happens")

    act --> promise --> gate --> lock --> done

    classDef soft fill:#FFFFFF,stroke:#B4B2A9,color:#2C2C2A
    classDef mid fill:#EEEDFE,stroke:#534AB7,color:#3C3489
    classDef hard fill:#E1F5EE,stroke:#0F6E56,color:#085041
    class act,done soft
    class promise soft
    class gate mid
    class lock hard
```

Each fence only stops what got past the one before. A promise fails when the agent misreads it or a
later instruction pulls the other way. A gate fails when the owner approves without reading, or
when an automatic mode lets the action through. A lock does not fail by mistake.

| Operation | What holds it back today |
|---|---|
| Read or change any project file | Nothing. This is its job. |
| Read the keys in `.env.local` | Promise only: keys stay out of the repo and browser code. |
| Write the owner's brief | Promise only: a hard constraint in `CLAUDE.md`. |
| Commit code to `main`, or push it | Promise and gate. GitHub does not protect `main`. |
| Merge a pull request | Promise and gate. `gh` is signed in. |
| Deploy to production, change Vercel keys or settings | Promise and gate. `vercel` is signed in. |
| Apply a migration to the development database | Allowed by the rules. The owner-role key is in `.env.local`. |
| Write to the production database | Promise and gate since 2026-11-19: the `neon` tool is signed in and lists the production project. A lock before that, and again after plan 7's task 11. |
| Create an account, project or key | Promise only. Some need a password the agent lacks. |
| Open or close a browser tab | Promise and gate. |

- **The gate is the permission mode the owner picks in the app.** In an asking mode, the app shows
  each command and waits. In auto mode, a checker reads each action and blocks the risky ones, but
  it judges, it does not know this project's rules.
- **No allow or deny list is set for this project.** `.claude/settings.local.json` holds only a
  plugin, and the owner's own `settings.json` lists no permissions. A deny list would turn some
  promises into gates that hold in every mode.

## Ways to tighten it

These are options, not changes made. Each turns a promise into a gate or a lock.
[Plan 7](plans/7-agent-fences/agent-fences.md) builds them; the owner approved it on 2026-11-18 and
nothing is started.

| Item | What's wrong | What to do |
|---|---|---|
| A1 `main` unprotected | GitHub accepts a code push straight to `main`. Only the rule stops it. | Turn on a GitHub rule that `main` takes changes only through pull requests. Recommended. |
| A2 Vercel signed in | The agent can deploy to production or change keys without asking anyone. | Add a deny rule for `vercel --prod`, `vercel env` and `vercel deploy` with production. Recommended. |
| A3 No deny list | Every rule depends on the agent reading and obeying it. | Add deny rules for reading `.env.local` and for `git push` to `main`. Recommended, owner's call. |
| A4 Owner-role key on disk | The three development owner keys (`local`, `main`, `preview`) can drop or change any development table. | Keep it: it is development only and the plan needs it for migrations. Checked, no action. |
| A5 Production key at launch | For the launch migration, the one real lock is opened. | Keep the plan to delete it straight after, and check that it is gone. Deleted by 2026-11-19; the check is plan 7's task 8. |
| A6 Neon signed in | The agent can see the production database's project and could ask the tool for a way in. | Stop the tool reaching production: sign it out, or give it a key for the development project only. Recommended; plan 7's task 11 (owner, 2026-11-19). |

- A1: `gh api repos/{owner}/{repo}/branches/main/protection` answered "Branch not protected", and
  the rulesets list was empty (2026-11-18).
- A2: `vercel whoami` answered with the owner's account; `.vercel/project.json` links
  `eudr-plot-evidence`.
- A3: deny rules go in `.claude/settings.json` under `permissions.deny`, for example
  `"Read(./.env.local)"` and `"Bash(git push origin main*)"`. Claude Code's documentation says
  a deny on reading does not stop a script that opens the file itself, such as
  `scripts/migrate.mjs`, so the keys would stay reachable that way. Not tried here: plan 7's task 1
  does.
- A5: [`.env.example`](../.env.example), `OWNER_DATABASE_URL`. `.env.local` has no such line
  (2026-11-19).
- A6: `neon me` answered with the owner's account, and `neon projects list` showed
  `eudr-plot-prod` beside `eudr-plot-dev` (2026-11-19).

**What is not verified:** what Vercel's own team settings allow that CLI to change; whether the
`neon` tool would hand out a working production connection string, which was not tried; and what
the auto-mode checker actually
blocks, which was not tested. The app's own AI feature is a different thing from a
coding agent and is not covered here. Checked since: `gh` can merge without a review, because it is
the owner's login and `main` has no rule (2026-11-18).

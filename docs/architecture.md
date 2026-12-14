# Architecture

**Purpose.** This page shows how Deforest Lens's parts fit together, and what each part does while
someone looks up a plot or one spot on a map. You can see where a coordinate is checked, where the forest
map is read, and when a saved plot or a temporary shipment record is kept, without reading any code.

**Summary.**

- One app on Vercel, in Frankfurt, serves the page and does every map read on its own server. The
  person's browser never talks to the forest-map servers.
- Since plan 4 reached `main` (PR #9 at `4201094`, 2026-11-19), a person can make an account and sign in (plan 4, task 7, Better Auth), save
  plots and their results, with attached plot files in Neon's storage (tasks 8 and 26),
  delete everything saved (task 9), and ask the AI to explain, find columns or sum up (tasks 16
  to 18); a nightly job backs up the database and erases accounts unused for 12 months (task 10).
  `/setup-check` reads which database branch the app reached. Ordinary lookups are not stored unless
  a signed-in person saves a plot; the separate shipment preview keeps temporary records.
  Look up may ask the AI to extract coordinates from text code cannot read, then requires the person
  to confirm them before any map read. The Neon tables, their row rules and the one helper that reaches them came with tasks 4
  and 5 (owner, 2026-11-15, reversing atlas decision d08 of 2026-11-13). *Accounts, the database
  and sign-in* below draws them (task 22).
- The forest map is read a small piece at a time, so one lookup fetches only the bytes it needs.
  The only thing kept in memory is the map's own header, which holds no location.
- **Drawn from [plan 2, the scaffold](plans/2-scaffold/scaffold.md) before the code, and checked
  against the code once it was built** (2026-11-13). "The pieces" was redrawn for
  [plan 3](plans/3-plot-lookup/plot-lookup.md) at its unattended run the same day, and again on
  2026-11-17 for the three pages plans 5 and 6 made, and on 2026-11-21 for the landing page,
  `/lookup` and the country overview; the step-by-step
  pictures below follow a single spot. Updated against the code on 2026-11-24 for coordinate
  extraction, plot chat and the shipment backend preview, and on 2026-11-26 for the landing
  page's second button (PR #67). Where the build changed the design, the text
  below says so. GitHub draws the diagrams by itself, so the project needs no extra package.

## The pieces

The protected shipment backend preview adds a signed-in path for reviewing several sources together.
It is off unless `EVIDENCE_INTAKE_ENABLED=1`; it is not the ordinary lookup page. A private batch
holds uploads, extracted records and citations in the database, with access ending 24 hours after
batch creation. The model receives fixed categories and allowed operation names. Supplier text and
coordinates stay with the app, which writes the cited answer. Calls share the existing daily AI
allowance. Physical deletion and recovery-copy retention still need hosted verification, so the
preview remains restricted to synthetic shipments. [Preview contract](plans/9-evidence-intake/preview-contract.md) · [Verification](plans/9-evidence-intake/preview-verification.md).

This picture answers "who talks to whom". Purple is the app's own code, green is the services it
uses, grey is the people, and a dashed box arrives in a later plan.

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
    rankSpacing: 45
    wrappingWidth: 300
---
flowchart TB
    person("Person checking a plot<br/>Draws, uploads or types it")
    uptime("Uptime check<br/>Asks if the app is up")
    client("Signed-in shipment client<br/>Separate protected preview")

    subgraph vercel["Vercel, Frankfurt: Next.js"]
        landing("Landing page, /<br/>What the app is for, a button into the look-up and one into the file check")
        page("Look-up page, /lookup<br/>Coordinates, a file or drawing; the map with a result")
        checkpage("File check page, /check<br/>Plot file or CSV, then every plot looked up")
        method("Method page, /method<br/>Sources, from the readers' own details")
        countries("Country overview, /countries<br/>Built-in country figures, searchable")
        lookup("Lookup route and shared map readers<br/>Checks the place, reads its maps")
        ai("AI route<br/>Coordinate extraction and explanations")
        intake("Shipment routes, when enabled<br/>Upload, review, confirm, retrieve and ask")
        filecheck("File check route<br/>Checks a plot file against the EU's rules")
        sheet("Spreadsheet route<br/>Reads a CSV, builds a plot file")
        pictures("Picture route<br/>Asks for two pictures, on request")
        country("Country route<br/>Answers from built-in data; no page calls it now")
        basemap("Basemap relay<br/>Fetches the map's tiles")
        health("Health route<br/>Calls nothing outside")
    end

    jrc("JRC forest map 2020<br/>Read a small piece at a time")
    hansen("Hansen loss map, on Google storage<br/>Read a small piece at a time")
    sentinel("Copernicus Sentinel-2<br/>Satellite pictures, key on the server")
    ofm("OpenFreeMap<br/>Background map tiles")
    model("OpenRouter and selected model")
    database("Neon database<br/>Accounts, saved results and temporary shipments")
    subgraph laterPlans["Later"]
        tmf("JRC TMF for plots<br/>Countries only for now")
    end

    person --> landing
    person --> page
    person --> countries
    person --> checkpage
    person --> method
    page --> lookup
    page -- "Unread text, only on Look up" --> ai
    page -- "Summary or Explain" --> ai
    checkpage -- "Error or column explanation" --> ai
    ai --> model
    ai -- "Session and daily allowance" --> database
    ai -- "Coordinates for confirmation, before lookup" --> page
    client --> intake
    intake --> database
    intake -- "Confirmed place only" --> lookup
    intake -- "Fixed retrieval categories only" --> model
    checkpage --> filecheck
    checkpage --> sheet
    checkpage --> lookup
    page --> pictures
    page --> basemap
    uptime --> health
    lookup --> jrc
    lookup --> hansen
    pictures --> sentinel
    basemap --> ofm
    basemap --> jrc
    lookup -.-> tmf

    classDef person fill:#F1EFE8,stroke:#888780,color:#2C2C2A
    classDef own fill:#FFFFFF,stroke:#B4B2A9,color:#2C2C2A
    classDef used fill:#E1F5EE,stroke:#0F6E56,color:#085041
    classDef later fill:#FFFFFF,stroke:#888780,color:#5F5E5A,stroke-dasharray: 5 4
    class person,uptime,client person
    class landing,page,checkpage,method,countries,lookup,ai,intake,filecheck,sheet,pictures,country,basemap,health own
    class jrc,hansen,sentinel,ofm,model,database used
    class tmf later
    style vercel fill:#EEEDFE,stroke:#534AB7,color:#3C3489
    style laterPlans fill:#FAFAF7,stroke:#B4B2A9,color:#5F5E5A,stroke-dasharray: 5 4
```

- **Every map read happens on the server.** It keeps the satellite key out of the browser, gives
  untrusted input one place to be checked, and stops the map servers seeing the person's own
  address beside the spot.
  → [`plans/2-scaffold/scaffold.md`](plans/2-scaffold/scaffold.md#the-shape)
- **The map servers still see roughly where the plot is.** That is the price of reading them. The
  owner allowed three on 2026-11-13: JRC, Copernicus and the host of the Hansen loss tiles; Element
  84 is never used. The background map comes through Deforest Lens's own relay, so OpenFreeMap learns which
  areas are viewed but never the visitor (owner, 2026-11-13). The optional 2020 forest layer over a
  looked-up plot reaches JRC through the same relay, tile by tile, never with the outline (PR #33).
  → [`plans/3-plot-lookup/plot-lookup.md`](plans/3-plot-lookup/plot-lookup.md#settled-on-2026-11-13)
- **The file check and spreadsheet routes call nothing outside the app** (plan 4, tasks 11 and 13).
  They read the person's file on the server, check it against the rules in `src/lib/eu-file-rules.ts`
  and send back what they found; nothing is kept. Both sit on their own page, `/check`, since plan 5.
  The corrected file and the whole-file lookup run in the browser, the second through the same
  lookup route as any plot.
- **The method page calls nothing.** It is built on the server from the same source details the
  map readers use, so its versions and licences cannot drift from theirs. The About page, `/about`
  (plan 6, task 11), calls nothing either: its words are fixed text the owner approved. The landing page, the country
  overview and the Next steps guide, `/next-steps`, call nothing either: the country figures are
  built into the app.
- **The health route touches nothing outside the app,** so an uptime check never wakes a map
  server or spends an allowance.
- **The server runs in Frankfurt,** set in `vercel.json` as `fra1`, near the users in Germany.
- **Every page carries a fresh script policy.** A new random code on each request lets only the
  app's own scripts run (plan 2, task 4).

## Accounts, the database and sign-in

This picture answers "where does a saved plot live, and what keeps one person out of another's".
It concludes that every database login holds the least it needs: sign-in reaches only its own
tables, the app reaches only the signed-in person's rows, and only the nightly job and the owner's
migrations use the owner's login. It shows the live site since 2026-11-19.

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
    rankSpacing: 45
    wrappingWidth: 300
---
flowchart TB
    person("Signed-in person<br/>Saves, looks up again, deletes")
    nightly("Nightly job, GitHub Actions<br/>Backup, then the 12-month erasure")

    subgraph vercel["Vercel, Frankfurt: Next.js"]
        auth("Sign-in route, /api/auth<br/>Better Auth: sign-up, sign-in, delete account")
        save("Lookup route with save<br/>Looks up, then keeps the result")
        plots("Plot routes and pages<br/>My plots, a saved plot, its file")
        ai("AI route<br/>Counts the day's requests, then asks")
        intake("Shipment preview routes<br/>Private batches and cited follow-ups")
        asuser("asUser, src/lib/db.ts<br/>One transaction, the person's id set in it")
    end

    subgraph neon["Neon, Frankfurt: one project per environment"]
        authdb("auth schema<br/>Accounts, sessions, passwords hashed")
        appdb("app schema<br/>Plots, results, AI counts and temporary shipments; row rules forced")
        bucket("Private storage bucket<br/>Files attached to saved results")
    end

    openrouter("OpenRouter<br/>AI helpers and shipment operation selection")
    r2("Cloudflare R2, owner's bucket<br/>Nightly backups, kept 30 days")
    expiry("Scheduled cleanup, GitHub Actions<br/>Expired shipments only")

    person --> auth
    person --> save
    person --> plots
    person --> ai
    person -- "Separate preview, when enabled" --> intake
    auth -- "auth_service: its own tables only" --> authdb
    save --> asuser
    plots --> asuser
    ai --> asuser
    intake --> asuser
    asuser -- "app_user: rows whose id matches" --> appdb
    save --> bucket
    plots --> bucket
    auth -- "deleting an account deletes its files, before and after" --> bucket
    ai --> openrouter
    intake -- "Fixed categories only" --> openrouter
    nightly -- "owner's login, direct: the backup" --> authdb
    nightly -- "account_eraser: the erasure" --> authdb
    nightly -- "Backup excludes shipment data" --> appdb
    nightly --> r2
    nightly --> bucket
    expiry -- "account_eraser: expired batches and children" --> appdb

    classDef person fill:#F1EFE8,stroke:#888780,color:#2C2C2A
    classDef own fill:#FFFFFF,stroke:#B4B2A9,color:#2C2C2A
    classDef used fill:#E1F5EE,stroke:#0F6E56,color:#085041
    class person,nightly,expiry person
    class auth,save,plots,ai,intake,asuser own
    class authdb,appdb,bucket,openrouter,r2 used
    style vercel fill:#EEEDFE,stroke:#534AB7,color:#3C3489
    style neon fill:#E1F5EE,stroke:#0F6E56,color:#085041
```

- **Four logins, each with the least it needs.** `auth_service` (sign-in) can reach only the
  `auth` tables; `app_user` (everything else) cannot bypass the row rules; `account_eraser` (the
  nightly erasure) can delete accounts unused for 12 months and, where migration 0010 is applied,
  expired shipment batches; it cannot read saved plots or shipment content. The
  owner's login is used only by migrations and the nightly backup, never by the running app. The
  owner made these roles by hand (`db/roles.sql`).
  → [`decisions/code.md`](decisions/code.md#the-database-is-reached-with-pg-and-migrated-with-plain-sql)
- **The person's id comes from the session the server checked,** never from the browser.
  `asUser` sets it inside each transaction, so a pooled connection never carries it into the next
  request. `scripts/row-rules-check.mjs` shows one person unable to read, change or delete
  another's rows.
- **Deleting an account deletes its files first, then its row,** and the database's foreign keys
  remove every plot, result, AI count and shipment batch with its children. If storage refuses partway, the account stays
  and the person is told to try again; files deleted before the refusal stay gone, and the result
  that pointed at one says its file is Not available (plan 4, tasks 9 and 26, DR3-4).
- **Each environment has its own database.** A laptop reaches the dev project's `local` branch, a
  preview its `preview` branch, the live site the production project; `/setup-check` shows which
  (the README's *Three environments, three databases*).
- **An uptime check still touches no database:** `/api/health` reads nothing, so a scheduled call
  never wakes Neon.
- **Shipment expiry hides data before cleanup removes it.** Row rules stop access 24 hours after
  batch creation. Raw upload bytes are cleared when extraction completes; pending uploads and
  extracted records remain until deletion. Preview cleanup is scheduled hourly; production cleanup
  every six hours once migration 0010 is applied. A late or missed run delays physical deletion.
  The nightly backup excludes `app.intake_*` data. Neon's recovery-copy retention and a hosted sweep
  that removes an expired batch and its children remain unverified; see the preview verification.

## The endpoints at a glance

An endpoint is an address the browser, or another program, sends a request to. This table lists
the ordinary routes and the separate shipment preview, so you can see which reach outside the app and which are counted by
the firewall. **GET** only fetches; **POST** sends something in, such as a coordinate or a file.

| Address | Kind | Asked by | Calls outside the app | Counted by the firewall |
|---|---|---|---|---|
| `/`, `/lookup`, `/check`, `/countries`, `/countries/<code>`, `/method`, `/about`, `/next-steps` | Pages | A person's browser | No source calls when rendering their content | No |
| `/settings` | Page or intercepted window | The rail or a direct visit | Neon to read the session; theme choices stay on the device | No |
| `/design` | Page, answering 404 on the public site (`src/proxy.ts`, plan 14, DS-Q9) | Whoever restyles a screen, on a laptop or a preview link | No | No |
| `/api/lookup` | POST | Look-up and file check pages | JRC and Hansen maps | Yes |
| `/api/pictures` | POST | Look-up page, on request | Copernicus, with the key | Yes |
| `/api/file-check` | POST | File check page | No | Yes |
| `/api/spreadsheet` | POST | File check page | No | Yes |
| `/api/country` | POST | No page since the look-up's country form left (2026-11-21); kept for two checks, `countries.test.mjs` and `intake-preview-browser.mjs` (owner, 2026-11-21) | No, built-in data | No |
| `/api/basemap/...` | GET | The map on the page | OpenFreeMap; JRC for the forest layer | No |
| `/api/health` | GET | An uptime check | No | No |
| `/api/ai` | POST; GET usage | Signed-in lookup and file check helpers | POST calls OpenRouter; GET reads Neon only | POST counted; 20 model calls a day per account, shared with shipments |
| `/api/intake/batches` | POST | Separate signed-in preview client | Neon | Preview firewall coverage needs deployment verification |
| `/api/intake/batches/<id>`; `/items`; `/selections` | GET review; POST upload or confirmation | Preview client | Neon | Same preview limitation |
| `/api/intake/batches/<id>/lookups` | POST | Preview client, after confirmation | Neon; JRC and Hansen for plots; JRC for points; built-in country data | Same preview limitation; account lookup queue enforced in code |
| `/api/intake/batches/<id>/retrieve`; `/fragments/<fragment>`; `/citations/<record>` | POST retrieval; GET fragment or citation | Preview client | Neon | Same preview limitation |
| `/api/intake/batches/<id>/turns` | POST | Preview client | Neon and OpenRouter | Same preview limitation; shared daily AI allowance |

- **The code for each is in `src/app/api/<name>/route.ts`,** and the pages in `src/app/`.
- **The firewall count** is the 40-a-minute rule described below, set in Vercel, not in the code.
- **Shipment routes are switched off by default.** They return private 404 responses before session
  or body reads unless `EVIDENCE_INTAKE_ENABLED=1`. Enabled routes require sign-in; writes check
  same-origin. Their application limits do not establish deployed firewall coverage.
- **The basemap relay skips the script policy,** since it returns map tiles, not pages
  (`src/proxy.ts`, its `matcher`).
- **Plan 4 adds more,** on `main` since PR #9 at `4201094` (2026-11-19): the sign-in route
  `/api/auth/...`, the sign-in and sign-up pages, and a setup check page.
- **Plan 4 also adds:** `/api/lookup` also saves a plot when
  sent `save` or `again`, so saving shares its firewall count; `/api/plots/<id>` (GET downloads a
  saved result's plot file from Neon's storage, DELETE deletes a plot; neither is counted);
  `/api/ai` (POST, signed in only, calls OpenRouter, counted by the firewall and limited to 20 a
  day per person; GET reads that day's count for the chat's usage ring and spends nothing); and the pages `/plots`, `/plots/<id>`, `/account` and `/privacy`.
- **Settings and sign-in can open over the current page.** The parallel `@modal` slot keeps the
  lookup mounted while an intercepted settings, sign-in or sign-up route opens. Direct visits
  have their own page. Settings reads the session itself; display preferences stay on the device.
- **What a coding agent can reach,** as opposed to a visitor, is drawn in
  [`agent-access.md`](agent-access.md).

## One lookup, from coordinate to answer

This picture follows one coordinate. Every refusal ends with a plain sentence. Every answer names
its source, and none reads as a verdict.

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
    nodeSpacing: 40
    rankSpacing: 40
    wrappingWidth: 300
---
flowchart TB
    typed("Coordinate typed<br/>Latitude and longitude")
    intake("Server checks the input<br/>Under 1 KB, numbers in range")
    refused("Refused in plain words<br/>Says what was wrong")
    tile("Reader finds the map tile<br/>From the map's header and index")
    bytes("Fetches only those bytes<br/>One small web request")
    value("Value read<br/>Forest, not forest, or no data")
    answer("Answer on the page<br/>In words, with the source, version and date")
    na("Not available<br/>In full, never shortened")

    typed --> intake
    intake --> refused
    intake --> tile
    tile --> bytes
    bytes --> value
    value --> answer
    value --> na

    classDef person fill:#F1EFE8,stroke:#888780,color:#2C2C2A
    classDef own fill:#EEEDFE,stroke:#534AB7,color:#3C3489
    classDef used fill:#E1F5EE,stroke:#0F6E56,color:#085041
    class typed,answer,refused,na person
    class intake,tile,value own
    class bytes used
```

- **One door for every shape.** A typed point goes through the same server-side check that drawn
  and uploaded outlines will use later, so one test covers all of them (plan 2, task 7).
- **The size cap sits below Vercel's.** Vercel refuses a request over 4.5 MB before the app sees
  it, in Vercel's words. The one door refuses at 4 MB, in its own, and the lookup refuses a single
  spot over 1 KB, since a point is under 100 bytes. Too large answers 413; a bad coordinate 400.
- **A visitor gets 40 calls a minute, shared across the costly routes.** One Vercel firewall rule
  answers "too many requests" past that, before the app runs, over the lookup, picture, file check,
  spreadsheet and AI routes and the `/setup-check` page (added 2026-11-18, SEC9-1), so nobody can make the server hammer JRC's or spend the Copernicus
  allowance. A Vercel Hobby project gets one rate-limit rule, hence one shared count (owner,
  2026-11-16); published by the owner and checked on the live site on 2026-11-17
  ([plan 4, task 2](plans/4-finish/finish-tasks.md)). Map tiles and the country route stay
  unlimited: they spend no key. Sign-ups (`/api/auth/sign-up...`) joined the same rule on
  2026-11-19 (task 23, SA23-1).
- **Scripted visitors meet a challenge.** Since 2026-11-19 Vercel's Bot Protection challenges
  requests that are not a real browser on every route except `/api/health`, which a firewall rule,
  *Let health checks through*, lets through for an uptime monitor (owner, task 23 and 24).
- **Latitude runs from −90 to 90 and longitude from −180 to 180.** The EU's own rules for plot
  files, its six-decimal precision among them, are the file check's, in `src/lib/eu-file-rules.ts`
  (plan 4, task 1).
- **"Forest" is JRC's own label.** JRC's style file for version 4 names 0 "Non-forest" and 1
  "Forest" (plan 2, task 2, settling atlas risk r05). The page says what the map labels the spot,
  never a verdict.
- **A spot the map does not cover shows "Not available",** never a guess and never a blank.
  → [`decisions/code.md`](decisions/code.md#a-value-the-source-does-not-have-is-not-a-value)

## Front end and back end, side by side

These pictures follow one person through a lookup, and then the uptime check. Read each from top
to bottom. Each column is one part, each arrow is one part asking another for something, and the
numbers give the order.

### 1. A lookup

The browser reads coordinates or a plot file locally first. If code cannot read the pasted text,
pressing Look up may send that text to the AI route, after sign-in. The person confirms the
extracted coordinates before the browser sends a place to the lookup route. A single spot reads
JRC; an outline or circle reads JRC and Hansen. The picture below follows a single spot.

```mermaid
---
config:
  theme: base
  fontSize: 18
  themeVariables:
    fontFamily: ui-sans-serif, system-ui, Segoe UI, sans-serif
    fontSize: 18px
    actorBkg: "#F1EFE8"
    actorBorder: "#888780"
    actorTextColor: "#2C2C2A"
    actorLineColor: "#B4B2A9"
    signalColor: "#888780"
    signalTextColor: "#2C2C2A"
    noteBkgColor: "#F1EFE8"
    noteBorderColor: "#B4B2A9"
    noteTextColor: "#2C2C2A"
  sequence:
    mirrorActors: false
    actorMargin: 30
    boxMargin: 20
---
sequenceDiagram
    participant B as Browser (front end)
    participant S as App server (back end)<br/>Next.js on Vercel
    participant A as OpenRouter and model
    participant J as JRC map server
    rect rgb(255, 255, 255)
    B->>S: 1. Open the look-up page
    S->>B: 2. Send the page, with a fresh script policy
    opt Code cannot read the text, and the person presses Look up
    B->>S: Send pasted text to /api/ai, job locate, after sign-in
    Note over S: Check text size and daily allowance
    S->>A: Ask for coordinates already written in this text
    A->>S: Proposed coordinate pairs
    Note over S: Keep only numbers supported by the original text
    S->>B: Coordinates labelled AI-generated, for confirmation
    Note over B: Person checks, swaps or cancels; no map read yet
    end
    B->>S: 3. Look up this coordinate
    Note over S: Checks size and range, or refuses in plain words
    S->>J: 4. First time only: the map's header
    Note over S: Kept in memory, holds no location
    S->>J: 5. This spot's index entries, then its tile
    J->>S: 6. The bytes
    S->>B: 7. The answer in words, with the source line
    Note over B,S: Nothing about the spot is saved
    end
```

Step 4 runs once per server instance, then the server reuses what it learned. Vercel may start a
fresh instance at any time, so step 4 can come back now and then.

### 2. The uptime check

```mermaid
---
config:
  theme: base
  fontSize: 18
  themeVariables:
    fontFamily: ui-sans-serif, system-ui, Segoe UI, sans-serif
    fontSize: 18px
    actorBkg: "#F1EFE8"
    actorBorder: "#888780"
    actorTextColor: "#2C2C2A"
    actorLineColor: "#B4B2A9"
    signalColor: "#888780"
    signalTextColor: "#2C2C2A"
  sequence:
    mirrorActors: false
    actorMargin: 30
    boxMargin: 20
---
sequenceDiagram
    participant U as Uptime check
    participant S as App server<br/>Health route
    rect rgb(255, 255, 255)
    U->>S: 1. Are you up?
    S->>U: 2. Yes, without asking anyone else
    end
```

- **Why only the table of contents is cached.** Next.js 16's own cache lives in one server's
  memory and is often gone by the next request, and its shared version would put plot locations in
  someone else's store. So nothing keyed by a spot is cached anywhere.
  → [`plans/2-scaffold/scaffold.md`](plans/2-scaffold/scaffold.md#caching)
- **The reader is the project's own code.** The map uses DEFLATE, which Node.js reads by itself,
  so no `geotiff` package. The map's full index is about 110 MB, so only its header is kept; each
  lookup reads its two index entries by range (Q4 in plan 2's questions).
- **The map-reading code is marked server-only,** so a page that pulled it into the browser would
  fail the build. → [`decisions/code.md`](decisions/code.md#the-servers-own-code-is-marked-server-only)

## Uploading a file

There are two ways in: one plot file on the look-up page, and a whole plot file or spreadsheet on
the file check page. Both work the same way at the start. **The browser reads the file itself and
sends its text.** Nothing is stored unless a signed-in person saves the plot; then its file is kept with the result in the private bucket (task 26).

### On the file check page

Read from top to bottom, as the pictures above.

```mermaid
---
config:
  theme: base
  fontSize: 18
  themeVariables:
    fontFamily: ui-sans-serif, system-ui, Segoe UI, sans-serif
    fontSize: 18px
    actorBkg: "#F1EFE8"
    actorBorder: "#888780"
    actorTextColor: "#2C2C2A"
    actorLineColor: "#B4B2A9"
    signalColor: "#888780"
    signalTextColor: "#2C2C2A"
    noteBkgColor: "#F1EFE8"
    noteBorderColor: "#B4B2A9"
    noteTextColor: "#2C2C2A"
  sequence:
    mirrorActors: false
    actorMargin: 30
    boxMargin: 20
---
sequenceDiagram
    participant B as Browser (front end)
    participant S as App server (back end)<br/>File check and spreadsheet routes
    participant L as App server<br/>Lookup route
    rect rgb(255, 255, 255)
    Note over B: 1. Reads the chosen file as text,<br/>refuses it here if over 4 MB
    alt A spreadsheet (CSV)
    B->>S: 2. Here is the spreadsheet's text
    S->>B: 3. Its columns, and what each looks like
    Note over B: The person picks the latitude,<br/>longitude, area and name columns
    B->>S: 4. Build a plot file from these columns
    S->>B: 5. The built file, its check, and the rows it could not use
    else A plot file (GeoJSON)
    B->>S: 2. Here is the file's text
    S->>B: 3. Every rule each plot breaks, with the EU page that states it
    end
    Note over B: Offers fixes to tick, and downloads<br/>a corrected copy, all in the browser
    opt 2 to 100 plots, on request
    B->>L: 6. One plot at a time, at least 2 s apart
    L->>B: 7. Each plot's map lines, as for any lookup
    end
    Note over B,L: Nothing about the file is saved
    end
```

- **The browser decides what kind of file it is.** Text that starts with `{` or `[` goes to the file
  check; anything else is treated as a spreadsheet. A file that is not plain UTF-8 is read as the
  older Windows encoding instead, so names with accents survive (`src/lib/file-text.ts`).
- **The 4 MB limit is checked twice.** The browser refuses a larger file before sending it, so the
  person is not kept waiting, and the server checks again because a browser can be bypassed. The
  refusal names the EU's own 25 MB limit too, so Deforest Lens's smaller limit is not mistaken for the EU's.
- **Each route has its own limits.** The file check takes at most 10,000 plots and stops comparing
  edges for crossings past 30 million pairs, saying which plots it did not check. A spreadsheet may
  have at most 100 columns and 10,000 rows, and the built file must fit in Vercel's reply.
- **Fixes and the downloaded copy never leave the browser.** The server only says what is wrong.
- **The whole-file lookup is the browser sending plots one at a time** to the same lookup route as
  any plot. The two-second gap, about 30 a minute, keeps it under the shared limit of 40. A plot refused for too many
  requests is tried once more, then marked "Not looked up" with a button to try again.

### On the look-up page

The upload and paste ways read GeoJSON, CSV or plain text into the shared input. Code in the browser
reads supported coordinate formats, a single spot, a radius or plot corners. GeoJSON goes to the
lookup route as a file; coordinate text is shaped into a place first. Text code cannot read may
take the confirmed AI path above, limited to 6,000 characters. The lookup server reads up to 4 MB,
then checks the shapes: at most 20,000 corners in a file,
5,000 in one plot, 10,000 hectares and 28 km across. A file of several plots comes back as a list to
pick one from; the picked plot is then looked up like a drawn one.
→ `src/lib/geometry.ts`

The ordinary plot chat answers questions from the open result inside the browser. Its question,
conversation and figures stay there. A signed-in person can ask for an AI explanation, which sends
only fixed evidence descriptions through `/api/ai`. Summary, file-error explanation and column
suggestion use that route too. The model menu comes from `src/lib/ai-models.ts`; the first model
handles coordinate extraction and the first summary, and the chat menu selects later explanations
and summaries. Every model attempt shares the allowance of 20 per account per day with shipment
follow-ups. Shipment follow-ups are different: the model chooses a permitted retrieval operation,
and code builds the cited answer from private records.

## How a change reaches a preview

Plan 2 also sets up the road from a commit to a page a reviewer can open. The repository and the
Vercel previews and the GitHub Actions checks exist since 2026-11-13 (plan 2, tasks 1 and 6).
Previews sit behind Vercel's sign-in; scripts reach them with the owner's bypass secret.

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
    nodeSpacing: 40
    rankSpacing: 40
    wrappingWidth: 300
---
flowchart LR
    push("Branch pushed<br/>to GitHub")
    checks("GitHub Actions<br/>Tests, types, lint, build")
    preview("Vercel preview<br/>A link per push")

    push --> checks
    push --> preview

    classDef own fill:#EEEDFE,stroke:#534AB7,color:#3C3489
    classDef used fill:#E1F5EE,stroke:#0F6E56,color:#085041
    class push own
    class checks,preview used
```

- **The checks and the preview run side by side,** not one after the other. A failing check marks
  the pull request; it does not stop Vercel building the preview.

**Not verified:** the lookup ran end to end on a Vercel preview on 2026-11-13, with the answers
and safety headers this page describes. Whether an uptime monitor calls the health route is not recorded; since 2026-11-19 one could, past Bot Protection. Nobody has
looked at the diagrams as GitHub draws them.

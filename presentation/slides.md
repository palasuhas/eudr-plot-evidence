---
theme: default
title: Deforest Lens
info: |
  Deforest Lens, the Turing College capstone. Built from docs/presentation.md: every number here is sourced
  there first.
colorSchema: light
fonts:
  sans: Public Sans
duration: 10min
timer: countdown
transition: fade
layout: cover
class: text-left
---

# Deforest Lens

What public forest maps say about a farm plot, and whether its file meets the EU's rules

<div class="muted mt-10">Turing College capstone · Case 2, AI automation · eudr-plot-evidence.vercel.app</div>

<!--
Ten minutes, then five for questions. Order: Situation, Complication, Resolution.
-->

---
layout: default
---

# The problem

<div class="kicker">Situation</div>

<v-clicks>

- The EU deforestation regulation (**EUDR**) covers **cocoa, coffee, soy, palm oil, cattle, rubber and wood**
- A seller must give each farm plot's location
- … and show the land wasn't forest cleared after the end of **2020**
- The location goes to the EU as a **GeoJSON file**, in a format the EU's own page sets out

</v-clicks>

<!--
Source: README; the EU's GeoJSON page is cited on Deforest Lens's /method page.
Don't give the law's start date: it isn't in the project's docs and has moved more than once.
-->

---

# Why it's hard for a small exporter

<div class="kicker">Complication</div>

<v-clicks>

- The answer sits in **public maps**: JRC's 2020 forest map and the Hansen tree-cover loss map, each on its own site, built for specialists
- The EU's page sets **format rules** for the plot file: a shape that closes on its starting corner, an area written as a number
- Even the **EU's own single-point example** breaks one of them
- Small exporters and farmer groups rarely have a **mapping specialist**

</v-clicks>

<!--
Sources: README; docs/evaluation.md (the EU's example files).
-->

---
layout: center
---

<div class="kicker">The goal</div>

> By **24 November 2026**, a person with **no mapping skills** can draw or upload a farm plot on a live website and, in **one visit**, see what **two named public forest maps** say about it since 2020, with every figure traceable to its source, and get a list of **every EU format error** in their plot file.

<div class="smart mt-8">
<span>Specific</span><span>Measurable</span><span>Achievable</span><span>Relevant</span><span>Time-bound</span>
</div>

<!--
Specific: one plot, two named maps, one file check.
Measurable: the ten known plots and the EU's four example files (slide 7).
Achievable: free public data, free plans. Relevant: the EUDR's two asks. Time-bound: live before 24 November.
-->

---

# What Deforest Lens does

<div class="kicker">Resolution</div>

<div class="grid grid-cols-2 gap-6 mt-4">
<div class="card" v-click>

### Look up a plot
Draw it, give a point and a radius, or upload the file. JRC's share of forest in 2020 and Hansen's hectares lost each year since 2021, each line naming its map.

</div>
<div class="card" v-click>

### Say what a map shows, never a verdict
A coloured label such as **"Tree-cover loss detected"**. Never "compliant" or "low risk".

</div>
<div class="card" v-click>

### Check the plot file
Every rule on the EU's own page. Faults with one right fix are corrected in a downloaded copy.

</div>
<div class="card" v-click>

### Save, print, and ask the AI
Accounts, saved plots, a one-page evidence sheet. Three AI helpers, each answer labelled **AI-generated**.

</div>
</div>

---
layout: center
---

# Live demo

<div class="kicker">about three minutes</div>

<v-clicks>

1. Draw a plot over a cleared patch of the Amazon: the red label and the year of loss
2. Upload a plot file with an error: the fix, and the corrected copy
3. Ask the AI to explain the error: the **AI-generated** label
4. Print the evidence sheet

</v-clicks>

<!--
Plot: KP03 in docs/evaluation.md, centre -7.57488, -63.04779.
Fallback if the network fails: screenshots of the same four steps.
-->

---

# The data

<div class="kicker">every map is read on the server</div>

| Source | What it says |
| --- | --- |
| **JRC Global Forest Cover 2020** | Forest or not at the end of 2020: the EU's own reference map |
| **Hansen Global Forest Change** v1.13 | Tree-cover loss by year, to 2025 |
| **Sentinel-2** (Copernicus) | Satellite pictures, late 2020 and the last 90 days, only when asked for |
| **The EU's country list** | Quoted as background, never as a label on the plot |

<div class="muted mt-6">Nothing about a plot is kept unless a signed-in person saves it.</div>

<!--
Source: README and /method.
-->

---

# How far it can be trusted

<div class="kicker">run on the live site, 19 November 2026</div>

<div class="grid grid-cols-2 gap-6 mt-2">
<div class="stat" v-click><b>10 of 10</b><span>known plots agree with both map makers' own layers on the headline. The owner checked three by eye.</span></div>
<div class="stat" v-click><b>4</b><span>EU example files read as the EU's rules predict: the one slip in its own example, nothing in the other three</span></div>
<div class="stat" v-click><b>3 times</b><span>each AI helper was asked the same thing: same columns every time, same meaning, no number</span></div>
<div class="stat" v-click><b>22 of 22</b><span>checks that another person can't read, change or delete your data; 10 of 10 tables protected</span></div>
</div>

<div class="muted mt-6" v-click>What it can't tell: small differences at a plot's edge, where the viewers' pictures are coarser than the data.</div>

<!--
All from docs/evaluation.md. Deleting an account removed every row it had.
EV-1, EV-2: a few percent of a plot put in a neighbouring year.
-->

---

# What was hard

<v-clicks>

- **Keeping the AI away from numbers.** Any answer with a digit or number word is refused. The model kept writing "two corners", refused about one answer in five, until the instructions named plain substitutes
- **Choosing a model on an organisation's key.** The first choice was blocked, so models were tried live: **3 of 17** cheap models kept every rule
- **Neon in place of Supabase**: sign-in and row-level security built by hand
- **Saying what a map shows, without saying what the law decides**
- **Directing a coding agent safely**: plans, task branches, reviewed pull requests

</v-clicks>

<!--
Sources: src/lib/ai.ts and plan 4 Q22; plan 8's trial.md (on plan/model-menu); README; CLAUDE.md; docs/plans/.
-->

---

# What's next

<v-clicks>

- A **menu of cheap AI models**, so a person picks which one answers
- **Next steps, Settings and Country overview** pages
- **Stronger limits** on the coding agent
- **Real users**: so far nobody but the builder has used the live pages

</v-clicks>

---
layout: end
---

# Thank you

eudr-plot-evidence.vercel.app

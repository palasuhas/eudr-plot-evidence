# Turing College capstone: brief and ideas (23.10 to 05.11.2026)

Course: Building with AI Agents (Weiterbildung), Turing College, 09/2026 to present. The course ends 24.11.2026; the capstone deadline is not in the brief.

The material these ideas drew on:
- `../3_Course Brief/`: the beginner's handbook (PDF, dark and light) and guide deck (PPTX, dark and light) made from Turing College's brief "Capstone Project: Building with AI agents". Merged in 05.11.2026 from the loose `Capstone - AFA` folder.
- `B_Siemens Quantis BCG Report/From Signal to Scale - Siemens x Quantis x BCG report.pdf`: the full report (45 pages)
- `B_Siemens Quantis BCG Report/From Signal to Scale - Summary deck.pptx`: the 12-slide summary deck

**Status 05.11.2026:** the ranking below is made against the brief. It replaces the first ranking of the same day, which was made without the brief (git commit 7d2cfcf). Later the same day the supplier PCF intake (#2) was merged into #1, and a site water-risk screener and Kompas were added. Five ideas were then parked (see *Parked ideas*), leaving five in the ranking.

**Decision 05.11.2026:** the capstone is #3, the product footprint hotspot finder (the eco-score idea), selected on that date. The full idea and the research behind it, with sources, are in `Capstone Idea and Research.md`.

## What the brief asks for

Course instructions and grading criteria are omitted from this publication copy.

## What the report says (the gaps some ideas target)

The original report summary is omitted. Consult the [publisher](https://quantis.com/reports/from-signal-to-scale-the-industrial-ai-sustainability-opportunity/). The project ideas below are retained.

## Ideas, ranked against the brief

Ranked by: fit with the owner's career plans (those reasons are left out of this public copy); whether one person can ship it part-time before 24.11.2026; and whether public test data exists for the evaluation point.

The ideas are grouped by type of project, so the rank numbers jump within a group. Each table says who an idea is for and what they gain, then how version one and the advanced build work. The problem it solves, the test data, the size and the main risk are under *Details for each idea*, below the table.

### RAG: answers and checks from the user's documents

The user uploads documents; the app finds the relevant passages by meaning and answers or checks from them, citing the page.

| # | Idea | What the user gets | Version one (the capstone) | Advanced build and features | Why this rank |
|---|---|---|---|---|---|
| 1 | **Supplier PCF checker**<br><br>*Knowledge assistant or document search; the advanced build adds image reading* | **For:** sustainability and procurement teams who receive footprint reports from suppliers, and the verifiers who check them.<br><br>Instead of reading a long report to find out whether it is complete, they see in a minute which required points are there, which are missing, and where in the report each one sits.<br><br>Later, the key figures land in their own system without retyping, and the missing data is chased with a ready-made request to the supplier. | Upload a product carbon footprint study or a supplier's PCF report (PDF).<br><br>The app chunks and embeds it, then checks it against about 15 points ISO 14067 expects a study to report: declared or functional unit, system boundary, cut-off, allocation, data sources and quality, uncertainty, review statement.<br><br>Each point reads "found", "missing" or "unclear", with a quote and page number. | **Data intake:** reads the key figures from PDFs, spreadsheets or a pasted email into PACT data fields (declared unit, PCF value, reference period, geography, standard used, primary data share). Each number shows its source and waits for the user to confirm it.<br><br>**Follow-up request:** drafts the email asking the supplier for whatever is missing.<br><br>**PACT export:** a JSON file that passes the PACT schema check.<br><br>**Supplier portal:** suppliers sign in with their own role and answer follow-ups themselves; RLS keeps each supplier to their own rows.<br><br>**Two-agent check:** a reviewer subagent re-reads every "found" verdict against its quote, to cut false passes.<br><br>**Portfolio view:** the gaps across all suppliers in one table. | Version one is the brief's own core pattern, so the lowest build risk; the advanced build carries the strongest market pull among carbon and LCA software firms.<br><br>Its career-fit reasons are left out of this public copy. |
| 4 | **EPD search and GWP extractor**<br><br>*Document search* | **For:** architects, engineers and buyers choosing building products.<br><br>Instead of opening product declarations one by one, they search them in plain words and see the climate figures side by side, each with the page it came from.<br><br>Comparing low-carbon options no longer means reading every PDF. | Upload a set of Environmental Product Declarations.<br><br>Search them by meaning ("low-carbon floor screed").<br><br>Pull each declared unit and GWP value, with its page, into a comparison table. | **Common unit:** every result converted to one declared unit in code, so products compare fairly.<br><br>**Stage breakdown:** the life-cycle stages (A1 to A3, C, D) each EPD reports, not just the total.<br><br>**Validity check:** EPDs past their expiry date are flagged.<br><br>**Export:** the comparison table as a CSV for a procurement file. | A pure document-search build on public data.<br><br>Its career-fit reasons, including why it ranked below #1, are left out of this public copy. |

### Own idea: calculators, rule engines and your own products

The core is a calculation or a rule set in code, with AI at the edges, rather than RAG or a data feed.

| # | Idea | What the user gets | Version one (the capstone) | Advanced build and features | Why this rank |
|---|---|---|---|---|---|
| 2 | **Net-impact calculator for industrial AI**<br><br>*Own idea, or a tool for your own job* | **For:** companies and consultants who say an AI project made a factory greener.<br><br>They get one honest net figure: the environmental gain from the project minus the footprint of the AI itself, with every assumption written down.<br><br>That is a number a sustainability report or an auditor can stand behind. | Input: a case study or a CSV of before-and-after numbers.<br><br>Pulls out energy, scrap and downtime changes and turns them into CO₂e, waste and water with sourced factors.<br><br>Estimates the AI's own footprint (a small model against a generative one) and reports the net figure with its assumptions. | **Uncertainty ranges:** a Monte Carlo run in code gives the net figure as a range, not one number.<br><br>**Grid switch:** the same case on different grids (Ontario against Germany, as in the BMO example).<br><br>**Case league table:** every case in the report, ranked by net impact.<br><br>**Baseline questions:** the user states the counterfactual and system boundary before a result shows, closing the report's open footnote. | Best link to the Siemens x Quantis x BCG report.<br><br>A wider scope and a weaker fit with the brief than #1. |
| 5 | **Odyss transport agent**<br><br>*A tool for your own job, or a deeper technique (extends your own product)* | **For:** LCA practitioners and logistics teams.<br><br>Paste a list of shipments and get the transport emissions with a ready methodology note, instead of building the calculation in a spreadsheet. | Turns a shipment list into journey legs.<br><br>Takes distances from CERDI through code, applies transport emission factors and writes the methodology note. | **More modes:** rail and air beside road and sea.<br><br>**Scenarios:** routes compared, for example via Rotterdam against Hamburg.<br><br>**Load assumptions:** load factor and empty running, stated and editable. | Fastest to ship, but graders may want a new project.<br><br>Adds little Odyss does not already show. |

### Outside data: public databases, APIs and satellites

The app pulls data from an outside source, optionally on a schedule, and turns it into an answer.

| # | Idea | What the user gets | Version one (the capstone) | Advanced build and features | Why this rank |
|---|---|---|---|---|---|
| 3 | **Product footprint hotspot finder: food, then textiles**<br><br>**Chosen for the capstone (05.11.2026)**<br><br>*Automation on outside data (Open Food Facts, Ecobalyse) or image reading (photo of the label); also works as the phone-app case* | **For:** food brands and the consultants who advise them.<br><br>Scan a product and see which two or three ingredients drive its footprint, and where asking a supplier for real data would change the result most.<br><br>That tells a brand where to put its effort before it makes any environmental claim on the pack.<br><br>Later, the same for clothing and shoes: enter a garment's materials and see which fibre or process drives its footprint. | Scan a barcode or photograph the ingredients list.<br><br>The AI suggests an Agribalyse proxy for each ingredient, the user confirms, and the footprint comes from Agribalyse through code.<br><br>Shows the two or three hotspot ingredients and where primary supplier data would change the result. | **Textiles as a second sector:** enter a garment's fibres, weight and where it is made. The footprint comes from Ecobalyse, the French state's open textile calculator, and the app shows which fibre or process drives it. A sector field in the data model from the start means adding textiles is not a rebuild.<br><br>**Phone app:** an Expo version that scans barcodes with the camera.<br><br>**What-if swaps:** change an ingredient or the packaging (dairy to oat, glass to PET) and see the result move.<br><br>**Primary-data slot:** replace an Agribalyse value with a supplier's figure and see the result and its data-quality rating change.<br><br>**Defensibility summary:** one page on what a brand would need before the number could go on a label. | Best showcase demo.<br><br>Textiles fit France's new textile labelling.<br><br>Its career-fit reasons, including why it was timely and why it ranked below #1 and #2, are left out of this public copy. |

**Decision:** #3 is the capstone, chosen 05.11.2026. Before that, this list recommended #1 as the lowest build risk; its pre-check pattern stays the fallback if #3 runs into data or licence problems.

## Details for each idea

### 1. Supplier PCF checker
- **Why one idea, not two:** the pre-check and the data intake were #1 and #2 until 05.11.2026. They serve the same user with the same supplier documents: the pre-check answers "can I trust this report?", the intake "get its figures into my system". So the pre-check is version one and the intake the advanced build.
- **Problem it solves:** buyers and verifiers read supplier PCFs by hand before they can trust them, then retype the figures. Value-chain decarbonisation is only 7% of the report's cases, because data stops at the company boundary. Since 27.09.2026 German claims and labels must be provable (UWG).
- **Test data and SMART measure:** for the pre-check, public PCF summaries and EPDs (IBU, EPD International): on 5 reports with 10 points removed by hand, it finds 8 of 10 with the right page. For the intake, 15 to 20 synthetic supplier files plus the PACT specification's own example: 90% of fields right across 20 files.
- **Size:** small to medium for version one; the intake adds about as much again.
- **Main risk:** ISO text is copyrighted, so write the checklist in your own words and never load the standard. Call it a pre-check, never a critical review or verification. In the intake the AI extracts numbers, which breaks the Odyss rule unless the user confirms each one and code checks units and ranges.
- **First list:** the intake was #2; the pre-check was new.

### 2. Net-impact calculator for industrial AI
- **Problem it solves:** "measure both sides". Only 40% of cases report a sustainability KPI, and no method counts AI's own costs.
- **Test data and SMART measure:** the report's case studies (BMO, Pringles Kutno, BSH). Reproduces the BMO tCO₂e estimates within 10%.
- **Size:** medium to large.
- **Main risk:** three parts in one, and per-model energy data is patchy. Uses less of the brief's upload and RAG pattern. Check the report is public before showing it at the showcase.
- **First list:** #1, with #6 (the AI footprint advisor) folded in.

### 3. Product footprint hotspot finder: food, then textiles (chosen 05.11.2026)
- **Problem it solves:** since 27.09.2026 a German food label needs certification behind it, so brands need footprints they can defend (briefing of 03.11.2026). For textiles, France's environmental cost display for clothing has been voluntary since 01.10.2025 (Décret n° 2025-957). Since 01.10.2026 anyone may calculate and publish a garment's cost without the brand's consent, and anyone who publishes another environmental score for a garment must also show the official cost (Art. D. 541-244 and D. 541-245). Corrected 05.11.2026: an earlier version said display becomes mandatory, which the decree and the ministry contradict.
- **Test data and SMART measure:** food: Open Food Facts and Agribalyse (licences to check); the AI picks the same Agribalyse category as Open Food Facts for 16 of 20 products. Textiles: Ecobalyse (API terms to check); for 10 garments the app's result matches Ecobalyse's own calculator.
- **Size:** medium for food; textiles adds a second database to map.
- **Main risk:** it must not look like a consumer eco label (UWG), so never use the Eco-Score or Green-Score name. French averages stand in for German products. Open Food Facts already links many products to an Agribalyse entry, sometimes a weak one (Nutella points to unsweetened cocoa powder), and its research tool PEFAP estimates a product's farm-stage footprint from its ingredient list and nutrition facts (no live use on product pages found). So the food version needs its own edge: the hotspots and where supplier data would change the result. Each new sector means mapping its own database.
- **Similar players (researched 05.11.2026):** Open Food Facts (Green-Score and its Agribalyse links), PEFAP (research tool), Ecobalyse (textiles official, food in progress), and Carbonfact and other platforms that build textile scores on Ecobalyse. The full food and textile landscape is in `Capstone Idea and Research.md`. Corrected 05.11.2026: PEFAP was described as built on Agribalyse recipes; it infers its own recipes and uses Agribalyse ingredient values.
- **Other sectors checked 05.11.2026:** construction (ÖKOBAUDAT, the free German building-materials database) overlaps #4, so merge it there rather than here. Electronics and household goods (Open Products Facts) and cosmetics (Open Beauty Facts, no environmental data found) lack open LCA background data. Industrial goods and chemicals need licensed data (ecoinvent, Sphera), and their input would be a spec sheet, which turns the idea into #1.
- **First list:** new. Textiles added 05.11.2026.

### 4. EPD search and GWP extractor
- **Problem it solves:** comparing supplier EPDs means reading PDFs by hand; building LCA and procurement teams do it daily.
- **Test data and SMART measure:** public EPDs from IBU and EPD International. 27 of 30 GWP values right, with the right page.
- **Size:** medium.
- **Main risk:** EPD layouts vary, so each number needs its quote and the user's confirmation.
- **First list:** new.

### 5. Odyss transport agent
- **Problem it solves:** logistics is one route to Scope 3.
- **Test data and SMART measure:** Odyss test routes. 10 shipments match a hand calculation.
- **Size:** small, with a head start.
- **Main risk:** may not count as a new capstone (ask the STL).
- **First list:** #5.

## Parked ideas

Parked 05.11.2026 on Suhas's decision: not for the capstone now, kept for later. Numbered P1 to P5 in their former rank order (#5 to #9), grouped by type like the ranking.

### RAG: answers and checks from the user's documents

The user uploads documents; the app finds the relevant passages by meaning and answers or checks from them, citing the page.

| # | Idea | What the user gets | Version one | Advanced build and features | Why it is parked |
|---|---|---|---|---|---|
| P4 | **KPI measurement-plan designer**<br><br>*Knowledge assistant (answers from the report's KPI table)* | **For:** project leads and sustainability managers starting an AI or efficiency project.<br><br>They get a ready one-page plan of what to measure and how, so the project can later prove its environmental benefit instead of estimating it after the fact. | Input: an AI or efficiency project description.<br><br>Output: a one-page plan with operational and environmental KPIs, baseline method, data sources and the operational-to-environmental translation, citing the report's Table 3. | **Interview mode:** the agent asks questions until the plan is complete.<br><br>**Rubric reviewer:** a subagent scores each plan against a six-point rubric.<br><br>**Hand-off to #2:** once data arrives, the plan's baseline feeds the net-impact calculator. | Small and clear.<br><br>Parked as the fallback if time runs short, or as the first module of #2. |
| P5 | **AI-claim checker for sustainability reports**<br><br>*Document search* | **For:** analysts, investors and journalists reading sustainability reports.<br><br>They see at a glance which AI sustainability claims are backed by real numbers and which are only words. | Pulls every AI sustainability claim from a report PDF.<br><br>Scores each on five checks: a quantity, a baseline, a scope, a time frame and a source.<br><br>A reviewer agent writes a short memo. | **League table:** 30 companies side by side.<br><br>**Year on year:** the same company's claims compared across reports.<br><br>**Watcher:** new reports checked as they are published. | Quick, with a clean evaluation.<br><br>Parked because #1 uses the same pattern with more LCA depth. |

### Own idea: calculators, rule engines and your own products

The core is a calculation or a rule set in code, with AI at the edges, rather than RAG or a data feed.

| # | Idea | What the user gets | Version one | Advanced build and features | Why it is parked |
|---|---|---|---|---|---|
| P2 | **Kompas: environmental duties and funding check for EU small businesses**<br><br>*Own idea (documented but not yet built)* | **For:** consultants advising small businesses in the EU.<br><br>Paste a short company description and get one page listing which environmental laws apply to this client and from when, each linked to the law, so the consultant can defend it.<br><br>Later, each duty comes paired with a grant or certification that helps pay for it, which is the real selling point. | Take a narrow slice of the Kompas plan: Germany only, about 15 rules on packaging, energy audits and customer footprint requests.<br><br>A consultant pastes a client's "About us" text; the AI fills the profile fields and the consultant corrects them.<br><br>Hand-written rules in code decide what applies, each with its date and legal source. The AI writes the plain explanation beside each result and cannot change the list. | **Funding side:** the grants and certifications that pay for each obligation, found by retrieval and checked by a person, as the Kompas design plans.<br><br>**Saved clients and change alerts:** consultants keep client profiles and get an alert when a rule affecting one changes (the payment hook the Kompas docs name).<br><br>**Change-watcher:** a scheduled job watches the legal sources and flags rules for review (this takes in the old EU rules digest idea).<br><br>**More countries:** the Netherlands and France, as planned. | Your own idea, already scoped, with a strong design story: the AI fills the form and explains, code decides.<br><br>Parked for career-fit reasons left out of this public copy, and because it is heavy on legal content. |

### Outside data: public databases, APIs and satellites

The app pulls data from an outside source, optionally on a schedule, and turns it into an answer.

| # | Idea | What the user gets | Version one | Advanced build and features | Why it is parked |
|---|---|---|---|---|---|
| P1 | **Site water-risk screener**<br><br>*Automation on outside data; also works as the phone-app case (GPS)* | **For:** companies with factories or suppliers in many places, and LCA practitioners.<br><br>Type a location and learn in plain words whether water there is scarce, getting scarcer or prone to drought, with the source behind each answer.<br><br>A long site or supplier list becomes a ranked list of the places where water could disrupt the business. | Enter an address, coordinates, a pincode or the phone's location.<br><br>The app finds the river basin the point sits in and shows its water stress, depletion and drought indicators from WRI Aqueduct 4.0, plus the regional groundwater trend from the GRACE satellites.<br><br>Every number comes from the data through code. The AI writes the plain-language explanation and says what the data cannot show: the water level at that exact point. | **Site list:** upload a supplier or site list and get a ranked water-risk table.<br><br>**LCA factor:** the basin's AWARE water-scarcity factor, the method PEF uses, ready for a water footprint.<br><br>**Measured wells:** nearby monitoring-well levels where public data exists (CGWB and India-WRIS in India; German state data to check).<br><br>**Phone app:** an Expo version that uses GPS. | Its career-fit reasons are left out of this public copy.<br><br>Free tools already screen sites by coordinates, and the map data needs heavy geospatial preparation, so it is parked behind #1 to #4. |
| P3 | **Grid-factor watcher for Scope 2**<br><br>*Automation on outside data, run on a schedule* | **For:** companies that report the emissions from the electricity they buy.<br><br>When the official grid figures change, they learn straight away how much their reported emissions move and why, before an auditor or a client asks. | A monthly job fetches German and EU grid intensities from Ember.<br><br>It compares them with the factor each user's footprint uses and recomputes location-based Scope 2 for their sites in code.<br><br>The LLM writes a short note on what changed. | **Market-based Scope 2:** contracts and guarantees of origin beside the location-based figure.<br><br>**Alerts:** an email when a site's footprint moves by more than a set share.<br><br>**More factor sets:** UBA and DESNZ releases, with each version change explained.<br><br>**History:** a chart per site over time. | Small and safe, a clean use of the schedule skill.<br><br>Parked because it shows little LCA depth. |

### Details for each parked idea

#### P1. Site water-risk screener
- **What the data can show:** the GRACE satellites see 300 to 400 km at a time, once a month, and measure all stored water, not groundwater alone. A measured level at a point needs monitoring wells (about 25,000 CGWB stations in India). So the app reports basin risk and a regional trend, never "the groundwater level at your address".
- **Problem it solves:** companies and LCA practitioners need to know whether a site or supplier sits in a water-stressed basin. The free tools give scores without explaining them, and without the factor an LCA needs.
- **Test data and SMART measure:** WRI Aqueduct 4.0 (CC BY 4.0; credit "Source: WRI Aqueduct, accessed on <date>"), GRACE data from NASA, AWARE factors from WULCA or openLCA. For 20 sites, the basin and water-stress category match Aqueduct's own atlas for 20 of 20, and no explanation states a number that is not in the data.
- **Size:** medium to large. The basin maps must be prepared and loaded into the database (Supabase supports PostGIS for the point-in-basin lookup).
- **Main risk:** overclaiming groundwater levels. A skills reason about the geospatial preparation is left out of this public copy. The field is crowded.
- **Similar players (researched 05.11.2026, from their own pages or press):** WRI Aqueduct and the WWF Water Risk Filter (free site screening by coordinates), Waterplan (paid corporate water-risk software using satellite images), 2C Degrees, Vector Center and Resolve Water (water scarcity and supply-chain water risk), Satellize (basin groundwater trend reports), JalDrishti (an Indian app estimating groundwater potential anywhere in India).
- **First list:** new, Suhas's idea of 05.11.2026.

#### P2. Kompas
- **What exists:** a documented product concept; implementation had not started.
- **Problem it solves:** consultants working with European small businesses check from memory which environmental laws apply to a client. Kompas lists the obligations and pairs each with the grant, tax scheme or certification that pays for it.
- **Test data and SMART measure:** Kompas's own plan of two test cases per rule plus a set of sample company profiles. All 30 test cases pass for the 15 rules, and the AI fills the profile fields right for 8 of 10 pasted descriptions.
- **Size:** medium for the Germany slice. The full plan (about 130 rules, three countries) is far beyond the course.
- **Main risk:** wrong applicability advice and stale content, the top risks in Kompas's own risk file, so every rule needs its legal source and a "screening tool, not legal advice" label. Its plan hosts on GitHub Pages with no accounts, so the capstone moves it to Vercel and adds Supabase sign-in, which the brief needs anyway.
- **First list:** new. It replaces the EU product-rules digest, which now sits in its advanced build as the change-watcher.

#### P3. Grid-factor watcher for Scope 2
- **Problem it solves:** factors change under published footprints, so results move while nothing changed on site.
- **Test data and SMART measure:** Ember data (licence and API key to check). Recomputed totals match a hand calculation for 5 sites.
- **Size:** small.
- **Main risk:** the AI part is thin (one note).
- **First list:** #7.

#### P4. KPI measurement-plan designer
- **Problem it solves:** "define KPIs from day one" and "CSOs: join the business case" (report).
- **Test data and SMART measure:** 10 hand-written project descriptions. 8 of 10 plans complete against a six-point rubric.
- **Size:** small.
- **Main risk:** the output is text only, so the evaluation rests on your own rubric. Needs the report to be quotable.
- **First list:** #3.

#### P5. AI-claim checker for sustainability reports
- **Problem it solves:** only 17% of 30 large industrial companies back their claims with a number.
- **Test data and SMART measure:** public sustainability reports. Agrees with your own labels on 25 of 30 claims.
- **Size:** small.
- **Main risk:** shows less modelling skill than #1 and #2, and repeats #1's pattern.
- **First list:** #4.

**Dropped from the first list:** #6 AI footprint advisor (now part of #2), #8 digital product passport drafter (rules still moving, high risk of overclaiming), #9 industrial AI signal tracker (source licences and scraping limits), #10 cooling optimiser (a career-fit reason, left out of this public copy). The EU product-rules digest, briefly #10 of this list, is now part of Kompas (P2).

## Questions for the STL

- When is the capstone due, and when is the showcase? Neither is in the brief.
- May the capstone extend Odyss or reuse its code (sign-in, RLS policies, the OpenRouter wrapper)? This decides #5 and how fast any other idea starts.
- Does it need a new repository in the TuringCollegeSubmissions organisation, as Odyss had?

## Notes for the build

- Design rule carried over from Odyss: the AI never writes a number. Every factor comes from a database through code, and a missing value reads "Not available". Where the AI extracts a number from a document (#1's data intake, #4), it shows the source quote and the user confirms it. Kompas (P2) applies the same rule to decisions: code decides what applies, the AI only fills the form and explains.
- Every idea stores user data, so every one needs RLS on each table and on Storage, an "AI-generated" label and a working "delete my data" route. Test the route with a throwaway account.
- Odyss already has most of the plumbing on this exact stack: server-side OpenRouter calls, Supabase sign-in and RLS, embeddings with `openai/text-embedding-3-small` in pgvector, and a pull request per task.
- Open emission-factor sources instead of ecoinvent (licensed): Ember grid intensities, DESNZ conversion factors, UBA, Agribalyse. Check each licence before shipping.
- Track the capstone agent's own token use and energy, so the project measures both sides too.
- Present with SCR for the story and each idea's SMART measure as the evaluation slide.
- Build takeaways from the OpenAI DevDay deck (26.10.2026): start with one agent, define "verified" first, keep state in a worklog file, consider shipping as a plugin.

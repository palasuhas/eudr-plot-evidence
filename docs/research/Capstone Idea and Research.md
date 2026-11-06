# Product footprint hotspot finder: idea and research

*The "eco-score" capstone for Turing College's Building with AI Agents course. Idea chosen 05.11.2026 after the mentor discussion. Research and source checks done 05.11.2026.*

**Purpose.** This document explains the capstone idea and everything found while researching it, so that you, and the AI agents that will help you build it, start from checked facts instead of assumptions. It says what the app does and for whom, why the timing is right, which open data it can stand on, who already works in this space, what the law allows, and how to build, test and present it within the course.

**Summary.**

- **The idea:** the app takes a food product (a barcode or a photo of its ingredient list), finds its closest match in Agribalyse, France's public food footprint database, and shows which ingredients and life-cycle stages drive the footprint, and where better supplier data would change the result most. Textiles follow later through Ecobalyse, the French state's open calculator.
- **Why now:** since 27 September 2026, German law allows a sustainability label towards consumers only if it rests on a certification scheme or was set by the state, so brands need footprints they can defend. France has run a voluntary textile scheme since 1 October 2025 and settled a food method in May 2026.
- **The data is open but average:** Agribalyse and Ecobalyse's public data are under France's Licence Ouverte, Open Food Facts under the ODbL. Agribalyse describes the typical French product, so the app shows estimates for a typical product, never a label or a grade.
- **The gap:** ingredient-level hotspots and "where supplier data matters" exist today mostly inside paid business tools. A free, open-data tool that explains its results to practitioners is the space this app fills.
- **It fits the brief:** Next.js, Supabase (with pgvector for matching product names), OpenRouter and Vercel, plus the Odyss rule that the AI never writes a number.

> **How to read this document.** Each section opens with a short plain summary, so you can stop after it. Boxes headed **In plain words** explain the technical points. Citations such as [[D4]](https://doc.agribalyse.fr/documentation/les-donnees/methodologie-acv) link straight to the web page; the full list, with dates and how each source was checked, is under *Sources*. Anything that could not be confirmed is marked **not verified**. This is research, not legal advice.

## 1. The idea on one page

The app is a footprint explainer for one product at a time. It does not invent numbers and does not hand out grades: it finds the closest product in a public database, shows what drives that product's footprint, and says in plain words where real data from suppliers would change the answer most.

### What the user gets

- **A footprint in seconds:** scan a barcode or photograph an ingredient list and see the product's estimated climate impact and its overall environmental score, both taken straight from Agribalyse.
- **The hotspots:** the two or three ingredients and the life-cycle stages (farming, processing, packaging, transport, retail, use) that cause most of the impact.
- **Where to spend effort:** a short list of the ingredients where a supplier's own data would move the result most, because they carry the largest share of it.
- **An honest match:** the app shows which database entry it used as a stand-in for the product and lets the user challenge it, because that choice drives every number.
- **A plain explanation:** a short AI-written text, clearly marked as AI-generated, that explains the result without adding any number of its own.

### Who it is for

Food brands, product developers, and the sustainability and LCA consultants who advise them; also students and trainers. It is **not** aimed at shoppers. Two reasons: German law since 27.09.2026 restricts sustainability labels shown to consumers ([[L2]](https://www.recht.bund.de/bgbl/1/2026/43/VO.html), section 2), and ADEME's own guidance advises against showing Agribalyse indicators alone to consumers ([[D9]](https://doc.agribalyse.fr/documentation/utiliser-agribalyse/usage-des-donnees-pour-linformation-des-consommateurs)).

### A walk-through with a real product

1. A consultant scans a jar of Nutella (barcode 3017620422003).
2. The app asks Open Food Facts for the product. Open Food Facts already links it to an Agribalyse entry: code 18100, *unsweetened instant cocoa powder*. Checked live on 05.11.2026 through the Open Food Facts API ([[D17]](https://world.openfoodfacts.org/api/v3/product/3017620422003.json?fields=product_name,ecoscore_data)).
3. That entry is a different product from a hazelnut and cocoa spread. The app flags the match as weak and asks the AI to suggest the three closest Agribalyse entries from the product's name and ingredient list, each with a one-line reason. The user picks one.
4. Code fetches that entry's results from Agribalyse: the climate figure, the overall score, the split by life-cycle stage and, for composed products, the split by ingredient ([[D5]](https://doc.agribalyse.fr/documentation/les-donnees/perimetre-des-donnees-agribalyse)).
5. The screen ranks the stages and the ingredients, and names the two or three that carry most of the impact as the place where supplier data matters most.
6. A short explanation, labelled "AI-generated", says what drives the result and what the stand-in cannot capture (brand, organic or not, real origin).

> **In plain words:** Agribalyse has numbers for about 2,500 typical French foods, not for every branded product. So the app always works through a **stand-in** (a "proxy"): the closest typical food in the database. The Nutella example shows why the app must show the stand-in and let people question it. Picking the stand-in is exactly where an AI helps, and exactly where a person must confirm.

### What it is not

- **Not a label or a grade.** It shows numbers from a public database, explained. It never prints an A to E letter or a seal (see section 2 for why).
- **Not a verification.** It estimates a typical product; it cannot say what one brand's product really emits.
- **Not legal advice,** and not a replacement for an LCA study.

## 2. Why now: the rules in Germany, the EU and France

New EU rules, written into German law, now punish green claims that cannot be proven and ban home-made sustainability labels towards consumers. France is building an official environmental score, starting with clothing. Together they create demand for footprints that are explained and traceable, and they set firm limits on what the app itself may show.

### The EU rule against unproven green claims

- **The law:** Directive (EU) 2024/825, adopted 28 February 2024, amends the EU rules on unfair commercial practices ([[L1]](https://eur-lex.europa.eu/eli/dir/2024/825/oj)).
- **The dates:** member states had to adopt it by 27 March 2026 and must apply it from **27 September 2026** (Art. 4(1)).
- **What it bans, always** (new points in Annex I of Directive 2005/29/EC):
  - point 2a: a sustainability label that is not based on a certification scheme and not set up by public authorities;
  - point 4a: a generic environmental claim ("eco", "green", "climate friendly") when the trader cannot show recognised excellent environmental performance;
  - point 4c: a claim, based on offsetting, that a product has a neutral, reduced or positive greenhouse gas impact.
- **A rule that touches this app directly:** new Art. 7(7) says that a trader offering a service that compares products on environmental characteristics must give information about the comparison method; it counts as material information.

### How Germany wrote it into the UWG

- **The act:** *Drittes Gesetz zur Änderung des Gesetzes gegen den unlauteren Wettbewerb* of 12 February 2026, published in the Bundesgesetzblatt (BGBl. 2026 I Nr. 43) on 19 February 2026 ([[L2]](https://www.recht.bund.de/bgbl/1/2026/43/VO.html)). Checked on recht.bund.de.
- **When:** it applies from 27 September 2026 ([[L2]](https://www.recht.bund.de/bgbl/1/2026/43/regelungstext.pdf)).
- **The banned practices** sit in the UWG's annex: No. 2a (sustainability seals without a certification system or state body behind them), No. 4a (general environmental claims without proven excellent performance) and No. 4c (offset-based neutral or reduced claims) ([[L3]](https://www.gesetze-im-internet.de/uwg_2004/anhang.html)). Everything in that annex is always unlawful towards consumers (§ 3 Abs. 3 UWG, [[L4]](https://www.gesetze-im-internet.de/uwg_2004/__3.html)).
- **The comparison-service rule** is the new § 5b Abs. 3a UWG: the comparison method counts as material information ([[L2]](https://www.recht.bund.de/bgbl/1/2026/43/regelungstext.pdf)).
- **Who can sue:** competitors, listed trade associations, qualified consumer associations, and chambers or trade unions (§ 8 Abs. 3 UWG, [[L5]](https://www.gesetze-im-internet.de/uwg_2004/__8.html)). Consumers cannot get an injunction, but can claim damages (§ 9 Abs. 2, [[L6]](https://www.gesetze-im-internet.de/uwg_2004/__9.html)).

> **In plain words:** since 27 September 2026, a company in Germany that puts its own "eco" seal or a vague "climate friendly" claim on a product can be taken to court by a competitor or a consumer association. That pushes brands towards footprints they can explain and defend. It also means **the app must never produce something that looks like a seal or grade for shoppers**.

### The Green Claims Directive is stalled

The separate EU proposal on substantiating green claims (COM(2023) 166) has not become law. On 20 June 2025 the Commission announced it intends to withdraw it, and the trilogue planned for 23 June 2025 was cancelled. As of 25 October 2026 the European Parliament's tracker marks the file as blocked at the Council, and the Commission's 2026 work programme lists it as pending ([[L7]](https://www.europarl.europa.eu/legislative-train/theme-a-european-green-deal/file-substantiating-green-claims), [[L8]](https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2023/0085(COD))). So the 2024/825 rules above are what apply today.

### France: the environmental cost of clothing

- **The legal basis:** Décret n° 2025-957 of 6 September 2025, in force since **1 October 2025** ([[L9]](https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000052212871)), with an order (arrêté) of the same day that names the official Ecobalyse portal ([[L10]](https://www.legifrance.gouv.fr/eli/arrete/2025/9/6/TECD2515463A/jo/texte)).
- **Voluntary, not mandatory:** brands may choose to show the "coût environnemental" (environmental cost) of a garment. The ministry confirms it is open to companies on a voluntary basis ([[L11]](https://www.ecologie.gouv.fr/presse/mode-durable-laffichage-du-cout-environnemental-vetements-est-lance-partir-du-1er-octobre)). Checked on the ministry page and on Légifrance.
- **Anyone may calculate it:** any person may calculate and communicate a garment's environmental cost, from available or estimated data (Art. D. 541-244). Until 1 October 2026 this needed the brand's agreement or the brand's own published figure; **that condition has now ended** ([[L9]](https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000052212871)).
- **A rule for anyone showing another score:** whoever voluntarily communicates another environmental score for a garment must also show the official environmental cost, and the two must not contradict each other (Art. D. 541-245, [[L9]](https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000052212871)).
- **How it is calculated:** life-cycle assessment based on the EU PEF method, plus French additions for microfibre release, export of worn clothes outside Europe and "non-physical" durability; the result is in impact points, adjusted by a durability factor between 0.67 and 1.45 ([[L12]](https://www.ecologie.gouv.fr/sites/default/files/documents/Fiche-presse-affichage-environnemental.pdf)).

> **Correction, 05.11.2026:** an earlier note in this folder said French textile display becomes **mandatory** on 1 October 2026, based on a consultancy page. The decree and the ministry say it is **voluntary**; what changed on 1 October 2026 is that third parties no longer need the brand's agreement. The same consultancy's own dated article agrees ([[L14]](https://projetcelsius.com/blog/affichage-environnemental-textile-1er-octobre-2026/)).

### France: the environmental cost of food

There is no food decree yet. The ministry says a stabilised food method was adopted in May 2026 and a draft decree is being prepared; the retailer Leclerc already shows the cost on its own-brand products (page updated 05.10.2026, [[L13]](https://www.ecologie.gouv.fr/suivi-convention-citoyenne-climat/les-propositions-pour-le-climat/consommer/article/developper-puis-mettre-en-place-un-score-carbone-co2-score-sur-tous-les)). Checked on the ministry page.

### Rules the app itself must follow

- **EU AI Act, Article 50:** people must be told when they interact with an AI system, and providers of systems that generate text or images must mark the output as AI-generated; the information must be clear at the first interaction at the latest. The regulation applies from 2 August 2026 ([[L15]](https://eur-lex.europa.eu/eli/reg/2024/1689/oj)).
- **GDPR, Article 17:** people have the right to have their personal data erased ([[L16]](https://eur-lex.europa.eu/eli/reg/2016/679/oj)). The brief asks for a working "delete my data" route.
- **The comparison method:** if the app ever acts as a trader's comparison service, it must explain its method (Art. 7(7) of the directive, § 5b Abs. 3a UWG). The app has a method page anyway (section 6), which covers this. Whether a non-commercial student app counts as a "trader" is **not settled** by these sources.

> **In plain words, what this means for the design:**
> 1. No letters, stars, seals or "eco" words on results. Show the database numbers, their source and their limits.
> 2. Aim the app at professionals, not shoppers.
> 3. Publish a method page and link it from every result.
> 4. Label every AI-written text as AI-generated, and let users delete their account and data.
> 5. For textiles, show Ecobalyse's official environmental cost itself, never a home-made textile score.

## 3. Eco-Score, Green-Score and other labels

The idea grew out of the Eco-Score, so it helps to know where that label stands. In short: it was a private French label, it has been renamed Green-Score, Germany never adopted it, and Germany has no public food footprint database of its own.

### Eco-Score became Green-Score

- **Origin:** launched on 7 January 2021 by a group of French food apps and websites, among them Yuka, Marmiton and Open Food Facts ([[E5]](https://www.lalibre.be/economie/conjoncture/2021/01/07/des-plateformes-et-applications-lancent-un-eco-score-pour-evaluer-lempreinte-environnementale-des-produits-alimentaires-H4WN2IU345HAFAXCRWOHOJC3XQ/), [[E4]](https://blog.openfoodfacts.org/en/press-release-open-food-facts-expands-eco-score-across-the-world-calls-for-international-cooperation-to-turn-food-pledges-into-action)). Sources give six, eight or ten founding members.
- **New name:** called Green-Score since the end of 2024, after the organic farming federation IFOAM objected that "eco" suggests "organic" ([[E1]](https://world.openfoodfacts.org/green-score), [[E6]](https://www.retaildetail.eu/news/food/eco-score-has-to-be-renamed-following-complaint/), [[E7]](https://press.colruytgroup.com/colruyt-group-adopts-new-name-change-from-eco-score-to-green-score-helping-customers-make-better-informed-choices-about-the-environmental-impact-of-their-purchases)). Checked on the Open Food Facts page.
- **How it is calculated:** a benchmark for the product's category from Agribalyse, then bonuses (certified production such as organic or fair trade, favourable origins) and penalties (ingredients that harm biodiversity such as palm oil, poor packaging) ([[E1]](https://world.openfoodfacts.org/green-score)). The method page gives a benchmark of 0 to 100, plus or minus up to 25 points ([[E2]](https://world.openfoodfacts.org/green-score-methodology)). Checked on the Open Food Facts page.
- **Status:** its own documentation calls it an experimental indicator with seven classes, A+ to F ([[E3]](https://docs.score-environnemental.com/)). Open Food Facts' summary page says A to E elsewhere, and it covers mainly products sold in France ([[E1]](https://world.openfoodfacts.org/green-score)).

### Planet-Score

A competing French label created by ITAB (the French organic farming institute), the research body Sayari and Very Good Future. It adds pesticides, biodiversity, climate and animal welfare to life-cycle results, across 25 indicators ([[E9]](https://www.foodnavigator.com/Article/2021/07/29/Planet-Score-New-eco-label-factors-in-pesticides-biodiversity-and-animal-welfare), [[E8]](https://www.planet-score.org/)).

### Germany: pilots, canteen labels and no public food database

- **Lidl's Eco-Score pilot:** tested in all Berlin stores from 7 June 2021 on about 140 tea, coffee and dairy products ([[E11]](https://lebensmittelpraxis.de/handel-aktuell/30866-lidl-test-eines-neuen-eco-score.html)), still running in February 2022 ([[E10]](https://unternehmen.lidl.de/pressemitteilungen/2022/220222_eco-score-zwischenbilanz)). A Lidl page seen only as a search snippet dated the end to October 2023; **not verified**. No 2026 activity was found.
- **Canteen climate labels run on one data provider:** the KlimaTeller label in university canteens (43% of dishes in 11 Studierendenwerke at an interim count, 18.06.2025, [[E14]](https://www.klimaschutz.de/sites/default/files/mediathek/dokumente/20250618_Pressemitteilung_KidM_NAHhaft_e._V.%20%281%29.pdf)) and Hamburg's canteen "Umweltscore" from March 2024 ([[E15]](https://www.stwhh.de/fileadmin/user_upload/STW_Hamburg/__Downloads/Presse/Pressemitteilungen/PM_2024/PM_Umweltscore_Mensen_2024_03_14.pdf)) both use Eaternity's data ([[M2]](https://eaternity.org/products/gastro/)).
- **Consumers ask for a state label:** the Verbraucherzentrale Hamburg rechecked 11 climate-labelled foods; only two printed an emissions figure, and it calls for a uniform state climate label (page of 27.06.2024, [[E12]](https://www.vzhh.de/themen/lebensmittel-ernaehrung/klimafreundliche-ernaehrung/klimalabel-was-sagst-du-mir)).
- **No German Agribalyse:** the only free public German life-cycle database found is the Federal Environment Agency's ProBas, a general process database that does not mention food ([[E13]](https://www.probas.umweltbundesamt.de/)). An ifeu study of German food footprints (2020) is a report, not a maintained database, and could not be opened (**not verified**).

> **In plain words:** German products have to be estimated with French averages, because Germany has no public food footprint database. The app must say so on every result.

## 4. The data the app stands on

Everything the app shows comes from three open sources: Agribalyse for food footprints, Open Food Facts for product details and barcodes, and Ecobalyse for textiles. All three can be reused, with credit, but each has limits the app must respect. The licensed ecoinvent database is deliberately left out.

### Agribalyse: the food footprints

- **What it is:** France's public database of life-cycle footprints for food, run by the GIS REVALIM, whose members are INRAE, ADEME, ACTA and ACTIA ([[D3]](https://doc.agribalyse.fr/documentation/le-programme-agribalyse/les-partenaires-du-programme)). First version 2014; it covers more than 200 farm products and more than 2,500 ready-to-eat foods ([[D2]](https://doc.agribalyse.fr/documentation/le-programme-agribalyse/introduction)).
- **Version:** 3.2, published November 2024, built on ecoinvent 3.9.1 and WFLDB 3.5 background data. A next version was planned "during 2026"; none was found on 05.11.2026. ADEME keeps a list of known errors in 3.2 ([[D1]](https://doc.agribalyse.fr/documentation/nous-contactez/evolution-de-la-base-de-donnees)).
- **Number of products, sources conflict:** the documentation says 2,516 finished products ([[D6]](https://doc.agribalyse.fr/documentation/utiliser-agribalyse/acces-donnees)); the open API returned 2,451 rows ([[D12]](https://data.ademe.fr/data-fair/api/v1/datasets/agribalyse-31-synthese/)). Check this when importing.
- **The method:** the EU Environmental Footprint method, version 3.1 ([[D8]](https://doc.agribalyse.fr/documentation/nous-contactez/foire-aux-questions)). Each product has 16 impact indicators plus one overall score in points (Pt) or millipoints (mPt). ADEME says the absolute value of the overall score has no meaning on its own: it is for comparing products ([[D4]](https://doc.agribalyse.fr/documentation/les-donnees/methodologie-acv)).
- **The breakdowns the app needs:** results are split by main life-cycle stage, and for composed products also by ingredient ([[D5]](https://doc.agribalyse.fr/documentation/les-donnees/perimetre-des-donnees-agribalyse)). Checked on the ADEME page. They come as three CSV files (summary, by stage, by ingredient) ([[D6]](https://doc.agribalyse.fr/documentation/utiliser-agribalyse/acces-donnees)) and through open web APIs whose call limits are not documented ([[D11]](https://www.data.gouv.fr/datasets/agribalyse-detail-par-ingredient)).
- **Licence:** Etalab's Licence Ouverte 2.0. Reuse is allowed, commercial reuse included, if the source is credited ([[D7]](https://doc.agribalyse.fr/documentation/utiliser-agribalyse/precautions-et-conditions-dusage), [[D10]](https://www.data.gouv.fr/datasets/agribalyse-synthese)). Using the full inventory version inside LCA software needs an ecoinvent licence; the app uses only the published results ([[D7]](https://doc.agribalyse.fr/documentation/utiliser-agribalyse/precautions-et-conditions-dusage)).
- **Limits the publisher states:** the data describe the "standard majority" product sold in France: conventional ingredients, dominant farming systems, typical packaging. There are no variants for brand, organic, season or local origin, so two products in the same category (an organic and a conventional pizza) cannot be compared. Biodiversity and soil carbon are known gaps ([[D5]](https://doc.agribalyse.fr/documentation/les-donnees/perimetre-des-donnees-agribalyse), [[D8]](https://doc.agribalyse.fr/documentation/nous-contactez/foire-aux-questions)). Checked on the ADEME page.

> **In plain words:** Agribalyse answers "what does a typical kilo of this kind of food cost the environment in France?", not "what does this brand's jar cost?". It is good for finding which ingredients and stages matter, which is exactly what the app does. It is not good for ranking two brands of the same product, so the app never does that. Agribalyse results are normally given per kilogram of product; confirm the unit in the file headers during the import.

### Open Food Facts: the products and barcodes

- **What it is:** an open, crowd-built database of more than 4 million products from 150 countries ([[D14]](https://world.openfoodfacts.org/discover)).
- **Licence:** the database is under the Open Database Licence (ODbL), its individual contents under the Database Contents Licence, and product photos under CC BY-SA, which may contain third-party copyrighted elements such as logos ([[D13]](https://world.openfoodfacts.org/terms-of-use)). Reuse needs credit, and improvements to the database must be shared under the same terms ([[D14]](https://world.openfoodfacts.org/discover)).
- **The API:** version 3 is current (latest 3.6); version 2 is deprecated but still works. Limits: 15 product reads and 10 searches per minute per IP address, and every app must send its own User-Agent in the form `AppName/Version (ContactEmail)` ([[D15]](https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/)). Checked on the documentation page.
- **The Agribalyse link:** for linked products, the field `ecoscore_data.agribalyse` carries the Agribalyse code and name, the data version, a data quality rating, the totals (`ef_total`, `co2_total`) and per-stage values for agriculture, processing, packaging, transportation, distribution and consumption ([[D17]](https://world.openfoodfacts.org/api/v3/product/3017620422003.json?fields=product_name,ecoscore_data)). Checked with a live call. The server documentation already names newer fields `environmental_score_*`, while the live API still returns `ecoscore_*` ([[D16]](https://openfoodfacts.github.io/openfoodfacts-server/dev/ref-perl-pod/ProductOpener/EnvironmentalScore.html)): the code should read both.
- **The Nutella check:** the link Open Food Facts holds for Nutella points to *unsweetened instant cocoa powder* (code 18100), with a data quality rating of 2.84 ([[D17]](https://world.openfoodfacts.org/api/v3/product/3017620422003.json?fields=product_name,ecoscore_data)). One example does not tell how often links are weak, but it shows the app must not trust them blindly.

> **In plain words:** the barcode lookup is free and fast, but limited to 15 lookups a minute per address. The app should store every product it has looked up (a cache), so repeat scans never call Open Food Facts again.

### PEFAP: a research tool that already links the two

PEFAP is an open research tool (MIT licence) that estimates the farm-stage footprint of an Open Food Facts product ([[D18]](https://github.com/openfoodfacts/off-product-environmental-impact)), published in the Journal of Open Source Software in 2022 ([[D20]](https://joss.theoj.org/papers/10.21105/joss.03329)).

- **How it works:** it guesses the possible recipes of a product from its ingredient list and nutrition facts, then applies Agribalyse ingredient values with a Monte Carlo approach, giving a range rather than one number ([[D18]](https://github.com/openfoodfacts/off-product-environmental-impact)).
- **What it leaves out:** packaging, ingredient origin and every stage after the farm; the farm stage is typically about 80% of the total. It does not claim an exact result ([[D19]](https://off-product-environmental-impact.readthedocs.io/en/latest/readme.html)).
- **What the app can reuse:** its list of Open Food Facts ingredients matched to Agribalyse, built from fuzzy-matched candidates checked by hand ([[D19]](https://off-product-environmental-impact.readthedocs.io/en/latest/characterizing-ingredients.html)). It is a ready starting point for the advanced "recipe mode" (section 6), under its MIT licence.
- **Status:** the code was last updated in December 2023; no sign was found that Open Food Facts runs it live on product pages.

> **Correction, 05.11.2026:** the ideas file said PEFAP is "built on Agribalyse recipes" and that Open Food Facts already shows footprints from it. PEFAP infers its own recipes and uses Agribalyse ingredient values, and no live use was found.

### Ecobalyse: textiles, and food in progress

- **Who runs it:** the French ministry of ecological transition (CGDD) and ADEME, with public servants and freelancers from beta.gouv ([[D21]](https://fabrique-numerique.gitbook.io/ecobalyse/ecobalyse-info/lequipe-ecobalyse), [[D22]](https://beta.gouv.fr/startups/ecobalyse.html)).
- **What it covers:** its API calculates textiles, food, objects and vehicles ([[D23]](https://ecobalyse.beta.gouv.fr/api)), but only clothing has a legal basis today (section 2). The food module was flagged as under construction in the API.
- **The method:** built on PEF and common to all its sectors ([[D26]](https://fabrique-numerique.gitbook.io/ecobalyse/def-cout-environnemental/principes-cles)).
- **Licences:** the code is MIT-licensed ([[D24]](https://github.com/MTES-MCT/ecobalyse)). Without an account, the API gives only aggregated scores (the environmental cost and the PEF score), and that data is under Licence Ouverte 2.0 ([[D25]](https://fabrique-numerique.gitbook.io/ecobalyse/ecobalyse-info/conditions-dutilisation)). Checked on the terms page.
- **Detailed impacts need an account:** step-by-step impacts need an API token and come from data gathered under an agreement between ADEME and ecoinvent; only account holders may access them ([[D25]](https://fabrique-numerique.gitbook.io/ecobalyse/ecobalyse-info/conditions-dutilisation), [[D23]](https://ecobalyse.beta.gouv.fr/api)).
- **Reliability:** no call quota, but no guaranteed uptime either ([[D25]](https://fabrique-numerique.gitbook.io/ecobalyse/ecobalyse-info/conditions-dutilisation)).

> **In plain words:** for textiles, the app can show the official French number for free, but not the detailed breakdown behind it unless you open an Ecobalyse account and accept its terms. Check those terms before showing any detail publicly.

### The EU Environmental Footprint method behind the numbers

- **16 impact categories:** climate change, ozone depletion, human toxicity (cancer and non-cancer), particulate matter, ionising radiation, photochemical ozone formation, acidification, three kinds of eutrophication (terrestrial, freshwater, marine), freshwater ecotoxicity, land use, water use, and resource use for minerals and metals and for fossils ([[D27]](https://eur-lex.europa.eu/eli/reco/2021/2279/oj), [[D28]](https://publications.jrc.ec.europa.eu/repository/handle/JRC130796)).
- **One overall score:** each result is divided by a reference value (normalisation), then weighted and added up into a single score in points; in PEF, weighting is mandatory ([[D27]](https://eur-lex.europa.eu/eli/reco/2021/2279/oj)). Climate change carries 21.06% of the weight, the largest share ([[D29]](https://eplca.jrc.ec.europa.eu/permalink/2018_JRC_Weighting_EF.pdf)). EF 3.1 still uses the 2018 weights, and an update of the methods was under way in 2025 ([[D30]](https://ec.europa.eu/transparency/expert-groups-register/core/api/front/document/122469/download)). EF 3.1 is the current reference package ([[D31]](https://knowledge-for-policy.ec.europa.eu/european-platform-life-cycle-assessment-eplca/life-cycle-data-network-lcdn/reference-package_en)).
- **Data quality rating (DQR):** four criteria (technological, geographical and time representativeness, and precision), each scored 1 (excellent) to 5 (poor); the DQR is their average. Bands: up to 1.5 excellent, up to 2.0 very good, up to 3.0 good, up to 4.0 fair, above 4 poor ([[D27]](https://eur-lex.europa.eu/eli/reco/2021/2279/oj)). The Nutella stand-in's 2.84 is therefore "good".

> **In plain words:** an LCA measures many kinds of harm, not just carbon. The EU method squeezes 16 of them into one score so products can be compared. Climate is the biggest single part, about a fifth. The app shows both: the climate figure people recognise, and the overall score with a note that it is only meaningful for comparisons.

### Why not ecoinvent

ecoinvent, the most used background database in LCA, is sold as a paid yearly licence, with a separate licence for putting its data into software ([[D32]](https://ecoinvent.org/offerings/licences/)). Its licence terms bar publishing calculated results live in an app used by third parties, and showing footprints that let buyers compare goods, for example in an e-shop or on a menu ([[D33]](https://ecoinvent.org/app/uploads/2024/07/EULA_new_branding_08_11_2023.pdf)). That rules it out for this app.

Open question: Agribalyse's published results are partly computed with ecoinvent background data, yet ADEME publishes them under the Licence Ouverte. Whether the ecoinvent terms have any bearing on an app that shows only ADEME's published results was **not verified** with ADEME or ecoinvent.

## 5. Who else works on this

Many companies calculate food and textile footprints, but almost all are paid business platforms. The free tools either give a single grade or work one product at a time on averages. Nobody found offers a free, open-data tool that explains a product's hotspots and points to where supplier data matters, which is the space for this app.

### Food

| Tool | What it does | For whom | Free or paid | Hotspots and supplier data |
|---|---|---|---|---|
| Open Food Facts Green-Score ([[E1]](https://world.openfoodfacts.org/green-score)) | A to E environmental grade on an open product database, from Agribalyse plus bonuses and penalties | Shoppers | Free, open data | Breakdown by life-cycle stage; no ingredient breakdown stated |
| Yuka ([[M1]](https://yuka.io/en/)) | Barcode scanner rating food and cosmetics, mainly for health | Shoppers | Free app, paid premium | No; the food score is about health |
| Eaternity ([[M2]](https://eaternity.org/products/gastro/)) | Carbon footprint of food by product and by dish, down to the ingredient | Caterers, restaurants, brands, retailers | Paid | Ingredient-level drill-down; supplier data not stated |
| CarbonCloud ([[M3]](https://carboncloud.com/)) | Product carbon footprints and supplier collaboration across a range | Retailers, brands, suppliers | Paid | Hotspots per product; suppliers enter data into the same model |
| Foodsteps ([[M4]](https://www.foodsteps.earth/)) | Measure, reduce and report food impact, including carbon labels | Food service, manufacturers | Paid | Names hotspot finding and ingredient swaps; collects primary data |
| My Emissions ([[M5]](https://myemissions.co/)) | Carbon accounting for food businesses, product LCAs, menu labels | Brands, wholesalers, food service | Free trial, paid plans | Hotspots not stated; supplier primary data as a feature |
| Klimato ([[M6]](https://klimato.com/carbon-footprint-calculator)) | Maps food purchases and recipes to emission factors | Hotels, caterers, restaurants | Paid | Names finding the highest-emitting ingredients |
| HowGood ([[M7]](https://howgood.com/)) | Large-scale product footprinting for the food industry | Brands, retailers, suppliers | Paid | Hotspots in the sourcing portfolio; supplier data overrides averages |
| Mondra ([[M8]](https://mondra.com/)) | Supply-chain "digital twin" for every food product | Retailers, brands, suppliers | Paid | Ingredient-level hotspots; improves with supplier data |
| Carbon Maps ([[M9]](https://www.carbonmaps.io/)) | Corporate, product and supply-chain emissions in one place | Retailers, brands, manufacturers | Paid | Traces emissions to products, ingredients or suppliers |
| CodeCheck Klima-Score ([[M10]](https://codecheck-app.com/ratings/climatescore/)) | Barcode app rating a food's CO₂ from an estimated recipe, with Eaternity data | Shoppers (German-speaking markets) | Not stated | A rating; no breakdown stated; no supplier data |
| KlimaTeller ([[M11]](https://www.klimateller.de/)) | CO₂ calculator for dishes; low-carbon dishes earn a label | Canteens, caterers, restaurants | Paid after a free trial | Per dish; ingredient breakdown not stated |
| Ecobalyse food module ([[M12]](https://ecobalyse.beta.gouv.fr/)) | Public calculator for the French food environmental cost, on Agribalyse | Brands and the public | Free, open source | Not stated; uses category averages |

### Textiles

| Tool | What it does | For whom | Free or paid | Hotspots and supplier data |
|---|---|---|---|---|
| Ecobalyse textile ([[M12]](https://ecobalyse.beta.gouv.fr/)) | The official calculator of the French textile environmental cost | Any brand | Free, no account for aggregated scores | Breakdown by stage; empty fields get unfavourable defaults, so declaring supplier data lowers the score ([[M21]](https://projetcelsius.com/en/blog/ecobalyse-environmental-cost-calculator/)) |
| Carbonfact ([[M13]](https://www.carbonfact.com/fr/cout-environnemental-logiciel)) | Apparel and footwear LCAs and the French score, integrated with the Ecobalyse API | Apparel and footwear brands | Paid | Shows the data that weigh most on the score; primary factory data |
| Vaayu ([[M14]](https://www.vaayu.tech/)) | Automated impact platform for retail brands; now part of Carbonfact | Retail brands | Not stated | Supplier and business-system data |
| Fairly Made ([[M15]](https://www.fairlymade.com/)) | Trace, measure and improve fashion product impact, including passports | Fashion brands | Paid | Supplier interface from tier 1 to raw materials |
| Glimpact ([[M16]](https://www.glimpact.com/)) | Product and company footprints with EU PEF methods, plus simulation | Companies of all sizes | Not stated | Simulates material and process changes; primary data |
| Crystalchain ([[M17]](https://www.crystalchain.io/)) | Supply-chain data collection turned into compliance and impact outputs | Retailers, luxury, industry | Not stated | Supplier campaigns and per-lot data |
| Clear Fashion ([[M18]](https://www.clear-fashion.com/)) | Calculates and publishes textile scores; consumer scanning app | Brands, retailers, shoppers | Not stated | Not stated |
| Trace For Good ([[M19]](https://www.traceforgood.com/)) | Traceability platform collecting product and supplier data | Brands, retailers | Not stated | Supplier portal |
| Worldly ([[M20]](https://support.worldly.io/hc/en-us/articles/37200584434843-Product-Impact-Calculator-Environmental-Cost-Frequently-Asked-Questions-FAQ)) | French environmental cost inside its product tool | Textile makers and importers | Not stated | One aggregated number |

Descriptions come from each company's own website, checked by a research agent on 05.11.2026, except where a secondary source is linked. Prices and features change often; re-check before quoting any of them.

### Where the gaps are

- **Ingredient-level detail is mostly paid.** The tools that name the ingredients behind a footprint are business platforms (Eaternity, Foodsteps, Klimato, HowGood, Mondra, Carbon Maps). The free consumer apps give a grade or a rating.
- **"Where supplier data would change the result" is also paid,** in CarbonCloud, HowGood, Mondra and Carbonfact. The free public tools run on category averages or penalising defaults.
- **The French food score is early:** no decree yet, and the Ecobalyse food module was still under construction.
- **Germany has no shared food score:** no 2026 trace of Lidl's pilot, a consumer body asking for a state label, and canteen labels resting on one provider.

> **In plain words:** the app is not first to calculate food footprints, and it should not pretend to be. Its angle is being **free, open-data and honest about its limits**, and **explaining** hotspots to people who are learning or advising, a group the paid platforms do not serve.

## 6. How the app works

Version one does one thing well: barcode or photo in, an explained footprint with hotspots out, every number taken from Agribalyse through code. Textiles, recipes and the phone app come after version one is live.

### The flow, step by step

1. **Input:** the user scans or types a barcode, or uploads a photo of an ingredient list. Photos go to Supabase Storage, with only a reference in the database (a rule of the course brief).
2. **Product lookup:** the server asks Open Food Facts for the product (API v3, own User-Agent, cached in Supabase). For a photo, a vision model reads the product name and ingredient list.
3. **Find the stand-in:** if Open Food Facts already links an Agribalyse code, show it. In every case, the AI proposes the three closest Agribalyse entries, found by meaning: the product name and ingredients are compared with embeddings of all Agribalyse product names stored in pgvector. Each suggestion comes with a one-line reason. The user confirms one.
4. **Fetch the numbers:** code reads that entry's totals, stage split and ingredient split from the Agribalyse tables imported into Supabase.
5. **Find the hotspots:** code ranks stages and ingredients by their share of the climate figure and of the overall score. The two or three largest are the hotspots.
6. **Where supplier data matters:** code lists the ingredients with the largest shares: a better figure for a big share moves the total most. The text says plainly that this is a rule of thumb.
7. **Explain:** the AI writes a short explanation from the computed results. It is shown under an "AI-generated" label. A check rejects any explanation that contains a number not present in the results.
8. **Save:** the scan, the confirmed stand-in and the results are saved for the signed-in user, protected by Row Level Security.

> **In plain words:** the AI does the fuzzy jobs (reading a photo, suggesting the closest food, writing the explanation). Code does every sum. A person confirms the one choice that drives all the numbers: the stand-in.

### What the AI does, and what it never does

| The AI may | The AI never |
|---|---|
| read a product photo with a vision model | write, change or round a number |
| suggest three stand-ins, each with a reason | pick the stand-in on its own |
| write a plain explanation of computed results | grade a product or call it "green" or "eco" |
| say what the stand-in cannot capture | follow instructions found in a photo or product text |

The last rule matters because text on a photo or in an ingredient list could contain instructions aimed at the model. The fix is structural, as in Odyss and Kompas: the AI's answers must fit a fixed format and may only refer to entries the code sent it; anything else is discarded.

### The data (a sketch, to settle in the build)

- **Reference tables, readable by all, written only by the import script:** Agribalyse products (code, French and English name, totals, data version, DQR), stage split, ingredient split, and an embedding per product name for matching.
- **User tables, each row owned by one user, with Row Level Security:** scans (barcode or photo reference, product name, sector), matches (the suggested and the confirmed stand-in), results (a frozen copy of the numbers used and the data version).
- **A product cache** of Open Food Facts answers, so repeat scans cost nothing.
- **A `sector` field** on scans and results from day one, so textiles can be added later without a rebuild.

### The method page

One public page, linked from every result, that states the data sources and versions, the stand-in approach and its limits, the hotspot rule, what the AI does, that this is an estimate for a typical product and not a label, and the credits each licence requires (Agribalyse, Open Food Facts).

### The textile module (advanced build)

The user enters a garment's fibre mix, weight and the countries of its main making steps; the app calls the Ecobalyse API and shows the **official environmental cost** and the PEF score, with the stages that drive it where the free API provides them. Detailed per-step impacts need an Ecobalyse account and token and fall under its terms ([[D25]](https://fabrique-numerique.gitbook.io/ecobalyse/ecobalyse-info/conditions-dutilisation)). Because of Art. D. 541-245, the app shows the official cost itself and never a textile score of its own.

### After version one

- **Recipe mode:** map each ingredient of the product to an Agribalyse ingredient, with shares from the label where printed, starting from PEFAP's matched list ([[D19]](https://off-product-environmental-impact.readthedocs.io/en/latest/characterizing-ingredients.html)).
- **What-if swaps:** change an ingredient or the packaging and see the result move.
- **Primary-data slot:** replace one Agribalyse value with a supplier's figure and see the result and its data quality change.
- **Phone app:** an Expo version that scans barcodes with the camera.
- **Defensibility summary:** a one-page note on what a brand would need before any claim could go on a pack.

## 7. Meeting the course brief

Course criteria are omitted. These are the project's proposed implementation choices:

| How this app meets it |
|---|
| Next.js on Vercel; scan, results and method pages |
| Written at the start, kept current |
| Supabase sign-in; RLS on every user table and on photo storage |
| Chat model for suggestions and explanations, vision model for photos, `openai/text-embedding-3-small` for matching, all called from the server |
| Agribalyse product names embedded and searched by meaning |
| Project CLAUDE.md with the "AI never writes a number" rule; a subagent that checks results against the source tables |
| One branch and pull request per milestone |
| Keys only in Vercel and server code; scan before the showcase |
| Label on every explanation and suggestion |
| Deletes the account, scans, matches, results and stored photos; tested with a throwaway account |
| Section 8 |

## 8. How to show it works

These measures can each be checked by a test or a count, and fit SMART.

### Measures

- **Matching:** take 20 products that Open Food Facts already links to Agribalyse, hide the link, and let the app suggest stand-ins. Target: the linked entry is the first suggestion for at least 16 and in the top three for at least 19. Review the misses by hand, since the existing links can themselves be weak (the Nutella case).
- **Number integrity:** an automated test confirms that every number on a results page equals a value in the imported Agribalyse tables. Target: 100%.
- **Explanation check:** over 20 runs, no AI explanation contains a number missing from the results. Target: zero.
- **Textiles (if built):** for 10 garments, the app's environmental cost equals the Ecobalyse calculator's for the same inputs.
- **Compliance:** the delete route removes every row and photo of a test user; a signed-out visitor sees no data.

### The story (SCR)

- **Situation:** since 27 September 2026, German brands can no longer use home-made eco seals or vague green claims towards consumers.
- **Complication:** knowing which ingredients drive a product's footprint, and where supplier data would matter, is locked in paid platforms; free tools give only grades or averages.
- **Resolution:** a free, open-data tool that explains a product's hotspots honestly, with every number traceable to a public source.

## 9. Risks and how to handle them

| Risk | What could go wrong | How to handle it |
|---|---|---|
| Looking like a label | Results read as an eco grade for shoppers | No letters, seals or "eco" words; aim at professionals; method page |
| Weak stand-ins | The proxy is a different product, so every number is off | Always show the stand-in; user confirms; three suggestions with reasons |
| French averages | German products estimated with French data | Say so on every result; never compare brands |
| AI mistakes | Wrong match, invented number, instructions hidden in a photo | Fixed output format, number check, user confirmation |
| Data changes | New Agribalyse version, renamed Open Food Facts fields | Store the data version with each result; read both field names |
| Licences | Missing credit, share-alike duties, ecoinvent terms | Credits on the method page; store only what the licences allow; ecoinvent question open |
| Service limits | Open Food Facts limits, no Ecobalyse uptime guarantee | Cache lookups; import Agribalyse locally instead of calling it live |
| Time | Course ends 24.11.2026 | Version one is food only; textiles and recipe mode wait |

## 10. Suggested build order

A short order of work, not a full plan. The detailed plan comes next, written with the plan skill.

1. **Set-up:** new repository, CLAUDE.md, Supabase project, Vercel, README paragraph; reuse Odyss's sign-in, RLS and OpenRouter code where the course allows it.
2. **Data import:** Agribalyse's three CSV files into Supabase, with names embedded in pgvector; check product counts and units.
3. **Barcode flow:** Open Food Facts lookup with cache and User-Agent; show the linked stand-in.
4. **Matching:** three suggestions by meaning, the user's confirmation.
5. **Results:** stage and ingredient hotspots, the "where supplier data matters" list, the method page.
6. **AI explanation and photo reading,** with the label and the number check.
7. **Compliance and polish:** delete route, security scan, pull request reviews.
8. **Evaluation, README and showcase upload.**

## 11. Open questions

- **For the STL or mentor:** the capstone deadline and showcase date (not in the brief); whether Odyss code may be reused; whether a new repository in the course's GitHub organisation is needed.
- **For you:** the product's name (not "Eco-Score" or "Green-Score", which belong to an existing label, and avoid "eco" words that read as a claim); food first is assumed.
- **For a lawyer, before any public or commercial use:** whether the app counts as a "trader" offering a comparison service (Art. 7(7) of the directive, § 5b Abs. 3a UWG); whether Art. D. 541-245 applies to an app showing Ecobalyse figures; whether the ecoinvent terms touch apps showing ADEME's published Agribalyse results.
- **For the data import:** the product count (2,516 or 2,451); the exact stage list in the stage file (the documentation lists five, Open Food Facts six); the units in the file headers; whether Agribalyse 3.3 arrives during the build.

## 12. Glossary

| Term | What it means |
|---|---|
| ADEME | France's agency for ecological transition; co-publishes Agribalyse and co-runs Ecobalyse |
| Agribalyse | France's public database of food footprints, about 2,500 typical foods |
| AI Act | The EU law on artificial intelligence; Article 50 requires telling people about AI interaction and AI-generated content |
| API | A way for one program to ask another for data, for example the app asking Open Food Facts about a barcode |
| Barcode (EAN) | The number under the stripes on a pack; it identifies the product |
| Cache | A stored copy of an answer, so the same question is not asked twice |
| CO₂e (carbon dioxide equivalent) | All greenhouse gases expressed as the amount of CO₂ with the same warming effect |
| Coût environnemental | "Environmental cost": France's official environmental score, in impact points |
| Data quality rating (DQR) | The EU method's score for how good data is, from 1 (excellent) to 5 (poor) |
| Ecobalyse | The French state's open calculator for the environmental cost of products |
| ecoinvent | A large, paid database of background data used in most LCA software |
| EF method / PEF | The EU Environmental Footprint method for products (PEF) and its impact assessment (EF), version 3.1 |
| Embedding | A list of numbers capturing what a text means, so texts with similar meanings can be found together |
| Generic environmental claim | A vague green statement such as "eco-friendly" with no specific proof |
| Green-Score (formerly Eco-Score) | A private French A to E food label based on Agribalyse plus bonuses and penalties |
| Hotspot | The part of a product's life (an ingredient or a stage) that causes most of its impact |
| Impact category | One kind of environmental harm, for example climate change or water use |
| LCA (life-cycle assessment) | Measuring a product's environmental impact from raw materials to disposal |
| Licence Ouverte / Open Licence 2.0 | France's open-data licence: reuse allowed, also commercially, with credit |
| Normalisation and weighting | Turning 16 different impacts into comparable numbers and adding them into one score |
| ODbL | Open Database Licence: reuse allowed with credit; improvements to the database must be shared the same way |
| Open Food Facts | An open, crowd-built database of products, with barcodes and ingredient lists |
| OpenRouter | One service that gives access to many AI models, used in the course |
| PEFAP | Open research tool estimating a product's farm-stage footprint from Open Food Facts data |
| pgvector | A Supabase add-on that stores embeddings and finds the closest ones |
| Planet-Score | A French food label that adds pesticides, biodiversity and animal welfare to LCA |
| Primary data | Data measured for the real product or supplier, as opposed to averages |
| Proxy or stand-in | The closest typical product in a database, used when the real product is not in it |
| RAG | Fetching relevant data first, then letting the AI answer only from it |
| Rate limit | The most requests a service accepts in a given time |
| Row Level Security (RLS) | Database rules that let each user reach only their own rows |
| Single score | The EU method's one overall number, in points; meaningful only for comparisons |
| Sustainability label (Nachhaltigkeitssiegel) | A seal or logo claiming a product is better for the environment or society |
| User-Agent | The name a program gives itself when it calls a web service |
| UWG | Germany's Act against Unfair Competition, where the new green-claim rules sit |
| Vision model | An AI model that can read images as well as text |

## 13. Sources

All web sources were opened on 05.11.2026 unless marked. "Checked" means I opened the page myself and confirmed the claim; the others were opened and quoted by one of three research agents and are given as they reported them. "Secondary" marks news, law-firm or consultancy pages used where a primary source was missing or as a cross-check.

### Law and policy (L)

- **L1** Directive (EU) 2024/825 (Empowering Consumers for the Green Transition), OJ L, 6.3.2024. <https://eur-lex.europa.eu/eli/dir/2024/825/oj> (read from the Publications Office copy; EUR-Lex blocks automated tools)
- **L2** Drittes Gesetz zur Änderung des Gesetzes gegen den unlauteren Wettbewerb, BGBl. 2026 I Nr. 43, 19.02.2026. <https://www.recht.bund.de/bgbl/1/2026/43/VO.html> and <https://www.recht.bund.de/bgbl/1/2026/43/regelungstext.pdf> (checked)
- **L3** UWG, Anhang (consolidated). <https://www.gesetze-im-internet.de/uwg_2004/anhang.html>
- **L4** § 3 UWG. <https://www.gesetze-im-internet.de/uwg_2004/__3.html>
- **L5** § 8 UWG. <https://www.gesetze-im-internet.de/uwg_2004/__8.html>
- **L6** § 9 UWG. <https://www.gesetze-im-internet.de/uwg_2004/__9.html>
- **L7** European Parliament, Legislative Train: Substantiating green claims, updated 25.10.2026. <https://www.europarl.europa.eu/legislative-train/theme-a-european-green-deal/file-substantiating-green-claims>
- **L8** European Parliament, Legislative Observatory, procedure 2023/0085(COD). <https://oeil.europarl.europa.eu/oeil/en/procedure-file?reference=2023/0085(COD)>
- **L9** Décret n° 2025-957 du 6 septembre 2025 (textile environmental cost), JORF 09.09.2025. <https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000052212871> (checked)
- **L10** Arrêté du 6 septembre 2025 (Ecobalyse portal), JORF 09.09.2025. <https://www.legifrance.gouv.fr/eli/arrete/2025/9/6/TECD2515463A/jo/texte>
- **L11** Ministère de la Transition écologique, press release on the textile environmental cost, 09.09.2025. <https://www.ecologie.gouv.fr/presse/mode-durable-laffichage-du-cout-environnemental-vetements-est-lance-partir-du-1er-octobre> (checked)
- **L12** Ministère de la Transition écologique, press sheet on environmental display, January 2026. <https://www.ecologie.gouv.fr/sites/default/files/documents/Fiche-presse-affichage-environnemental.pdf>
- **L13** Ministère de la Transition écologique, status of the food environmental score, updated 05.10.2026. <https://www.ecologie.gouv.fr/suivi-convention-citoyenne-climat/les-propositions-pour-le-climat/consommer/article/developper-puis-mettre-en-place-un-score-carbone-co2-score-sur-tous-les> (checked)
- **L14** Projet Celsius, "Affichage environnemental textile: 1er octobre 2026", updated 01.10.2026 (secondary). <https://projetcelsius.com/blog/affichage-environnemental-textile-1er-octobre-2026/>
- **L15** Regulation (EU) 2024/1689 (AI Act), OJ L, 12.7.2024. <https://eur-lex.europa.eu/eli/reg/2024/1689/oj> (read from the Publications Office copy)
- **L16** Regulation (EU) 2016/679 (GDPR). <https://eur-lex.europa.eu/eli/reg/2016/679/oj>

### Eco-labels and the German context (E)

- **E1** Open Food Facts, Green-Score. <https://world.openfoodfacts.org/green-score> (checked)
- **E2** Open Food Facts, Green-Score methodology. <https://world.openfoodfacts.org/green-score-methodology>
- **E3** Green-Score official documentation. <https://docs.score-environnemental.com/>
- **E4** Open Food Facts press release, 15.11.2022. <https://blog.openfoodfacts.org/en/press-release-open-food-facts-expands-eco-score-across-the-world-calls-for-international-cooperation-to-turn-food-pledges-into-action>
- **E5** La Libre Belgique, launch of the Eco-Score, 07.01.2021 (secondary). <https://www.lalibre.be/economie/conjoncture/2021/01/07/des-plateformes-et-applications-lancent-un-eco-score-pour-evaluer-lempreinte-environnementale-des-produits-alimentaires-H4WN2IU345HAFAXCRWOHOJC3XQ/>
- **E6** RetailDetail, "Eco-score has to be renamed following complaint", 10.06.2024 (secondary). <https://www.retaildetail.eu/news/food/eco-score-has-to-be-renamed-following-complaint/>
- **E7** Colruyt Group press release, 24.09.2025. <https://press.colruytgroup.com/colruyt-group-adopts-new-name-change-from-eco-score-to-green-score-helping-customers-make-better-informed-choices-about-the-environmental-impact-of-their-purchases>
- **E8** Planet-Score. <https://www.planet-score.org/>
- **E9** FoodNavigator on the Planet-Score, 29.07.2021 (secondary). <https://www.foodnavigator.com/Article/2021/07/29/Planet-Score-New-eco-label-factors-in-pesticides-biodiversity-and-animal-welfare>
- **E10** Lidl Deutschland press release, Eco-Score interim results, 22.02.2022. <https://unternehmen.lidl.de/pressemitteilungen/2022/220222_eco-score-zwischenbilanz>
- **E11** Lebensmittel Praxis on Lidl's Eco-Score test, 2021 (secondary). <https://lebensmittelpraxis.de/handel-aktuell/30866-lidl-test-eines-neuen-eco-score.html>
- **E12** Verbraucherzentrale Hamburg, climate labels, 27.06.2024. <https://www.vzhh.de/themen/lebensmittel-ernaehrung/klimafreundliche-ernaehrung/klimalabel-was-sagst-du-mir>
- **E13** Umweltbundesamt, ProBas. <https://www.probas.umweltbundesamt.de/>
- **E14** NAHhaft e.V., press release "KlimaTeller in der Mensa", 18.06.2025. <https://www.klimaschutz.de/sites/default/files/mediathek/dokumente/20250618_Pressemitteilung_KidM_NAHhaft_e._V.%20%281%29.pdf>
- **E15** Studierendenwerk Hamburg, Umweltscore press release, 14.03.2024. <https://www.stwhh.de/fileadmin/user_upload/STW_Hamburg/__Downloads/Presse/Pressemitteilungen/PM_2024/PM_Umweltscore_Mensen_2024_03_14.pdf>

### Data and methods (D)

- **D1** Agribalyse, versions of the database. <https://doc.agribalyse.fr/documentation/nous-contactez/evolution-de-la-base-de-donnees>
- **D2** Agribalyse, introduction to the programme. <https://doc.agribalyse.fr/documentation/le-programme-agribalyse/introduction>
- **D3** Agribalyse, programme partners. <https://doc.agribalyse.fr/documentation/le-programme-agribalyse/les-partenaires-du-programme>
- **D4** Agribalyse, LCA methodology. <https://doc.agribalyse.fr/documentation/les-donnees/methodologie-acv>
- **D5** Agribalyse, scope of the data. <https://doc.agribalyse.fr/documentation/les-donnees/perimetre-des-donnees-agribalyse> (checked)
- **D6** Agribalyse, access to the data. <https://doc.agribalyse.fr/documentation/utiliser-agribalyse/acces-donnees>
- **D7** Agribalyse, precautions and conditions of use. <https://doc.agribalyse.fr/documentation/utiliser-agribalyse/precautions-et-conditions-dusage>
- **D8** Agribalyse, FAQ. <https://doc.agribalyse.fr/documentation/nous-contactez/foire-aux-questions>
- **D9** Agribalyse, use of the data for consumer information. <https://doc.agribalyse.fr/documentation/utiliser-agribalyse/usage-des-donnees-pour-linformation-des-consommateurs>
- **D10** data.gouv.fr, Agribalyse summary dataset (v3.2, Licence Ouverte 2.0), updated 24.09.2026. <https://www.data.gouv.fr/datasets/agribalyse-synthese>
- **D11** data.gouv.fr, Agribalyse detail by ingredient. <https://www.data.gouv.fr/datasets/agribalyse-detail-par-ingredient>
- **D12** ADEME open data API, Agribalyse summary. <https://data.ademe.fr/data-fair/api/v1/datasets/agribalyse-31-synthese/>
- **D13** Open Food Facts, terms of use. <https://world.openfoodfacts.org/terms-of-use>
- **D14** Open Food Facts, discover. <https://world.openfoodfacts.org/discover>
- **D15** Open Food Facts, API documentation. <https://openfoodfacts.github.io/documentation/docs/Product-Opener/api/> (checked)
- **D16** Open Food Facts server documentation, EnvironmentalScore. <https://openfoodfacts.github.io/openfoodfacts-server/dev/ref-perl-pod/ProductOpener/EnvironmentalScore.html>
- **D17** Open Food Facts API, product 3017620422003 with its Agribalyse data. <https://world.openfoodfacts.org/api/v3/product/3017620422003.json?fields=product_name,ecoscore_data> (checked with a live call)
- **D18** PEFAP repository (off-product-environmental-impact). <https://github.com/openfoodfacts/off-product-environmental-impact>
- **D19** PEFAP documentation. <https://off-product-environmental-impact.readthedocs.io/en/latest/readme.html> and <https://off-product-environmental-impact.readthedocs.io/en/latest/characterizing-ingredients.html>
- **D20** Coste and Hélias, "PEFAP", Journal of Open Source Software, 25.05.2022. <https://joss.theoj.org/papers/10.21105/joss.03329>
- **D21** Ecobalyse, the team. <https://fabrique-numerique.gitbook.io/ecobalyse/ecobalyse-info/lequipe-ecobalyse>
- **D22** beta.gouv.fr, Ecobalyse. <https://beta.gouv.fr/startups/ecobalyse.html>
- **D23** Ecobalyse API documentation. <https://ecobalyse.beta.gouv.fr/api>
- **D24** Ecobalyse source code (MIT licence). <https://github.com/MTES-MCT/ecobalyse>
- **D25** Ecobalyse, terms of use. <https://fabrique-numerique.gitbook.io/ecobalyse/ecobalyse-info/conditions-dutilisation> (checked)
- **D26** Ecobalyse, key principles of the environmental cost. <https://fabrique-numerique.gitbook.io/ecobalyse/def-cout-environnemental/principes-cles>
- **D27** Commission Recommendation (EU) 2021/2279 on the Environmental Footprint methods, OJ L 471, 30.12.2021. <https://eur-lex.europa.eu/eli/reco/2021/2279/oj> (read from the Publications Office copy)
- **D28** JRC, "Updated characterisation and normalisation factors for the Environmental Footprint 3.1 method", 2023. <https://publications.jrc.ec.europa.eu/repository/handle/JRC130796>
- **D29** JRC, "Development of a weighting approach for the Environmental Footprint", 2018. <https://eplca.jrc.ec.europa.eu/permalink/2018_JRC_Weighting_EF.pdf>
- **D30** European Commission, working document on normalisation and weighting, September 2025. <https://ec.europa.eu/transparency/expert-groups-register/core/api/front/document/122469/download>
- **D31** European Commission, EF reference package. <https://knowledge-for-policy.ec.europa.eu/european-platform-life-cycle-assessment-eplca/life-cycle-data-network-lcdn/reference-package_en>
- **D32** ecoinvent, licences. <https://ecoinvent.org/offerings/licences/>
- **D33** ecoinvent, end user licence agreement (version of 01.04.2022). <https://ecoinvent.org/app/uploads/2024/07/EULA_new_branding_08_11_2023.pdf>

### Market (M)

- **M1** Yuka. <https://yuka.io/en/>
- **M2** Eaternity Gastro. <https://eaternity.org/products/gastro/>
- **M3** CarbonCloud. <https://carboncloud.com/>
- **M4** Foodsteps. <https://www.foodsteps.earth/>
- **M5** My Emissions. <https://myemissions.co/>
- **M6** Klimato. <https://klimato.com/carbon-footprint-calculator>
- **M7** HowGood. <https://howgood.com/>
- **M8** Mondra. <https://mondra.com/>
- **M9** Carbon Maps. <https://www.carbonmaps.io/>
- **M10** CodeCheck Klima-Score. <https://codecheck-app.com/ratings/climatescore/>
- **M11** KlimaTeller. <https://www.klimateller.de/>
- **M12** Ecobalyse. <https://ecobalyse.beta.gouv.fr/>
- **M13** Carbonfact, environmental cost software. <https://www.carbonfact.com/fr/cout-environnemental-logiciel> (checked)
- **M14** Vaayu. <https://www.vaayu.tech/>
- **M15** Fairly Made. <https://www.fairlymade.com/>
- **M16** Glimpact. <https://www.glimpact.com/>
- **M17** Crystalchain. <https://www.crystalchain.io/>
- **M18** Clear Fashion. <https://www.clear-fashion.com/>
- **M19** Trace For Good. <https://www.traceforgood.com/>
- **M20** Worldly, Product Impact Calculator FAQ. <https://support.worldly.io/hc/en-us/articles/37200584434843-Product-Impact-Calculator-Environmental-Cost-Frequently-Asked-Questions-FAQ>
- **M21** Projet Celsius, Ecobalyse calculator review (secondary). <https://projetcelsius.com/en/blog/ecobalyse-environmental-cost-calculator/>

### Internal sources

Private source locations are omitted. Public references are listed above.

### What was not verified

- Pages that block automated tools (EUR-Lex, parts of Légifrance and ADEME) were read from official copies or through a summarising tool; their quotes were not compared word for word.
- The end date of Lidl's pilot, the ifeu food study, and any 2026 Lidl activity.
- How many Open Food Facts links to Agribalyse are weak; one example was checked.
- Ecobalyse's live sector list (its web app did not render for the research tools).
- Whether the ecoinvent terms bear on apps showing Agribalyse's published results.
- Company prices, features and customers in section 5, beyond what each website said on 05.11.2026.

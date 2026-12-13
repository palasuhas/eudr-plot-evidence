/**
 * PURPOSE
 *
 *   The method page tells people where every figure comes from and which outside services learn
 *   roughly where their plot is. Both lists are written here once, beside the readers' own source
 *   constants, so the page can never name a version the app does not read.
 *
 * SUMMARY
 *
 *   - Every map, picture and list Deforest Lens reads: what it answers, its version, what it covers and its
 *     licence, with a link.
 *   - Every outside service that learns roughly where a plot is, and what exactly it learns.
 *   - Where Deforest Lens's server runs, when plots are saved and how the separate shipment preview keeps temporary records.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   SOURCES
 *     Names, versions and links come from each reader's constant, so a new edition changes one
 *     place. What each answers, its coverage and its licence are written here, from task 1 and
 *     the providers' own pages (2026-11-13).
 *   SERVICES
 *     Follows Odyss's src/lib/privacy.tsx (plan 2, R4): one entry per outside company, `says`
 *     following the name. A task that adds a service adds it here in the same change. The owner
 *     allowed JRC, Copernicus and the Hansen tile host to learn roughly where a plot is, and chose
 *     to serve the basemap through Deforest Lens's own server so OpenFreeMap never sees the visitor
 *     (2026-11-13).
 *   SERVERS_IN
 *     `fra1` in ../../vercel.json. A region move changes both.
 *
 * → ../app/method/page.tsx
 * → ../../docs/plans/3-plot-lookup/plot-lookup.md
 */
import 'server-only'
import { GFC2020_SOURCE } from './sources/gfc2020'
import { HANSEN_SOURCE } from './sources/hansen'
import { SENTINEL2_SOURCE } from './sources/sentinel2'
import { EU_RISK_SOURCE, TMF_COUNTRY_SOURCE, HANSEN_COUNTRY_SOURCE } from './countries'
import { EVIDENCE_LABEL, BACKGROUND_LABEL, GFC2020_CREDIT, SOURCE_NAMES } from './wording'

import { MODELS } from './ai-models'
import { LOCATE_TEXT_LIMIT } from './read-place'

export const SERVERS_IN = 'Frankfurt'

type Source = {
  shortName: string
  illustration?: { file: string; alt: string }
  name: string
  link: string
  version: string
  answers: string
  covers: string
  licence: string
  label: typeof EVIDENCE_LABEL | typeof BACKGROUND_LABEL
}

export const SOURCES: Source[] = [
  {
    shortName: SOURCE_NAMES.gfc,
    ...GFC2020_SOURCE,
    illustration: { file: "gfc2020", alt: "Aerial illustration of continuous tropical forest canopy" },
    version: `version ${GFC2020_SOURCE.version}, map year ${GFC2020_SOURCE.date}`,
    answers: 'What share of a plot, or which single spot, the EU\'s own forest map labelled forest at the end of 2020.',
    covers: 'The whole world from 80° north to 60° south, in pixels of about 10 metres.',
    licence: GFC2020_CREDIT,
    label: EVIDENCE_LABEL,
  },
  {
    shortName: SOURCE_NAMES.hansen,
    ...HANSEN_SOURCE,
    illustration: { file: "hansen", alt: "Aerial illustration of a clearing at the edge of a forest" },
    version: `${HANSEN_SOURCE.version}, loss years ${HANSEN_SOURCE.date}`,
    answers:
      'How many hectares of tree cover inside a plot were lost in each year since 2021. Tree cover loss counts any trees removed or dead, by felling, fire or storm, in plantations too, so it is not the same as deforestation.',
    covers: 'Land worldwide, in files of 10 by 10 degrees and pixels of about 30 metres. Open sea has no file.',
    licence: 'CC BY 4.0. Source: Hansen/UMD/Google/USGS/NASA.',
    label: EVIDENCE_LABEL,
  },
  {
    shortName: SOURCE_NAMES.sentinel,
    name: SENTINEL2_SOURCE.name,
    illustration: { file: "sentinel2", alt: "Aerial illustration of fields divided by tree lines" },
    link: SENTINEL2_SOURCE.link,
    version: 'the clearest picture from October to December 2020, and from the last 90 days',
    answers:
      'What the box around a plot looked like, in two true-colour pictures, only when you press for them. The cloud figure is the one Copernicus reports for the whole satellite tile.',
    covers: 'Land worldwide, in pixels of 10 metres.',
    licence: `${SENTINEL2_SOURCE.licence}.`,
    label: EVIDENCE_LABEL,
  },
  {
    shortName: SOURCE_NAMES.eu,
    ...EU_RISK_SOURCE,
    version: EU_RISK_SOURCE.date,
    answers: 'Which countries the EU lists as low or high risk under its deforestation regulation. Every country it does not list has the standard level.',
    covers: 'Every country.',
    licence: 'EU legislation, free to reuse.',
    label: BACKGROUND_LABEL,
  },
  {
    shortName: SOURCE_NAMES.tmf,
    ...TMF_COUNTRY_SOURCE,
    answers: 'How many hectares of tropical moist forest each country lost to deforestation, and to degradation, in each year since 2021.',
    covers: 'Countries with tropical moist forest; others read Not available.',
    licence: 'Free of charge, without restriction of use. Vancutsem and others, 2021.',
    label: BACKGROUND_LABEL,
  },
  {
    shortName: SOURCE_NAMES.gfw,
    ...HANSEN_COUNTRY_SOURCE,
    answers: 'How many hectares of tree cover each country lost in each year since 2021, where the canopy covered at least 30%.',
    covers: 'Countries and territories worldwide.',
    licence: 'CC BY 4.0. Source: Hansen/UMD/Google/USGS/NASA, figures by Global Forest Watch.',
    label: BACKGROUND_LABEL,
  },
]

/* Ipregistry asks for its sentence word for word; CC BY-SA 4.0 asks for the licence and the changes
   to be named. The full notices are a static file beside the app (public/third-party-notices.txt). */
export const COUNTRY_DATA_NOTICE = {
  lead: 'This site or product includes Ipregistry ISO 3166 data available from',
  source: 'https://ipregistry.co',
  adapted: 'Country names, codes and aliases are adapted under',
  licence: { name: 'CC BY-SA 4.0', link: 'https://creativecommons.org/licenses/by-sa/4.0/' },
  notices: { name: 'Data, font and icon notices', link: '/third-party-notices.txt' },
}

/* Not read yet, and said so, so nobody assumes it is behind a figure. */
export const NOT_YET_READ =
  "JRC's Tropical Moist Forest map is not read for plots yet: its download cannot be read in pieces, so how Deforest Lens reads it is still to be decided. Its country figures above are read."

export const SERVICES = [
  {
    name: 'Vercel',
    says: ` hosts Deforest Lens. Its servers in ${SERVERS_IN} run every lookup, and it sees every request to the site, such as your address on the internet and the plot or country you sent. Ordinary lookups are not stored unless you save the plot. The separate shipment preview, where enabled, stores temporary records as described below.`,
  },
  {
    name: 'Neon',
    says: ` holds Deforest Lens's database, in ${SERVERS_IN}. If you make an account, Neon stores your email address, a scrambled form of your password, your sign-ins and how many AI requests you made each day. If you save a plot, it also stores its outline and each saved result, under your account, and, for a plot you drew, pasted or uploaded, the file it came from, in a private storage bucket. The shipment preview stores its temporary uploads, source passages, confirmed places, lookup results and conversation records in the database, separately from that bucket. Without an account it stores only a count of recent sign-in attempts from your address on the internet, to slow down password guessing.`,
  },
  {
    name: 'JRC, the European Commission\'s Joint Research Centre,',
    says: " hosts the 2020 forest map. Deforest Lens reads that map under your plot to calculate the figures. The map's forest layer starts on whenever a plot result shows, and its box on the map switches it off; while it is on, our server also requests map tiles for the surrounding area. JRC sees the approximate location and our server’s address.",
  },
  {
    name: 'Google',
    says: " hosts the tree cover loss map's files. As with JRC, Deforest Lens's server reads only the parts under your plot, so Google can tell roughly where it is, and never sees you.",
  },
  {
    name: 'Copernicus, the EU\'s Earth observation programme,',
    says: " sends the satellite pictures, only when you press for them. Deforest Lens's server asks for the box around your plot, so Copernicus sees that box, never you.",
  },
  {
    name: 'OpenFreeMap',
    says: " draws the background map. Deforest Lens's server fetches the map's pieces for the area you look at, so OpenFreeMap learns which areas are viewed, but never your address.",
  },
  {
    name: 'GitHub',
    says: " runs Deforest Lens's nightly job: it copies the database for a backup, leaving out shipment records, sessions and sign-in attempt counts, then erases accounts unused for 12 months. The copy passes through GitHub's machine only while it is sent on, and is deleted there straight after. Separate scheduled jobs remove expired shipment records.",
  },
  {
    name: 'Cloudflare',
    says: " keeps the nightly backups of the database in a private storage bucket, each for 30 days. They hold accounts and saved plots, not the plot files.",
  },
] as const

export const NOTHING_KEPT =
  'Ordinary lookups are not stored unless you have an account and save a plot. The separate signed-in shipment preview, where enabled, stores uploads and review records in the database. Access ends 24 hours after batch creation. Upload bytes are cleared after extraction; remaining records await scheduled deletion, which can run late. Hosted physical deletion and recovery-copy retention still need verification, so the preview is restricted to synthetic shipments. The privacy page explains retention. Deforest Lens writes no plot content to its logs.'

/* The AI (plan 4, tasks 16 to 18; plan 8): who answers, and exactly what each button sends. The models are read from
 * ai-models.ts's list, so the page cannot name one the menu does not hold. */
const MENU = MODELS.map(m => `${m.name} (${m.id}), made by ${m.maker}`).join(', or ')
export const AI_SERVICE = {
  name: 'OpenRouter',
  says: ` passes Deforest Lens's AI requests to an AI model: ${MENU}. ${MODELS[0].name} answers the first summary asked for; once the chat about the plot is open, its menu changes the model for the chat and any later summary. OpenRouter is told to use only providers that do not keep or train on what is sent. For ordinary explanations, the AI rewords what Deforest Lens's code already found; that text is labelled AI-generated, with the model's name, and Deforest Lens refuses explanations holding a number or a verdict. The separate shipment preview uses the model only to choose a retrieval operation, as described below. One job is different: when Deforest Lens's own code cannot read the coordinates in text pasted on the lookup page, Look up sends the lines of that text with numbers or directions, so the AI can point at the coordinates in them. The page says so before Look up is pressed. Deforest Lens keeps a number only if it is written in your own text, and shows you the coordinates to check before any map is searched. It is for signed-in people only, a limited number of times a day, and always uses ${MODELS[0].name}.`,
}
export const AI_JOBS = [
  {
    button: 'Shipment follow-up, in the separate preview',
    sends: "Only a fixed question category, place kind, the previous step's category and allowed retrieval operations. Supplier text, coordinates, filenames and your question stay with the app. The model picks a permitted operation; code reads your authorized records and writes the cited answer, including any figures. Each model call shares the other helpers' daily allowance.",
  },
  {
    button: 'Look up, on text code cannot read',
    sends: `The lines with numbers or directions from the text you pasted or the file you dropped on the lookup page, as they are written: each line holding a digit, a compass direction (north, south, east or west, or a capital N, S, E or W standing alone) or a coordinate word (lat, lon, latitude or longitude, or long before a colon). The other lines are not sent. The text may be up to ${LOCATE_TEXT_LIMIT.toLocaleString('en')} characters. The lines sent hold a plot's location, and anything else written on them, such as a phone number. They are sent only when you press Look up, and only when Deforest Lens's own code could not read the text; the page says so under the box first.`,
  },
  {
    button: 'Chat more, or Ask about this plot after a failed summary',
    sends: "The question is matched to the open plot on your device. Signed-in requests send only fixed descriptions of the evidence to explain. Your question, conversation, years, measurements, plot name and location stay out of the model request. The conversation is kept only while the plot is open.",
  },
  {
    button: 'Explain in plain words',
    sends: "The error codes the file check found, each with Deforest Lens's own sentence for it, and the EU field names involved. Never a coordinate, a plot name or a producer name.",
  },
  {
    button: 'Summarise',
    sends: "Each map's name and Deforest Lens's one-line category for its answer, such as \"labels some or all of the plot as forest\", and whether Deforest Lens's rule found the two maps disagreeing. Never a coordinate, an area, a percentage, a year or the country.",
  },
  {
    button: 'Find the location columns',
    sends: "Each spreadsheet column's heading, which is the sheet's top row, and what Deforest Lens's code says its values look like (latitudes, longitudes, areas or text) with how many cells are blank. If the top row looks like data rather than headings, every heading is sent blank. Never a cell's value.",
  },
] as const

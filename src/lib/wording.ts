/**
 * PURPOSE
 *
 *   The app's fixed words live in one place, so the same idea is never said two ways. The first
 *   is what the app shows when a source has no value for a spot.
 *
 * SUMMARY
 *
 *   - NOT_AVAILABLE is the one wording for a value a source does not have, in full, never shortened.
 *   - The forest map's answer is said as what the map labels the spot, never as a verdict.
 *   - A lookup that fails says whether it was never sent or the server did not answer.
 *   - Satellite pictures carry their date and the cloud cover Copernicus reports, said as its figure.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Every reader returns this constant instead of a blank, a zero or a guess, and every screen and
 *   export shows it as it is.
 *
 * → ../../docs/decisions/code.md#a-value-the-source-does-not-have-is-not-a-value
 */
import { EU_MAX_FILE_MB } from './eu-file-rules'
import { MAX_HECTARES } from './geometry'

export const NOT_AVAILABLE = 'Not available'

export const ONE_SPOT_ONLY =
  'This is what one map shows at one spot. It says nothing about the rest of a plot, or about any change since 2020.'

/* The two ways a lookup can fail before the server answers it. */
export const LOOKUP_NOT_SENT = 'The lookup could not be sent. Please check your connection and try again.'
export const SERVER_DID_NOT_ANSWER = 'The server could not answer just now. Please try again.'

/* Every line of a result carries one of these two labels (plan 3, s05). */
export const EVIDENCE_LABEL = 'Evidence for this plot'
export const BACKGROUND_LABEL = 'Background for the country'

/* The EU's class, said as what the regulation lists, never as Deforest Lens's own judgement. */
export function riskSentence(regulation: string, name: string, euName: string | null, risk: 'low' | 'standard' | 'high') {
  if (risk === 'standard') {
    return `${regulation} does not list ${name}, so ${name} has the standard level the regulation gives every country it does not list.`
  }
  return `${regulation} lists ${euName ?? name} as a ${risk}-risk country.`
}

export const TMF_COUNTRY_WORDS =
  'Tropical moist forest that JRC TMF counts as deforested, and as degraded, in each year, in hectares.'
export const HANSEN_COUNTRY_WORDS =
  'Tree cover lost in each year where the canopy covered at least 30%, in hectares. Loss is not the same as deforestation.'
export const COUNTRY_NOT_IN_DATASET = 'this dataset has no figures for the country.'

/* Satellite pictures: loaded only on request, each said with its date and Copernicus's own cloud figure. */
export const ONE_PLOT_PER_LOOKUP = 'This file holds several plots. Pick one: a lookup covers one plot at a time.'
/* Under the plot card's pick-one list: the whole-file lookup lives in the file check card (owner, 2026-11-16, Q8). */
export const WHOLE_FILE_POINTER = 'To look up every plot at once, paste the same file into "Check a plot file" below.'
/* Short, beside its picture icon, in the result's one row of actions (owner, 2026-11-23, plan 12). */
export const SHOW_PICTURES = 'Satellite pictures'
export const PICTURES_BUSY = 'Fetching…'
/* Under the pictures' own tab, which is already named for them (owner, 2026-12-24). */
export const GET_PICTURES = 'Show pictures'
export const PICTURES_ASK = 'The clearest satellite picture of the plot from late 2020 and one from the last 90 days, to compare yourself.'
export const BEFORE_PICTURE = 'Late 2020'
export const RECENT_PICTURE = 'Last 90 days'
export const PICTURE_WORDS =
  'The clearest Sentinel-2 picture of the box around the plot in each period, as Copernicus reports cloud. Compare them yourself: the app draws no conclusion from them.'
export const cloudSentence = (cloudCover: number) =>
  `Copernicus reports ${cloudCover}% cloud over the whole satellite tile this picture comes from, not just this box.`
export const pictureAlt = (date: string) => `Satellite picture of the box around the plot, ${date}`

/* A plot's result (plan 3, task 5). Each line says what its map shows, never a verdict, and no
 * plot line may hold "compliant", "deforestation-free", "risk", "pass" or "fail". */
export const percent = (share: number) => `${(share * 100).toLocaleString('en', { maximumFractionDigits: 1 })}%`
/* A plot's area as a figure, one decimal: the one format for plotSize, plotArea and My plots' table (PR12-D5). */
export const plotHectares = (hectares: number) => hectares.toLocaleString('en', { maximumFractionDigits: 1 })
export const plotSize = (hectares: number) => `The plot is about ${plotHectares(hectares)} hectares.`
export function gfc2020PlotSentence({ forest, notForest, notCovered }: { forest: number; notForest: number; notCovered: number }) {
  const covered = `The map labels ${percent(forest)} of the plot Forest and ${percent(notForest)} Non-forest, at the end of 2020.`
  return notCovered > 0 ? `${covered} It does not cover the other ${percent(notCovered)}.` : covered
}
/* The tag beside the plot on the map once it is looked up (plan 6, task 4): the same figure as
 * plotSize, short enough to sit on the map. */
export const plotArea = (hectares: number) => `About ${plotHectares(hectares)} hectares`
/* The count on the map while a plot is drawn (owner, 2026-12-24): the limit first, then the area
 * beside it, then what to do when it is over. */
const LIMIT = MAX_HECTARES.toLocaleString('en')
export const AREA_LIMIT = `Up to ${LIMIT} hectares`
/* Under one hectare it keeps two digits, so a small plot never reads as 0. */
export const areaOfLimit = (hectares: number) => `${hectares < 1 ? lossFigure(hectares) : plotHectares(hectares)} of ${LIMIT} hectares`
export const AREA_TOO_LARGE = 'Too large to look up. Make the shape smaller.'
/* The table's title says what it holds, so only the limit of the reading is said (owner,
 * 2026-11-23, plan 12, P12-10). */
export const HANSEN_PLOT_WORDS =
  'The map counts trees removed or dead for any reason, in plantations too, so loss is not the same as deforestation.'
/* The heading above a plot result (approved design DL-02B). The result's loss figure, lossSince2021
 * below, adds every year since 2021, so loss spread over several years never reads smaller than it
 * is (review R33-W7). */
export const STRIP_HEADING = 'Plot evidence'
/* A loss figure in hectares, the one format for the strip, the chat and the plot queue: two
 * significant digits under one hectare, so a small loss never reads as 0 (P4R-1, review R33F-2). */
export const lossFigure = (hectares: number) => hectares.toLocaleString('en', {
  maximumSignificantDigits: hectares > 0 && hectares < 1 ? 2 : undefined, maximumFractionDigits: hectares >= 1 ? 2 : undefined,
})
export function lossSince2021(value: { years: { hectares: number }[]; notCovered: number } | typeof NOT_AVAILABLE) {
  if (value === NOT_AVAILABLE || value.notCovered >= 1 || !value.years.length) return NOT_AVAILABLE
  return `${lossFigure(value.years.reduce((sum, row) => sum + row.hectares, 0))} ha`
}
export const notCoveredSentence = (share: number) => `The map does not cover ${percent(share)} of the plot.`
export const NO_VALUE_FOR_PLOT = 'the map has no value for this plot.'
export const mapUnreachable = (map: string) => `${map} could not be reached just now. Please try again in a moment.`

/* The map on the entry page (task 6). */
export const BASEMAP_UNREACHABLE = 'The background map could not be reached just now.'
export const BASEMAP_REFUSED = 'Not a basemap file.'
export const MAP_LABEL = 'Map for drawing a plot'
export const MAP_HINT =
  'Click to add corners, and drag one to move it. After three corners, finish with the tick beside the last corner, a double-click, Enter, Finish boundary or a click on the first corner; the cross or Escape discards the outline. Undo corner, Backspace or Ctrl+Z takes back a corner. Drag the map to pan; zoom with the wheel, the buttons or the bar under them. To draw a circle, click its centre and then its edge.'
/* The drawing tools' names, the owner's words [Outline | Circle]: the tooltips, the names read
 * aloud and the hint line all use them (owner, 2026-11-23, review PR42-3). Pointer is the mode a
 * finished outline switches to, so it can be reshaped at once. */
export const DRAW_OUTLINE = 'Outline'
export const DRAW_CIRCLE = 'Circle'
export const EDIT_SHAPE = 'Pointer'
/* No tool chosen (plan 11): a click picks up a shape, a drag on empty map pans. */
export const SELECT_SHAPE = 'Select a shape'
export const SELECT_HINT = 'Select a shape to move it or adjust its handles. Drag empty space to pan.'
/* Finishing or dropping an open outline: the button below the map and the tick and cross beside
 * its last corner (owner, 2026-11-22; review PR43-14). */
export const FINISH_BOUNDARY = 'Finish boundary'
export const DISCARD_OUTLINE = 'Discard outline'
/* The one button on the lookup page, the same words for every way in (plan 5, task 4). */
export const LOOK_UP = 'Look up'
export const LOOKING_UP = 'Looking up…'
/* The phone's result sheet closes on this, back to the lookup (plan 6, task 9, the plan's words). */
export const LOOK_UP_ANOTHER = 'Look up another'
/* Heard by a screen reader when a result arrives in the pane; never shown (owner, 2026-11-16, P5R-14). */
export const RESULT_SHOWN = 'The result is shown.'
export const RESULT = 'Result'
export const CLOSE_RESULT = 'Close the result'
/* The heading over a result, and its tabs (owner, 2026-12-24). */
export const NEW_LOOKUP = 'New lookup'
export const CHANGE_PLOT = 'Change plot'
export const CHANGE_LOCATION = 'Change location'
export const RESULT_TABS_NAME = 'Parts of the result'
export const RESULT_TABS = { overview: 'Overview', years: 'Loss by year', pictures: 'Satellite pictures', ask: 'Ask' } as const
export const circleWords = (latitude: unknown, longitude: unknown, radiusMetres: unknown) =>
  `${latitude}, ${longitude}, radius ${Number(radiusMetres).toLocaleString('en')} m`
export const FILE_NOT_SHOWN = 'This file could not be shown on the map. It can still be looked up.'
/* The lookup's start page (owner, 2026-11-21): one line of help under the chosen way. */
export const START_HELP_COORDINATES = 'Paste or type coordinates: one for a single location, three or more for the corners of a plot.'
/* After the start help: Tab in the empty box puts the example in (owner, 2026-11-23). */
export const TAB_TO_TRY = 'Press Tab in the empty box to try the example.'
/* The radius box's + and − buttons, read aloud. */
export const radiusBox = (byDefault: number, short: boolean) => `${short ? 'Radius, metres' : 'Radius in metres'} (${byDefault})`
export const radiusUp = (metres: number) => `Radius ${metres} metres more`
export const radiusDown = (metres: number) => `Radius ${metres} metres less`
export const START_HELP_FILE = 'Drop in a plot file, or paste what it holds: GeoJSON, or a list of coordinates.'
export const SWAP_ORDER = 'Swap latitude and longitude'
/* The File way's two buttons (owner, 2026-12-24): an upload, or the sample the app carries. */
export const CHOOSE_FILE = 'Choose file'
export const TRY_SAMPLE = 'Try a sample'
/* The one AI job that reads a person's own text (owner, 2026-11-21; plan 11), only its lines with
 * numbers or directions (plan 13): the AI points at the coordinates, and code keeps only numbers it
 * finds written in those lines. The first line shows
 * under the box before Look up is pressed, so nothing is sent unannounced (review of PR #50, H1). */
export const AI_WILL_READ =
  'Deforest Lens could not read coordinates in this text. Look up will send the lines with numbers or directions to an AI service to find them, once you are signed in, and you check what it finds before any map is searched.'
export const AI_READING = 'The AI is reading the coordinates…'
export const CHECK_COORDINATES = 'Check the coordinates before looking up'
export const CONFIRM_LOOK_UP = 'Confirm and look up'
export const FILE_NOT_READ = 'This file could not be read. Choose it again or paste what it holds.'
export const AI_FOUND_NOTHING = 'The AI found no coordinates in this text that Deforest Lens could confirm.'
export const AI_TOO_MANY_COORDINATES =
  'This text holds more coordinates than the AI can point at in one go. A plot with many corners reads best as a GeoJSON file.'
export const AI_TEXT_TOO_LONG = 'This is too long for the AI to read. Paste only the part that holds the coordinates.'

/* The EU file check (plan 4, task 11). The rules' own sentences live beside their sources in
 * eu-file-rules.ts; these are the card's words around them. None calls a file valid or accepted. */
export const CHECK_FILE = 'Check file'
/* The file check page's two sections and its fault count (plan 5, task 5). */
export const FILE_SECTION = 'The file'
export const FOUND_SECTION = 'What was found'
/* Every place in the file that breaks a rule, the sum of the list's own counts (owner, 2026-11-16, P5R-6). */
export const faultCount = (places: number) => (places === 1 ? 'One place to fix' : `${places.toLocaleString('en')} places to fix`)
/* "Too large", not "over 4 MB": the limit counts the request, which is a little larger than the file
 * (wrap-up, P4R-5). 4 MB is geometry.ts's MAX_BODY_BYTES; scripts/file-check.test.mjs fails if the
 * two drift apart. */
export const FILE_TOO_LARGE =
  `That file is too large to check at once: Deforest Lens takes files of up to about 4 MB. The EU's own limit is ${EU_MAX_FILE_MB} MB of plot files per due diligence statement, so Deforest Lens's limit is not the EU's.`
export const noRuleBroken = (page: { title: string; updated: string }) =>
  `No rule on the EU's page "${page.title}" (updated ${page.updated}) or its Validation Rules was found broken in this file. Deforest Lens checks only the rules those pages state.`
export const othersBrokeNone = (plots: number) =>
  `${plots === 1 ? 'The other plot breaks' : `The other ${plots.toLocaleString('en')} plots break`} none of those rules.`
export const plotLabel = (name: string | null, i: number) => name ?? `Plot ${i + 1}`
/* The file check's summary line (approved design DL-04): a count of plots, the server's. */
export const plotCount = (plots: number) => (plots === 1 ? '1 plot' : `${plots.toLocaleString('en')} plots`)
export const faultWhere = (where: string | null, count: number) =>
  [where, count > 1 ? `${(count - 1).toLocaleString('en')} more like it in this plot` : null].filter(Boolean).join('; ')
export const FILE_NOT_CHECKED = 'That file could not be checked. Please make sure it is a GeoJSON plot file or a CSV spreadsheet, and try again.'
export const tooManyPlots = (plots: number, most: number) =>
  `That file holds ${plots.toLocaleString('en')} plots. Deforest Lens checks up to ${most.toLocaleString('en')} in one file; please split it.`
export const CROSSINGS_UNCHECKED =
  'This file holds more outline than Deforest Lens can test for crossings in time, so whether this outline crosses itself was not checked. Every other rule was.'

/* The corrected file (plan 4, task 12). Nothing changes without a tick. */
export const CORRECTIONS_HEADING = 'Changes Deforest Lens can make for you'
export const CORRECTIONS_HINT =
  'Each of these faults has one right fix. Tick the ones you want: Deforest Lens makes only those, in a copy of your file, here in your browser. Nothing is sent.'
export const DOWNLOAD_CORRECTED = 'Download a corrected file'
export const NEEDS_YOU =
  'The other faults listed above need you: Deforest Lens cannot fix them without guessing what the plot should be.'

/* The spreadsheet reader (plan 4, task 13). Code describes each column; the person picks. */
export const BUILD_PLOTS = 'Build the plot file'
export const CSV_UNREADABLE = 'The spreadsheet could not be read. Please save it as CSV and try again.'
export const CSV_UNCLOSED_QUOTE =
  'A quotation mark in the spreadsheet is never closed, so its rows cannot be told apart. Please close it and try again.'
export const DOWNLOAD_BUILT = 'Download the plot file'
export const CSV_EMPTY = 'That spreadsheet has no rows under its headings.'
export const CSV_PICK_BOTH = 'Pick the column that holds latitudes and the one that holds longitudes.'
export const CSV_SAME_COLUMN = 'Latitude and longitude must come from two different columns.'
export const csvTooBig = (columns: number, rows: number) =>
  `That spreadsheet is too large to read at once. Deforest Lens reads up to ${columns} columns and ${rows.toLocaleString('en')} rows; please split it.`
export const COLUMNS_HINT =
  "Here is what Deforest Lens found in each column. Say which holds each plot's latitude and longitude, and if there are any, its area in hectares and its name."
export const COLUMN_ROLES = { latitude: 'Latitude', longitude: 'Longitude', area: 'Area, hectares (optional)', name: 'Plot name (optional)' } as const
const KIND_WORDS = { latitude: 'latitudes', longitude: 'longitudes', hectares: 'areas in hectares' } as const
const list = (words: string[]) => (words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} or ${words.at(-1)}`)
export function columnSentence({ looksLike, blank, range }: { looksLike: string[]; blank: number; range: { min: number; max: number } | null }) {
  const kinds = looksLike.filter((k): k is keyof typeof KIND_WORDS => k in KIND_WORDS).map((k) => KIND_WORDS[k])
  const what = range === null
    ? 'Text.'
    : `Numbers from ${range.min.toLocaleString('en')} to ${range.max.toLocaleString('en')}. ${kinds.length ? `Could be ${list(kinds)}.` : 'Too large for a latitude or longitude.'}`
  return blank > 0 ? `${what} ${blank === 1 ? 'One row has' : `${blank.toLocaleString('en')} rows have`} nothing here.` : what
}
const PROBLEM_WORDS = {
  blank: 'is blank',
  latitude: 'has no latitude from -90 to 90',
  longitude: 'has no longitude from -180 to 180',
  area: 'has an area that is not a number of hectares above zero',
} as const
export const rowProblem = ({ row, reason }: { row: number; reason: keyof typeof PROBLEM_WORDS }) =>
  `Row ${row} ${PROBLEM_WORDS[reason]}, so no plot was built from it.`
export const plotsBuilt = (plots: number) => `${plots === 1 ? 'One plot' : `${plots.toLocaleString('en')} plots`} built from the spreadsheet.`

/* The evidence sheet (plan 4, task 14): a print layout of a result the page already holds. */
export const PRINT_SHEET = 'Print evidence sheet'
export const PRINT = 'Print'
export const SHEET_TITLE = 'Evidence sheet: what public maps show for this plot'
/* `at` is the server's stamp on the answer, shown in the reader's own time zone, which timeStyle long names. */
export const lookedUpAt = (at: string) =>
  `Looked up ${new Date(at).toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'long' })}.`
export const SHEET_NOTE =
  'Each line says what its named map shows for this plot, with its source. Deforest Lens draws no conclusion from them.'
export const SHEET_METHOD = 'How each map was read, and what it can and cannot show:'
export const OUTLINE_LABEL = 'The plot outline, north up, not to a fixed scale.'

/* Every plot in a file, looked up in one go (plan 4, task 15). */
export const LOOK_UP_EVERY_PLOT = 'Look up every plot'
export const STOP = 'Stop'
export const TRY_AGAIN = 'Try again'
export const OPEN_RESULT = 'Open'
export const PRINT_ALL_SHEETS = 'Print all evidence sheets'
export const NOT_LOOKED_UP = 'Not looked up'
export const NOT_SENT = 'Not sent: Deforest Lens looks up outlines and single points'
export const WAITING = 'Waiting'
export const POINT_NOT_HANSEN = 'Not read for a point'
export const QUEUE_PACE =
  'Plots are looked up one at a time, about one every two seconds, to stay within the lookup limit everyone shares.'
export const tooManyForQueue = (plots: number, most: number) =>
  `This file holds ${plots.toLocaleString('en')} plots. Deforest Lens looks up at most ${most} in one go, so look these up one by one.`
export const queueCount = (done: number, plots: number) => `${done.toLocaleString('en')} of ${plots.toLocaleString('en')} plots looked up.`
/* A row's two lines, short. Each says how much of the plot its map does not cover, as the full result
 * does, and small losses keep their digits rather than reading as 0 (wrap-up, P4R-1). */
const uncovered = (share: number) => (share > 0 ? `; the map does not cover ${percent(share)}` : '')
export const queueForest = ({ forest, notCovered }: { forest: number; notCovered: number }) =>
  `${percent(forest)} Forest at the end of 2020${uncovered(notCovered)}`
export const queueLoss = (hectares: number, notCovered: number) =>
  `${lossFigure(hectares)} ha lost since 2021${uncovered(notCovered)}`

/* Saved plots (plan 4, task 8). */
export const PLOT_NAME_LIMIT = 80
/* Plots one account may keep, each plot's first result with a file of up to 4 MB (SEC3-3, owner 2026-11-18). */
export const PLOTS_PER_ACCOUNT = 300
export const PLOTS_FULL = `This account already keeps ${PLOTS_PER_ACCOUNT} plots, the most one account may. Delete one to save another.`
export const MY_PLOTS = 'My plots'
export const SAVE_PLOT = 'Save plot'
export const SAVE = 'Save'
export const SAVING = 'Saving…'
export const PLOT_NAME = 'Name for this plot'
/* In the Save dialog (review of PR #50, L10): saving replaces the result on screen, so a summary
 * or chat about the first one goes. */
export const SAVE_NOTE =
  'Saving looks the plot up once more on the server and keeps that result. Any summary or chat about this result is cleared.'
export const savedAs = (name: string) => `Saved as "${name}".`
export const NAME_NEEDED = `Give the plot a name of up to ${PLOT_NAME_LIMIT} characters.`
export const SAVE_NEEDS_ACCOUNT = 'Saving a plot needs an account. Please sign in first.'
export const ONLY_PLOTS_SAVED = 'Only a plot can be saved: draw an outline, drop a circle or give a file.'
export const PLOT_NOT_SAVED = 'That plot is not among your saved plots.'
export const NOT_FROM_THIS_SITE = 'That request did not come from this site, so nothing was changed.'
export const SAVE_FAILED = 'The plot could not be saved just now. Please try again.'
export const LOOK_UP_AGAIN = 'Look up again'
export const DELETE_PLOT = 'Delete this plot'
export const DELETE_FAILED = 'The plot could not be deleted just now. Please try again.'
export const confirmDelete = (name: string) =>
  `Delete "${name}" and every result saved for it? This cannot be undone.`
export const NO_SAVED_PLOTS = 'No plots saved yet. Look up a plot, then press "Save this plot" under its result.'
export const SIGN_IN_FOR_PLOTS = 'to see the plots you saved.'
export const savedOn = (at: string) => `Saved result, looked up ${new Date(at).toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'long' })}.`
/* A date the server writes, so in UTC with the zone named: the server cannot know the reader's zone. */
export const utcDate = (at: string) =>
  `${new Date(at).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' })} UTC`
export const DOWNLOAD_RESULT_FILE = 'Download the plot file it came from'
export const DOWNLOAD_FAILED = 'The plot file could not be fetched just now. Please try again.'
/* A file is kept only when a drawn, pasted or uploaded plot is first saved: a circle's file would be
 * the form's three fields, and "Look up again" sends Deforest Lens's own rebuilt outline (DR3-6). */
export const NO_RESULT_FILE =
  'Plot file: Not available. A file is kept only when a drawn, pasted or uploaded plot is first saved, not for a circle, a later lookup or an older result.'
/* A result whose file storage no longer holds, after a deletion that stopped partway (RV10-6). */
export const RESULT_FILE_GONE = 'Plot file: Not available. Storage no longer holds the file this result came from.'
export const RESULTS_HEADING = 'Saved results, newest first'
/* The commit Deforest Lens ran on, shortened as git shows it; Not available on a machine that is not Vercel. */
export const ranOn = (commit: string) => `Deforest Lens version (commit): ${commit === NOT_AVAILABLE ? NOT_AVAILABLE : commit.slice(0, 7)}.`

/* Delete my data, and the privacy page (plan 4, task 9). */
export const ACCOUNT = 'Your account'
export const PRIVACY = 'Privacy'
export const DELETE_ACCOUNT = 'Delete my account and data'
export const DELETING = 'Deleting…'
export const DELETE_ACCOUNT_WHAT =
  'This erases your account, every plot you saved with each of its results, and your count of AI requests. It cannot be undone.'
export const DELETE_ACCOUNT_PASSWORD = 'Your password, to confirm'
export const CONFIRM_DELETE_ACCOUNT = 'Delete your account and everything saved under it? This cannot be undone.'
export const WRONG_PASSWORD = 'That password does not match this account. Nothing was deleted.'
export const DELETE_ACCOUNT_FAILED = 'Your account could not be deleted just now. Nothing was deleted. Please try again.'
export const INACTIVE_ERASED =
  'An account not used for 12 months is erased, with everything saved under it, without a warning first: Deforest Lens sends no email.'
export const SIGN_IN_FOR_ACCOUNT = 'to see or delete your account.'
/* The sign-in page, for someone already signed in, instead of an empty form (review PR12-N3). */
export const alreadySignedIn = (email: string) =>
  `You are already signed in as ${email}. To use another account, sign out first.`
export const ACCOUNT_UNREACHABLE = 'Your account could not be reached just now. Please try again in a moment.'

/* The AI's wording (plan 4, tasks 16 to 18). Every AI text carries AI_LABEL (CLAUDE.md), followed
 * by the name of the model that wrote it (plan 8). */
export const AI_LABEL = 'AI-generated'
export const AI_MODEL_PICK = 'AI model'
/* The label on every AI answer, and each line of the model menu: one place for both (review PR13-S1). */
export const aiLabel = (model: string) => `${AI_LABEL} by ${model}`
/* Beside the label in the plot chat, where the AI speaks about what the evidence means (owner, 2026-11-23). */
export const AI_MISTAKES = 'AI can make mistakes'
/* The chat's usage ring's words: every AI request counts, not only the chat's (owner, 2026-11-23). */
export const aiUsage = (used: number, limit: number) => `${used} of ${limit} AI requests used today`
export const aiModelOption = (model: string, maker: string) => `${model}, by ${maker}`
export const AI_ASKING = 'Asking the AI…'
export const AI_NEEDS_ACCOUNT = 'needs an account.'
export const AI_NEEDS_ACCOUNT_SENTENCE = 'The AI needs an account. Please sign in first.'
export const AI_LIMIT_REACHED = "You have used all of today's AI requests. They start again tomorrow (UTC)."
export const AI_FAILED = 'The AI could not answer just now. Everything else on this page still stands.'
export const AI_REFUSED = "The AI's answer broke Deforest Lens's rules for AI text, so it is not shown. You can ask again, or pick another AI model."
/* An answer the model stopped writing because it ran out of room, which may end mid-sentence, is
 * never shown as if it were finished (plan 13, task 1). */
export const AI_CUT_OFF = 'The AI ran out of room before it finished its answer, so it is not shown. You can ask again, or pick another AI model.'
export const AI_BAD_REQUEST = 'That request could not be read. Please try again from the page.'
export const EXPLAIN_ERRORS = 'Explain in plain words'
export const FIND_COLUMNS = 'Find the location columns'
export const COLUMNS_FILLED =
  "The choices below are filled in with the AI's suggestion. Check each one: nothing is built until you press the button."

/* "Summarise" (s13, plan 4, task 18; plan 11). Code puts each map's answer in one category, and code
 * decides whether the maps disagree; the AI only puts these into sentences. The category words hold
 * no digit, so the AI is never handed a number to repeat. Once a summary is in, the same button
 * opens the chat (P11D-3); with none, CHAT_TITLE opens it, as the chat needs no AI (review of
 * PR #50, M2). British spelling, as the rest of the app (owner, 2026-11-23). */
export const SUMMARISE = 'Summarise'
export const SUMMARISING = 'Summarising…'
export const RETRY_SUMMARY = 'Retry summary'
/* The summary's place in the result's Overview (owner, 2026-12-24). */
export const PLAIN_WORDS = 'In plain words'
export const PLAIN_WORDS_NOTE = 'An AI-written summary of these readings.'
/* Short, so the result's actions keep one row (owner, 2026-11-23, plan 12). */
export const CHAT_MORE = 'Chat more'
export const AI_MODEL = 'AI model'
export const GFC2020_CATEGORIES = {
  forest: 'labels some or all of the plot as forest at the end of its reference year',
  'no-forest': 'labels none of the plot as forest at the end of its reference year',
  'part-no-forest': 'covers only part of the plot, and labels none of that part as forest at the end of its reference year',
  'not-covered': 'does not cover the plot',
  'not-available': 'gave no answer for the plot',
} as const
export const HANSEN_CATEGORIES = {
  loss: 'records tree cover loss inside the plot in the years after that',
  'no-loss': 'records no tree cover loss inside the plot in the years after that',
  'part-no-loss': 'covers only part of the plot, and records no tree cover loss in that part in the years after that',
  'not-covered': 'does not cover the plot',
  'not-available': 'gave no answer for the plot',
} as const
export type PlotCategories = { gfc2020: keyof typeof GFC2020_CATEGORIES; hansen: keyof typeof HANSEN_CATEGORIES }

/** Code's category for each map's answer. Typed loosely so the browser and the server share it.
 * A map covering only part of the plot says "none" only of that part (DR3-2); forest or loss found
 * in the part it covers is true of the plot, so those keep their plain category. */
export function plotCategories(answer: {
  gfc2020: { value: { forest: number; notCovered: number } | typeof NOT_AVAILABLE }
  hansen: { value: { years: { hectares: number }[]; notCovered: number } | typeof NOT_AVAILABLE }
}): PlotCategories {
  const g = answer.gfc2020.value
  const h = answer.hansen.value
  return {
    gfc2020: g === NOT_AVAILABLE ? 'not-available' : g.notCovered >= 1 ? 'not-covered' : g.forest > 0 ? 'forest' : g.notCovered > 0 ? 'part-no-forest' : 'no-forest',
    hansen: h === NOT_AVAILABLE ? 'not-available' : h.notCovered >= 1 ? 'not-covered' : h.years.some((y) => y.hectares > 0) ? 'loss' : h.notCovered > 0 ? 'part-no-loss' : 'no-loss',
  }
}

/** Code's written rule: the maps disagree when the forest map shows no forest on the plot but the
 * loss map records tree cover lost there afterwards. A forest map covering only part of the plot
 * is not a disagreement: the loss may lie in the part it does not cover (DR3-2). */
export const mapsDisagree = ({ gfc2020, hansen }: PlotCategories) => gfc2020 === 'no-forest' && hansen === 'loss'

/* The first Tab stop on every page: past the rail to the page itself (task 20, W20-3). */
export const SKIP_TO_PAGE = 'Skip to the page'

/* The result labels (plan 6, task 17; owner, P6D-23 to P6D-31). Each names the map it reads. */
export const LABEL_LOSS = 'Tree-cover loss since 2021: Hansen map'
export const LABEL_NO_LOSS = 'No tree-cover loss since 2021: Hansen map'
export const LABEL_PART_NOT_COVERED = 'Part of the plot not covered'
export const LABEL_FOREST_2020 = 'Forest at the end of 2020: JRC map'
export const LABEL_NO_FOREST_2020 = 'No forest at the end of 2020: JRC map'
export const LABEL_NOT_FOREST_2020 = 'Not forest at the end of 2020: JRC map'
export const lossHectares = (hectares: number) => `${hectares.toLocaleString('en', { maximumFractionDigits: 2 })} hectares`

/* My plots as a list with a reading pane (plan 6, task 10; plan 5, task 6). */
export const SEARCH_PLOTS = 'Search your saved plots by name'
export const NO_PLOT_MATCHES = 'None of your saved plots has that in its name.'
export const PICK_A_PLOT = 'Choose a plot to see its saved results here.'
export const BACK_TO_PLOTS = 'Back to my plots'
export const SAVED_PLOT = 'Saved plot'
export const CLOSE_SAVED_PLOT = 'Close the saved plot'
export const READING_PLOTS = 'Reading your plots…'
export const READING_PLOT = 'Reading the plot…'

/* A page or a part of one waiting for the server, said in one shared look (../components/Loading.tsx). */
export const READING_ACCOUNT = 'Reading your account…'
export const READING_COUNTRIES = 'Reading the country list…'
export const READING_COUNTRY = 'Reading the country…'
export const READING_SETTINGS = 'Reading settings…'
export const LOAD_STALLED = 'This is taking longer than it should. Reload the page to try again.'

/* A button's words while it works (../components/Waiting.tsx). */
export const SIGNING_IN = 'Signing in…'
export const CREATING_ACCOUNT = 'Creating account…'
export const SIGNING_OUT = 'Signing out…'
export const CHECKING_FILE = 'Checking…'
export const BUILDING_FILE = 'Building…'
/* The country list's column heads (../app/countries/page.tsx); the loss in the plot result's own unit. */
export const COUNTRY_COLUMNS = { country: 'Country', map: 'Hansen map', loss: 'Loss since 2021, ha', eu: 'EU classification (background)' } as const
export const PLOTS_COLUMNS = { plot: 'Plot', size: 'Size, hectares', last: 'Last looked up', results: 'Saved results' } as const

/* A confirmation the app asks in its own dialog, Cancel first (plan 5, task 6). */
export const CANCEL = 'Cancel'

/* A web address with no page behind it (plan 5, task 6). */
export const NOT_FOUND = 'There is no page at this address'
export const NOTHING_LOST = 'Nothing you saved or looked up was lost.'
export const GO_HOME = 'Go to Look up a plot'

/* The 2020 forest map's citation and licence. CC BY 4.0 asks for the licence and the owner beside
 * the credit wherever the map's figures appear (review R33-C1). */
/* One citation for the result card, the Sources page and the map's credit line (review R33-S4). The
 * version is sources/gfc2020.ts's, which the browser cannot import; the tile relay reads it there. */
const GFC2020_AUTHORS = 'Bourgoin et al. (2026)'
const GFC2020_DOI = '10.2905/JRC.3KATEH8'
export const GFC2020_CREDIT = `${GFC2020_AUTHORS}, Global map of forest cover 2020, version 4. European Commission, Joint Research Centre. DOI ${GFC2020_DOI}. © European Union, CC BY 4.0.`
export const GFC2020_MAP_CREDIT = `<a href="https://doi.org/${GFC2020_DOI}" target="_blank" rel="noreferrer">${GFC2020_AUTHORS} · © European Union, JRC, CC BY 4.0</a>`

/* The plot conversation's own sentences. Code fills every figure; a missing reading says
 * NOT_AVAILABLE, as everywhere else (review R33-S9). */
export const CHAT_GUIDANCE = 'Ask about forest cover in 2020, tree-cover loss in a particular year, plot size, coverage or the sources behind a reading.'
/* A legal question's frame (owner, 2026-11-23): the law's own date, quoted as the law's, then what
 * no map shows. Never "compliant", "risk", "pass" or "fail". */
export const CHAT_EUDR_CUTOFF = 'The EUDR looks at forest turned into farmland after its cut-off date, 31 December 2020 (Regulation (EU) 2023/1115, Article 2).'
export const CHAT_NOT_LEGAL = 'These maps are evidence, not a legal finding. Tree-cover loss is not always deforestation, and the EUDR also asks for proof the land was used legally and a due diligence statement, which no map shows.'
export const CHAT_GFC_SOURCE = 'JRC Global Forest Cover labels forest cover at the end of 2020.'
/* The link inside a chat reply's map note on a touch screen (owner, 2026-11-23). */
export const CHAT_SOURCE_OPEN = "Open this map's page, in a new tab"
export const CHAT_HANSEN_SOURCE = 'Hansen Global Forest Change records the year of tree-cover loss.'
export const chatPlotArea = (hectares: number) => `${plotArea(hectares)}, calculated from the submitted plot boundary.`
export const chatForestYear = (year: number) => `JRC forest cover in ${year}: ${NOT_AVAILABLE}. The map describes the end of 2020 only.`
export const chatForestMissing = (unreachable?: boolean) =>
  `JRC forest cover: ${NOT_AVAILABLE}.${unreachable ? ' The map could not be reached for this lookup.' : ''}`
export const chatCoverage = (source: string, covered: number) => `${source} covers ${percent(covered)} of this plot.`
export const chatLossMissing = (unreachable?: boolean) =>
  `Hansen tree-cover loss: ${NOT_AVAILABLE}.${unreachable ? ' The map could not be reached for this lookup.' : ''}`
export const chatLossYear = (year: number) => `Hansen tree-cover loss in ${year}: ${NOT_AVAILABLE}.`
export const CHAT_LOSS_PERIOD_MISSING = `Hansen tree-cover loss for that period: ${NOT_AVAILABLE}.`
export const chatLoss = (hectares: string, when: string) => `Hansen mapped ${hectares} ha of tree-cover loss ${when}.`
export const chatLossPeak = (hectares: string, years: number[]) => `The largest annual reading was ${hectares} ha (${years.join(', ')}).`
/* The chat asks the AI only when this is pressed, as every other AI button does (review R33-W2). */
export const CHAT_EXPLAIN = 'Explain'
/* The chat's button and its panel (plan 10, P10D-2, P10D-4). The button names the plot, not the AI,
 * since most replies come from code. */
export const CHAT_TITLE = 'Ask about this plot'
export const CHAT_CLOSE = 'Close the chat'
export const CHAT_TRY = 'Try asking'
export const CHAT_SUGGESTIONS = ['What do the maps show?', 'Where do these figures come from?'] as const

/** Short source names used beside the information buttons. Full citations stay with the evidence. */
export const SOURCE_NAMES = {
  gfc: 'JRC Global Forest Cover',
  hansen: 'Hansen Global Forest Change',
  sentinel: 'Copernicus Sentinel-2',
  eu: 'EU country classification',
  tmf: 'JRC Tropical Moist Forest',
  gfw: 'Hansen country figures (Global Forest Watch)',
} as const

export const SOURCE_EXPLANATIONS: Record<keyof typeof SOURCE_NAMES, string> = {
  gfc: 'Shows where the map recorded forest at the end of 2020.',
  hansen: 'Shows where tree cover was lost and the year the loss was recorded.',
  sentinel: 'Compares satellite images from late 2020 and recent months.',
  eu: 'Gives the EU classification for the country as regulatory background.',
  tmf: 'Tracks tropical moist forest loss and degradation by country and year.',
  gfw: 'Reports yearly tree cover loss for a country where canopy cover was at least 30%.',
}

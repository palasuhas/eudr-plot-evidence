/**
 * PURPOSE
 *
 *   Deforest Lens's one door to an AI. It rewords, in plain sentences, what Deforest Lens's own code has already found,
 *   for a signed-in person, a few times a day. It never sees where a plot is, never writes a
 *   number, and its text is refused if it tries to.
 *
 * SUMMARY
 *
 *   - Four jobs: `explain` rewords a file's errors (s11, task 16); `columns` suggests
 *     which spreadsheet columns hold the locations (s12, task 17); `summary` sums up a plot's map
 *     lines (s13, task 18); `plot-chat` explains the fixed evidence notes behind a chat reply, never
 *     the question or a figure (./plot-chat.ts). Each job builds its own message from fields code
 *     checked, and nothing else is sent.
 *   - A signed-in person gets 20 requests a day across the four, counted in the database before
 *     the AI is asked; signed out, nothing is asked.
 *   - An answer holding a digit, a number word or a verdict word is refused, and then nothing of it
 *     is shown.
 *   - The only code that reads the OpenRouter key.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   OpenRouter, through fetch (plan 4, decision d07)
 *     No package: one POST to /api/v1/chat/completions. provider.data_collection 'deny' routes only
 *     to providers that do not keep or train on prompts (OpenRouter's provider-selection docs,
 *     read 2026-11-18).
 *   modelFor(sent)
 *     The model a request names, checked against ai-models.ts's list; no name means the default,
 *     and a name off the list is refused before anything is counted (plan 8, task 3). The reply's
 *     label names the model that answered, so the screen never names one the menu merely showed.
 *     That holds because ask() sends one `model` and never OpenRouter's `models` fallback list:
 *     with a fallback, the label would have to come from the reply's own `model` field (P13S-2).
 *   "the starting corner", "a pair of corners"
 *     Ordinals and counts are number words here, so the prompt names their plain substitutes. The
 *     counts were added after the model kept writing "two corners" and "remove one" on its own,
 *     refused about one answer in five (plan 4, Q22, 2026-11-18).
 *   The daily count
 *     One upsert that adds one only while the day's count is under DAILY_LIMIT; no row back means
 *     the limit is reached. The day is the database's current_date, UTC on Neon. A request is
 *     counted before the AI is asked, so a slow or failed answer still counts: the limit caps what
 *     is spent, not what is shown. app_user may only raise a count (migration 0003).
 *   refusal(text)
 *     Exported so scripts/ai.test.mjs proves each rule on recorded answers.
 *   ask(..., post, model)
 *     post is fetch by default; the test passes a stand-in that answers from recordings. model is
 *     the menu's default when not given; the route always gives it, and plan 8's trial
 *     (scripts/model-trial.mjs) passes models off the menu.
 *
 * → ../app/api/ai/route.ts, ./auth.ts, ./ai-models.ts
 * → ../../scripts/ai.test.mjs
 * → ../../docs/plans/4-finish/finish.md#what-the-ai-is-sent-and-why-never-a-location
 */
import 'server-only'
import type { PoolClient } from 'pg'
import { MODELS, type Model } from './ai-models'
import { CHAT_NOTES, type ChatNote } from './plot-chat'
import { asSignedInUser, sameOrigin } from './auth'
import { EU_FILE_RULES, EU_PROPERTIES, type EuRuleCode } from './eu-file-rules'
import { readBody } from './geometry'
import { GFC2020_SOURCE } from './sources/gfc2020'
import { HANSEN_SOURCE } from './sources/hansen'
import { toNumber, type ColumnDescription, type Kind } from './spreadsheet'
import {
  GFC2020_CATEGORIES,
  HANSEN_CATEGORIES,
  mapsDisagree,
  type PlotCategories,
  AI_BAD_REQUEST,
  AI_FAILED,
  aiLabel,
  AI_LIMIT_REACHED,
  AI_NEEDS_ACCOUNT_SENTENCE,
  AI_REFUSED,
  NOT_FROM_THIS_SITE,
} from './wording'

export const DAILY_LIMIT = 20

/** The listed model a request names, the default when it names none, or null when it names another. */
export function modelFor(sent: unknown): Model | null {
  if (sent === undefined) return MODELS[0]
  return MODELS.find(m => m.id === sent) ?? null
}
const ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions'
const TIMEOUT_MS = 20_000

/* Plan 4, settled 2026-11-15: CLAUDE.md's three, plus the owner's seven. Stems, so "risky" and
 * "passed" are caught too. */
const VERDICT = /\b(compliant|compliance|non-compliant|deforestation[- ]free|low[- ]risk|risk\w*|safe\w*|clean\w*|pass\w*|fail\w*|approv\w*|cleared)\b/i
const NUMBER_WORDS =
  /\b(zero|one|two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|thirteen|fourteen|fifteen|sixteen|seventeen|eighteen|nineteen|twenty|thirty|forty|fifty|sixty|seventy|eighty|ninety|hundred|thousand|million|billion|dozen|half|twice|once|first|second|third)\b/i
const DIGIT = /\d/

/** Why an answer is refused, or null when it may be shown. */
export function refusal(text: string): 'digit' | 'number word' | 'verdict word' | 'empty' | null {
  if (!text.trim()) return 'empty'
  if (DIGIT.test(text)) return 'digit'
  if (NUMBER_WORDS.test(text)) return 'number word'
  if (VERDICT.test(text)) return 'verdict word'
  return null
}

const RULES =
  'Write plain, short sentences for a farmer or exporter who is not technical. Never write a digit or a number in words, ordinals included: say "the starting corner", not "the first corner". Never count things either: say "a corner", "a pair of corners", "the duplicate", "a single part", "both" or "several", not "one", "two" or "once". Never write a word such as compliant, risk, safe, clean, pass, fail, approved or cleared. Never judge the plot, the file or the person; only explain. Do not add anything the text you are given does not say. Plain text only: no headings, lists or markup.'

/* s11: the error codes code found in a file, each with code's fixed sentence, and the EU field
 * names involved. Never a coordinate, a plot name or a producer name (plan 4, Q18). */
export type ExplainInput = { codes: EuRuleCode[]; fields: string[] }

export function explainInput(value: unknown): ExplainInput | null {
  const v = value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
  if (!Array.isArray(v.codes) || !Array.isArray(v.fields)) return null
  const codes = [...new Set(v.codes)].filter((c): c is EuRuleCode => typeof c === 'string' && Object.hasOwn(EU_FILE_RULES, c))
  const fields = [...new Set(v.fields)].filter((f): f is string => (EU_PROPERTIES as readonly unknown[]).includes(f))
  if (codes.length === 0 || codes.length !== v.codes.length || fields.length !== new Set(v.fields).size) return null
  return { codes, fields }
}

export function explainMessages({ codes, fields }: ExplainInput) {
  const found = codes.map(code => `- ${code}: ${EU_FILE_RULES[code].sentence}`).join('\n')
  return [
    { role: 'system', content: `You explain what an automatic check found wrong in a plot file for the EU's deforestation rules. ${RULES} Write at most a short paragraph.` },
    { role: 'user', content: `The check found these problems, each with the check's own explanation:\n${found}\nFields involved: ${fields.length ? fields.join(', ') : 'none named'}.\nExplain in plain words what they mean and what the person could change.` },
  ]
}

/* s12: each column's heading and code's description of it (what its values look like, and how
 * many cells are blank), never a cell value (plan 4, task 17). The AI answers with column letters,
 * A, B, C and on, so its answer holds no digit even when a heading does. */
export type ColumnsInput = { columns: ColumnDescription[] }
const KINDS: readonly Kind[] = ['latitude', 'longitude', 'hectares', 'text']
const MAX_COLUMNS = 100
const HEADING_LIMIT = 200
/* A decimal with three or more places, as coordinates are written, with a point or a comma; or a
 * value in degrees, such as 5°07'24"N. */
const COORDINATE_LIKE = /\d[.,]\d{3,}|\d\s*[°º]/
const dataLike = (heading: string) => toNumber(heading) !== null || COORDINATE_LIKE.test(heading)

export function columnsInput(value: unknown): ColumnsInput | null {
  const v = value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
  if (!Array.isArray(v.columns) || v.columns.length === 0 || v.columns.length > MAX_COLUMNS) return null
  const columns: ColumnDescription[] = []
  for (const c of v.columns) {
    const { heading, looksLike, blank } = (c && typeof c === 'object' ? c : {}) as Record<string, unknown>
    if (typeof heading !== 'string' || heading.length > HEADING_LIMIT) return null
    if (!Array.isArray(looksLike) || !looksLike.every(k => KINDS.includes(k))) return null
    if (!Number.isInteger(blank) || (blank as number) < 0) return null
    // Rebuilt field by field, so nothing else the browser put in a column is passed on.
    columns.push({ heading, looksLike: [...new Set(looksLike as Kind[])], blank: blank as number })
  }
  // A file with no heading row has its first row of data read as headings, a farm's or producer's
  // name among them. So the headings go only when the top row looks like headings: some column
  // holds numbers, and no cell of the top row is a number or a coordinate. Otherwise every heading
  // is sent blank, and the AI works from what the values look like alone (SEC3-1, SEC10-1).
  const headed = columns.some(c => !c.looksLike.includes('text')) && !columns.some(c => dataLike(c.heading))
  return { columns: headed ? columns : columns.map(c => ({ ...c, heading: '' })) }
}

/* Spreadsheet letters: A to Z, then AA, AB and on. */
const letter = (i: number): string => (i < 26 ? '' : letter(Math.floor(i / 26) - 1)) + String.fromCharCode(65 + (i % 26))

export function columnsMessages({ columns }: ColumnsInput) {
  const list = columns
    .map((c, i) => `${letter(i)}: heading ${JSON.stringify(c.heading)}; its values look like ${c.looksLike.join(', ') || 'nothing'}; blank cells: ${c.blank}`)
    .join('\n')
  return [
    { role: 'system', content: 'You read the column list of a farmer\'s spreadsheet and say which column most likely holds each plot\'s latitude, longitude, area in hectares, and name. Headings may be in any language. Answer with JSON only, exactly {"latitude": L, "longitude": L, "area": L, "name": L}, where each L is a column letter in quotes, or null when no column fits. No other words.' },
    { role: 'user', content: list },
  ]
}

export type Suggestion = { latitude: number | null; longitude: number | null; area: number | null; name: number | null }
const ROLE_KIND = { latitude: 'latitude', longitude: 'longitude', area: 'hectares', name: 'text' } as const

/** The AI's letters as column indexes; a letter that names no column, or a column whose values code
 * finds wrong for that role, is dropped, leaving that choice blank. Null when the answer is not the
 * JSON asked for. */
export function readSuggestion(text: string, { columns }: ColumnsInput): Suggestion | null {
  let parsed: unknown
  try {
    parsed = JSON.parse(text.replace(/^```(?:json)?\s*|\s*```$/g, ''))
  } catch {
    return null
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null
  const answer = parsed as Record<string, unknown>
  const suggestion: Suggestion = { latitude: null, longitude: null, area: null, name: null }
  for (const role of Object.keys(ROLE_KIND) as (keyof Suggestion)[]) {
    const value = answer[role]
    if (typeof value !== 'string') continue
    const i = columns.findIndex((_, n) => letter(n) === value.trim().toUpperCase())
    if (i >= 0 && columns[i].looksLike.includes(ROLE_KIND[role])) suggestion[role] = i
  }
  if (suggestion.latitude !== null && suggestion.latitude === suggestion.longitude) suggestion.longitude = null
  return suggestion
}

/* s13: each map's name and code's category for its answer, and whether code found the maps
 * disagreeing. Nothing else: no coordinate, area, percentage, year or country (plan 4, task 18).
 * The browser sends only the two category keys; the server words them and works out the
 * disagreement itself. */
export function summaryInput(value: unknown): PlotCategories | null {
  const v = value && typeof value === 'object' ? (value as Record<string, unknown>) : {}
  const { gfc2020, hansen } = v
  if (typeof gfc2020 !== 'string' || !Object.hasOwn(GFC2020_CATEGORIES, gfc2020)) return null
  if (typeof hansen !== 'string' || !Object.hasOwn(HANSEN_CATEGORIES, hansen)) return null
  return { gfc2020, hansen } as PlotCategories
}

/* A map's name with its year taken out, "JRC Global Forest Cover" for "JRC Global Forest Cover 2020
 * (GFC2020)": an answer that repeats a name it was given must not be refused for its digits (CR10-1). */
const withoutDigits = (name: string) => name.replace(/\s*\([^)]*\d[^)]*\)|\s*\d+/g, '').trim()

export function summaryMessages(input: PlotCategories) {
  const lines = [
    `- ${withoutDigits(GFC2020_SOURCE.name)}: the map ${GFC2020_CATEGORIES[input.gfc2020]}.`,
    `- ${withoutDigits(HANSEN_SOURCE.name)}: the map ${HANSEN_CATEGORIES[input.hansen]}.`,
  ].join('\n')
  const agreement = mapsDisagree(input)
    ? 'An automatic rule found that these two maps disagree for this plot.'
    : 'An automatic rule found no disagreement between these two maps for this plot.'
  return [
    { role: 'system', content: `You sum up, for a farmer or a buyer, what two public forest maps show for one farm plot. ${RULES} Never say what the plot is or whether it may be sold; say only what each named map shows. Write at most a few sentences.` },
    { role: 'user', content: `${lines}\n${agreement}\nSum this up in plain words.` },
  ]
}

type Post = (url: string, init: RequestInit) => Promise<Response>

export const providerConfigured = () => Boolean(process.env.OPENROUTER_API_KEY)

/** Asks the model; returns its text, or null when it failed, was slow or answered nothing usable. */
export async function ask(messages: { role: string; content: string }[], post: Post = fetch, model: string = MODELS[0].id): Promise<{ text: string; cost: number | null } | null> {
  const key = process.env.OPENROUTER_API_KEY
  if (!key) throw new Error('OPENROUTER_API_KEY is not set')
  try {
    const response = await post(ENDPOINT, {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({ model, messages, max_tokens: 400, temperature: 0.2, provider: { data_collection: 'deny' } }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    })
    if (!response.ok) {
      console.error(`ai: OpenRouter answered ${response.status}`)
      return null
    }
    const body = await response.json()
    const text = body?.choices?.[0]?.message?.content
    return typeof text === 'string' ? { text: text.trim(), cost: typeof body?.usage?.cost === 'number' ? body.usage.cost : null } : null
  } catch {
    console.error('ai: provider request failed')
    return null
  }
}

/** Adds one to today's count if under the limit; false when the limit is reached. Inside asSignedInUser. */
export async function countCall(client: PoolClient): Promise<boolean> {
  const { rowCount } = await client.query(
    `insert into app.ai_calls (user_id, day, calls) values (current_setting('app.user_id'), current_date, 1)
     on conflict (user_id, day) do update set calls = app.ai_calls.calls + 1 where app.ai_calls.calls < $1`,
    [DAILY_LIMIT],
  )
  return rowCount === 1
}

/* Each job: how its input is checked, the messages built from it, and the shape its answer is
 * handed back in (s11 task 16, s12 task 17, s13 task 18). */
const JOBS = {
  'plot-chat': {
    input: (value: unknown): ChatNote[] | null => {
      if (!Array.isArray(value) || !value.length || value.length > Object.keys(CHAT_NOTES).length) return null
      if (!value.every(key => typeof key === 'string' && Object.hasOwn(CHAT_NOTES, key))) return null
      return [...new Set(value as ChatNote[])]
    },
    messages: (notes: ChatNote[]) => [
      { role: 'system', content: `Explain the meaning of the supplied map evidence in a single brief sentence. The interface already shows the measurements. ${RULES}` },
      { role: 'user', content: notes.map(key => CHAT_NOTES[key]).join(' ') },
    ],
    shape: (text: string) => ({ text }),
  },
  explain: { input: explainInput, messages: explainMessages, shape: (text: string) => ({ text }) },
  summary: { input: summaryInput, messages: summaryMessages, shape: (text: string) => ({ text }) },
  columns: { input: columnsInput, messages: columnsMessages, shape: (text: string, input: ColumnsInput) => {
    const suggestion = readSuggestion(text, input)
    return suggestion && { suggestion }
  } },
} as const
type Job = keyof typeof JOBS

/* An AI request is a few small fields; 16 KB is far more than any job needs. */
const AI_BODY_BYTES = 16 * 1024

type Reply = { status: number; body: unknown }
const refuse = (status: number, error: string): Reply => ({ status, body: { error } })

export type Deps = {
  post?: Post
  /** Counts one call for the signed-in person: true if under the limit, false at it, null signed out. */
  count?: (requestHeaders: Headers) => Promise<boolean | null>
}

export async function aiRoute(request: Request, { post = fetch, count = h => asSignedInUser(h, countCall) }: Deps = {}): Promise<Reply> {
  if (!sameOrigin(request)) return refuse(403, NOT_FROM_THIS_SITE)
  const read = await readBody(request, AI_BODY_BYTES)
  if ('error' in read) return refuse(read.status, read.error)
  const body = read.body && typeof read.body === 'object' ? (read.body as Record<string, unknown>) : {}
  const job = typeof body.job === 'string' && Object.hasOwn(JOBS, body.job) ? (body.job as Job) : null
  const input = job && JOBS[job].input(body.input)
  const model = modelFor(body.model)
  if (!job || !input || !model) return refuse(400, AI_BAD_REQUEST)
  /* Before counting, so a deploy without the key spends nobody's daily allowance (RVF-W4). */
  if (!process.env.OPENROUTER_API_KEY) {
    console.error('ai: OPENROUTER_API_KEY is not set')
    return refuse(502, AI_FAILED)
  }

  const counted = await count(request.headers)
  if (counted === null) return refuse(401, AI_NEEDS_ACCOUNT_SENTENCE)
  if (!counted) return refuse(429, AI_LIMIT_REACHED)

  const answered = await ask(JOBS[job].messages(input as never), post, model.id)
  if (!answered) return refuse(502, AI_FAILED)
  const why = refusal(answered.text)
  if (why) {
    console.error(`ai: ${job} answer from ${model.id} refused (${why})`)
    return refuse(502, AI_REFUSED)
  }
  const shaped = JOBS[job].shape(answered.text, input as never)
  if (!shaped) {
    console.error(`ai: ${job} answer from ${model.id} not in the shape asked for`)
    return refuse(502, AI_REFUSED)
  }
  return { status: 200, body: { ...shaped, model: model.id, label: aiLabel(model.name) } }
}

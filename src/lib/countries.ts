/**
 * PURPOSE
 *
 *   Someone sourcing from a country wants the background: how the EU's own list classes it, and
 *   how much forest two public datasets say it lost each year. This answers that for any spelling
 *   the EU list, the ISO list or the two datasets use, and refuses a name it does not know rather
 *   than guess which country was meant.
 *
 * SUMMARY
 *
 *   - Returns the EU's class for the country, as Implementing Regulation (EU) 2025/1093 lists it,
 *     with the regulation named and dated.
 *   - Returns yearly figures since 2021 from JRC TMF (deforestation and degradation) and from
 *     Hansen (tree cover loss at 30% canopy), side by side, each with its source.
 *   - A dataset that has no figures for the country says "Not available".
 *   - Every line is background for the country, never evidence about a plot.
 *   - An unknown name is refused in a plain sentence, with no suggestion applied.
 *   - Finds the countries a supplier's note names, for shipment intake. Changing a name or an
 *     alias in the list changes what those notes are sorted into.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The data is countries-data.json, built by scripts/build-countries.mjs from the three sources.
 *   normalise and the name index are adapted from Odyss's src/lib/countries.ts (plan 2, R3): codes
 *   and display names claim a spelling first, aliases only fill what is left, so "Congo" stays
 *   the Republic of the Congo, as the EU list uses it.
 *   Odyss's spelling suggestion is left out: the task asks for a refusal, and a suggestion can
 *   come later if people mistype.
 *
 * → ../../scripts/build-countries.mjs
 * → ../../scripts/countries.test.mjs
 * → ../../docs/plans/3-plot-lookup/plot-lookup-tasks.md
 */
import 'server-only'
import { resultLabels } from './labels'
import data from './countries-data.json' with { type: 'json' }
import { NOT_AVAILABLE } from './wording'

export type RiskClass = 'low' | 'standard' | 'high'
type Country = {
  name: string
  aliases: string[]
  risk: RiskClass
  euName?: string
  tmf?: Record<string, { deforestation: number; degradation: number }>
  hansen?: Record<string, number>
}
const COUNTRIES = data.countries as Record<string, Country>

export const EU_RISK_SOURCE = {
  name: 'Commission Implementing Regulation (EU) 2025/1093',
  date: '22 May 2025',
  link: 'http://data.europa.eu/eli/reg_impl/2025/1093/oj',
} as const
export const TMF_COUNTRY_SOURCE = {
  name: 'JRC Tropical Moist Forest (TMF) country statistics',
  version: 'February 2026',
  link: 'https://forobs.jrc.ec.europa.eu/TMF/data',
} as const
export const HANSEN_COUNTRY_SOURCE = {
  name: 'Hansen/UMD/Google/USGS/NASA tree cover loss, country figures by Global Forest Watch',
  version: '2025 edition, file of 28 April 2026',
  link: 'https://www.globalforestwatch.org/dashboards/global/',
} as const

export type CountryAnswer = {
  country: { code: string; name: string; euName: string | null }
  risk: RiskClass
  tmf: { year: number; deforestation: number; degradation: number }[] | typeof NOT_AVAILABLE
  hansen: { year: number; loss: number }[] | typeof NOT_AVAILABLE
  built: string
  sources: { eu: typeof EU_RISK_SOURCE; tmf: typeof TMF_COUNTRY_SOURCE; hansen: typeof HANSEN_COUNTRY_SOURCE }
}

export function normalise(input: string): string {
  return input
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[’‘]/g, "'")
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '')
}

/* Normalised spelling -> ISO3. Alias-first would silently return the wrong Congo. */
const INDEX = (() => {
  const index = new Map<string, string>()
  for (const [code, { name, euName }] of Object.entries(COUNTRIES)) {
    for (const spelling of [code, name, euName]) if (spelling) index.set(normalise(spelling), code)
  }
  for (const [code, { aliases }] of Object.entries(COUNTRIES)) {
    for (const alias of aliases) if (!index.has(normalise(alias))) index.set(normalise(alias), code)
  }
  return index
})()

const unknown = (name: string) =>
  `Deforest Lens does not recognise "${name.slice(0, 60)}" as a country. Please check the spelling, or use the country's English name.`

/** Whether a name or code names a country lookupCountry knows, without building its answer. */
export const isCountry = (input: string) => INDEX.has(normalise(input))

/** Whether this is one of the list's own three-letter codes, exactly as stored. */
export const isCountryCode = (code: unknown): code is string =>
  typeof code === 'string' && Object.hasOwn(COUNTRIES, code)

/* Accents and curly apostrophes folded away, so "Cote d'Ivoire" matches the list's "Côte d'Ivoire". */
const fold = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/[’‘]/g, "'")
/* Every name and alias, longest first, so "Democratic Republic of the Congo" wins over "Congo".
   Codes are left out: "AND", "CAN" and "PER" are also words. */
const MENTION = new RegExp('(?<![\\p{L}\\p{N}])(' +
  [...new Set(Object.values(COUNTRIES).flatMap(({ name, euName, aliases }) =>
    [name, euName ?? '', ...aliases].filter(Boolean).map(fold)))]
    .sort((a, b) => b.length - a.length)
    .map((spelling) => spelling.replace(/[.*+?^$()|[\]\\]/g, '\\$&')).join('|') +
  ')(?![\\p{L}\\p{N}])', 'giu')

/** The codes of the countries a passage of free text names, in the order first met.
 *  - A name counts only with a capital first letter (owner, 2026-11-20, review PR34-D2):
 *    "turkey" and "cocos" are also goods. A note typed all in lowercase finds no country.
 *  - An abbreviation such as "UK" or "DRC" counts only in capitals throughout.
 *  - "Congo" on its own names both Congos, so the reader asks the person which (owner,
 *    2026-11-20, review PR34-D1): "D.R. Congo" and "Congo (Kinshasa)" reach here as a bare
 *    "Congo", and one confident answer sent them to the wrong country. */
export function countryMentions(text: string): string[] {
  const codes = new Set<string>()
  for (const [spelling] of fold(text).matchAll(MENTION)) {
    if (spelling[0] !== spelling[0].toUpperCase()) continue
    if (spelling.length < 4 && spelling !== spelling.toUpperCase()) continue
    const key = normalise(spelling)
    // The pattern ignores case by Unicode's rules and the index by JavaScript's, and they differ
    // on a few old letters such as the long s: no code, no suggestion (review PR34-SEC-3).
    const code = INDEX.get(key)
    if (!code) continue
    for (const found of key === 'congo' ? ['COG', 'COD'] : [code]) codes.add(found)
  }
  return [...codes]
}

export function lookupCountry(input: unknown): { answer: CountryAnswer } | { error: string } {
  const name = typeof input === 'string' ? input.trim() : ''
  if (!name) return { error: 'Please type a country name, such as Ghana.' }
  const code = INDEX.get(normalise(name))
  if (!code) return { error: unknown(name) }

  const country = COUNTRIES[code]
  const years = (record: object | undefined) =>
    Object.keys(record ?? {}).map(Number).sort((a, b) => a - b)
  return {
    answer: {
      country: { code, name: country.name, euName: country.euName ?? null },
      risk: country.risk,
      tmf: country.tmf
        ? years(country.tmf).map((year) => ({ year, ...country.tmf![year] }))
        : NOT_AVAILABLE,
      hansen: country.hansen
        ? years(country.hansen).map((year) => ({ year, loss: country.hansen![year] }))
        : NOT_AVAILABLE,
      built: data.built,
      sources: { eu: EU_RISK_SOURCE, tmf: TMF_COUNTRY_SOURCE, hansen: HANSEN_COUNTRY_SOURCE },
    },
  }
}

/** Keep aliases and annual observations on the server when listing countries. */
export function countryDirectory(query: string) {
  const search = normalise(query)
  if (query.trim() && !search) return []
  const exact = INDEX.get(search)
  return Object.entries(COUNTRIES).flatMap(([code, country]) => {
    const names = [code, country.name, country.euName ?? '', ...country.aliases]
    if (!names.some(name => normalise(name).includes(search))) return []
    const result = lookupCountry(code)
    if ('error' in result) return []
    const label = resultLabels({ country: result.answer.hansen }).hansen
    return [{ code, name: country.name, risk: country.risk, label }]
  }).sort((a, b) => Number(b.code === exact) - Number(a.code === exact) || a.name.localeCompare(b.name, 'en'))
}

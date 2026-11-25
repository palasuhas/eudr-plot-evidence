/**
 * PURPOSE
 *
 *   The country lookup must show what the EU's own list and two public forest datasets say, and
 *   nothing typed in by hand. This reads all three at their source and writes the one small file
 *   the app answers from, so every figure traces back to a published file and its date.
 *
 * SUMMARY
 *
 *   - Reads the EU's risk list from the Official Journal copy of Implementing Regulation (EU)
 *     2025/1093: the countries named low or high risk; every other country is standard.
 *   - Reads JRC TMF's yearly deforestation and degradation per country, in hectares.
 *   - Reads Hansen's yearly tree cover loss per country, at 30% canopy, from Global Forest Watch's
 *     published spreadsheet. The GFW API is parked and is not used.
 *   - Matches every spelling to one ISO country code. An EU name it cannot match stops the build;
 *     a dataset name that is not a country (a region, a disputed area) is listed and left out.
 *   - Run by hand when a source publishes a new edition: `node scripts/build-countries.mjs`.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   SOURCES
 *     The addresses read. Change one only for a new edition, then rebuild and re-run npm test.
 *   unzip
 *     An .xlsx file is a zip of XML. A few lines of Node's own zlib read the two parts needed, so
 *     no spreadsheet package (code.md: no new dependency for what a few lines do).
 *   ALIASES
 *     Spellings the ISO list lacks, each naming one country. "Congo" alone is the Republic of the
 *     Congo, as the EU list uses it; "Korea" alone names two and stays unmatched.
 *   Output
 *     src/lib/countries-data.json, generated, so it carries no header.
 *
 * → ../src/lib/countries.ts
 * → ../docs/plans/3-plot-lookup/plot-lookup-tasks.md
 */
import { writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { inflateRawSync } from 'node:zlib'

const SOURCES = {
  eu: 'https://publications.europa.eu/resource/celex/32025R1093',
  // Ipregistry country identifiers/names: CC BY-SA 4.0; see public/third-party-notices.txt.
  iso: 'https://raw.githubusercontent.com/ipregistry/iso3166/master/countries.csv',
  tmf: 'https://forobs.jrc.ec.europa.eu/static/tmf/JRC_TMF_EvolutionChanges_1990_2025_vFebruary2026.csv',
  hansen: 'https://gfw2-data.s3.amazonaws.com/country-pages/country_stats/download/2025/global.xlsx',
}
const FIRST_YEAR = 2021
const OUT = join(import.meta.dirname, '..', 'src', 'lib', 'countries-data.json')

const ALIASES = {
  COG: ['Congo', 'Republic of the Congo', 'Republic of Congo', 'Congo-Brazzaville'],
  COD: ['Democratic Republic of the Congo', 'DR Congo', 'DRC', 'Congo-Kinshasa'],
  CIV: ['Ivory Coast'],
  SLB: ['Solomon Island'], // the EU list's own spelling
  PRK: ["Democratic People's Republic of Korea"],
  KOR: ['Republic of Korea'],
  MDA: ['Republic of Moldova'],
  VNM: ['Viet Nam', 'Vietnam'],
  TUR: ['Turkey', 'Türkiye'],
  TZA: ['United Republic of Tanzania', 'Tanzania'],
  BOL: ['Bolivia (Plurinational State of)', 'Bolivia'],
  VEN: ['Venezuela (Bolivarian Republic of)', 'Venezuela'],
  GBR: ['United Kingdom of Great Britain and Northern Ireland', 'UK'],
  USA: ['United States of America', 'USA'],
  MMR: ['Burma'],
  CZE: ['Czech Republic'],
  SWZ: ['Swaziland'],
  CPV: ['Cape Verde'],
  REU: ['R?union'], // a broken byte in JRC's own file
  NRU: ['Nauru'], // the ISO list's short name is Naoero
  BRN: ['Brunei'],
  LAO: ['Laos'],
  RUS: ['Russia'],
  SYR: ['Syria'],
  ALA: ['Åland'],
  VGB: ['British Virgin Islands'],
  VIR: ['United States Virgin Islands'],
  UMI: ['UnitedStatesMinorOutlyingIsl'], // GFW's own spelling
}

/* A display name where the ISO short name is shared or not in English. */
const DISPLAY = { COD: 'Democratic Republic of the Congo', COG: 'Republic of the Congo', NRU: 'Nauru' }

export const normalise = (s) =>
  s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’‘]/g, "'").toLowerCase().replace(/[^a-z0-9]/g, '')

async function fetched(url, headers = {}) {
  const response = await fetch(url, { headers, redirect: 'follow' })
  if (!response.ok) throw new Error(`${response.status} from ${url}`)
  return Buffer.from(await response.arrayBuffer())
}

/* A CSV line to fields, quotes and doubled quotes included. */
function fields(line) {
  const out = []
  let field = ''
  let quoted = false
  for (let i = 0; i < line.length; i++) {
    const c = line[i]
    if (quoted && c === '"' && line[i + 1] === '"') {
      field += '"'
      i++
    } else if (c === '"') {
      quoted = !quoted
    } else if (c === ',' && !quoted) {
      out.push(field)
      field = ''
    } else {
      field += c
    }
  }
  return [...out, field]
}
const csv = (text) => text.split(/\r?\n/).filter(Boolean).map(fields)

/* The named entries of a zip file, inflated. */
function unzip(zip, wanted) {
  const end = zip.lastIndexOf(Buffer.from([0x50, 0x4b, 0x05, 0x06]))
  let at = zip.readUInt32LE(end + 16)
  const found = {}
  for (let n = zip.readUInt16LE(end + 10); n > 0; n--) {
    const method = zip.readUInt16LE(at + 10)
    const size = zip.readUInt32LE(at + 20)
    const nameLength = zip.readUInt16LE(at + 28)
    const skip = nameLength + zip.readUInt16LE(at + 30) + zip.readUInt16LE(at + 32)
    const local = zip.readUInt32LE(at + 42)
    const name = zip.toString('utf8', at + 46, at + 46 + nameLength)
    if (wanted.includes(name)) {
      const start = local + 30 + zip.readUInt16LE(local + 26) + zip.readUInt16LE(local + 28)
      const raw = zip.subarray(start, start + size)
      found[name] = (method === 8 ? inflateRawSync(raw) : raw).toString('utf8')
    }
    at += 46 + skip
  }
  return found
}

const xmlText = (s) =>
  s.replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&apos;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>')

/* One sheet of an .xlsx file as rows of cell text, by the sheet's name. */
function sheet(xlsx, sheetName) {
  const parts = unzip(xlsx, ['xl/workbook.xml', 'xl/_rels/workbook.xml.rels', 'xl/sharedStrings.xml'])
  /* Each tag's attributes by name, as their order differs between writers. */
  const tags = (xml, tag) =>
    [...xml.matchAll(new RegExp(`<${tag} ([^>]*)>`, 'g'))].map(([, a]) =>
      Object.fromEntries([...a.matchAll(/([\w:]+)="([^"]*)"/g)].map(([, k, v]) => [k, xmlText(v)])),
    )
  const id = tags(parts['xl/workbook.xml'], 'sheet').find((s) => s.name === sheetName)?.['r:id']
  const target = tags(parts['xl/_rels/workbook.xml.rels'], 'Relationship').find((r) => r.Id === id)?.Target
  if (!target) throw new Error(`The spreadsheet has no sheet named ${sheetName}`)
  const path = target.startsWith('/') ? target.slice(1) : `xl/${target}`
  const strings = [...(parts['xl/sharedStrings.xml'] ?? '').matchAll(/<si>([\s\S]*?)<\/si>/g)].map(([, s]) => xmlText(s))
  const xml = unzip(xlsx, [path])[path]
  const column = (ref) => [...ref.replace(/\d+/g, '')].reduce((n, c) => n * 26 + c.charCodeAt(0) - 64, 0) - 1
  return [...xml.matchAll(/<row[^>]*>([\s\S]*?)<\/row>/g)].map(([, row]) => {
    const cells = []
    for (const [, attrs, inner] of row.matchAll(/<c ([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const ref = attrs.match(/r="([A-Z]+\d+)"/)[1]
      const value = inner?.match(/<v>([\s\S]*?)<\/v>/)?.[1] ?? xmlText(inner?.match(/<is>([\s\S]*?)<\/is>/)?.[1] ?? '')
      cells[column(ref)] = /t="s"/.test(attrs) ? strings[Number(value)] : value
    }
    return cells
  })
}

async function build() {
  const [euPage, isoText, tmfText, hansenFile] = await Promise.all([
    fetched(SOURCES.eu, { Accept: 'application/xhtml+xml', 'Accept-Language': 'eng' }),
    fetched(SOURCES.iso),
    fetched(SOURCES.tmf),
    fetched(SOURCES.hansen),
  ])

  /* Every ISO country, by code, with its names. */
  const countries = {}
  const index = new Map()
  const claim = (name, code) => {
    const key = normalise(name)
    if (key && !index.has(key)) index.set(key, code)
  }
  const isoRows = csv(isoText.toString('utf8')).slice(1)
  const shortNames = isoRows.map((r) => r[3])
  for (const [alpha2, code, , short, long] of isoRows) {
    countries[code] = { name: short, aliases: [] }
    for (const name of [code, alpha2, long, long.replace(/\s*\(the\)\s*/g, ' ').trim()]) claim(name, code)
    /* A short name two countries share ("Congo") is left to ALIASES. */
    if (shortNames.filter((s) => s === short).length === 1) claim(short, code)
  }
  for (const [code, names] of Object.entries(ALIASES)) {
    if (!countries[code]) countries[code] = { name: names[0], aliases: [] }
    for (const name of names) index.set(normalise(name), code)
  }
  const resolve = (name) => index.get(normalise(name)) ?? null

  /* The EU list: the text between "Low risk countries", "High risk countries" and the ELI line. */
  const text = xmlText(euPage.toString('utf8')).replace(/\s+/g, ' ')
  const annex = text.slice(text.lastIndexOf('ANNEX'))
  const list = (from, to) =>
    annex.slice(annex.indexOf(from) + from.length, annex.indexOf(to)).trim().replace(/\.$/, '').split(/,\s*(?![^()]*\))/)
  const low = list('Low risk countries', 'High risk countries')
  const high = list('High risk countries', 'ELI:')
  if (low.length < 100 || high.length < 1 || high.length > 20) {
    throw new Error(`The EU list read oddly: ${low.length} low, ${high.length} high`)
  }
  const unmatched = []
  for (const [risk, names] of [['low', low], ['high', high]]) {
    for (const euName of names.map((n) => n.trim())) {
      const code = resolve(euName)
      if (!code) unmatched.push(euName)
      else Object.assign(countries[code], { risk, euName })
    }
  }
  if (unmatched.length) throw new Error(`The EU list names countries that match none here: ${unmatched.join('; ')}`)
  for (const country of Object.values(countries)) country.risk ??= 'standard'

  /* JRC TMF: million hectares, converted to hectares. */
  const [tmfHead, ...tmfRows] = csv(tmfText.toString('latin1'))
  const col = (head, name) => {
    const i = head.indexOf(name)
    if (i < 0) throw new Error(`A source has no column "${name}"`)
    return i
  }
  const deforestation = col(tmfHead, 'Total deforestation (direct or after degradation)')
  const degradation = col(tmfHead, 'Total degradation (followed or not by a deforestation)')
  const skipped = { tmf: new Set(), hansen: new Set() }
  for (const row of tmfRows) {
    const [name, year] = [row[0], Number(row[1])]
    if (year < FIRST_YEAR) continue
    const code = resolve(name)
    if (!code) {
      skipped.tmf.add(name)
      continue
    }
    countries[code].tmf ??= {}
    countries[code].tmf[year] = {
      deforestation: Math.round(Number(row[deforestation]) * 1e6),
      degradation: Math.round(Number(row[degradation]) * 1e6),
    }
  }

  /* Hansen via GFW: hectares at the 30% canopy threshold. */
  const [hansenHead, ...hansenRows] = sheet(hansenFile, 'Country tree cover loss')
  const threshold = col(hansenHead, 'threshold')
  const country = col(hansenHead, 'country')
  for (const row of hansenRows) {
    if (Number(row[threshold]) !== 30) continue
    const code = resolve(row[country])
    if (!code) {
      skipped.hansen.add(row[country])
      continue
    }
    // GFW splits some country names across multiple areas. Count each matching area once.
    const annual = countries[code].hansen ??= {}
    for (let year = FIRST_YEAR; ; year++) {
      const i = hansenHead.indexOf(`tc_loss_ha_${year}`)
      if (i < 0) break
      annual[year] = (annual[year] ?? 0) + Math.round(Number(row[i]))
    }
  }

  for (const [code, names] of Object.entries(ALIASES)) countries[code].aliases.push(...names)
  for (const [code, name] of Object.entries(DISPLAY)) countries[code].name = name
  const data = {
    built: new Date().toISOString().slice(0, 10),
    sources: SOURCES,
    countries,
  }
  writeFileSync(OUT, JSON.stringify(data) + '\n')
  console.log(`${Object.keys(countries).length} countries; EU list ${low.length} low, ${high.length} high`)
  console.log('Left out of TMF, not a country here:', [...skipped.tmf].join('; ') || 'none')
  console.log('Left out of Hansen, not a country here:', [...skipped.hansen].join('; ') || 'none')
}

if (import.meta.main) await build()

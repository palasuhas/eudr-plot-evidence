/**
 * PURPOSE
 *
 *   The country lookup quotes the EU's list and two datasets. A wrong match would put one
 *   country's class or figures under another's name, so this checks known countries against the
 *   regulation's own Annex, and shows an unknown name refused beside a known one accepted.
 *
 * SUMMARY
 *
 *   - A high, a standard and a low risk country, each matching the Annex.
 *   - The EU list's own spellings, including the curly apostrophe and "Solomon Island", resolve.
 *   - "Congo" is the Republic of the Congo; "DRC" is the Democratic Republic of the Congo.
 *   - A country a dataset does not cover reads "Not available" for that dataset only.
 *   - An unknown name, an empty name and an oversized request are refused in words.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Runs offline on src/lib/countries-data.json, which scripts/build-countries.mjs builds. The
 *   expected counts (140 low, 4 high) are the Annex's, read 2026-11-13.
 *
 * → ../src/lib/countries.ts
 * → ../src/app/api/country/route.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { countryDirectory, isCountry, lookupCountry } from '@/lib/countries'
import { POST } from '@/app/api/country/route'
import data from '../src/lib/countries-data.json' with { type: 'json' }

const answer = (name) => {
  const result = lookupCountry(name)
  assert.ok('answer' in result, `refused: ${result.error}`)
  return result.answer
}

test('the built data holds the whole Annex: 140 low, 4 high, every other country standard', () => {
  const risks = Object.values(data.countries).map((c) => c.risk)
  assert.equal(risks.filter((r) => r === 'low').length, 140)
  assert.equal(risks.filter((r) => r === 'high').length, 4)
  assert.ok(risks.every((r) => ['low', 'standard', 'high'].includes(r)))
})

test('a high, a standard and a low risk country each match the Annex', () => {
  assert.equal(answer('Russian Federation').risk, 'high')
  assert.equal(answer('Belarus').risk, 'high')
  const civ = answer("Côte d'Ivoire")
  assert.equal(civ.risk, 'standard')
  assert.equal(civ.country.euName, null)
  assert.equal(answer('Brazil').risk, 'standard')
  assert.equal(answer('Ghana').risk, 'low')
})

test("the EU list's own spellings resolve, and so do everyday ones", () => {
  assert.equal(answer('Lao People’s Democratic Republic').country.code, 'LAO')
  assert.equal(answer('Democratic People’s Republic of Korea').risk, 'high')
  assert.equal(answer('Solomon Island').country.code, 'SLB')
  assert.equal(answer('São Tomé and Príncipe').risk, 'low')
  assert.equal(answer('Türkiye').country.code, 'TUR')
  assert.equal(answer('ivory coast').country.code, 'CIV')
  assert.equal(answer('CIV').country.code, 'CIV')
})

test('"Congo" is the Republic of the Congo, as the EU uses it; "DRC" is the other Congo', () => {
  assert.equal(answer('Congo').country.code, 'COG')
  assert.equal(answer('Congo').risk, 'low')
  assert.equal(answer('DRC').country.code, 'COD')
  assert.equal(answer('DRC').risk, 'standard')
})

test('both datasets give yearly figures since 2021 for a tropical country', () => {
  const civ = answer("Cote d'Ivoire")
  assert.deepEqual(civ.tmf.map((r) => r.year).slice(0, 5), [2021, 2022, 2023, 2024, 2025])
  assert.equal(civ.tmf[0].deforestation, 22507) // 0.022506612 Mha in JRC's file
  assert.equal(civ.hansen[0].year, 2021)
  assert.ok(civ.hansen.every((r) => Number.isInteger(r.loss) && r.loss >= 0))
  assert.equal(civ.sources.eu.date, '22 May 2025')
})

test('a dataset without the country reads Not available, beside the other that has it', () => {
  const germany = answer('Germany')
  assert.equal(germany.tmf, 'Not available')
  assert.ok(Array.isArray(germany.hansen) && germany.hansen.length > 0)
})

test('an unknown or empty name is refused in words, beside a known one accepted', () => {
  assert.match(lookupCountry('Narnia').error, /does not recognise "Narnia"/)
  assert.match(lookupCountry('Korea').error, /does not recognise/) // two countries; never guessed
  assert.match(lookupCountry('').error, /type a country name/)
  assert.match(lookupCountry(42).error, /type a country name/)
  answer('Ghana')
})

const post = (body) =>
  POST(new Request('http://localhost/api/country', { method: 'POST', body, headers: { 'content-type': 'application/json' } }))

test('the route answers a known country and refuses an unknown one and an oversized body', async () => {
  const ok = await post(JSON.stringify({ country: 'Ghana' }))
  assert.equal(ok.status, 200)
  assert.equal((await ok.json()).risk, 'low')
  const unknown = await post(JSON.stringify({ country: 'Narnia' }))
  assert.equal(unknown.status, 400)
  const big = await post(JSON.stringify({ country: 'x'.repeat(2000) }))
  assert.equal(big.status, 413)
})

test('overview ranks exact country codes first and preserves the lookup label', () => {
  assert.deepEqual(countryDirectory('!!!'), [])
  assert.equal(countryDirectory('GHA')[0].code, 'GHA')
  assert.equal(countryDirectory('GHA')[0].label.colour, 'red')
  assert.equal(countryDirectory('ABW')[0].label.colour, 'green')
})

test('country figures include every 30% threshold area named for each country in the 2025 workbook', () => {
  assert.equal(answer('CHN').hansen.at(-1).loss, 650785)
  assert.equal(answer('IND').hansen.at(-1).loss, 128635)
  assert.equal(answer('PAK').hansen.at(-1).loss, 115)
})

test('the request filter (isCountry) agrees with lookupCountry, for every code and for names', () => {
  const known = [...Object.keys(data.countries), 'ghana', 'civ', "Côte d'Ivoire", ' GHA ']
  for (const name of known) assert.equal(isCountry(name), 'answer' in lookupCountry(name), name)
  for (const name of ['ZZZ', 'Atlantis', '-', 'not-found', '']) {
    assert.equal(isCountry(name), false, name)
    assert.ok('error' in lookupCountry(name), name)
  }
})

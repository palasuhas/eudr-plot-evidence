/**
 * PURPOSE
 *
 *   The offline forest-map check proves the reader against bytes saved from JRC's file. This script
 *   asks JRC's real server the same three questions, so we know the saved bytes still match the
 *   live map and how long a read takes. It is kept out of `npm test` because it needs the internet.
 *
 * SUMMARY
 *
 *   - Run: node --conditions=react-server --import ./scripts/bundler-resolve.mjs scripts/gfc2020-live.mjs
 *   - Prints the answer and the time for a deep-Amazon spot, a Sahara spot and a spot north of the
 *     map, and fails if any answer differs from what the offline check expects.
 *   - With --record, it also saves every byte range it read to scripts/fixtures/gfc2020-ranges.json,
 *     which the offline check replays.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   SPOTS is shared with scripts/gfc2020.test.mjs, so the two can never ask different questions.
 *   The first spot's time includes reading the file's header; the others reuse it.
 *
 * → ./gfc2020.test.mjs
 * → ../src/lib/sources/gfc2020.ts
 */
import { writeFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { readGfc2020, liveReadRange } from '../src/lib/sources/gfc2020.ts'
import { SPOTS, FIXTURE } from './gfc2020-spots.mjs'

const record = process.argv.includes('--record')
const recorded = {}
const readRange = record
  ? async (start, length) => {
      const bytes = await liveReadRange(start, length)
      recorded[`${start}:${length}`] = Buffer.from(bytes).toString('base64')
      return bytes
    }
  : liveReadRange

let failed = false
for (const spot of SPOTS) {
  const began = performance.now()
  const { value } = await readGfc2020(spot.latitude, spot.longitude, readRange)
  const ms = Math.round(performance.now() - began)
  const ok = value === spot.expect
  failed ||= !ok
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${spot.name}: ${value} (${ms} ms)`)
}

if (record) {
  mkdirSync(path.dirname(FIXTURE), { recursive: true })
  writeFileSync(FIXTURE, JSON.stringify(recorded))
  console.log(`saved ${Object.keys(recorded).length} ranges to ${FIXTURE}`)
}
process.exit(failed ? 1 : 0)

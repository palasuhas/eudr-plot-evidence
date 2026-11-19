/**
 * PURPOSE
 *
 *   Proves that one copy of Deforest Lens talks to its own database branch and no other: a local build to
 *   `local`, a preview to `preview`, the live site to `production`. If a preview ever reached
 *   production's data, this is the check that would say so.
 *
 * SUMMARY
 *
 *   - Local: `npm run build`, then
 *     node --env-file=.env.local scripts/setup-check.mjs local
 *     It starts the production build on a throwaway port and stops it afterwards.
 *   - A deployment: node scripts/setup-check.mjs preview https://<deployment>.vercel.app
 *     For a protected preview, set VERCEL_AUTOMATION_BYPASS_SECRET first; it is sent as a header,
 *     never printed.
 *   - Passes only when /setup-check lists exactly the one expected label.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   data-labels
 *     The page puts every label it read into this attribute, comma-separated, so a branch holding
 *     a second label fails here rather than passing on the first. [""] means the branch holds no
 *     label; data-unreachable means the app could not reach a database at all.
 *   Not in `npm test`: it needs a build or a deployment, and a database.
 *
 * → ../src/app/setup-check/page.tsx
 * → ./shoot.mjs
 * → ../docs/plans/4-finish/finish-tasks.md
 */
import { withServer } from './shoot.mjs'

const [expected, base] = process.argv.slice(2)
if (!expected) {
  console.error('usage: node scripts/setup-check.mjs <expected label> [https://<deployment>]')
  process.exit(2)
}

const headers = {}
if (process.env.VERCEL_AUTOMATION_BYPASS_SECRET) {
  headers['x-vercel-protection-bypass'] = process.env.VERCEL_AUTOMATION_BYPASS_SECRET
}

async function check(origin) {
  const response = await fetch(new URL('/setup-check', origin), { headers, redirect: 'manual' })
  const html = await response.text()
  const found = [...html.matchAll(/data-labels="([^"]*)"/g)].map(m => m[1])
  const unreachable = html.includes('data-unreachable')
  console.log(`${origin}/setup-check answered ${response.status}, labels: ${JSON.stringify(found)}${unreachable ? ', the database could not be reached' : ''}`)
  if (response.status !== 200 || found.length !== 1 || found[0] !== expected) {
    console.error(`FAIL: expected exactly "${expected}"`)
    process.exitCode = 1
    return
  }
  console.log(`ok   the branch is "${expected}" and no other`)
}

if (base) await check(base)
else await withServer(check, { port: 3171 })

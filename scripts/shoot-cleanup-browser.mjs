/**
 * PURPOSE
 *
 *   Every browser check starts a test server and an invisible Chrome. This one stops such a run
 *   half-way, with the real server and the real Chrome, and fails if either is still running
 *   afterwards or if Chrome's temporary folder is still on the disk.
 *
 * SUMMARY
 *
 *   - Three runs side by side: one that ends normally, one that stops itself half-way, and one
 *     that is killed outright.
 *   - Each opens the landing page first, so there is a working server and browser to clean up.
 *   - Afterwards both of its ports must be silent and its temporary folder must be gone.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Usage: `npm run build`, then `node scripts/shoot-cleanup-browser.mjs`.
 *   Each run gets a temporary folder of its own to work in, so the only `shoot-*` folder in it is
 *   the one that run made, and other sessions' folders are never looked at.
 *   Killed outright is checked on Windows only (./shoot-cleanup.test.mjs says why).
 *   Not in `npm test`: it needs a build and Chrome.
 *
 * → ./shoot.mjs, ./shoot-cleanup.test.mjs
 */
import { spawn } from 'node:child_process'
import { mkdirSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import path from 'node:path'
import { withServer, withChrome } from './shoot.mjs'

const RUNS = { normal: [3186, 9386], exit: [3187, 9387], ...(process.platform === 'win32' && { killed: [3188, 9388] }) }
const how = process.argv[2]

if (how) {
  /* One of the runs, started by the block below. */
  const [server, chrome] = RUNS[how]
  await withServer((base) => withChrome(async (page) => {
    await page.go(`${base}/`)
    console.log(`open: ${await page.run('document.querySelector("h1").textContent')}`)
    if (how === 'exit') process.exit(3)
    if (how === 'killed') await new Promise((resolve) => setTimeout(resolve, 60_000))
  }, { port: chrome }), { port: server })
} else {
  const temp = mkdtempSync(path.join(tmpdir(), 'shoot-cleanup-check-'))
  const faults = await Promise.all(Object.keys(RUNS).map((name) => check(name, path.join(temp, name))))
  rmSync(temp, { recursive: true, force: true, maxRetries: 10, retryDelay: 100 })
  if (faults.flat().length) process.exitCode = 1
}

async function check(name, folder) {
  mkdirSync(folder)
  const left = () => readdirSync(folder).filter((entry) => entry.startsWith('shoot-'))
  const run = spawn(process.execPath, [import.meta.filename, name], { env: { ...process.env, TEMP: folder, TMP: folder, TMPDIR: folder }, stdio: ['ignore', 'pipe', 'pipe'] })
  const ended = new Promise((resolve) => run.on('exit', resolve))
  let output = '', opened = 0
  run.stderr.on('data', (data) => (output += data))
  run.stdout.on('data', (data) => {
    output += data
    if (opened || !output.includes('open: ')) return
    opened = left().length
    if (name === 'killed') run.kill('SIGKILL')
  })
  const code = await ended

  const faults = []
  if (!opened) faults.push('the page never opened with a temporary folder, so this proves nothing')
  if (name !== 'killed' && code !== (name === 'exit' ? 3 : 0)) faults.push(`it ended with code ${code}`)
  if (output.includes('could not end')) faults.push('the clean-up could not end a process')
  for (const [port, what] of [[RUNS[name][0], 'server'], [RUNS[name][1], 'Chrome']]) {
    if (!(await soon(() => fetch(`http://127.0.0.1:${port}/`).then(() => false, () => true)))) faults.push(`its ${what} still answers on ${port}`)
  }
  /* Windows can hold Chrome's files for many seconds on a busy laptop, and shoot.mjs's helper keeps
   * trying for two minutes, so this waits as long. */
  if (!(await soon(() => left().length === 0, 120))) faults.push(`its temporary folder is still there: ${left()}, holding ${left().flatMap((entry) => readdirSync(path.join(folder, entry), { recursive: true })).slice(0, 5)}`)
  console.log(faults.length ? `${name} FAILED: ${faults.join('; ')}\n${output}` : `${name}: nothing left behind`)
  return faults
}

/** True once `check` is, within `seconds`: a killed run is cleaned up a moment later. */
async function soon(check, seconds = 15) {
  for (let i = 0; i < seconds * 5; i++) {
    if (await check()) return true
    await new Promise((resolve) => setTimeout(resolve, 200))
  }
  return false
}

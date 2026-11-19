/**
 * PURPOSE
 *
 *   Keeps the nightly backup's safeguards from being lost in a later edit: the job that holds the
 *   production database key runs only code pinned to an exact version, only from the branch the
 *   owner allows, and does not leave the database copy lying on the machine.
 *
 * SUMMARY
 *
 *   - Every action the workflow uses is pinned to a full commit, never a tag that can be moved.
 *   - The job takes its secrets from the `backup` environment, not from the whole repository.
 *   - The dump is deleted right after it is uploaded, before any downloaded package runs.
 *   - Only the runtime packages are installed, without their install scripts.
 *   - The run's token may only read, and the checkout leaves no token on disk.
 *   - No ${{ }} expression sits inside a shell script, where a crafted value could run as a command.
 *   - The dump refuses a pooled connection string, and leaves out sessions and attempt counts.
 *   - Each rule is shown refusing a broken copy of the workflow beside the real one passing.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Read as text, not parsed as YAML: no YAML parser is installed and the rules are line-shaped.
 *   PR #10's review: DEP10-3, DEP10-4, SEC10-3, RV10-10. PR #9's: RV9-4, DEP9-3, DEP9-4, SA9-5, SA9-6.
 *   runScripts(text)
 *     The lines of every run: step, its one-line form and its indented block, so the ${{ }} rule
 *     looks only inside shell scripts and not at env: or with: values, where expressions belong.
 *
 * → ../.github/workflows/backup.yml
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const workflow = (await readFile(new URL('../.github/workflows/backup.yml', import.meta.url), 'utf8')).replace(/\r\n/g, '\n')

/** The shell lines of every `run:` step. */
function runScripts(text) {
  const lines = text.split('\n')
  const out = []
  for (let i = 0; i < lines.length; i++) {
    const m = /^(\s*)(?:-\s*)?run:\s*(.*)$/.exec(lines[i])
    if (!m) continue
    if (!/^[|>]/.test(m[2])) {
      out.push(m[2])
      continue
    }
    while (i + 1 < lines.length && (lines[i + 1].trim() === '' || lines[i + 1].search(/\S/) > m[1].length)) out.push(lines[++i])
  }
  return out
}

/** The broken rules in a workflow's text; an empty list when it keeps them all. Comment lines are
 * dropped first: the header names the same commands. */
function broken(full) {
  const text = full.replace(/^\s*#.*$/gm, '')
  const problems = []
  for (const [, ref] of text.matchAll(/^\s*-?\s*uses:\s*\S+@(\S+)/gm)) {
    if (!/^[0-9a-f]{40}$/.test(ref)) problems.push(`action not pinned to a commit: @${ref}`)
  }
  if (!/^\s+environment:\s*backup\s*$/m.test(text)) problems.push('no backup environment')
  const upload = text.indexOf('aws s3 cp')
  const removed = text.indexOf('rm -f "$file"')
  const install = text.indexOf('npm ci')
  if (!(upload >= 0 && removed > upload && (install < 0 || removed < install))) problems.push('dump not deleted after upload and before the package install')
  if (!/npm ci --omit=dev --ignore-scripts/.test(text)) problems.push('npm ci installs more than the runtime packages, or runs install scripts')
  if (!/^permissions:[ \t]*\n[ \t]+contents:[ \t]*read[ \t]*$/m.test(text) || /^[ \t]+[\w-]+:[ \t]*write\b/m.test(text)) problems.push('token may do more than read')
  if (!/persist-credentials:\s*false/.test(text)) problems.push('checkout leaves its token on disk')
  if (runScripts(text).some(line => line.includes('${{'))) problems.push('an expression inside a shell script')
  if (!/\*-pooler\.\*\)[^\n]*exit 1/.test(text)) problems.push('a pooled string is not refused')
  if (!text.includes("--exclude-table-data='auth.session'")) problems.push('sessions are dumped')
  return problems
}

test('the backup workflow keeps its safeguards', () => {
  assert.deepEqual(broken(workflow), [])
})

test('each safeguard refuses a workflow that drops it, beside the real one passing', () => {
  assert.deepEqual(broken(workflow), [], 'the control')
  const withoutRm = workflow.replace(/\n[ \t]*rm -f "\$file"(?=\n)/, '')
  const cases = [
    [workflow.replace(/actions\/checkout@[0-9a-f]{40}/, 'actions/checkout@v4'), 'action not pinned'],
    [workflow.replace(/^\s+environment:\s*backup\s*$/m, ''), 'no backup environment'],
    [withoutRm, 'dump not deleted'],
    [withoutRm.replace('run: npm ci', 'run: |\n          npm ci\n          rm -f "$file"\n         '), 'dump not deleted'],
    [workflow.replace('npm ci --omit=dev --ignore-scripts', 'npm ci --ignore-scripts'), 'npm ci installs'],
    [workflow.replace(/^([ \t]+)contents:[ \t]*read/m, '$1contents: write'), 'token may do more'],
    [workflow.replace(/^([ \t]+)contents:[ \t]*read/m, '$1contents: read\n$1id-token: write'), 'token may do more'],
    [workflow.replace(/\n[ \t]*with:\n[ \t]*persist-credentials:[ \t]*false/, ''), 'checkout leaves'],
    [workflow.replace('set -euo pipefail\n          case', 'set -euo pipefail\n          echo "${{ github.event.head_commit.message }}"\n          case'), 'an expression inside'],
    [workflow.replace(/\n[ \t]*case "\$DATABASE_URL"[^\n]*/, ''), 'a pooled string'],
    [workflow.replace("--exclude-table-data='auth.session' ", ''), 'sessions are dumped'],
  ]
  for (const [text, expected] of cases) {
    assert.notEqual(text, workflow, `the broken copy for "${expected}" differs from the real one`)
    assert.ok(broken(text).some(p => p.startsWith(expected)), expected)
  }
})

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
 *   - Each rule is shown refusing a broken copy of the workflow beside the real one passing.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Read as text, not parsed as YAML: no YAML parser is installed and the rules are line-shaped.
 *   PR #10's review: DEP10-3, DEP10-4, SEC10-3, RV10-10.
 *
 * → ../.github/workflows/backup.yml
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const workflow = await readFile(new URL('../.github/workflows/backup.yml', import.meta.url), 'utf8')

/** The broken rules in a workflow's text; an empty list when it keeps them all. Comment lines are
 * dropped first: the header names the same commands. */
function broken(full) {
  const text = full.replace(/^\s*#.*$/gm, '')
  const problems = []
  for (const [, ref] of text.matchAll(/^\s*-?\s*uses:\s*\S+@(\S+)/gm)) {
    if (!/^[0-9a-f]{40}$/.test(ref)) problems.push(`action not pinned to a commit: @${ref}`)
  }
  if (!/^\s+environment:\s*backup\s*$/m.test(text)) problems.push('no backup environment')
  if (!/aws s3 cp[^\n]*\n(?:[^\n]*\n)*?\s*rm -f "\$file"/.test(text)) problems.push('dump not deleted after upload')
  if (!/npm ci --omit=dev --ignore-scripts/.test(text)) problems.push('npm ci installs more than the runtime packages, or runs install scripts')
  return problems
}

test('the backup workflow keeps its safeguards', () => {
  assert.deepEqual(broken(workflow), [])
})

test('each safeguard refuses a workflow that drops it, beside the real one passing', () => {
  assert.deepEqual(broken(workflow), [], 'the control')
  const cases = [
    [workflow.replace(/actions\/checkout@[0-9a-f]{40}/, 'actions/checkout@v4'), 'action not pinned'],
    [workflow.replace(/^\s+environment:\s*backup\s*$/m, ''), 'no backup environment'],
    [workflow.replace(/\r?\n[ \t]*rm -f "\$file"(?=\r?\n)/, ''), 'dump not deleted'],
    [workflow.replace('npm ci --omit=dev --ignore-scripts', 'npm ci --ignore-scripts'), 'npm ci installs'],
  ]
  for (const [text, expected] of cases) {
    assert.ok(broken(text).some(p => p.startsWith(expected)), expected)
  }
})

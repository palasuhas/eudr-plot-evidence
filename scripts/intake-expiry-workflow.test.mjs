/**
 * PURPOSE
 *
 *   The job that removes expired shipments from the live database holds a database login. This
 *   check keeps that job from quietly losing a safeguard: the limited login, the branch rule, the
 *   pinned action, and the one deletion that was proven on preview.
 *
 * SUMMARY
 *
 *   - Reads the workflow file and lists every safeguard it has dropped; the list must be empty.
 *   - Shows each safeguard refusing a copy that drops it, beside the real file passing.
 *   - Checks the deletion itself removes only shipments past their expiry.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   The file is checked as text, as backup-workflow.test.mjs does: no YAML parser for a dozen
 *   lines. The deletion is run by the lifecycle check on a real database; here its text is held
 *   to the one statement, so a wider delete cannot slip into the file both schedules run.
 *
 * → ../.github/workflows/intake-expiry.yml
 * → ../db/jobs/erase-expired-intake.sql
 * → ./backup-workflow.test.mjs, ./intake-lifecycle-check.sql
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const read = async (file) => (await readFile(new URL(file, import.meta.url), 'utf8')).replace(/\r\n/g, '\n')
const workflow = await read('../.github/workflows/intake-expiry.yml')
const job = await read('../db/jobs/erase-expired-intake.sql')

/** The broken rules in the workflow's text; an empty list when it keeps them all. */
function broken(full) {
  const text = full.replace(/^\s*#.*$/gm, '')
  const problems = []
  for (const [, ref] of text.matchAll(/^\s*-?\s*uses:\s*\S+@(\S+)/gm)) {
    if (!/^[0-9a-f]{40}$/.test(ref)) problems.push(`action not pinned to a commit: @${ref}`)
  }
  if (!/^\s+environment:\s*backup\s*$/m.test(text)) problems.push('no backup environment')
  if (!/^permissions:[ \t]*\n[ \t]+contents:[ \t]*read[ \t]*$/m.test(text) || /^[ \t]+[\w-]+:[ \t]*write\b/m.test(text)) problems.push('token may do more than read')
  if (!/persist-credentials:\s*false/.test(text)) problems.push('checkout leaves its token on disk')
  if ((text.match(/permissions:/g) ?? []).length !== 1) problems.push('token may do more than read: a second permissions block')
  if ((text.match(/uses:/g) ?? []).length !== (text.match(/persist-credentials:\s*false/g) ?? []).length) problems.push('checkout leaves its token on disk: a step without the setting')
  // The one expression allowed anywhere is the eraser's login, handed over as an environment
  // variable. Any other, in a script or in env, is a way in or a way out (review SEC34-2).
  const expressions = text.split('\n').filter(line => line.includes('${{')).map(line => line.trim())
  if (expressions.join() !== 'DATABASE_URL: ${{ secrets.ERASER_DATABASE_URL }}') problems.push(`an expression other than the eraser's login: ${expressions.join()}`)
  if (!/^on:\n  schedule:\n    - cron: '[^'\n]+'\n  workflow_dispatch:\n\n/m.test(text)) problems.push('triggers other than the schedule and a manual run')
  if (!/^concurrency:\n  group: intake-expiry\n/m.test(text) || !/^\s+timeout-minutes:\s*\d+\s*$/m.test(text)) problems.push('no one-at-a-time rule or no time limit')
  // The four lines that decide whether anything is erased, and whether a failure turns the run
  // red. Each was shown to pass the older, looser check when broken (review SEC34-1).
  if (!/^\s+set -euo pipefail$/m.test(text) || /set -[a-z]*x/.test(text)) problems.push('the script does not stop on an error, or echoes its commands')
  if (!/ready=\$\(psql --dbname="\$DATABASE_URL" -X -At -v ON_ERROR_STOP=1 -c "select count\(\*\) from pg_catalog\.pg_class c join pg_catalog\.pg_namespace n on n\.oid = c\.relnamespace where n\.nspname = 'app' and c\.relname = 'intake_batches'"\)\n\s+if \[ "\$ready" != 1 \]; then\n[^\n]*::notice::[^\n]*\n\s+exit 0\n\s+fi\n/.test(text)) problems.push('no check that the table exists before deleting')
  if (!/\n\s+psql --dbname="\$DATABASE_URL" -X -v ON_ERROR_STOP=1 -f db\/jobs\/erase-expired-intake\.sql\s*$/.test(text)) problems.push('not the deletion preview runs, or a failed delete would pass')
  return problems
}

test('the production shipment eraser keeps its safeguards', () => {
  assert.deepEqual(broken(workflow), [])
})

test('each safeguard refuses a workflow that drops it, beside the real one passing', () => {
  assert.deepEqual(broken(workflow), [], 'the control')
  const cases = [
    [workflow.replace(/actions\/checkout@[0-9a-f]{40}/, 'actions/checkout@v4'), 'action not pinned'],
    [workflow.replace(/^\s+environment:\s*backup\s*$/m, ''), 'no backup environment'],
    [workflow.replace(/^([ \t]+)contents:[ \t]*read/m, '$1contents: write'), 'token may do more'],
    [workflow.replace(/\n[ \t]*with:\n[ \t]*persist-credentials:[ \t]*false/, ''), 'checkout leaves'],
    [workflow.replace(/(\n    environment: backup)/, '$1\n    permissions:\n      contents: read'), 'token may do more than read: a second'],
    [workflow.replace('    steps:\n', '    steps:\n      - uses: actions/checkout@11d5960a326750d5838078e36cf38b85af677262\n'), 'checkout leaves its token on disk: a step'],
    [workflow.replace('secrets.ERASER_DATABASE_URL', 'secrets.BACKUP_DATABASE_URL'), 'an expression other'],
    [workflow.replace('test -n "$DATABASE_URL"', 'echo "${{ github.actor }}"'), 'an expression other'],
    [workflow.replace('        env:\n', '        env:\n          ALL: ${{ toJSON(secrets) }}\n'), 'an expression other'],
    [workflow.replace('  workflow_dispatch:\n', '  workflow_dispatch:\n  pull_request_target:\n'), 'triggers other'],
    [workflow.replace(/\n  schedule:\n    - cron: '[^']+'/, ''), 'triggers other'],
    [workflow.replace(/\nconcurrency:\n  group: intake-expiry\n  cancel-in-progress: false\n/, '\n'), 'no one-at-a-time rule'],
    [workflow.replace(/\n\s+timeout-minutes: \d+/, ''), 'no one-at-a-time rule'],
    [workflow.replace('set -euo pipefail', 'set -u'), 'the script does not stop'],
    [workflow.replace('set -euo pipefail', 'set -euxo pipefail'), 'the script does not stop'],
    [workflow.replace('-X -At -v ON_ERROR_STOP=1 -c', '-X -v ON_ERROR_STOP=1 -c'), 'no check that the table'],
    [workflow.replace('"$ready" != 1', '"$ready" = 1'), 'no check that the table'],
    [workflow.replace(/\n[ \t]*if \[ "\$ready"[\s\S]*?\n[ \t]*fi(?=\n)/, ''), 'no check that the table'],
    [workflow.replace('-f db/jobs/erase-expired-intake.sql', '-c "delete from app.intake_batches"'), 'not the deletion'],
    [workflow.replace('-X -v ON_ERROR_STOP=1 -f', '-X -f'), 'not the deletion'],
  ]
  for (const [text, expected] of cases) {
    assert.notEqual(text, workflow, `the broken copy for "${expected}" differs from the real one`)
    assert.ok(broken(text).some(p => p.startsWith(expected)), expected)
  }
})

test('the deletion both schedules run removes only shipments past their expiry', () => {
  const statements = job.replace(/^--.*$/gm, '').split(';').map(s => s.trim()).filter(Boolean)
  assert.deepEqual(statements, ['delete from app.intake_batches where expires_at <= statement_timestamp()'])
})

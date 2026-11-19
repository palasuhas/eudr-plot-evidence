/**
 * PURPOSE
 *
 *   Erases every account nobody has signed into or used for 12 months, with everything it saved:
 *   its plots, their results, the plot files those results kept, and its AI-call counts. The
 *   privacy page promises this limit (owner, 2026-11-15); no warning is sent, because Deforest Lens sends no
 *   email.
 *
 * SUMMARY
 *
 *   - Run nightly by .github/workflows/backup.yml after the backup is made:
 *     node --conditions=react-server --import ./scripts/bundler-resolve.mjs db/jobs/erase-inactive.mjs
 *   - In one transaction: ./erase-inactive.sql deletes the accounts and returns their ids, each
 *     account's files are deleted, then it commits. If a file cannot be deleted, no account is
 *     erased that night and the next night tries again; but the accounts whose files were already
 *     deleted that night keep their rows without their files, until then (RV9-3). Their saved
 *     results show the file as Not available, and the failed run shows red in GitHub.
 *   - Prints one number: how many accounts it erased. Nothing about who.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   eraseInactive(client, deleteFiles)
 *     Exported so scripts/erase-inactive-check.mjs runs the very same steps inside a transaction it
 *     rolls back. It returns the ids; only this file's own run prints, and only the count.
 *   DATABASE_URL
 *     account_eraser's direct string (migration 0008): it may delete accounts unused for 12 months
 *     and cannot read a plot. The workflow fills it from ERASER_DATABASE_URL.
 *   The storage key
 *     src/lib/storage.ts reads AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY, AWS_ENDPOINT_URL_S3 and
 *     AWS_REGION; the workflow sets them for this step from the production bucket's secrets.
 *   The ceiling
 *     A night with very many unused accounts deletes their files one account at a time inside one
 *     transaction; fine for Deforest Lens's size, batch it if that ever grows large.
 *
 * → ./erase-inactive.sql, ../../src/lib/storage.ts
 * → ../../.github/workflows/backup.yml
 * → ../../scripts/erase-inactive-check.mjs
 */
import { readFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import pg from 'pg'

const SQL = await readFile(new URL('./erase-inactive.sql', import.meta.url), 'utf8')

/** Runs inside the caller's open transaction; returns the erased accounts' ids. */
export async function eraseInactive(client, deleteFiles) {
  const { rows } = await client.query(SQL)
  for (const { id } of rows) await deleteFiles(`${id}/`)
  return rows.map(({ id }) => id)
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const { deleteFiles } = await import('@/lib/storage')
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL })
  await client.connect()
  try {
    await client.query('begin')
    const erased = await eraseInactive(client, deleteFiles)
    await client.query('commit')
    console.log(`erased ${erased.length} accounts`)
  } catch (error) {
    await client.query('rollback').catch(() => {})
    console.error(`nothing erased: ${error instanceof Error ? error.message : String(error)}`)
    process.exitCode = 1
  } finally {
    await client.end()
  }
}

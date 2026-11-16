/**
 * PURPOSE
 *
 *   The address the entry page asks when someone gives a spreadsheet saved as CSV. The server
 *   reads it, so the parser that checks it is the one that uses it, and sends back what each
 *   column looks like. Once the person has picked the columns, it builds the plot file and checks
 *   it against the EU's rules in the same answer.
 *
 * SUMMARY
 *
 *   - `{ csv }` answers with each column's heading and description.
 *   - `{ csv, choice }` answers with the plot file, every row that could not become a plot, and
 *     the EU file check of the plots that could.
 *   - Within the lookup's own 4 MB limit. Stores nothing.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   POST
 *     The CSV is read again for the build rather than trusted from the first answer, so the plot
 *     file is only ever built from the person's own file and their choice.
 *
 * → ../../../lib/spreadsheet.ts
 * → ../../../../scripts/spreadsheet.test.mjs
 */
import { readBody } from '@/lib/geometry'
import { readCsv, describe, buildPlots, choiceError, MAX_CSV_COLUMNS, MAX_CSV_ROWS } from '@/lib/spreadsheet'
import { checkFile } from '@/lib/file-check'
import { CSV_EMPTY, CSV_PICK_BOTH, CSV_SAME_COLUMN, CSV_UNREADABLE, FILE_NOT_CHECKED, FILE_TOO_LARGE, csvTooBig } from '@/lib/wording'

const refuse = (error: string, status = 400) => Response.json({ error }, { status })

export async function POST(request: Request) {
  /* Anything the reader did not foresee still answers in a sentence, never a bare error (wrap-up, FIN-SEC-L2). */
  try {
    return await answer(request)
  } catch (error) {
    console.error('spreadsheet failed', error)
    return refuse(FILE_NOT_CHECKED)
  }
}

async function answer(request: Request) {
  const read = await readBody(request)
  if ('error' in read) return refuse(read.status === 413 ? FILE_TOO_LARGE : read.error, read.status)
  const { csv, choice } = (read.body && typeof read.body === 'object' ? read.body : {}) as { csv?: unknown; choice?: unknown }
  if (typeof csv !== 'string') return refuse(CSV_UNREADABLE)
  const sheet = readCsv(csv)
  if (sheet.headings.length === 0 || sheet.rows.length === 0) return refuse(CSV_EMPTY)
  if (sheet.headings.length > MAX_CSV_COLUMNS || sheet.rows.length > MAX_CSV_ROWS) return refuse(csvTooBig(MAX_CSV_COLUMNS, MAX_CSV_ROWS), 413)

  if (choice === undefined) return Response.json({ columns: describe(sheet) })
  const wrong = choiceError(sheet, choice)
  if (wrong) return refuse(wrong === 'same-column' ? CSV_SAME_COLUMN : CSV_PICK_BOTH)
  const { file, problems } = buildPlots(sheet, choice as Parameters<typeof buildPlots>[1])
  const check = checkFile(file)
  if ('tooMany' in check) return refuse(csvTooBig(MAX_CSV_COLUMNS, MAX_CSV_ROWS), 413) // cannot happen below the row cap
  return Response.json({ file, problems, check })
}

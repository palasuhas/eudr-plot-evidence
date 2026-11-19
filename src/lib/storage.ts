/**
 * PURPOSE
 *
 *   Keeps the plot file each saved result came from, in a private storage bucket, so a saved
 *   result shows exactly what was checked. It is the only code that holds the storage keys.
 *
 * SUMMARY
 *
 *   - putResultFile writes one result's file; readResultFile reads it back; deleteFiles removes
 *     every file under a person's or a plot's name.
 *   - Every file's name starts with its owner's user id, and is recorded on its result row, so the
 *     database's row rules decide who may ask for it (migration 0007).
 *   - Files are only ever read back through Deforest Lens's own server, never by a link that could be passed on.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   Neon Object Storage, through Amazon's S3 client (owner, 2026-11-17)
 *     Four values from .env.local or Vercel: AWS_ACCESS_KEY_ID, AWS_SECRET_ACCESS_KEY,
 *     AWS_ENDPOINT_URL_S3 and AWS_REGION. Each branch has its own endpoint: `local` on a
 *     developer's machine, `preview` on Vercel previews.
 *   credentials, handed over by name (DEP9-1)
 *     Left to itself, the client looks for a key in several places, and Vercel may put AWS_* values
 *     such as AWS_SESSION_TOKEN into a function unasked (vercel.com/docs, reserved environment
 *     variables). A stray token sent beside the Neon key would spoil every request, so the client
 *     gets exactly the two key values and nothing else. scripts/storage.test.mjs checks it.
 *   forcePathStyle
 *     Neon's endpoint takes the bucket in the path, not as a sub-domain (plan 4, task 26).
 *   BUCKET
 *     `uploads`, made private by the owner in the console on dev `main` and inherited by its
 *     branches; production's comes with task 21.
 *   No presigned links
 *     A link cannot be withdrawn once given. The file goes through the server, which has just
 *     checked the person's row.
 *   deleteFiles(prefix)
 *     Neon does not enforce lifecycle rules, so every deletion is explicit: a plot's files when it
 *     is deleted, a person's when their account is (src/lib/auth.ts) or erased (task 10's job).
 *     It lists and deletes in pages of up to 1,000, the Deforest Lens limit for one delete request. A delete
 *     request can succeed while refusing some files; then it stops with an error rather than list
 *     the same files again for ever (RV10-1).
 *   AWS_ENDPOINT_URL_S3 is required
 *     Without it the S3 client would quietly go to Amazon's own S3, sending the Neon key's id there
 *     and failing with a confusing refusal. It stops with a plain error instead (DEP10-6).
 *
 * → ./plots.ts, ./auth.ts, ../../db/migrations/0007_result_file.sql
 * → ../../scripts/result-file-check.mjs
 * → ../../docs/plans/4-finish/finish-tasks.md
 */
import 'server-only'
import {
  DeleteObjectsCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3'

const BUCKET = 'uploads'

let client: S3Client | undefined
function s3() {
  const { AWS_ENDPOINT_URL_S3: endpoint, AWS_ACCESS_KEY_ID: accessKeyId, AWS_SECRET_ACCESS_KEY: secretAccessKey } = process.env
  if (!endpoint) throw new Error('AWS_ENDPOINT_URL_S3 is not set: the storage address is missing')
  if (!accessKeyId || !secretAccessKey) throw new Error('AWS_ACCESS_KEY_ID or AWS_SECRET_ACCESS_KEY is not set: the storage key is missing')
  return (client ??= new S3Client({ forcePathStyle: true, credentials: { accessKeyId, secretAccessKey } }))
}

export const resultFileKey = (userId: string, plotId: string, resultId: string) => `${userId}/${plotId}/${resultId}.json`

export async function putResultFile(key: string, body: string): Promise<void> {
  await s3().send(new PutObjectCommand({ Bucket: BUCKET, Key: key, Body: body, ContentType: 'application/geo+json' }))
}

export async function readResultFile(key: string): Promise<string | null> {
  try {
    const answer = await s3().send(new GetObjectCommand({ Bucket: BUCKET, Key: key }))
    return (await answer.Body?.transformToString('utf-8')) ?? null
  } catch (error) {
    if (error instanceof Error && error.name === 'NoSuchKey') return null
    throw error
  }
}

/** Deletes every file whose name starts with `prefix` (a user id or user/plot, ending in '/'). */
export async function deleteFiles(prefix: string): Promise<void> {
  if (!prefix.endsWith('/') || prefix.length < 2) throw new Error('deleteFiles needs a prefix ending in /')
  for (;;) {
    const listed = await s3().send(new ListObjectsV2Command({ Bucket: BUCKET, Prefix: prefix, MaxKeys: 1000 }))
    const keys = (listed.Contents ?? []).flatMap(({ Key }) => (Key ? [{ Key }] : []))
    if (keys.length === 0) return
    const answer = await s3().send(new DeleteObjectsCommand({ Bucket: BUCKET, Delete: { Objects: keys, Quiet: true } }))
    if (answer.Errors?.length) throw new Error(`storage refused to delete ${answer.Errors.length} files: ${answer.Errors[0].Code}`)
  }
}

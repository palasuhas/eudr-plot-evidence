/**
 * PURPOSE
 *
 *   Shows that saved result files are sent to storage with Deforest Lens's own key and nothing else, even
 *   when the server has stray Amazon settings lying around, as Vercel's servers may.
 *
 * SUMMARY
 *
 *   - A stand-in storage server on this machine records what each request carries.
 *   - Deforest Lens's storage code, with a stray AWS_SESSION_TOKEN set, sends no token and signs with Deforest Lens's key.
 *   - The control: Amazon's client left to find its own key does send the stray token.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   x-amz-security-token
 *     The header the S3 client adds when its credentials include a session token. Its absence
 *     shows the client was handed the two key values only (review finding DEP9-1).
 *   No network
 *     The endpoint is 127.0.0.1, so nothing leaves the machine and no real bucket is touched.
 *
 * → ../src/lib/storage.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import http from 'node:http'
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3'

test('storage signs with its own key and ignores a stray session token (DEP9-1)', async (t) => {
  const seen = []
  const server = http.createServer((request, response) => {
    seen.push(request.headers)
    request.resume()
    request.on('end', () => response.writeHead(200).end())
  })
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  t.after(() => server.close())
  Object.assign(process.env, {
    AWS_ENDPOINT_URL_S3: `http://127.0.0.1:${server.address().port}`,
    AWS_ACCESS_KEY_ID: 'S3OWNKEYID',
    AWS_SECRET_ACCESS_KEY: 'not-a-real-secret',
    AWS_SESSION_TOKEN: 'stray-token-from-the-host',
    AWS_REGION: 'eu-central-1',
  })

  const { putResultFile } = await import('../src/lib/storage.ts')
  await putResultFile('someone/plot/result.json', '{}')
  assert.equal(seen.length, 1)
  assert.equal(seen[0]['x-amz-security-token'], undefined, 'no stray token is sent')
  assert.match(seen[0].authorization, /Credential=S3OWNKEYID\//, 'signed with Deforest Lens\'s own key')

  // The control: the same client left to find its own key picks up the stray token.
  const unaided = new S3Client({ forcePathStyle: true })
  await unaided.send(new PutObjectCommand({ Bucket: 'uploads', Key: 'control.json', Body: '{}' }))
  assert.equal(seen[1]['x-amz-security-token'], 'stray-token-from-the-host')
})

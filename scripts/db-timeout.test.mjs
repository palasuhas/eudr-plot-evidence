/**
 * PURPOSE
 *
 *   A database that never answers must not hold a person's request forever. This checks that Deforest Lens's
 *   database pool gives up after its set wait, against a stand-in server that accepts the
 *   connection and then says nothing, as a waking or stuck Neon compute could.
 *
 * SUMMARY
 *
 *   - A silent server: asUser fails with pg's connection timeout, after about CONNECT_TIMEOUT_MS.
 *   - Beside it, a closed port fails at once with a refused connection, so it is the timeout, not
 *     some other error, that ended the first wait.
 *   - The pool is handed to Vercel's attachDatabasePool, which listens for connections going back
 *     into it; a pool nobody attached has no such listener (the control).
 *   - Offline: both servers are on this machine. Takes about ten seconds.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   One pool per module
 *     src/lib/db.ts makes its pool on first use from APP_DATABASE_URL, so the silent server's
 *     address is set before the first call. The closed-port case uses its own pg.Pool with the
 *     same timeout.
 *
 * → ../src/lib/db.ts
 */
import { test } from 'node:test'
import assert from 'node:assert/strict'
import net from 'node:net'
import pg from 'pg'

test('a database that never answers is given up on after the connection timeout', { timeout: 20_000 }, async t => {
  const sockets = []
  const silent = net.createServer(socket => sockets.push(socket))
  await new Promise(resolve => silent.listen(0, '127.0.0.1', resolve))
  // Runs even when the test times out, so a pool with no timeout fails the test instead of hanging it.
  t.after(() => { for (const socket of sockets) socket.destroy(); silent.close() })
  process.env.APP_DATABASE_URL = `postgres://nobody:nothing@127.0.0.1:${silent.address().port}/none`
  const { appPool, asUser, CONNECT_TIMEOUT_MS } = await import('../src/lib/db.ts')
  assert.equal(appPool().listenerCount('release'), 1, 'the pool is attached to Vercel\'s helper')
  assert.equal(new pg.Pool().listenerCount('release'), 0, 'a pool nobody attached has no listener')

  const started = Date.now()
  await assert.rejects(asUser('someone', async () => 'never'), /timeout/i)
  const waited = Date.now() - started
  assert.ok(waited >= CONNECT_TIMEOUT_MS - 200 && waited < CONNECT_TIMEOUT_MS + 3000, `waited ${waited} ms`)


  // The control: a port nobody listens on is refused at once, with a different error.
  const closed = net.createServer()
  await new Promise(resolve => closed.listen(0, '127.0.0.1', resolve))
  const port = closed.address().port
  await new Promise(resolve => closed.close(resolve))
  const pool = new pg.Pool({ connectionString: `postgres://nobody:nothing@127.0.0.1:${port}/none`, connectionTimeoutMillis: CONNECT_TIMEOUT_MS })
  const refusedStart = Date.now()
  await assert.rejects(pool.connect(), /ECONNREFUSED/)
  assert.ok(Date.now() - refusedStart < 2000)
  await pool.end()
})

test('both pools come from one maker: a missing string is refused by name, a given one is attached (RV9-1)', async () => {
  const { makePool } = await import('../src/lib/db.ts')
  const saved = process.env.AUTH_DATABASE_URL
  try {
    delete process.env.AUTH_DATABASE_URL
    assert.throws(() => makePool('AUTH_DATABASE_URL', 'sign-in database'), /AUTH_DATABASE_URL is not set/)
    // The control: with a string, the same call makes a pool handed to Vercel's helper.
    process.env.AUTH_DATABASE_URL = 'postgres://nobody:nothing@127.0.0.1:1/none'
    const pool = makePool('AUTH_DATABASE_URL', 'sign-in database')
    assert.equal(pool.listenerCount('release'), 1, 'the sign-in pool is attached to Vercel\'s helper')
    await pool.end()
  } finally {
    if (saved === undefined) delete process.env.AUTH_DATABASE_URL
    else process.env.AUTH_DATABASE_URL = saved
  }
})

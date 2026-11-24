/**
 * PURPOSE
 *   Prove shipment writes cannot grow past the account allowance through review or background work.
 * SUMMARY
 *   - Runs the real write paths and SQL against disposable PostgreSQL with real row policies.
 *   - Pairs refusals with success, and checks that refused changes leave records and revisions intact.
 * THE DETAIL, FOR DEVELOPERS
 *   Padding is synthetic raw content inserted as the test database owner. No hosted database is used.
 *   PGlite serialises transactions; these tests do not simulate separate PostgreSQL connections.
 * → ../src/lib/intake-budget.ts
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { withTestIntake } from './intake-test-db.mjs'
import { MAX_ACCOUNT_BYTES } from '../src/lib/intake-budget.ts'
import { runConfirmedLookup } from '../src/lib/intake-lookup.ts'
import { chatTurn } from '../src/lib/intake-chat.ts'
import { MODELS } from '../src/lib/ai-models.ts'

async function fixture(ctx) {
  const {db,send} = ctx
  const batch = (await (await send('create',undefined,undefined,{'Idempotency-Key':randomUUID()})).json()).batchId
  const upload = (name,body) => send('item',batch,body,{
    'Idempotency-Key':name,'X-Item-Name':name,'X-Item-Kind':'file',
  })
  assert.equal((await upload('visit.csv','farm,latitude,longitude\nOrchard,6,-1')).status,200)
  assert.equal((await upload('uncertain.csv','column1,column2\n1,2')).status,200)
  const review = async () => (await send('review',batch)).json()
  const initial = await review()
  const candidate = initial.candidates[0].id
  const fragment = initial.fragments.find(f=>f.reason==='confirm_columns').id
  const fillers = Array.from({length:5},()=>randomUUID())
  for (const filler of fillers)
  await db.query(`insert into app.intake_sources(id,batch_id,client_key,name,input_kind,digest,content)
    values($1::uuid,$2,$1::text,'padding.bin','file','padding',''::bytea)`,[filler,batch])
  const bytes = async () => Number((await db.query(`select
    (select coalesce(sum(octet_length(content)),0) from app.intake_sources)
    + (select coalesce(sum(octet_length(payload::text)),0) from app.intake_records) as n`)).rows[0].n)
  const room = async remaining => {
    await db.query("update app.intake_sources set content=''::bytea where id=any($1::uuid[])",[fillers])
    const used = await bytes()
    let padding=Math.max(0,MAX_ACCOUNT_BYTES-used-remaining)
    for (const filler of fillers) {
      const size=Math.min(padding,4*1024*1024)
      await db.query("update app.intake_sources set content=convert_to(repeat('x',$2::int),'UTF8') where id=$1",[filler,size])
      padding-=size
    }
  }
  const snapshot = async () => (await db.query(`select
    (select jsonb_agg(to_jsonb(b) order by id) from app.intake_batches b) as batches,
    (select jsonb_agg(to_jsonb(r) order by id) from app.intake_records r) as records,
    (select jsonb_agg(to_jsonb(s)-'content' || jsonb_build_object('bytes',octet_length(content)) order by id)
     from app.intake_sources s) as sources`)).rows
  const select = async input => send('selection',batch,JSON.stringify({revision:(await review()).revision,...input}))
  return {batch,upload,review,candidate,fragment,room,bytes,snapshot,select}
}

async function limited(response) {
  assert.equal(response.status,429)
  assert.equal((await response.json()).error,'account_storage_limit')
}

test('candidate and manual corrections are atomic at the cap, including a repeated manual correction', async () => {
  await withTestIntake(async ctx => {
    const f = await fixture(ctx)
    const point = {kind:'visit_point',latitude:7,longitude:2}
    for (const target of [{candidateId:f.candidate},{fragmentId:f.fragment}]) {
      await f.room(0)
      const before = await f.snapshot()
      await limited(await f.select({...target,correction:point}))
      assert.deepEqual(await f.snapshot(),before)
      await f.room(4096)
      assert.equal((await f.select({...target,correction:point})).status,200)
      assert.ok(await f.bytes()<=MAX_ACCOUNT_BYTES)
    }
    // The upsert must measure its replacement payload, including JSONB formatting and UTF-8.
    const boundary = {kind:'boundary',geometry:{type:'Polygon',coordinates:[[[0,0],[0,0.001],[0.001,0.001],[0.001,0],[0,0]]]}}
    await f.room(0)
    const before = await f.snapshot()
    await limited(await f.select({fragmentId:f.fragment,correction:boundary}))
    assert.deepEqual(await f.snapshot(),before)
    await f.room(4096)
    assert.equal((await f.select({fragmentId:f.fragment,correction:boundary})).status,200)
    assert.ok(await f.bytes()<=MAX_ACCOUNT_BYTES)
  })
})

test('extraction rolls back expansion, retries safely, and credits removed raw content', async () => {
  await withTestIntake(async ctx => {
    const f = await fixture(ctx)
    ctx.session.interrupt=true
    const raw='farm,latitude,longitude\nCafé,5,1'
    assert.equal((await f.upload('expand.csv',raw)).status,503)
    ctx.session.interrupt=false
    await f.room(0)
    const before = await f.snapshot()
    await limited(await f.upload('expand.csv',raw))
    assert.deepEqual(await f.snapshot(),before)
    await f.room(4096)
    assert.equal((await f.upload('expand.csv',raw)).status,200)
    const done=await f.snapshot()
    assert.equal((await f.upload('expand.csv',raw)).status,200)
    assert.deepEqual(await f.snapshot(),done)
    // Unsupported raw content is discarded. At the cap, reducing storage must still work.
    await f.room(8192)
    ctx.session.interrupt=true
    assert.equal((await f.upload('discard.bin',Buffer.alloc(4096))).status,503)
    ctx.session.interrupt=false
    await f.room(0)
    assert.equal((await f.upload('discard.bin',Buffer.alloc(4096))).status,200)
    assert.ok(await f.bytes()<MAX_ACCOUNT_BYTES)
  })
})

test('lookup reservations and completed evidence both obey the cap without holding a transaction over the map read', async () => {
  await withTestIntake(async ctx => {
    const f=await fixture(ctx)
    const version=(await (await f.select({candidateId:f.candidate})).json()).revision
    let calls=0
    const lookup=async()=>{calls++; return {status:200,body:{text:'é'.repeat(4096)}}}
    const run=()=>runConfirmedLookup(new Headers(),f.batch,f.candidate,version,ctx.withSession,lookup)
    await f.room(0)
    const before=await f.snapshot()
    await limited(await run())
    assert.equal(calls,0)
    assert.deepEqual(await f.snapshot(),before)
    await f.room(2048)
    await limited(await run())
    assert.equal(calls,1)
    const claims=await ctx.db.query("select payload from app.intake_records where kind='evidence'")
    assert.equal(claims.rows.length,1)
    assert.ok(claims.rows[0].payload.token)
    assert.equal(claims.rows[0].payload.outcome,undefined)
    assert.ok(await f.bytes()<=MAX_ACCOUNT_BYTES)
    await f.room(20000)
    await ctx.db.exec("update app.intake_records set payload=payload || jsonb_build_object('startedAt',now()-interval '1 hour') where kind='evidence'")
    assert.equal((await run()).status,200)
    const done=await f.snapshot()
    assert.equal((await run()).status,200)
    assert.equal(calls,2,'a completed lookup is replayed without an upstream request')
    assert.deepEqual(await f.snapshot(),done)
  })
})

test('conversation reservation and reply storage cannot bypass the cap', async () => {
  await withTestIntake(async ctx => {
    const f=await fixture(ctx)
    const input={conversationId:randomUUID(),clientTurnKey:randomUUID(),revision:(await f.review()).revision,
      question:'hello',model:MODELS[0].id}
    const services={signedInUser:async()=>({id:'alpha'}),asSignedInUser:ctx.withSession,
      post:async()=>{throw new Error('this clarification needs no provider')}}
    const run=()=>chatTurn(new Request('https://test.invalid/',{method:'POST',headers:{origin:'https://test.invalid',host:'test.invalid'},body:JSON.stringify(input)}),f.batch,services)
    await f.room(0)
    const before=await f.snapshot()
    await limited(await run())
    assert.deepEqual(await f.snapshot(),before)
    await f.room(4096)
    // Leave room for the reservation, then fill it before the independent reply transaction.
    let transactions=0
    const transact=ctx.withSession
    services.asSignedInUser=async(headers,work)=>{
      const result=await transact(headers,work)
      if (++transactions===1) await f.room(0)
      return result
    }
    await limited(await run())
    const turns=await ctx.db.query("select payload from app.intake_records where kind='turn'")
    assert.equal(turns.rows.length,1)
    assert.equal(turns.rows[0].payload.reply,undefined)
    assert.ok(await f.bytes()<=MAX_ACCOUNT_BYTES)
    services.asSignedInUser=transact
    await f.room(4096)
    input.clientTurnKey=randomUUID()
    await ctx.db.exec("update app.intake_records set payload=payload || jsonb_build_object('startedAt',0) where kind='turn'")
    assert.equal((await run()).status,200)
    const done=await f.snapshot()
    assert.equal((await run()).status,200)
    assert.deepEqual(await f.snapshot(),done)
  })
})

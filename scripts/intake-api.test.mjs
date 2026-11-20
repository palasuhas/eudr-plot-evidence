/**
 * PURPOSE
 * Drive the intake API through a mixed shipment, a failed extraction, a retry and a stale edit.
 * SUMMARY
 * PGlite (a dev dependency) gives each run a new memory database.
 * Only the session lookup is replaced. The transactions use the app login and real row policies.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { withTestIntake } from './intake-test-db.mjs'
import { readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { runConfirmedLookup } from '../src/lib/intake-lookup.ts'

test('an account stores at most 20 MiB across its batches, and another account is unaffected (PR29-S2)', async () => {
  await withTestIntake(async ({send,session}) => {
    const create = async () => (await (await send('create',undefined,undefined,{'Idempotency-Key':randomUUID()})).json()).batchId
    const upload = (batch,name) => send('item',batch,Buffer.alloc(4 * 1024 * 1024,'x'),
      {'Idempotency-Key':name,'X-Item-Name':name,'X-Item-Kind':'file'})
    // An interrupted read keeps the received bytes stored, which is what the cap counts.
    session.interrupt = true
    const first = await create(), second = await create()
    for (const name of ['a0.txt','a1.txt','a2.txt']) assert.equal((await upload(first,name)).status,503)
    for (const name of ['b0.txt','b1.txt']) assert.equal((await upload(second,name)).status,503)
    const refused = await upload(second,'over.txt')
    assert.equal(refused.status,429)
    assert.equal((await refused.json()).error,'account_storage_limit')
    session.user = 'beta'
    assert.equal((await upload(await create(),'beta.txt')).status,503, 'another account is still received (the control)')
  })
})

test('signed-in mixed intake, interruption, review and revision checks', async () => {
  await withTestIntake(async ({db,send,withSession,session}) => {
    const key = {'Idempotency-Key':randomUUID()}
    assert.equal((await send('create',undefined,undefined,{...key,origin:'https://other.invalid'})).status,403)
    session.user = ''
    assert.equal((await send('create',undefined,undefined,key)).status,401)
    session.user = 'alpha'
    const batch = (await (await send('create',undefined,undefined,key)).json()).batchId
    assert.ok(batch)
    assert.equal((await (await send('create',undefined,undefined,key)).json()).batchId,batch)
    const upload = (name,data) => send('item',batch,data,{'Idempotency-Key':name,'X-Item-Name':encodeURIComponent(name),'X-Item-Kind':name==='paste.txt'?'paste':'file'})
    const fixture = name => readFileSync(new URL('../docs/plans/9-evidence-intake/cocoa/'+name,import.meta.url))
    const review = async () => (await send('review',batch)).json()
    for(const name of ['boundary.geojson','visits.csv','attachment.pdf'])
      assert.equal((await upload(name,fixture(name))).status,200)
    session.interrupt = true
    assert.equal((await upload('paste.txt',fixture('paste.txt'))).status,503)
    const partial = await review()
    assert.deepEqual(partial.items.map(r=>r.state).sort(),['needs_review','pending','ready','ready'])
    assert.equal(partial.candidates.length,2)
    session.interrupt = false
    await upload('paste.txt',fixture('paste.txt'))
    const ready = await review()
    await upload('paste.txt',fixture('paste.txt'))
    assert.deepEqual(await review(),ready)
    assert.equal(ready.candidates.length,3)
    assert.equal((await upload('paste.txt','different')).status,409)
    const point = ready.candidates.find(c=>c.kind==='visit_point')
    const passage = await (await send('fragment',batch,undefined,{},point.fragment)).json()
    assert.match(passage.payload.text,/Orchard B/)
    const selection = JSON.stringify({candidateId:point.id,revision:ready.revision,correction:{kind:'visit_point',latitude:6,longitude:-1}})
    assert.equal((await send('selection',batch,selection)).status,200)
    assert.equal((await send('selection',batch,selection)).status,409)
    assert.equal((await review()).candidates.find(c=>c.id===point.id).confirmed.latitude,6)
    const country = ready.candidates.find(c=>c.kind==='country_mention')
    const version = ready.revision+1
    const lookup = (id,v) => send('lookup',batch,JSON.stringify({candidateId:id,selectionRevision:v}))
    assert.equal((await lookup(country.id,0)).status,409)
    const stale = await runConfirmedLookup(new Headers(),batch,point.id,version,withSession,async place=>{
      assert.equal(place.farm,'Orchard B')
      assert.equal((await lookup(point.id,version)).status,429)
      await send('selection',batch,JSON.stringify({candidateId:point.id,revision:version,
        correction:{kind:'visit_point',latitude:7,longitude:-2}}))
      return {status:502,body:{error:'map_unavailable'}}
    })
    assert.equal(stale.status,409)
    const historical = await db.query("select parent_id,payload from app.intake_records where kind='evidence'")
    assert.equal(historical.rows.length,1)
    assert.equal(historical.rows[0].parent_id,point.id)
    assert.equal(historical.rows[0].payload.footprint.latitude,6)
    assert.equal(historical.rows[0].payload.outcome.status,502)
    // A country correction takes the list's three-letter code and refuses the old two-letter one (PR34-D5).
    const recode = async code => send('selection',batch,JSON.stringify({candidateId:country.id,revision:(await review()).revision,correction:{kind:'country_mention',code}}))
    assert.notEqual((await recode('GH')).status,200)
    assert.equal((await recode('GHA')).status,200)
    assert.equal((await review()).candidates.find(c=>c.id===country.id).confirmed.code,'GHA')
    const selected = await send('selection',batch,JSON.stringify({candidateId:country.id,revision:(await review()).revision}))
    const countryVersion = (await selected.json()).revision
    // Advance the stored timer in this disposable database without delaying the suite.
    await db.exec("update app.intake_records set payload=payload || jsonb_build_object('startedAt',now()-interval '1 minute') where kind='evidence'")
    const answer = await (await lookup(country.id,countryVersion)).json()
    assert.equal(answer.body.country.code,'GHA')
    assert.deepEqual(await (await lookup(country.id,countryVersion)).json(),answer)
    await upload('uncertain.csv','column1,column2\n1,2')
    const uncertain = await review()
    const row = uncertain.fragments.find(f => f.reason === 'confirm_columns')
    const correctFragment = revision => send('selection',batch,JSON.stringify({
      fragmentId:row.id,revision,correction:{kind:'visit_point',latitude:2,longitude:1},
    }))
    const first = await (await correctFragment(uncertain.revision)).json()
    assert.ok(first.candidateId)
    const second = await (await correctFragment(first.revision)).json()
    assert.equal(second.candidateId,first.candidateId)
    assert.equal((await upload('oversize',Buffer.alloc(4*1024*1024+1))).status,413)
    for (let i=5;i<12;i++) assert.equal((await upload('item-'+i,'x')).status,200)
    assert.equal((await upload('over-limit','x')).status,429)
    assert.equal((await upload('visits.csv',fixture('visits.csv'))).status,200)
    for (let i=1;i<5;i++)
      assert.equal((await send('create',undefined,undefined,{'Idempotency-Key':randomUUID()})).status,201)
    assert.equal((await send('create',undefined,undefined,{'Idempotency-Key':randomUUID()})).status,429)
    session.user = 'beta'
    assert.equal((await lookup(country.id,countryVersion)).status,404)
    assert.equal((await send('review',batch)).status,404)
    assert.equal((await send('fragment',batch,undefined,{},point.fragment)).status,404)
    assert.equal((await upload('visits.csv',fixture('visits.csv'))).status,404)
  })
})

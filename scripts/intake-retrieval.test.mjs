/**
 * PURPOSE
 * Verify which records the assistant can cite for a shipment, a map, both together, and a gap.
 * SUMMARY
 * Compare returned IDs and opened citations with the cocoa sources. A second farm with
 * a similar name shares the shipment. Repeat with changed, deleted and inaccessible records.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { randomUUID } from 'node:crypto'
import { withTestIntake } from './intake-test-db.mjs'

test('labelled cocoa questions resolve only the intended shipment and map sources',
  async () => withTestIntake(async ({db,send,session}) => {
    const create = async () => (await (await send('create',undefined,undefined,{'Idempotency-Key':randomUUID()})).json()).batchId
    const batch = await create()
    const request = input => send('retrieve',batch,JSON.stringify(input))
    const retrieve = async input => {
      const response = await request(input)
      assert.equal(response.status,200)
      return response.json()
    }
    const open = citation => send('citation',batch,undefined,{},citation.id,citation.href)
    const dir = new URL('../docs/plans/9-evidence-intake/cocoa/',import.meta.url)
    for (const name of ['boundary.geojson','visits.csv','paste.txt']) {
      const text = readFileSync(new URL(name,dir),'utf8').replace('Orchard A','Orchard B South')
      assert.equal((await send('item',batch,text,{'Idempotency-Key':name,'X-Item-Name':name,
        'X-Item-Kind':name==='paste.txt'?'paste':'file'})).status,200)
    }
    const review = async () => (await (await send('review',batch)).json())
    const fixture = await review()
    const place = kind => fixture.candidates.find(c=>c.kind===kind)
    const confirm = async candidate => {
      const selected = await send('selection',batch,JSON.stringify({candidateId:candidate.id,revision:(await review()).revision}))
      return {candidateId:candidate.id,selectionRevision:(await selected.json()).revision}
    }
    const boundary = await confirm(place('boundary'))
    const visit = await confirm(place('visit_point'))
    const country = await confirm(place('country_mention'))
    const map = await (await send('lookup',batch,JSON.stringify(country))).json()
    const noteId = place('country_mention').fragment

    const questions = [
      {question:'What did the supplier say would follow?',operations:[{op:'search',query:'boundary will follow'}],ids:[noteId]},
      {question:'What does the country lookup show?',operations:[{op:'evidence',...country}],ids:[map.evidenceId]},
      {question:'Which note and map support the Ghana summary?',operations:[
        {op:'search',query:'Ghana',...country},{op:'evidence',...country}],ids:[noteId,map.evidenceId]},
      {question:'What is missing for the Orchard B visit?',operations:[
        {op:'list',...visit},{op:'read',recordId:place('visit_point').fragment,...visit},
        {op:'search',query:'boundary will follow'},{op:'evidence',...visit}],
        ids:[visit.candidateId,place('visit_point').fragment,noteId]},
    ]
    for (const {question,operations,ids} of questions) {
      const retrieved = []
      for (const operation of operations) {
        const response = await retrieve(operation)
        if (operation.op==='evidence' && operation.candidateId===visit.candidateId) assert.equal(response.state,'not_looked_up')
        for (const record of response.records ?? [response.record]) {
          retrieved.push(record.id)
          const resolved = await (await open(record.citation)).json()
          assert.equal(resolved.record.id,record.id,question)
          if (record.id===noteId) assert.equal(resolved.record.locator.paragraph,1)
          if (record.id===map.evidenceId) assert.equal(resolved.record.data.outcome.body.country.code,'GHA')
          if (record.id===place('visit_point').fragment) assert.equal(resolved.record.locator.row,2)
        }
      }
      assert.deepEqual(retrieved,ids,question)
    }
    assert.deepEqual((await retrieve({op:'search',query:'South',...visit})).records,[])
    assert.equal((await request({op:'read',recordId:place('boundary').fragment,...visit})).status,404)
    assert.equal((await request({op:'read',recordId:map.evidenceId,...boundary})).status,404)
    const before = await retrieve({op:'evidence',...country})
    assert.deepEqual(before.record.lines.map(entry=>entry.key),['risk','tmf','hansen'])
    for (const item of before.record.lines) {
      const line = (await (await open(item.citation)).json()).record
      assert.deepEqual(line.data.line,item)
      assert.equal(line.attribution,'lookup_line')
      assert.equal(line.selectionRevision,country.selectionRevision)
    }
    assert.equal((await open({...before.record.citation,href:before.record.citation.href+'&line=invented'})).status,404)
    await confirm(place('country_mention'))
    assert.equal((await open(before.record.citation)).status,409)
    assert.equal((await request({op:'list',revision:before.revision})).status,409)
    assert.equal((await request({op:'evidence',...country})).status,409)
    assert.equal((await request({op:'search',query:' '})).status,400)
    const other = await create()
    assert.equal((await send('retrieve',other,JSON.stringify({op:'read',recordId:noteId}))).status,404)
    session.user = 'beta'
    assert.equal((await request({op:'list'})).status,404)
    session.user = ''
    assert.equal((await request({op:'list'})).status,401)
    session.user = 'alpha'
    const notes = Array.from({length:13},(_,i)=>'Shipment mention '+i+' names Ghana and Brazil.').join('\n\n')
    assert.equal((await send('item',batch,notes,{'Idempotency-Key':'more-notes','X-Item-Name':'notes.txt','X-Item-Kind':'paste'})).status,200)
    const page = await retrieve({op:'search',query:'Shipment mention'})
    assert.equal(page.records.length,12)
    const next = {op:'search',query:'Shipment mention',cursor:page.nextCursor}
    assert.equal((await request(next)).status,400)
    const last = await retrieve({...next,revision:page.revision})
    assert.equal(last.records.length,1)
    assert.ok(!page.records.some(r=>r.id===last.records[0].id))
    const shared = (await review()).candidates.find(c=>c.fragment===last.records[0].id && c.code==='GHA')
    const sharedScope = await confirm(shared)
    assert.equal((await request({...next,revision:page.revision})).status,409)
    const sharedHit = (await retrieve({op:'search',query:'Brazil',...sharedScope})).records[0]
    assert.equal(sharedHit.attribution,'source_context')
    assert.equal((await (await open(sharedHit.citation)).json()).record.attribution,'source_context')
    const note = (await retrieve({op:'read',recordId:noteId})).record
    await db.query("delete from app.intake_sources where batch_id=$1 and id=$2",[batch,note.source])
    assert.equal((await open(note.citation)).status,404)
    assert.deepEqual((await retrieve({op:'search',query:'boundary will follow'})).records,[])
    await db.query("update app.intake_batches set expires_at=now()-interval '1 second' where id=$1",[batch])
    assert.equal((await request({op:'list'})).status,404)
  }))

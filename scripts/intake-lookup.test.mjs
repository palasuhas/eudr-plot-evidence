/**
 * PURPOSE
 * Compare the shipment handoff with manual lookup, using recorded map reads only.
 * SUMMARY
 * Keep point, polygon and country scopes distinct, including unavailable map lines.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { lookupConfirmed } from '@/lib/intake-lookup'
import { lookupBody } from '@/lib/lookup'
import { lookupCountry } from '@/lib/countries'
import { BACKGROUND_LABEL } from '@/lib/wording'
import { SPOTS, replay } from './gfc2020-spots.mjs'
import { runShipmentQueue } from '@/lib/intake-queue'
import { MAX_QUEUE_PLOTS } from '@/lib/plot-queue'

test('visit, outline and country match the manual services', async t => {
  t.mock.method(console,'error',()=>{})
  const unavailable = () => async () => {throw new Error('offline')}
  const spatial = (body,bytes) => lookupBody(body,bytes,replay,unavailable)
  const {latitude,longitude} = SPOTS[0]
  const visit = await lookupConfirmed({kind:'visit_point',latitude,longitude},spatial)
  const manual = await spatial({latitude,longitude},80)
  assert.equal(visit.status,200)
  assert.deepEqual({...visit.body,at:null},{...manual.body,at:null})
  const feature = JSON.parse(readFileSync(new URL('../docs/plans/9-evidence-intake/cocoa/boundary.geojson',import.meta.url)))
  const boundary = await lookupConfirmed({kind:'boundary',geometry:feature.geometry,farm:'Orchard A'},spatial)
  const direct = await spatial({geojson:{...feature,properties:{name:'Orchard A'}}},512)
  assert.deepEqual({...boundary.body,at:null},{...direct.body,at:null})
  assert.equal(boundary.body.hansen.unreachable,true)
  assert.equal(boundary.body.plot.name,'Orchard A')
  for (const [code,name] of [['GHA','Ghana'],['COD','DRC'],['COG','Congo']]) {
    const country = await lookupConfirmed({kind:'country_mention',code},spatial)
    assert.deepEqual(country.body,{label:BACKGROUND_LABEL,...lookupCountry(name).answer})
  }
  // A two-letter code stored before task 9 is said to be unknown, not looked up as a name (CR34-7).
  const old = await lookupConfirmed({kind:'country_mention',code:'GH'},spatial)
  assert.equal(old.status,400)
  assert.match(old.body.error,/does not recognise this country code/)
})
test('shipment queue rejects a run beyond the existing manual queue limit', () => {
  assert.throws(()=>runShipmentQueue('batch',Array(MAX_QUEUE_PLOTS+1),{nextStart:0},()=>{},()=>false),RangeError)
})

test('two places keep their own revision and queue position through a retry', async t => {
  let now = 0
  const clock = {now:()=>now,sleep:async ms=>{now+=ms},timeout:()=>new Promise(()=>{})}
  const requests = []
  const selections = [{candidateId:'one',selectionRevision:3},{candidateId:'two',selectionRevision:5}]
  t.mock.method(globalThis,'fetch',async (_url,init)=>{
    requests.push({at:now,body:JSON.parse(init.body)})
    return Response.json({}, {status:requests.length===1?429:200})
  })
  const outcomes = []
  await runShipmentQueue('batch',selections,{nextStart:0},(i,res)=>outcomes.push([i,res.state]),()=>false,clock)
  assert.deepEqual(requests,[{at:0,body:selections[0]},{at:10000,body:selections[0]},{at:12000,body:selections[1]}])
  assert.deepEqual(outcomes,[[0,'answered'],[1,'answered']])
})

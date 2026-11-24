/**
 * PURPOSE
 *   Prove an outside service cannot hold a map request open or send an unlimited response.
 * SUMMARY
 *   - Exercises streamed and declared size limits, deadlines and cancellation beside success.
 *   - Calls both live map adapters with recorded HTTP responses; no network is used.
 * THE DETAIL, FOR DEVELOPERS
 *   The fake fetch observes AbortSignal just as the native fetch does. A stalled stream tests
 *   the deadline after headers have arrived, where a headers-only timeout would miss it.
 * → ../src/lib/sources/bounded-fetch.ts
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { fetchBytes, waitForSignal } from '../src/lib/sources/bounded-fetch.ts'
import { gfcReader } from '../src/lib/sources/gfc2020.ts'
import { hansenReader } from '../src/lib/sources/hansen.ts'

test('bounded fetch cancels oversized bodies with and without a length header, beside exact success',async()=>{
  for (const headers of [{},{'content-length':'5'},{'content-length':'1'}]) {
    let cancelled=false
    const stream=new ReadableStream({start(c){c.enqueue(new Uint8Array(5))},cancel(){cancelled=true}})
    await assert.rejects(fetchBytes('https://example.invalid',{},4,async()=>new Response(stream,{headers})),/too large/)
    assert.equal(cancelled,true)
  }
  const result=await fetchBytes('https://example.invalid',{},4,async()=>new Response(new Uint8Array(4)))
  assert.equal(result.bytes.length,4)
})

test('deadline covers headers and a stalled response body, and respects caller abort',async()=>{
  const never=(_url,{signal})=>new Promise((_,reject)=>{
    signal.addEventListener('abort',()=>reject(signal.reason),{once:true})
  })
  await assert.rejects(fetchBytes('https://example.invalid',{},4,never,20),/timed out/)
  let cancelled=false
  const stalled=async()=>new Response(new ReadableStream({cancel(){cancelled=true}}))
  await assert.rejects(fetchBytes('https://example.invalid',{},4,stalled,20),/timed out/)
  assert.equal(cancelled,true)
  const controller=new AbortController()
  const result=fetchBytes('https://example.invalid',{signal:controller.signal},4,never)
  controller.abort(new Error('Caller stopped'))
  await assert.rejects(result,/Caller stopped/)
  assert.equal((await fetchBytes('https://example.invalid',{},4,async()=>new Response('ok'),20)).bytes.toString(),'ok')
})

test('both map adapters bound and verify range bodies and supply a deadline',async t=>{
  let size=5
  t.mock.method(globalThis,'fetch',async(_url,init)=>{
    assert.ok(init.signal instanceof AbortSignal)
    assert.equal(init.headers.Range,'bytes=10-13')
    return new Response(new Uint8Array(size),{status:206})
  })
  for (const read of [gfcReader(),hansenReader()('test')]) {
    size=5
    await assert.rejects(read(10,4),/too large/)
    size=3
    await assert.rejects(read(10,4),/length mismatch/)
    size=4
    assert.equal((await read(10,4)).length,4)
  }
})

test('one lookup stops waiting for a shared header without failing another lookup',async()=>{
  let complete
  const shared=new Promise(resolve=>{complete=resolve})
  const controller=new AbortController()
  const stopped=waitForSignal(shared,controller.signal)
  const other=waitForSignal(shared,new AbortController().signal)
  controller.abort(new Error('Lookup deadline'))
  await assert.rejects(stopped,/Lookup deadline/)
  complete('header')
  assert.equal(await other,'header')
  await assert.rejects(waitForSignal(Promise.resolve('header'),controller.signal),/Lookup deadline/)
})

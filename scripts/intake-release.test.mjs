/** Verify every shipment route can be switched off before authentication or data access. */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readdir } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'
import path from 'node:path'
import { intakeEndpoint } from '@/lib/intake-release'

test('disabled shipment routes return private 404s and enabled failures contain no input',async t=>{
  const old=process.env.EVIDENCE_INTAKE_ENABLED
  t.after(()=>{ if(old===undefined) delete process.env.EVIDENCE_INTAKE_ENABLED; else process.env.EVIDENCE_INTAKE_ENABLED=old })
  delete process.env.EVIDENCE_INTAKE_ENABLED
  const root=path.resolve('src/app/api/intake')
  const routes=(await readdir(root,{recursive:true})).filter(file=>path.basename(file)==='route.ts')
  assert.equal(routes.length,9)
  for (const file of routes) {
    const handlers=await import(pathToFileURL(path.join(root,file)))
    const result=await (handlers.GET??handlers.POST)(new Request('http://localhost'),{params:Promise.resolve({})})
    assert.equal(result.status,404,file)
    assert.equal(result.headers.get('cache-control'),'private, no-store')
  }
  process.env.EVIDENCE_INTAKE_ENABLED='1'
  assert.equal((await intakeEndpoint(async()=>Response.json({ok:true}))).status,200)
  const logs=[]
  t.mock.method(console,'error',(...args)=>logs.push(args))
  const failed=await intakeEndpoint(async()=>{throw Error('synthetic private shipment content')})
  assert.equal(failed.status,503)
  assert.deepEqual(await failed.json(),{error:'intake_unavailable'})
  assert.deepEqual(logs,[['intake: request failed']])
})

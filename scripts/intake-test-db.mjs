/** Run a shipment API check with real row policies in a disposable PostgreSQL database. */
import { readdirSync, readFileSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { intakeRequest } from '../src/lib/intake-api.ts'
import { extractReceipt } from '../src/lib/intake-storage.ts'

export async function withTestIntake(work) {
  const session = {user:'alpha',interrupt:false}
  const db = new PGlite()
  try {
    await db.exec('create role app_user; create role auth_service; create role account_eraser')
    for (const name of readdirSync('db/migrations').filter(f=>f.endsWith('.sql')).sort())
      await db.exec(readFileSync('db/migrations/'+name,'utf8'))
    await db.exec("insert into auth.\"user\"(id,name,email,\"emailVerified\") values ('alpha','Alpha','alpha@example.invalid',false),('beta','Beta','beta@example.invalid',false)")


    const withSession = (_headers, work) => db.transaction(async tx => {
      await tx.exec('set local role app_user')
      await tx.query("select set_config('app.user_id',$1,true)",[session.user])
      return work({query: async (sql,params) => {
        const result = await tx.query(sql,params)
        for (const row of result.rows) if (row.content instanceof Uint8Array) row.content = Buffer.from(row.content)
        return {...result,rowCount: result.rows.length || result.affectedRows}
      }})
    })
    const services = {
      signedInUser: async () => session.user ? {id:session.user} : null,
      asSignedInUser: withSession,
      extractPendingSource: (headers,batch,id) => withSession(headers, async c => {
        const result = await extractReceipt(c,batch,id)
        if (session.interrupt) throw new Error('simulated interruption before commit')
        return result
      }).catch(e => { if (!session.interrupt) console.error(e.message); throw e }),
    }
    const origin = 'https://test.invalid'
    const send = (op,batch,body,headers={},fragment,path='/') => intakeRequest(new Request(new URL(path,origin),{
      method: ['review','fragment','citation'].includes(op) ? 'GET' : 'POST',
      headers: {host:'test.invalid',origin,...headers},body,
    }),op,batch,fragment,services)
    return await work({db,send,withSession,session})
  } finally { await db.close() }
}

/**
 * PURPOSE
 * Exercise a desktop's drop and paste events against real intake routes on a development database.
 * SUMMARY
 * A sealed Chromium session uses one synthetic account and removes it in a finally block.
 * Print statuses, timings and model usage only. The exercise is a contract client for the backend.
 */
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { withChrome } from './shoot.mjs'

async function exercise(files) {
  const metrics = []
  const post = (value,headers={}) => ({method:'POST',headers:{'content-type':'application/json',...headers},body:JSON.stringify(value)})
  async function call(label,path,init,expected=[200]) {
    const start=performance.now()
    const response=await fetch(path,init)
    const data=await response.json().catch(()=>({}))
    metrics.push({operation:label,status:response.status,ms:Math.round(performance.now()-start)})
    if (!expected.includes(response.status)) throw new Error(label+' returned '+response.status)
    return data
  }
  const password=crypto.randomUUID()+crypto.randomUUID()
  const email='intake-preview-'+crypto.randomUUID()+'@example.invalid'
  let signedIn=false
  let failed=null, usage=null, questionsPassed=0
  try {
    await call('signed-out intake','/api/intake/batches',post({}),[401])
    await call('signup','/api/auth/sign-up/email',post({name:'Shipment preview',email,password}))
    signedIn=true
    const {batchId}=await call('batch','/api/intake/batches',post({}, {'Idempotency-Key':crypto.randomUUID()}),[201])
    const base='/api/intake/batches/'+batchId
    const upload=(name,kind,body)=>call('upload '+kind,base+'/items',{method:'POST',body,
      headers:{'Idempotency-Key':name,'X-Item-Kind':kind,'X-Item-Name':encodeURIComponent(name)}})
    const target=document.createElement('div')
    let submitted
    target.addEventListener('drop',event=>{
      event.preventDefault()
      submitted=Promise.all(Array.from(event.dataTransfer.files,file=>upload(file.name,'file',file)))
    })
    const dropped=new DataTransfer()
    for (const name of ['boundary.geojson','visits.csv','attachment.pdf']) dropped.items.add(new File([files[name]],name))
    target.dispatchEvent(new DragEvent('drop',{cancelable:true,dataTransfer:dropped}))
    await submitted
    target.addEventListener('paste',event=>{event.preventDefault();submitted=upload('paste.txt','paste',event.clipboardData.getData('text/plain'))})
    const clipboard=new DataTransfer()
    clipboard.setData('text/plain',files['paste.txt'])
    target.dispatchEvent(new ClipboardEvent('paste',{cancelable:true,clipboardData:clipboard}))
    await submitted
    const review=await call('mixed review',base)
    if(review.items.length!==4 || review.candidates.length!==3 || review.items.filter(x=>x.reason==='unsupported_format').length!==1) throw Error('mixed review differed from fixture')
    const point=review.candidates.find(c=>c.kind==='visit_point')
    const country=review.candidates.find(c=>c.kind==='country_mention')
    const select=(candidateId,revision)=>call('confirm',base+'/selections',post({candidateId,revision}))
    const selected=await select(point.id,review.revision)
    const confirmed=await select(country.id,selected.revision)
    const lookup=await call('shipment lookup',base+'/lookups',post({candidateId:country.id,selectionRevision:confirmed.revision}))
    const manual=await call('manual lookup','/api/country',post({country:'Ghana'}))
    if(lookup.body.country.code!==manual.country.code || lookup.body.risk!==manual.risk) throw Error('manual lookup mismatch')
    const spatial=await call('manual spatial lookup','/api/lookup',post({latitude:6.02,longitude:-1.52}))
    if(spatial.point?.latitude!==6.02 || !spatial.source?.name) throw Error('manual spatial source missing')
    const scoped=(place,confirmation)=>({candidateId:place.id,selectionRevision:confirmation.revision})
    const evidence={op:'evidence',...scoped(country,confirmed)}
    const note={op:'search',query:'boundary will follow'}
    const labelled=[
      [[note],[country.fragment]],
      [[evidence],[lookup.evidenceId]],
      [[note,evidence],[country.fragment,lookup.evidenceId]],
      [[{op:'list',...scoped(point,selected)},{op:'read',recordId:point.fragment,...scoped(point,selected)},note,
        {op:'evidence',...scoped(point,selected)}],[point.id,point.fragment,country.fragment]],
    ]
    for(const [ops,expected] of labelled) {
      const actual=[]
      for(const op of ops) {
        const response=await call('retrieve '+op.op,base+'/retrieve',post(op))
        if(op.op==='evidence' && op.candidateId===point.id && response.state!=='not_looked_up') throw Error('missing evidence mismatch')
        for(const record of response.records??[response.record]) actual.push(record.id)
      }
      if(JSON.stringify(actual)!==JSON.stringify(expected)) throw Error('labelled retrieval mismatch')
      questionsPassed++
    }
    const turn={conversationId:crypto.randomUUID(),clientTurnKey:crypto.randomUUID(),revision:confirmed.revision,
      selectedCandidateId:point.id,selectionRevision:selected.revision,question:"What's missing for this visit?"}
    const answer=await call('live chat',base+'/turns',post(turn))
    if(answer.state!=='answered' || !answer.citations?.length || !answer.missing.includes('confirmed_plot_boundary')) throw Error('uncited or incomplete chat answer')
    usage={model:answer.model,...answer.usage}
    for(const cite of answer.citations) {
      const path=String(cite.href)
      if(!path.startsWith(base+'/citations/')) throw Error('wrong citation path')
      const opened=await call('open citation',path)
      if(opened.record.id!==cite.id) throw Error('citation mismatch')
    }
    const replay=await call('replay turn',base+'/turns',post(turn))
    if(replay.turnId!==answer.turnId) throw Error('turn replay mismatch')
    const jobs={
      explain:{codes:['polygon-not-closed','area-not-number'],fields:['Area']},
      columns:{columns:[{heading:'Latitude',looksLike:['latitude'],blank:0},{heading:'Longitude',looksLike:['longitude'],blank:0}]},
      summary:{gfc2020:'forest',hansen:'loss'},
    }
    for(const [job,input] of Object.entries(jobs)) {
      const result=await call('existing AI '+job,'/api/ai',post({job,input}),[200,502])
      if(result.error) {
        if(!result.error.startsWith("The AI's answer broke Deforest Lens's rules for AI text")) throw Error('legacy '+job+' unavailable')
      } else if(!result.model || !result.label || (job==='columns'?!result.suggestion:!result.text)) throw Error('invalid legacy '+job+' response')
    }
    for(let n=4;n<12;n++) await upload('limit-'+n+'.txt','file','Synthetic quota check.')
    await call('batch item limit',base+'/items',{method:'POST',body:'Synthetic quota check.',
      headers:{'Idempotency-Key':'over-limit','X-Item-Kind':'file','X-Item-Name':'extra.txt'}},[429])
    for(let n=1;n<5;n++) await call('additional batch','/api/intake/batches',post({}, {'Idempotency-Key':crypto.randomUUID()}),[201])
    await call('account batch limit','/api/intake/batches',post({}, {'Idempotency-Key':crypto.randomUUID()}),[429])
  } catch(e) { failed=String(e.message) }
  finally {
    if(signedIn) try {await call('delete synthetic account','/api/auth/delete-user',post({password}))}
    catch(e){failed=(failed?failed+'; ':'')+e.message}
  }
  return {metrics,usage,questionsPassed,failed}
}

const fixture=new URL('../docs/plans/9-evidence-intake/cocoa/',import.meta.url)
const files=Object.fromEntries(['boundary.geojson','visits.csv','attachment.pdf','paste.txt'].map(name=>[name,readFileSync(new URL(name,fixture),'utf8')]))
async function run(site,expectedLabel) {
  await withChrome(async page=>{
    if(expectedLabel==='preview' && process.env.VERCEL_AUTOMATION_BYPASS_SECRET) {
      const res=await fetch(site+'/api/health',{redirect:'manual',headers:{
        'x-vercel-protection-bypass':process.env.VERCEL_AUTOMATION_BYPASS_SECRET,'x-vercel-set-bypass-cookie':'true'}})
      await page.cdp('Network.enable')
      for(const cookie of res.headers.getSetCookie()){
        const pair=cookie.split(';')[0], end=pair.indexOf('=')
        if(end>0) await page.cdp('Network.setCookie',{url:site,name:pair.slice(0,end),value:pair.slice(end+1),secure:true,httpOnly:true})
      }
    }
    await page.go(site+'/setup-check')
    await page.wait('document.querySelector("[data-labels]")',{timeout:30000})
    assert.equal(await page.run('document.querySelector("[data-labels]").dataset.labels'),expectedLabel)
    const result=await page.run('('+exercise.toString()+')('+JSON.stringify(files)+')')
    console.log(JSON.stringify({environment:expectedLabel,...result},null,2))
    assert.equal(result.failed,null)
  },{port:9427,width:1440,height:900})
}
if(process.argv[2]==='--local'){
  await run('http://127.0.0.1:3178','local')
} else if(process.argv[2]){
  const url=new URL(process.argv[2])
  if(url.protocol!=='https:' || !/^eudr-plot-evidence-[a-z0-9-]+-suhas-1596\.vercel\.app$/.test(url.hostname) || url.port || url.username || url.password) throw Error('Expected this project’s Vercel preview')
  await run(url.origin,'preview')
} else {
  throw Error('Pass a project preview URL or --local for the production build on loopback port 3178')
}

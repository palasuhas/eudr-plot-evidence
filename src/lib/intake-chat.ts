/**
 * PURPOSE
 *
 *   Lets a signed-in person ask a short question about a place they confirmed in a shipment: what
 *   is missing, what the maps show, or where it came from. Every sentence of the answer links to
 *   the stored record it rests on. The AI only picks which record to open next. The app writes
 *   every sentence itself, so the AI cannot invent a figure or a finding.
 *
 * SUMMARY
 *
 *   - Understands a small set of fixed questions; anything else gets a prompt to rephrase.
 *   - The AI chooses from fixed operation names; the app reads the person's own records and
 *     writes each cited sentence.
 *   - Each AI call counts against the same daily allowance as the other AI helpers.
 *   - Sending the same question again returns the saved answer instead of charging again.
 *
 * THE DETAIL, FOR DEVELOPERS
 *
 *   chatTurn
 *     Same-origin, sign-in and batch-id checks, then a capped body read and validInput, all
 *     before any database or model call.
 *   reserve
 *     Locks the batch row, checks its revision and stores the turn under clientTurnKey with a hash
 *     of the question. A replay returns the saved reply, a changed question under the same key is
 *     refused, and a turn whose provider response was lost is never charged again.
 *   runTurn
 *     The model picks from `options` for a capped number of steps. Each step re-checks the batch
 *     revision and the conversation's activeTurn, and calls countCall inside that transaction,
 *     all under deadlineMs.
 *   mapClaim
 *     Code writes every sentence. The EU's class is quoted as the regulation's, labelled
 *     background (review PR29-C2).
 *   citationsAvailable
 *     A saved or new answer is re-read before it is returned; a citation that no longer resolves
 *     gives source_changed.
 *
 * → ../app/api/intake/batches/[id]/turns/route.ts
 * → ../../scripts/intake-chat-check.mjs
 */
import 'server-only'
import { storageTransaction, storageLimitResponse } from './intake-budget'
import { createHash } from 'node:crypto'
import type { PoolClient } from 'pg'
import { ask, countCall, modelFor, providerConfigured } from './ai'
import { asSignedInUser, sameOrigin, signedInUser } from './auth'
import { EU_RISK_SOURCE } from './countries'
import { readBody } from './geometry'
import { isRecordId, retrieve, retrievalInput } from './intake-retrieval'
import { BACKGROUND_LABEL, NOT_AVAILABLE } from './wording'

type Intent = 'missing' | 'map' | 'source'
type Tool = 'search_notes' | 'open_note' | 'inspect_map' | 'read_source'
type Scope = {candidateId:string; selectionRevision:number}
type Citation = {id:string; href:string; line?:string}
type Claim = {text:string; citation:Citation}
type Reply = {status:number; body:Record<string,unknown>}
type Input = {conversationId:string; clientTurnKey:string; revision:number; question:string; selectedCandidateId?:string; selectionRevision?:number}
const deadlineMs = 24_000
const busyMs = 90_000

const failure = (status:number,error:string): Reply => ({status,body:{error}})
const clarify = (answer:string): Reply => ({status:200,body:{state:'clarify',answer,citations:[],retrievalSteps:[]}})
function intentFor(question:string): Intent | null {
  const q = question.toLowerCase().trim().replace(/[’']/g,'').replace(/[?.!]+$/,'').trim()
  if (/^(whats missing|what is missing|what else do we need|do we have (a|the) boundary)( for (this|the) (visit|plot|place|shipment))?$/.test(q)) return 'missing'
  if (/^(what (do|does|did) (the|its) maps? (show|say)|what about the maps?|show (me )?(the |its )?map evidence)( for (the|this) (country|place|visit|plot))?$/.test(q)) return 'map'
  if (/^(where (did|does) (this|it) come from|show (me )?(its |the )?source|whats the source|what is the source)$/.test(q)) return 'source'
  return null
}

function validInput(body:unknown): body is Input & {model?:string} {
  if (!body || typeof body !== 'object') return false
  const b = body as Partial<Input>
  return isRecordId(b.conversationId) && typeof b.clientTurnKey==='string' &&
    /^[A-Za-z0-9_-]{1,100}$/.test(b.clientTurnKey) && Number.isSafeInteger(b.revision) && Number(b.revision)>0 &&
    typeof b.question==='string' && !!b.question.trim() && b.question.length<=1000 &&
    !b.question.includes('\0') && b.question.isWellFormed() &&
    (b.selectedCandidateId===undefined ? b.selectionRevision===undefined :
      isRecordId(b.selectedCandidateId) && Number.isSafeInteger(b.selectionRevision) && Number(b.selectionRevision)>=0)
}

async function citationsAvailable(client:PoolClient,batch:string,revision:number,reply:Reply) {
  if (reply.body.state!=='answered') return true
  for (const citation of reply.body.citations as Citation[]) {
    const args = retrievalInput({op:'read',recordId:citation.id,revision})
    if (!args) return false
    const result = await retrieve(client,batch,args,false,citation.line)
    if (result.status!==200 || (result.body as Retrieved).record?.citation.href!==citation.href) return false
  }
  return true
}

async function reserve(client:PoolClient,batch:string,input:Input,hash:string):Promise<Reply|{id:string;scope:Scope|null}> {
  const parent = await client.query('select revision from app.intake_batches where id=$1 for update',[batch])
  if (!parent.rowCount) return failure(404,'unavailable')
  if (parent.rows[0].revision!==input.revision) return failure(409,'version_changed')
  const previous = await client.query(
    "select id,payload from app.intake_records where batch_id=$1 and parent_id=$2 and kind='turn' and client_key=$3",
    [batch,input.conversationId,input.clientTurnKey])
  if (previous.rowCount) {
    const turn = previous.rows[0]
    if (turn.payload.hash!==hash) return failure(409,'turn_key_conflict')
    if (turn.payload.reply) return await citationsAvailable(client,batch,input.revision,turn.payload.reply) ?
      turn.payload.reply as Reply : failure(409,'source_changed')
    if (Date.now()-turn.payload.startedAt < busyMs) return {status:202,body:{state:'pending',turnId:turn.id}}
    // Never charge again for a provider call whose response was lost to an interrupted worker.
    return failure(503,'interrupted_turn')
  }
  const count = await client.query("select count(*)::int as n from app.intake_records where batch_id=$1 and kind='turn'",[batch])
  if (count.rows[0].n>=64) return failure(429,'shipment_turn_limit')
  await client.query("insert into app.intake_records(batch_id,id,kind,payload) values ($1,$2,'conversation','{}') on conflict do nothing",[batch,input.conversationId])
  const conversation = await client.query("select payload from app.intake_records where batch_id=$1 and id=$2 and kind='conversation'",[batch,input.conversationId])
  if (!conversation.rowCount) return failure(409,'invalid_conversation')
  const active = await client.query(
    "select 1 from app.intake_records where batch_id=$1 and parent_id=$2 and kind='turn' and not(payload ? 'reply') and (payload->>'startedAt')::bigint > $3 limit 1",
    [batch,input.conversationId,Date.now()-busyMs])
  if (active.rowCount) return failure(409,'conversation_busy')
  const scope:Scope|null = input.selectedCandidateId ?
    {candidateId:input.selectedCandidateId,selectionRevision:input.selectionRevision!} : conversation.rows[0].payload.scope ?? null
  const turn = await client.query(
    "insert into app.intake_records(batch_id,parent_id,kind,client_key,payload) values ($1,$2,'turn',$3,$4) returning id",
    [batch,input.conversationId,input.clientTurnKey,{hash,scope,question:input.question,startedAt:Date.now()}])
  await client.query("update app.intake_records set payload=payload || $3::jsonb where batch_id=$1 and id=$2",
    [batch,input.conversationId,JSON.stringify({activeTurn:turn.rows[0].id})])
  return {id:String(turn.rows[0].id),scope}
}

type RetrievedRecord = {
  id:string; fragment:string; data:Record<string,unknown>; citation:Citation
  lines?:Array<{key:string;value:unknown;source?:{name?:string};unreachable?:boolean;citation:Citation}>
}
type Retrieved = {record?:RetrievedRecord;records?:Array<{id:string;locator:{paragraph?:number};excerpt:string}>;state?:string;nextCursor?:string|null}
class TurnError extends Error {
  readonly status:number
  constructor(status:number, reason:string) {
    super(reason)
    this.status=status
  }
}
type Transact = typeof asSignedInUser
type Post = NonNullable<Parameters<typeof ask>[1]>

async function runTurn(headers:Headers,batch:string,input:Input,scope:Scope|null,turnId:string,
  model:NonNullable<ReturnType<typeof modelFor>>,transact:Transact,post:Post) {
  const intent = intentFor(input.question)
  if (!intent) return clarify('I can check what is missing, show map evidence or open the source for a confirmed place.')
  if (!scope) return clarify('Select a confirmed place so I can check its sources.')
  const end = Date.now()+deadlineMs
  const localRead = async (op:string, fields:object, scoped=true): Promise<Retrieved> => {
    const args = retrievalInput({op,revision:input.revision,...(scoped?scope:{}),...fields})
    if (!args) throw new TurnError(400,'invalid_retrieval')
    const result = await transact(headers,c=>retrieve(c,batch,args))
    if (!result || result.status!==200) throw new TurnError(result?.status ?? 401,'source_unavailable')
    return result.body as Retrieved
  }
  const place = (await localRead('read',{recordId:scope.candidateId})).record!
  const kind = place.data.kind
  if (kind!=='visit_point' && kind!=='boundary' && kind!=='country_mention') return failure(409,'invalid_place')
  const labels = {visit_point:'a visit point',boundary:'a plot boundary',country_mention:'a country mention'}
  const claims:Claim[] = [{text:'The reviewed selection is '+labels[kind]+'.',citation:place.citation}]
  const missing:string[] = []
  let lookupState:string|undefined
  if (intent==='missing' && kind!=='boundary') {
    claims.push({text:'This selection provides no confirmed outline. Select the corresponding boundary for a plot-level check.',citation:place.citation})
    missing.push('confirmed_plot_boundary')
  }
  if (!providerConfigured()) return failure(503,'model_unavailable')
  const steps:Tool[] = []
  let reportedCostUsd:number|null = 0
  let options:Tool[] = intent==='map'?['inspect_map']:intent==='source'?['read_source']:['search_notes','inspect_map']
  let observation = 'selected_place'
  let noteId:string|undefined
  for (let step=0; step<2 && options.length; step++) {
    const remaining = end-Date.now()
    if (remaining<=0) return failure(504,'turn_timeout')
    const charged = await transact(headers,async client=>{
      const live = await client.query('select revision from app.intake_batches where id=$1 for share',[batch])
      if (live.rows[0]?.revision!==input.revision) throw new TurnError(409,'version_changed')
      const owner = await client.query("select 1 from app.intake_records where batch_id=$1 and id=$2 and payload->>'activeTurn'=$3",
        [batch,input.conversationId,turnId])
      if (!owner.rowCount) throw new TurnError(409,'turn_superseded')
      if (Date.now()>=end) throw new TurnError(504,'turn_timeout')
      const counted = await countCall(client)
      if (Date.now()>=end) throw new TurnError(504,'turn_timeout')
      return counted
    })
    if (!charged) return failure(charged===null?401:429,charged===null?'sign_in_required':'daily_limit')
    if (Date.now()>=end) return failure(504,'turn_timeout')
    const timeout = AbortSignal.timeout(Math.max(1, end-Date.now()))
    const choice = await ask([
      {role:'system',content:'Choose one allowed retrieval operation. Return only its exact name.'},
      {role:'user',content:JSON.stringify({intent,place_kind:kind,observation,allowed:options})},
    ],(url,init)=>post(url,{...init,signal:AbortSignal.any([init.signal!,timeout])}),model.id)
    if (timeout.aborted || Date.now()>=end) return failure(504,'turn_timeout')
    if (!choice) return failure(502,'model_unavailable')
    if (reportedCostUsd!==null) reportedCostUsd = choice.cost===null ? null : reportedCostUsd+choice.cost
    // A choice the model ran out of room to finish is never acted on (plan 13, task 1); its cost
    // is counted above first, since it was paid for (review P13 code review).
    if (choice.cut) return failure(502,'answer_cut_off')
    const tool = options.find(name=>name===choice.text)
    if (!tool) return failure(502,'invalid_tool_choice')
    steps.push(tool)
    options=[]
    if (tool==='search_notes') {
      const farm = place.data.farm
      // A shipment text match supplies context only. It cannot link two geometries.
      const result = await localRead('search',{query:typeof farm==='string' && farm.trim()? farm:'boundary'},false)
      const mentionsFarm = (text:string) => typeof farm==='string' && farm.trim().length>0 &&
        [' in ','.',',',';','\n'].some(end=>text.toLowerCase().includes(farm.toLowerCase()+end))
      const notes = result.records?.filter(r=>r.locator.paragraph && mentionsFarm(r.excerpt) && /\b(boundary|outline)\b/i.test(r.excerpt)) ?? []
      noteId = notes.length===1 && !result.nextCursor ? notes[0].id : undefined
      observation = noteId?'one_boundary_passage':notes.length?'multiple_boundary_passages':'no_boundary_passage'
      options = noteId?['open_note','read_source']:['read_source']
    } else if (tool==='open_note' && noteId) {
      const note = (await localRead('read',{recordId:noteId},false)).record!
      const saysWillFollow = typeof note.data.text==='string' &&
        /(?:^|[.!?]\s+)(?:Its|The) boundary will follow separately\.(?:\s|$)/i.test(note.data.text)
      const text = saysWillFollow ? 'A supplier passage says a boundary will follow separately.' :
        'A shipment passage mentions a boundary. Open the passage to check which plot it describes.'
      claims.push({text:text+' This passage is shipment context.',citation:note.citation})
    } else if (tool==='read_source') {
      const source = (await localRead('read',{recordId:place.fragment})).record!
      claims.push({text:'The linked source contains the original submission for this selection.',citation:source.citation})
    } else if (tool==='inspect_map') {
      const evidence = await localRead('evidence',{})
      if (!evidence.record) {
        lookupState=evidence.state
        missing.push('completed_map_lookup')
      } else for (const line of evidence.record.lines ?? []) {
        const text = mapClaim(kind,line)
        claims.push({text,citation:line.citation})
      }
    }
  }
  if (Date.now()>=end) return failure(504,'turn_timeout')
  return {status:200,body:{state:'answered',model:model.id,label:'AI-assisted · '+model.name,
    answer:claims.map(c=>c.text).join(' '),citations:claims.map((c,claim)=>({claim,...c.citation})),missing,lookupState,retrievalSteps:steps,
    usage:{modelCalls:steps.length,reportedCostUsd}}}
}

function mapClaim(kind:string,line:NonNullable<RetrievedRecord['lines']>[number]) {
  if (line.key==='availability' || line.unreachable) return 'The map source was unavailable at lookup time.'
  if (kind==='visit_point' && (line.value==='forest' || line.value==='not forest')) return 'The JRC map labels the selected point '+line.value+' in 2020.'
  // The EU's class is quoted as the regulation's, named and labelled background, never as a verdict
  // of Deforest Lens's own (CLAUDE.md, review PR29-C2).
  if (kind==='country_mention' && line.key==='risk' && ['low','standard','high'].includes(String(line.value))) {
    return line.value==='standard'
      ? `${BACKGROUND_LABEL}: ${EU_RISK_SOURCE.name} does not list the country, so it has the standard level the regulation gives every country it does not list.`
      : `${BACKGROUND_LABEL}: ${EU_RISK_SOURCE.name} lists the country as a ${line.value}-risk country.`
  }
  if (typeof line.value==='string') return `${NOT_AVAILABLE}: this source has no value for the selection.`
  if (line.key==='gfc2020' && line.value && typeof line.value==='object' && 'forest' in line.value && typeof line.value.forest==='number') {
    return 'The JRC map labels '+Number((line.value.forest*100).toFixed(2))+'% of the selected outline as forest in 2020.'
  }
  return line.key==='tmf'?'The cited tropical moist forest record contains country figures.':
    kind==='boundary'?'The cited Hansen record contains tree-cover loss figures for the outline.':'The cited Hansen record contains country tree-cover loss figures.'
}

async function shipmentTurn(request:Request,batch:string,
  services={signedInUser,asSignedInUser,post:fetch as Post}) {
  const respond = (result:Reply) => Response.json(result.body,{status:result.status,headers:{'Cache-Control':'private, no-store'}})
  if (!sameOrigin(request)) return respond(failure(403,'origin'))
  if (!await services.signedInUser(request.headers)) return respond(failure(401,'sign_in_required'))
  if (!isRecordId(batch)) return respond(failure(404,'unavailable'))
  const read = await readBody(request,8192)
  if ('error' in read) return respond(failure(read.status,read.error))
  if (!validInput(read.body)) return respond(failure(400,'invalid_turn'))
  const input = read.body
  const model = modelFor(input.model)
  if (!model) return respond(failure(400,'invalid_model'))
  const hash = createHash('sha256').update(JSON.stringify([input.question,input.revision,input.selectedCandidateId,
    input.selectionRevision,model.id])).digest('hex')
  const tx = storageTransaction(services.asSignedInUser)
  const held = await tx(request.headers,c=>reserve(c,batch,input,hash))
  if (!held) return respond(failure(401,'sign_in_required'))
  if ('status' in held) return respond(held)
  let result:Reply
  try { result = await runTurn(request.headers,batch,input,held.scope,held.id,model,tx,services.post) }
  catch (e) { result = e instanceof TurnError?failure(e.status,e.message):failure(503,'turn_interrupted') }
  const saved = await tx(request.headers,async c=>{
    const live = await c.query('select revision from app.intake_batches where id=$1 for update',[batch])
    if (!live.rowCount) return failure(404,'unavailable')
    const owner = await c.query("select 1 from app.intake_records where batch_id=$1 and id=$2 and payload->>'activeTurn'=$3",
      [batch,input.conversationId,held.id])
    if (!owner.rowCount) return failure(409,'turn_superseded')
    if (live.rows[0].revision!==input.revision) result=failure(409,'version_changed')
    if (!await citationsAvailable(c,batch,input.revision,result)) result=failure(409,'source_changed')
    const reply = {...result,body:{...result.body,turnId:held.id,conversationId:input.conversationId,revision:input.revision}}
    await c.query("update app.intake_records set payload=payload || $3::jsonb where batch_id=$1 and id=$2",
      [batch,held.id,JSON.stringify({reply})])
    await c.query("update app.intake_records set payload=(payload-'activeTurn') || $3::jsonb where batch_id=$1 and id=$2",
      [batch,input.conversationId,JSON.stringify(result.body.state==='answered'?{scope:held.scope}:{})])
    return reply
  })
  return respond(saved ?? failure(401,'sign_in_required'))
}

export function chatTurn(...args: Parameters<typeof shipmentTurn>) {
  return storageLimitResponse(() => shipmentTurn(...args))
}

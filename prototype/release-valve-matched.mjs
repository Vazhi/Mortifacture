import assert from "node:assert/strict";
import {conversionOpening as api} from "./conversion-opening.mjs";
import {containmentTrainedRoute} from "./containment-trained-fixtures.mjs";

// Matched diagnostic, not a claim of acceptance or unmanaged opening success.
// All initial capital is obtained through the native engine. Fixture masks are
// explicit preparation controls, released before every measured observation.
const roles=["collector","refiner","channeler","assembler"],keys=["mana","remains","material","crystal","compact","matrix"];
const raw=["mana","remains","material"],dense={mana:"crystal",remains:"compact",material:"matrix"};
const req=(v,r)=>api.submit(v,r),wait=(v,t)=>api.advanceTo(v,v.now+t);
const mask=(v,value)=>req(v,value?{type:"suspendMask",id:"recovery-fixture",tag:"all",value:true}:{type:"suspendMask",id:"recovery-fixture",value:false});
const copy=x=>JSON.parse(JSON.stringify(x));
function once(v,op){const n=v.civilization.counts[op]??0;v=req(v,{type:"invoke",op});const j=api.lichJob(v);assert.equal(j?.op,op,"admission "+op);v=api.advanceTo(v,j.due);assert((v.civilization.counts[op]??0)>n,"settlement "+op);return v}
function buy(v,op){
 for(let i=0;i<180;i++){
  const q=api.status(v,op);if(q.ready)return once(v,op);
  const a=api.available(v);let next=null;
  if((q.cost.mana??0)>a.mana)next="draw";
  else if((q.cost.remains??0)>a.remains)next="recover";
  else if((q.cost.material??0)>a.material){const f=api.status(v,"refine");next=f.ready?"refine":(f.cost.mana??0)>a.mana?"draw":(f.cost.remains??0)>a.remains?"recover":null}
  if(!next||!api.status(v,next).ready)throw Error("Fixture "+op+": "+JSON.stringify({missing:q.missing,stock:v.stock,cost:q.cost,next}));
  const before=api.available(v),at=v.now;v=once(v,next);
  assert(v.now>at&&keys.some(k=>api.available(v)[k]!==before[k]),"Fixture acquisition made no progress: "+next);
 }
 throw Error("Fixture supply bound: "+op);
}
function account(v){for(const k of keys)assert.equal(v.stock[k],v.stats.produced[k]-v.stats.spent[k]-v.stats.lost[k],"stock "+k);assert.equal(api.population(v),v.stats.births-v.stats.sacrificed);assert.deepEqual(api.load(api.save(v)),v,"exact replay");assert(v.workers.every(w=>w.count>0),"live interval");}
function snap(v){return {at:v.now,stock:copy(v.stock),cap:api.storageCaps(v),population:api.population(v),roles:Object.fromEntries(roles.map(k=>[k,{count:api.workerStatus(v,k).total,active:api.workerStatus(v,k).active,reason:api.workerStatus(v,k).reason,cohorts:v.workers.filter(w=>w.kind===k).length}])),power:v.workers.reduce((n,w)=>n+w.power*w.count,0),produced:copy(v.stats.produced),spent:copy(v.stats.spent),lost:copy(v.stats.lost),births:v.stats.births,sacrificed:v.stats.sacrificed,failed:v.stats.failed,interrupted:v.stats.interrupted,commands:v.journal.length,retired:v.capital.retired.length,repurposed:v.capital.repurposed.length,recovery:api.recoveryStatus(v).state}}
function delta(a,b){const flows=Object.fromEntries(["produced","spent","lost"].map(k=>[k,Object.fromEntries(keys.map(r=>[r,b[k][r]-a[k][r]]))]));return {seconds:(b.at-a.at)/1000,flows,net:Object.fromEntries(raw.map(k=>[k,b.stock[k]-a.stock[k]+4*(b.stock[dense[k]]-a.stock[dense[k]])])),births:b.births-a.births,sacrificed:b.sacrificed-a.sacrificed,failed:b.failed-a.failed,interrupted:b.interrupted-a.interrupted,commands:b.commands-a.commands}}
function exactTargets(v,first,kind){return v.workers.filter(w=>w.kind===kind&&w.firstMember>=first).map(w=>({id:w.id,firstMember:w.firstMember,cohortCount:w.count,quantity:w.count}))}
function correction(v,r,end){const before=v;let q;try{q=r.type==="workforceOrder"?api.workforceQuote(v,r):api.infrastructureQuote(v,r.op,r.jobId);if(q.recoveryExposure)return {v,quote:q,status:"not attempted: recovery exposure",seconds:0};v=req(v,r)}catch(e){if(e instanceof TypeError||e instanceof ReferenceError||e instanceof SyntaxError||e instanceof assert.AssertionError)throw e;return {v:before,quote:q??null,status:"blocked: "+e.message,seconds:0}}
 const j=api.lichJob(v);assert(j&&j.due>v.now,"correction admitted");if(j.due>end)return {v,quote:q,status:"pending beyond observation",seconds:(end-before.now)/1000};
 v=api.advanceTo(v,j.due);const completed=v.events.some(e=>e.type==="completed"&&e.jobId===j.id);return {v,quote:q,status:completed?"settled":"unpaid/failed",seconds:(v.now-before.now)/1000}}
function measure(v,origin,overbuilt,scenario,policy,first,deadline){
 const initial=snap(v);let steps=[],targets=exactTargets(v,first,"refiner");
 if(scenario==="refiners"){
  if(policy==="mothball"){
   const total=targets.reduce((n,t)=>n+t.quantity,0);assert.equal(total,6,"six genuinely new refiners");
   // Suspension can split/merge cohorts. Refresh exact current interval after
   // each command, and require monotonic progress, rather than reusing IDs.
   for(let i=0;i<total;i++){
    const current=api.cohortStatus(v).find(w=>w.kind==="refiner"&&w.firstMember>=first&&!w.savedSuspended);
    if(!current)break;
    const before=api.cohortStatus(v).filter(w=>w.kind==="refiner"&&w.firstMember>=first&&w.savedSuspended).reduce((n,w)=>n+w.count,0);
    v=req(v,{type:"suspendCohort",id:current.id,firstMember:current.firstMember,count:current.count,value:true});
    const after=api.cohortStatus(v).filter(w=>w.kind==="refiner"&&w.firstMember>=first&&w.savedSuspended).reduce((n,w)=>n+w.count,0);
    assert(after>before,"targeted mothball made no progress");
   }
   assert.equal(api.cohortStatus(v).filter(w=>w.kind==="refiner"&&w.firstMember>=first&&w.savedSuspended).reduce((n,w)=>n+w.count,0),total,"exact suspended excess");
   steps.push({status:"suspended",count:total});
  }
  if(policy==="reclaim"||policy==="repurpose"){
   assert.equal(targets.reduce((n,t)=>n+t.quantity,0),6,"actual overbuilt refiner intervals");const r={type:"workforceOrder",targets,mode:policy,...(policy==="repurpose"?{to:"collector"}:{})};const x=correction(v,r,deadline);v=x.v;steps.push({status:x.status,quote:x.quote,seconds:x.seconds});
  }
 }
 if(scenario==="active-relay"&&policy==="mothball"){
  const r=v.relays.find(r=>r.installation&&overbuilt.newReceipts.includes(r.installation.jobId));assert(r,"Actual paid relay");v=req(v,{type:"relayEnable",id:r.id,enabled:false});steps.push({status:"disabled",id:r.id});
 }
 if(scenario==="active-relay"&&policy==="reclaim"){
  const q=api.infrastructureOptions(v).find(q=>q.op==="installRelay"&&q.receiptIds.every(id=>overbuilt.newReceipts.includes(id)));assert(q,"Actual paid relay retirement quote");const x=correction(v,{type:"retireInfrastructure",op:q.op,jobId:q.jobId},deadline);v=x.v;steps.push({status:x.status,quote:x.quote,seconds:x.seconds});
 }
 if(scenario==="equipment"&&policy==="reclaim"){
  // Retire only the newly purchased prefix levels, newest first. No arbitrary
  // removal of foundational or unrelated installed capital.
  for(const op of ["expandCirculation","installCirculation","crypt","vault"]){
   const q=api.infrastructureOptions(v).findLast(x=>x.op===op&&x.receiptIds.every(id=>overbuilt.newReceipts.includes(id)));
   if(q&&v.now+q.duration<=deadline){const x=correction(v,{type:"retireInfrastructure",op,jobId:q.jobId},deadline);v=x.v;steps.push({status:x.status,quote:x.quote,seconds:x.seconds})}
  }
 }
 const afterCorrection=snap(v);
 assert.equal(Object.keys(v.masks).length,0,"no fixture mask during production");
 // Identical finite useful construction demand; no manual fresh supply after prep.
 v=req(v,{type:"demand",kind:"collector",count:12});
 if(v.now<deadline)v=api.advanceTo(v,deadline);
 account(v);const terminal=snap(v);
 assert(!v.events.some(e=>e.at>initial.at&&e.type==="completed"&&["draw","recover","refine"].includes(e.op)&&e.actor==="lich"),"unexpected fresh manual supply during observation");
 return {policy,initial,steps,afterCorrection,terminal,fromOrigin:delta(origin,terminal),fromOverbuilt:delta(initial,terminal),duringProduction:delta(afterCorrection,terminal),queued:api.queued(v,"collector"),committed:api.delegated(v,"collector")};
}
const rows=[];
for(const sequence of [["Thermal","Thermal","Thermal"],["Binding","Binding","Binding"],["Runic","Runic","Runic"],["Runic","Binding","Runic"]]){
 let v=containmentTrainedRoute(api,{sequence});v=mask(v,true);v=buy(v,"lattice");
 // Enlarge common storage before forking to make exact paid fixture preparation possible.
 v=buy(v,"vault");v=buy(v,"crypt");account(v);
 const opening=snap(v);
 for(const scenario of ["refiners","equipment","active-relay"]){
  let over=v;const first=over.nextMember,prior=new Set(over.capital.infrastructure.map(a=>a.jobId));
  if(scenario==="refiners")for(let i=0;i<6;i++)over=buy(over,"forge");
  else if(scenario==="equipment"){over=buy(over,"vault");over=buy(over,"crypt");over=buy(over,"installCirculation");over=buy(over,"expandCirculation")}
  else{over=buy(over,"installCirculation");over=buy(over,"installRelay");const id=over.relays.at(-1).id;over=req(over,{type:"relayRoute",id,kind:"refiner",resource:"remains",target:12,enabled:true,direction:"deliver"});}
  const newReceipts=over.capital.infrastructure.filter(a=>!prior.has(a.jobId)).map(a=>a.jobId),prep=snap(over),deadline=over.now+180000,overbuilt={newReceipts};
  const baseline=mask(v,false),built=mask(over,false),policies=scenario==="refiners"?["stay","mothball","reclaim","repurpose"]:scenario==="active-relay"?["stay","mothball","reclaim"]:["stay","reclaim"];
  const reference=measure(baseline,opening,overbuilt,scenario,"reference",first,deadline),branches=policies.map(policy=>measure(built,opening,overbuilt,scenario,policy,first,deadline));
  rows.push({sequence,scenario,opening,prep,preparation:delta(opening,prep),newReceipts,deadline,reference,branches});
  console.error("Completed matched recovery diagnostic "+sequence.join("/")+" "+scenario);
 }
}
assert.equal(rows.length,12);assert(rows.every(r=>r.branches.length===(r.scenario==="refiners"?4:r.scenario==="active-relay"?3:2)));
console.log(JSON.stringify({schema:"release-valve-matched-2",scope:"Paid trained origins; explicit preparation mask; measured production without manual supply; mothball only on named comparator; reference is not a proven optimized build; no family-balance acceptance claim",rows},null,2));

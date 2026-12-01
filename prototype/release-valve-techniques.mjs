import assert from "node:assert/strict";
import {writeFile,mkdir} from "node:fs/promises";
import {conversionOpening as api} from "./conversion-opening.mjs";
import {containmentTrainedRoute} from "./containment-trained-fixtures.mjs";

// R3b: paid, matched technique economics. Preparation is explicit test tooling,
// not an unmanaged playthrough; all conversions and births settle normally.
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

function fund(v,quote){
 for(let i=0;i<180;i++){
  const q=quote(v),a=api.available(v),lack=Object.entries(q.cost).find(([k,n])=>n>(a[k]??0));
  if(!lack)return v;
  let op={mana:"draw",remains:"recover",material:"refine"}[lack[0]];
  if(op==="refine"){const s=api.status(v,op);if(!s.ready){const k=Object.entries(s.cost).find(([k,n])=>n>a[k])?.[0];op={mana:"draw",remains:"recover"}[k]}}
  assert(op&&api.status(v,op).ready,"Paid funding blocked: "+JSON.stringify({lack,cost:q.cost,stock:v.stock,cap:api.storageCaps(v)}));
  const at=v.now,before=api.available(v);v=once(v,op);assert(v.now>at&&keys.some(k=>api.available(v)[k]!==before[k]),"Funding made no progress");
 }
 throw Error("Funding bound: "+JSON.stringify(quote(v).cost));
}
const targetsByMember=(v,members,kind)=>{const ts=v.workers.filter(w=>w.kind===kind&&members.some(m=>m===w.firstMember)).map(w=>({id:w.id,firstMember:w.firstMember,cohortCount:w.count,quantity:w.count}));assert.deepEqual(ts.flatMap(t=>Array.from({length:t.quantity},(_,i)=>t.firstMember+i)).sort((a,b)=>a-b),members.slice().sort((a,b)=>a-b),"Exact target identities");return ts};
function apply(v,targets,mode,to,technique="basic"){
 const r={type:"workforceOrder",targets,mode,technique,...(to?{to}:{})};
 v=fund(v,x=>api.workforceQuote(x,r));const q=api.workforceQuote(v,r),before=snap(v);assert(!q.recoveryExposure,"Protected anchor not expendable in comparator");
 v=req(v,r);const j=api.lichJob(v);assert(j&&j.workforce,"Actual correction admitted");v=api.advanceTo(v,j.due);assert(v.events.some(e=>e.type==="completed"&&e.jobId===j.id),"Actual correction paid");
 const after=snap(v);for(const k of keys){assert.equal(after.spent[k]-before.spent[k],q.cost[k]??0,"Paid input "+k);assert.equal(after.produced[k]-before.produced[k],q.output[k]??0,"Recovered output "+k)}
 return {v,quote:q,settlement:delta(before,after)};
}
function observe(v,prepared){
 const deadline=prepared.at+300000;assert(v.now<deadline,"Correction leaves time for matched production");
 const corrected=snap(v),startBirths=v.stats.births;
 v=mask(v,false);assert.equal(Object.keys(v.masks).length,0,"No preparation masks in production");
 v=req(v,{type:"demand",kind:"collector",count:24});
 const windows=[];let prior=snap(v);
 for(const end of [prepared.at+180000,deadline]){
  if(end<=v.now)continue;
  v=api.advanceTo(v,end);const now=snap(v);windows.push({from:prior.at,to:end,flows:delta(prior,now),closing:now.stock,queued:api.queued(v,"collector"),committed:api.delegated(v,"collector")});prior=now;
 }
 assert.equal(v.stats.births-startBirths+api.queued(v,"collector")+api.delegated(v,"collector"),24,"Finite actual demand conserved");
 assert(!v.events.some(e=>e.at>corrected.at&&e.type==="completed"&&e.actor==="lich"&&["draw","recover","refine"].includes(e.op)),"No manual fresh supply during observation");
 account(v);
 return {deadline,correctionAt:corrected.at,windows,fromPrepared:delta(prepared,snap(v)),fromCorrection:delta(corrected,snap(v)),usefulBirths:v.stats.births-startBirths,queued:api.queued(v,"collector"),committed:api.delegated(v,"collector"),terminal:snap(v)};
}
function row(v,initial,prepared,label,steps=[]){account(v);return {label,steps,fromOpening:delta(initial,snap(v)),fromPrepared:delta(prepared,snap(v)),terminal:snap(v),...(["basic","thermal","binding","runic","reclaim-and-fresh","stay"].includes(label)?{production:observe(v,prepared)}:{})}}
function prep(method){
 let v=containmentTrainedRoute(api,{method});v=mask(v,true);v=buy(v,"lattice");v=buy(v,"vault");v=buy(v,"crypt");const opening=snap(v);
 v=buy(v,method==="Thermal"?"developTransmutation":"developAssembly");
 const development=delta(opening,snap(v));assert(api.workforceTechniques(v).some(t=>t.id===method.toLowerCase()),"Technique earned by actual development");
 return {v,opening,development};
}
const rows=[];
for(const method of ["Thermal","Binding","Runic"]){
 let {v,opening,development}=prep(method),first=v.nextMember,members=[];
 if(method==="Runic"){
  const candidates=v.workers.filter(w=>w.kind==="refiner"&&w.generation>0&&w.count===1&&v.architecture.collector>0);
  assert(candidates.length,"Paid trained compatible Runic source");members=[candidates[0].firstMember];
 }else{
  for(let i=0;i<4;i++)v=buy(v,"forge");
  members=Array.from({length:4},(_,i)=>first+i);
 }
 account(v);const prepared=snap(v),branches=[row(v,opening,prepared,"stay")];
 for(const technique of ["basic",method.toLowerCase()]){
  const mode=method==="Thermal"?"reclaim":"repurpose",to=mode==="repurpose"?"collector":null,targets=targetsByMember(v,members,"refiner"),x=apply(v,targets,mode,to,technique);
  let b=x.v;const steps=[{quote:x.quote,settlement:x.settlement}];
  if(method==="Thermal"){
   // Compare the same completed replacement quantity; new receipts only.
   for(let i=0;i<members.length;i++)b=buy(b,"forge");
  }
  branches.push(row(b,opening,prepared,technique,steps));
 }
 if(method!=="Thermal"){
  let x=apply(v,targetsByMember(v,members,"refiner"),"reclaim",null),b=x.v;
  const generation=method==="Runic"?Math.min(v.workers.find(w=>w.firstMember===members[0]).generation,v.architecture.collector):0;
  b=req(b,{type:"inheritancePolicy",kind:"collector",generation});
  for(let i=0;i<members.length;i++)b=buy(b,"animate");
  branches.push(row(b,opening,prepared,"reclaim-and-fresh",[{quote:x.quote,settlement:x.settlement,generation}]));
  // Cycle the exact same bodies back and forth twice. No new reclaim principal
  // is attributable to role commissioning, and every transition spends mana.
  b=v;let steps=[];
  for(let i=0;i<4;i++){
   const kind=i%2===0?"refiner":"collector",to=i%2===0?"collector":"refiner";
   const technique=method.toLowerCase(),x=apply(b,targetsByMember(b,members,kind),"repurpose",to,technique);b=x.v;
   assert.equal(api.population(b),api.population(v));assert.deepEqual(b.capital.bodies,v.capital.bodies);assert(x.settlement.flows.spent.mana+4*x.settlement.flows.spent.crystal>0,"No free role cycling");
   steps.push({quote:x.quote,settlement:x.settlement});
  }
  const finalReclaim=apply(b,targetsByMember(b,members,"refiner"),"reclaim",null);b=finalReclaim.v;
  const original=api.workforceQuote(v,{type:"workforceOrder",targets:targetsByMember(v,members,"refiner"),mode:"reclaim"});
  assert.deepEqual(finalReclaim.quote.output,original.output,"Repeated conversion must not increase historical physical recovery");
  steps.push({quote:finalReclaim.quote,settlement:finalReclaim.settlement});branches.push(row(b,opening,prepared,"two-round-trips-then-reclaim",steps));
 }else{
  // Repeat destruction/rebuild against fresh paid receipts; check each
  // isolated cycle, not a net stock balance inflated by manual funding.
  let b=v,steps=[],current=members;
  for(let i=0;i<3;i++){
   const x=apply(b,targetsByMember(b,current,"refiner"),"reclaim",null,"thermal");b=x.v;const next=b.nextMember,prior=b.capital.bodies.length;
   for(let j=0;j<current.length;j++)b=buy(b,"forge");
   const paid=b.capital.bodies.slice(prior),principal={remains:0,material:0};
   for(const a of paid)for(const k of ["remains","material"])principal[k]+=a.physicalPerBody[k]*a.count;
   for(const k of ["remains","material"])assert(x.quote.output[k]<=x.quote.principal[k],"Bounded original principal "+k);
   assert(x.settlement.flows.spent.mana+4*x.settlement.flows.spent.crystal>0,"Paid destruction");
   steps.push({quote:x.quote,settlement:x.settlement,replacementPrincipal:principal});
   current=Array.from({length:current.length},(_,j)=>next+j);
  }
  assert.equal(api.population(b),api.population(v));branches.push(row(b,opening,prepared,"three-rebuilds",steps));
 }
 rows.push({method,development,prepared,members,branches});
 console.error("Matched differentiated "+method+" completed");
}
assert.equal(rows.length,3);
const report={schema:"release-valve-techniques-1",scope:"Funded actual paid matched settlement/rebuild, preparation controls explicit, no claim of sustained productive advantage; terminal capital and paid development included",rows};
await mkdir(new URL("./planning/f2-output/",import.meta.url),{recursive:true});
await writeFile(new URL("./planning/f2-output/release-valve-techniques.json",import.meta.url),JSON.stringify(report,null,2));
console.log(JSON.stringify({schema:report.schema,rows:rows.map(r=>({method:r.method,development:r.development,branches:r.branches.map(b=>({label:b.label,fromPrepared:b.fromPrepared,steps:b.steps.map(s=>({technique:s.quote?.technique?.id,output:s.quote?.output,cost:s.quote?.cost,duration:s.quote?.duration,retainedGeneration:s.quote?.parts?.map(p=>p.retainedGeneration)})),terminal:{population:b.terminal.population,roles:b.terminal.roles,power:b.terminal.power},production:b.production?{usefulBirths:b.production.usefulBirths,queued:b.production.queued,committed:b.production.committed,fromPrepared:b.production.fromPrepared,windows:b.production.windows,closing:b.production.terminal.stock}:null}))}))},null,2));

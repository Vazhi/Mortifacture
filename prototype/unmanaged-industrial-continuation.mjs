// Follow actual unmanaged paid journals through expansion and continuity.
// Retain failed controls and separately paid alternatives; no forced balance or stock grants.
import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {conversionOpening as api} from "./conversion-opening.mjs";

const allowed=new Set(["protectLichCommitment","invoke","modifyTarget","project","select","stop","demand","beginIndustrial","cancelDemand"]);
const delta=(a,b)=>Object.fromEntries(Object.keys(a).map(k=>[k,b[k]-a[k]]));
function audit(v,selective=false){
 assert(v.journal.every(e=>allowed.has(e.request.type)||(selective&&e.request.type==="suspend"&&e.request.kind==="refiner")),"unexpected management command");
 assert(!v.suspendAll&&!Object.keys(v.masks).length&&api.cohortStatus(v).every(w=>!w.suspended||(selective&&w.kind==="refiner")),"unexpected suspended workforce");
 assert(Object.values(v.productionPolicies).every(p=>!p.output&&!Object.keys(p.inputs).length),"production policy");
 for(const k of Object.keys(v.stock))if(k==="mana")assert.equal(BigInt(v.stock.mana)*1000000n+BigInt(v.manaFraction),BigInt(v.stats.produced.mana-v.stats.spent.mana-v.stats.lost.mana)*1000000n+BigInt(v.manaProducedFraction)-BigInt(v.manaSpentFraction),"mana ledger");else assert.equal(v.stock[k],v.stats.produced[k]-v.stats.spent[k]-v.stats.lost[k],"stock "+k);
 assert.equal(api.population(v),v.stats.births-v.stats.sacrificed,"population");
 assert.deepEqual(api.load(api.save(v)),v,"replay");
}
function profile(v,id,kind,counts){
 const start=v,spec=api.industrialStatus(v).specs[id];assert.equal(counts.length,spec.windows,"window count");assert.equal(api.queued(v)+api.delegated(v),0,"unresolved preceding demand");
 v=api.submit(v,{type:"beginIndustrial",profile:id});
 for(const count of counts){v=api.submit(v,{type:"demand",kind,count});v=api.advanceTo(v,v.now+spec.duration)}
 const record=api.industrialStatus(v).last;assert.equal(record.profile,id,"closed correct profile");
 const end={now:v.now,stock:v.stock,population:api.population(v),queued:api.queued(v),delegated:api.delegated(v),births:v.stats.births-start.stats.births,produced:delta(start.stats.produced,v.stats.produced),spent:delta(start.stats.spent,v.stats.spent),lost:delta(start.stats.lost,v.stats.lost)};
 assert.equal(end.births+end.queued+end.delegated,counts.reduce((a,b)=>a+b,0),"demand ledger");
 v=api.submit(v,{type:"cancelDemand",kind});audit(v);
 return {v,record,end};
}
function prepare(origin,ops){
 let v=origin;
 const once=op=>{const q=api.status(v,op);assert(q.ready,op+": "+q.missing.join("; "));const n=v.civilization.counts[op]??0;v=api.submit(v,{type:"invoke",op});const j=api.lichJob(v);assert.equal(j?.op,op,"admission");v=api.advanceTo(v,j.due);return (v.civilization.counts[op]??0)>n};
 for(const op of ops){
  let completed=false,failed=0;
  for(let i=0;i<80;i++){const q=api.status(v,op);if(q.ready){if(once(op)){completed=true;break}if(++failed>=2)break}else{const a=api.available(v),lack=Object.entries(q.cost).find(([k,n])=>a[k]<n);if(!lack)throw Error(op+": "+q.missing.join("; "));const supply={mana:"draw",remains:"recover",material:"refine"}[lack[0]];if(supply&&api.status(v,supply).ready)once(supply);else v=api.advanceTo(v,v.now+4000)}}
  assert(completed,"bounded preparation failed: "+op);
 }
 audit(v);return {v,summary:{ops,seconds:(v.now-origin.now)/1000,spent:delta(origin.stats.spent,v.stats.spent),lost:delta(origin.stats.lost,v.stats.lost),stock:v.stock,capacity:api.storageCaps(v)}};
}
const report=({record,end})=>({record,end});
function run(source){
 const rows=[];
 const finish=(family,strategy,provision,expansion,prep)=>{
  const continuity=profile(prep.v,"continuity","collector",[10,10]);
  rows.push({family,strategy,provision,expansion:report(expansion),preparation:prep.summary,continuity:report(continuity),success:expansion.record.success&&continuity.record.success,exactReplay:true,save:JSON.parse(api.save(continuity.v))});
 };
 for(const r of source.rows.filter(x=>x.stage==="Provision certified")){
  const v=api.load(JSON.stringify(r.save));audit(v);
  const expansion=profile(v,"expansion","collector",[12]),provision={kind:"refiner",requested:24,success:r.provision.success,at:r.provision.end};
  finish(r.family,"baseline",provision,expansion,prepare(expansion.v,[]));
  if(r.family==="Thermal")finish(r.family,"more-channelers",provision,expansion,prepare(expansion.v,["expandConduit","createChanneler","createChanneler"]));
  if(r.family==="Binding")finish(r.family,"paid-vault",provision,expansion,prepare(expansion.v,["vault"]));
 }
 const thermal=source.rows.find(x=>x.family==="Thermal"&&x.stage==="Provision certified").save,i=thermal.journal.findIndex(e=>e.request.type==="beginIndustrial");assert(i>=0,"recorded provisioning prefix");
 const origin=api.load(JSON.stringify({...thermal,at:thermal.journal[i].at,journal:thermal.journal.slice(0,i)}));audit(origin);
 const p=profile(origin,"provision","collector",[10]);assert(p.record.success,"balanced provisioning");
 const e=profile(p.v,"expansion","collector",[12]),provision={kind:"collector",requested:10,...report(p),success:p.record.success,at:p.record.end};
 finish("Thermal","balanced-control",provision,e,prepare(e.v,[]));
 finish("Thermal","balanced-paid-containment",provision,e,prepare(e.v,["vault","crypt"]));
 return {schema:"unmanaged-industrial-continuation-1",openingSource:source.openingSource,description:"Actual paid continuations of provision-certified pure paths; fixed expansion and two continuity windows, with alternate paid preparation from exact journal prefixes. No management controls. Bounded strategies, not proofs of optimality or human acceptance.",rows};
}
function surge(source){
 const rows=[];
 for(const r of source.rows.filter(x=>x.success)){
  const origin=api.load(JSON.stringify(r.save));audit(origin);
  const cases=[["baseline",[],false],["staffed",r.family==="Binding"?["createAssembler"]:["expandWorkshop","createAssembler"],false]];
  if(r.family==="Thermal")cases.push(["staffed-selective",cases[1][1],true]);
  for(const [strategy,ops,selective] of cases){
   const prep=prepare(origin,ops),start=prep.v;let v=start;
   v=api.submit(v,{type:"beginIndustrial",profile:"surge"});
   v=api.submit(v,{type:"demand",kind:"collector",count:20});
   v=api.advanceTo(v,v.now+120000);
   const boundary={now:v.now,births:v.stats.births-start.stats.births,queued:api.queued(v),delegated:api.delegated(v),stock:v.stock};
   assert.equal(boundary.births+boundary.queued+boundary.delegated,20,"first demand ledger");
   if(selective)v=api.submit(v,{type:"suspend",kind:"refiner",value:true});
   v=api.submit(v,{type:"demand",kind:"collector",count:12});
   v=api.advanceTo(v,v.now+120000);
   const record=api.industrialStatus(v).last;
   assert.equal(record.profile,"surge","closed correct profile");
   assert.equal(v.stats.births-start.stats.births+api.queued(v)+api.delegated(v),32,"total demand ledger");
   const end={now:v.now,stock:v.stock,births:v.stats.births-start.stats.births,queued:api.queued(v),delegated:api.delegated(v)};
   audit(v,selective);
   rows.push({family:r.family,strategy,unmanaged:!selective,preparation:prep.summary,boundary,record,end,success:record.success,exactReplay:true,save:JSON.parse(api.save(v))});
  }
 }
 return {schema:"industrial-surge-continuation-1",openingSource:source.openingSource,description:"Two actual 120s windows from certified continuity origins. Unmanaged baseline and paid staffing; Thermal selective refiner suspension in the second window is explicitly managed. Failed controls preserved; no stock grants or threshold changes.",rows};
}
const surgeMode=process.argv.includes("--surge");
const source=JSON.parse(await readFile(new URL(surgeMode?"./evidence/unmanaged-industrial-schema59.json":"./evidence/unmanaged-continuation-schema59.json",import.meta.url),"utf8"));
console.log(JSON.stringify(surgeMode?surge(source):run(source),null,2));

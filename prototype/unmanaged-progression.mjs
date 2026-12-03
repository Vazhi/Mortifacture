// Paid, unmanaged continuation of the immutable schema59 developmental opening journals.
// This is a bounded diagnostic strategy, not an optimal route or a tutorial.
import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {conversionOpening as api} from "./conversion-opening.mjs";

const allowed=new Set(["protectLichCommitment","invoke","modifyTarget","project","select","stop","demand","beginIndustrial","cancelDemand"]);
function audit(v){
 assert(v.journal.every(e=>allowed.has(e.request.type)),"management command in journal");
 assert(!v.suspendAll&&!Object.keys(v.masks).length&&api.cohortStatus(v).every(w=>!w.suspended),"suspended workforce");
 assert(Object.values(v.productionPolicies).every(p=>!p.output&&!Object.keys(p.inputs).length),"production policy present");
 for(const k of Object.keys(v.stock)){
  if(k==="mana")assert.equal(BigInt(v.stock.mana)*1000000n+BigInt(v.manaFraction),BigInt(v.stats.produced.mana-v.stats.spent.mana-v.stats.lost.mana)*1000000n+BigInt(v.manaProducedFraction)-BigInt(v.manaSpentFraction),"mana ledger");
  else assert.equal(v.stock[k],v.stats.produced[k]-v.stats.spent[k]-v.stats.lost[k],"stock "+k);
 }
 assert.equal(api.population(v),v.stats.births-v.stats.sacrificed,"population");
 assert.deepEqual(api.load(api.save(v)),v,"exact journal replay");
}
function continuation(run,{prepareRunic=true,industrial=false}={}){
 let v=api.load(JSON.stringify(run.save)),stage="Conduction",trace=[],family=run.method,error=null,provision=null;
 audit(v);
 const check=()=>{if(v.journal.length>900||v.now>1800000)throw Error("Controller budget exceeded")};
 const req=r=>{v=api.submit(v,r);check()},wait=t=>{v=api.advanceTo(v,v.now+t);check()};
 const once=op=>{const q=api.status(v,op);if(!q.ready)throw Error(op+": "+q.missing.join("; "));const n=v.civilization.counts[op]??0;req({type:"invoke",op});const j=api.lichJob(v);if(j?.op!==op)throw Error("Admission "+op);wait(j.due-v.now);return (v.civilization.counts[op]??0)>n};
 const buy=op=>{let failed=0;for(let i=0;i<80;i++){const q=api.status(v,op);if(q.ready){if(once(op)){trace.push({op,at:v.now});return}if(++failed>=2)throw Error("Two unsuccessful paid attempts: "+op);continue}const a=api.available(v),lack=Object.entries(q.cost??{}).find(([k,n])=>a[k]<n);if(!lack)throw Error(op+": "+q.missing.join("; "));let work=lack[0]==="mana"?"draw":lack[0]==="remains"?"recover":lack[0]==="material"?"refine":null;if(work==="refine"&&!api.status(v,work).ready){const c=api.status(v,work).cost;work=a.mana<(c.mana??0)?"draw":a.remains<(c.remains??0)?"recover":null}if(work&&api.status(v,work).ready)once(work);else wait(4000)}throw Error("Funding bound "+op+" "+JSON.stringify({missing:api.status(v,op).missing,stock:v.stock}))};
 const ensure=(k,op,count)=>{while(api.workerStatus(v,k).total<count)buy(op)};
 const measure=op=>{const q=api.status(v,op);return {op,at:v.now,qualified:q.trial?.qualified,metric:q.trial?.metric,missing:q.missing,stock:{...v.stock},capacity:api.storageCaps(v)}};
 const qualify=(op,work)=>{for(let i=0;i<6&&!api.status(v,op).trial?.qualified;i++){trace.push(measure(op));work(i)}const q=api.status(v,op);trace.push(measure(op));if(!q.trial?.qualified)throw Error("Underprepared "+op+" "+q.trial?.metric);buy(op)};
 try{
  const co="trialConduction"+family;
  if(family==="Thermal"){buy("deepenDraw");req({type:"modifyTarget",op:"empower",kind:"refiner"});qualify(co,()=>buy("empower"))}
  if(family==="Binding"){qualify(co,()=>{ensure("refiner","forge",api.workerStatus(v,"refiner").total+1);wait(12000)})}
  if(family==="Runic"){
   // The measured unprepared ritual loses both mana and remains. Buy physical headroom, not a qualification waiver.
   if(prepareRunic)for(const op of ["ossuary","ossuary","vault","vault"])buy(op);
   qualify(co,()=>{req({type:"modifyTarget",op:"advance",kind:"refiner"});buy("advance");wait(12000)})
  }
  if(v.activeTraits.imprintChannel!==family)throw Error("Conduction not commissioned after paid attempt");
  stage="Assembly";buy("conduit");ensure("channeler","createChanneler",2);wait(24000);const ao="trialAssembly"+family;
  if(family==="Thermal"){req({type:"modifyTarget",op:"empower",kind:"channeler"});qualify(ao,()=>buy("empower"))}
  if(family==="Binding"){qualify(ao,()=>{const n=api.workerStatus(v,"channeler").total+1;while(api.limit(v,"channeler")<n)buy("expandConduit");ensure("channeler","createChanneler",n);wait(18000)})}
  if(family==="Runic"){req({type:"modifyTarget",op:"advance",kind:"channeler"});qualify(ao,()=>{buy("advance");wait(18000)})}
  if(v.activeTraits.imprintAssembly!==family)throw Error("Assembly not commissioned after paid attempt");
  stage="Foundry";buy("workshop");buy("createAssembler");req({type:"demand",kind:"collector",count:8});
  for(let i=0;i<60&&(api.queued(v)||api.delegated(v));i++){if(api.available(v).mana<6&&api.status(v,"draw").ready)once("draw");else wait(8000)}
  if(api.queued(v)||api.delegated(v))throw Error("Finite demand incomplete");buy("foundry");wait(30000);stage=api.macro(v)?"Foundry reached":"Foundry transition";
  if(industrial&&api.macro(v)){
   stage="Industrial provisioning";const initial=v.stats.births;req({type:"beginIndustrial",profile:"provision"});req({type:"demand",kind:"refiner",count:24});wait(api.industrialStatus(v).active.end-v.now);
   assert.equal(v.stats.births-initial+api.queued(v)+api.delegated(v),24,"industrial demand accounting");
   provision=api.industrialStatus(v).last;stage=provision.success?"Provision certified":"Provision incomplete";req({type:"cancelDemand",kind:"refiner"});
  }
 }catch(e){if(e instanceof assert.AssertionError||e instanceof TypeError||e instanceof ReferenceError||e instanceof SyntaxError)throw e;error=String(e.message)}
 audit(v);
 const experiments=v.events.filter(e=>["conductionFeed","assemblyFeed"].includes(e.type)).map(e=>({op:e.op,at:e.at,metric:e.metric,qualified:e.qualified,...(e.sustain?.actual?{actual:e.sustain.actual}:{})}));
 return {family,prepareRunic,stage,...(error?{error}:{}),now:v.now,stock:v.stock,traits:v.activeTraits,population:api.population(v),trace,experiments,commands:v.journal.length,provision,loss:v.stats.lost,exactReplay:true,save:JSON.parse(api.save(v))};
}

const source=JSON.parse(await readFile(new URL("./evidence/shared-opening-schema59.json",import.meta.url),"utf8"));
const args=process.argv.slice(2);if(args.some(a=>!["--industrial","--foundry-only"].includes(a))||args.length>1)throw Error("Usage: node prototype/unmanaged-progression.mjs [--industrial|--foundry-only]");
const industrial=!args.includes("--foundry-only"),rows=source.runs.map(run=>continuation(run,{industrial}));
rows.push(continuation(source.runs.find(r=>r.method==="Runic"),{prepareRunic:false}));
console.log(JSON.stringify({schema:"unmanaged-progression-3",openingSource:source.sourceCommit,description:"Actual paid continuation of prior unmanaged opening journals. No management commands or granted resources. Pure intended paths and a Runic unprepared control; bounded controller, not a proof of optimal play or human experience.",rows},null,2));

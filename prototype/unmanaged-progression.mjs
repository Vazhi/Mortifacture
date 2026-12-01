import {conversionOpening as api} from "./conversion-opening.mjs";
import assert from "node:assert/strict";
// Independent diagnostic route derived from the paid trained fixture; no management controls.
function unmanagedRoute(api,{method="Runic",sequence=[method,method,method],checkpoint="expansion",assemblyEmpowerAttempts=5,observer=()=>{}}={}){
 let v=api.start();const update=x=>{v=x;observer(v);if(v.journal.length>1800||v.now>3600000)throw Error("opening search bound");return v},wait=t=>update(api.advanceTo(v,v.now+t)),request=r=>update(api.submit(v,r)),work=(op,t)=>{const s=api.status(v,op);if(!s.ready)throw Error(op+": "+s.missing);request({type:"invoke",op});const j=api.lichJob(v);if(j?.op!==op)throw Error("Not admitted "+op);wait(j.due-v.now);if(t&&t>j.due-j.start)wait(t-(j.due-j.start))};
 const stock=req=>{for(let i=0;i<500;i++){const av=api.available(v),m=Object.entries(req).find(([k,n])=>av[k]<n);if(!m)return;const [key]=m;let op={mana:"draw",remains:"recover",material:"refine",crystal:"condenseMana",compact:"compactRemains",matrix:"densifyMaterial"}[key];if(key==="material"){let cost=api.status(v,"refine").cost;const lack=Object.entries(cost).find(([k,n])=>av[k]<n);if(lack)op=lack[0]==="mana"?"draw":"recover"}if(key==="crystal"&&av.mana<4)op="draw";if(key==="compact"&&av.remains<4)op="recover";if(key==="matrix"&&av.material<4)op="refine";if(api.status(v,op).ready)work(op);else if(v.jobs.length)wait(Math.min(...v.jobs.map(j=>j.due))-v.now);else throw Error("Supply "+key+": "+api.status(v,op).missing)}throw Error("Supply loop "+JSON.stringify(req)+" "+JSON.stringify(api.available(v)))};
 const buyRaw=op=>{for(let i=0;i<100;i++){const s=api.status(v,op);if(s.ready){let n=v.civilization.counts[op]??0;work(op);if((v.civilization.counts[op]??0)>n)return;continue}if(!s.missing.every(x=>x.startsWith("Need ")||x.includes("Participating")||x.includes("Experienced")||x.includes("No output room"))||!Object.keys(s.cost).length)throw Error(op+": "+s.missing);stock(s.cost);if(!api.status(v,op).ready)wait(12000)}throw Error("Buy "+op+" "+api.status(v,op).missing)};
 const buy=op=>buyRaw(op);
 const train=(kind,t)=>{if(v.activeTraits.imprintRefine==="Runic"||v.discoveries.imprintChannel)stock({mana:48,remains:48});wait(t);};
 const ensure=(kind,op,n)=>{while(api.workerStatus(v,kind).total<n)buy(op)},trial=(name,m=sequence[["Transmutation","Conduction","Assembly"].indexOf(name)])=>buy("trial"+name+m);
 observer(v);work("draw",6000);work("recover",1500);buy("embody");ensure("collector","animate",3);if(checkpoint==="collect")return v;buy("study");buy("study");wait(12000);
 if(sequence[0]==="Thermal"){ensure("collector","animate",6);request({type:"modifyTarget",op:"empower",kind:"collector"});buy("empower");buy("empower");for(let i=0;i<3;i++)buy("vault")}if(sequence[0]==="Binding"){ensure("collector","animate",10);wait(24000)}if(sequence[0]==="Runic"){request({type:"modifyTarget",op:"advance",kind:"collector"});buy("advance");wait(12000)}
 if(sequence[0]==="Thermal"){stock({mana:112,remains:12});request({type:"project",op:"trialTransmutationThermal"});for(let i=0;i<100&&v.project;i++)wait(api.lichJob(v).due-v.now);if(!v.discoveries.imprintRefine)throw Error("Thermal transmutation failed");}else trial("Transmutation");if(!v.discoveries.imprintRefine)throw Error("Transmutation underprepared");if(checkpoint==="refineReady")return v;if(checkpoint==="refineDiscovered")return v;ensure("collector","animate",4);if(sequence[0]==="Runic"){ensure("refiner","forge",2);wait(24000);buy("crypt");ensure("refiner","forge",3);train("refiner",12000)}else{ensure("refiner","forge",sequence[1]==="Binding"?2:1);wait(24000)}if(checkpoint==="refineInitial")return v;const co="trialConduction"+sequence[1];if(checkpoint==="conductionPrep")return v;
 if(sequence[1]==="Thermal"){request({type:"modifyTarget",op:"empower",kind:"refiner"});for(let i=0;i<3&&!api.status(v,co).trial.qualified;i++)buy("empower")}
 if(sequence[1]==="Binding"){for(let i=0;i<3&&!api.status(v,co).trial.qualified;i++){ensure("refiner","forge",Math.max(2,api.workerStatus(v,"refiner").total+1));train("refiner",12000)}}
 if(sequence[1]==="Runic"){request({type:"modifyTarget",op:"advance",kind:"refiner"});if(api.status(v,co).trial.gen===0)buy("advance");train("refiner",12000)}
 
 const conduct=()=>{stock(api.status(v,co).cost);buy(co)};
 if(sequence[1]==="Runic"){for(let i=0;i<4&&!api.status(v,co).trial.qualified;i++){const q=api.status(v,co).trial;if(q.gen>=1&&q.netMana>=4){conduct();continue}request({type:"modifyTarget",op:"empower",kind:"refiner"});buy("empower");}}
 if(!api.status(v,co).trial.qualified&&!v.discoveries.imprintChannel)throw Error("Conduction underprepared: "+api.status(v,co).trial.metric);
 if(checkpoint==="conductionReady"){stock(api.status(v,co).cost);return v}if(!v.discoveries.imprintChannel)conduct();if(!v.discoveries.imprintChannel)throw Error("Conduction not commissioned");if(checkpoint==="channelReady")return v;if(sequence[0]==="Runic")ensure("refiner","forge",2);buy("conduit");ensure("channeler","createChanneler",2);if(sequence[0]!=="Runic"){ensure("refiner","forge",2);buy("crypt")}if(checkpoint==="channelInitial")return v;train("channeler",24000);buy("vault");const ao="trialAssembly"+sequence[2];if(checkpoint==="assemblyPrep")return v;
 if(sequence[2]==="Thermal"){request({type:"modifyTarget",op:"empower",kind:"channeler"});for(let i=0;i<assemblyEmpowerAttempts&&!api.status(v,ao).trial.qualified;i++)buy("empower")}
 if(sequence[2]==="Binding"){if(api.limit(v,"channeler")<3)buy("expandConduit");ensure("channeler","createChanneler",3);train("channeler",24000)}
 if(sequence[2]==="Runic"){request({type:"modifyTarget",op:"advance",kind:"channeler"});if(api.status(v,ao).trial.gen===0)buy("advance");train("channeler",24000)}
 
 if(sequence[2]==="Runic"){for(let i=0;i<4&&!api.status(v,ao).trial.qualified;i++){const q=api.status(v,ao).trial;if(q.gen>=1&&q.birthCount>=2){buy(ao);continue}request({type:"modifyTarget",op:"empower",kind:"channeler"});buy("empower")}}
 if(!api.status(v,ao).trial.qualified&&!v.discoveries.imprintAssembly)throw Error("Assembly underprepared: "+api.status(v,ao).trial.metric);
 if(checkpoint==="assemblyReady"){stock(api.status(v,ao).cost);return v}if(!v.discoveries.imprintAssembly)buy(ao);if(!v.discoveries.imprintAssembly)throw Error("Assembly not commissioned");ensure("channeler","createChanneler",1);if(checkpoint==="commissioned")return v;buy("workshop");buy("createAssembler");if(checkpoint==="workshop")return v;
 request({type:"demand",kind:"collector",count:8});for(let i=0;i<100&&(api.queued(v)||api.delegated(v));i++){stock({mana:6,remains:6});wait(12000)}if(checkpoint==="foundryReady"){stock(api.status(v,"foundry").cost);return v}buy("foundry");wait(30000);return v;
}

const allowed=new Set(["invoke","modifyTarget","project","demand","cancelDemand","beginIndustrial"]);
const audit=v=>{
 assert(v.journal.every(e=>allowed.has(e.request.type)),"unexpected command in unmanaged journal");
 assert(!v.suspendAll&&!Object.keys(v.masks).length&&api.cohortStatus(v).every(w=>!w.suspended),"suspended workforce");
 for(const k of Object.keys(v.stock))assert.equal(v.stock[k],v.stats.produced[k]-v.stats.spent[k]-v.stats.lost[k],"stock "+k);
 assert.equal(api.population(v),v.stats.births-v.stats.sacrificed,"population");
 assert.deepEqual(api.load(api.save(v)),v,"journal replay");
};
const summary=v=>({seconds:v.now/1000,commands:v.journal.length,stock:v.stock,available:api.available(v),traits:v.activeTraits,discoveries:v.discoveries,population:api.population(v),workers:Object.fromEntries(["collector","refiner","channeler","assembler"].map(k=>[k,api.workerStatus(v,k)])),produced:v.stats.produced,spent:v.stats.spent,lost:v.stats.lost,failed:v.stats.failed,interrupted:v.stats.interrupted,industrial:api.industrialStatus(v),queued:api.queued(v),delegated:api.delegated(v)});
function industrial(v,observe){
 const req=r=>{v=api.submit(v,r);observe(v)},wait=t=>{v=api.advanceTo(v,v.now+t);observe(v)};
 function once(op){const n=v.civilization.counts[op]??0;req({type:"invoke",op});const j=api.lichJob(v);if(j?.op!==op)throw Error("admission "+op);wait(j.due-v.now);return (v.civilization.counts[op]??0)>n}
 function buy(op){for(let i=0;i<150;i++){const q=api.status(v,op);if(q.ready){if(once(op))return;continue}const av=api.available(v),missing=Object.entries(q.cost??{}).find(([k,n])=>av[k]<n);if(!missing)throw Error(op+" "+q.missing.join("; "));let supply={mana:"draw",remains:"recover",material:"refine",crystal:"condenseMana",compact:"compactRemains",matrix:"densifyMaterial"}[missing[0]];if(supply==="refine"||supply==="densifyMaterial"){const x=api.status(v,supply),lack=Object.entries(x.cost??{}).find(([k,n])=>av[k]<n);if(lack)supply={mana:"draw",remains:"recover",material:"refine"}[lack[0]]}if(supply&&api.status(v,supply).ready)once(supply);else wait(4000)}throw Error("industrial buy bound "+op)}
 if(!v.discoveries.lattice)buy("lattice");
 const stages=[];
 for(const [profile,kind,count] of [["provision","collector",10],["expansion","collector",12],["continuity","collector",20]]){
  if(profile==="continuity"){buy("crypt");buy("vault")}
  const before=v;
  req({type:"beginIndustrial",profile});req({type:"demand",kind,count:profile==="continuity"?10:count});
  if(profile==="continuity"){wait(120000);req({type:"demand",kind,count:10})}
  wait(api.industrialStatus(v).active.end-v.now);
  const record=api.industrialStatus(v).last;
  assert.equal(v.stats.births-before.stats.births+api.queued(v)+api.delegated(v),count,"demand ledger");
  stages.push({profile,record,elapsed:(v.now-before.now)/1000,terminal:summary(v)});
  req({type:"cancelDemand",kind});
 }
 return {v,stages};
}
const families=["Thermal","Binding","Runic"],sequences=[...families.map(m=>[m,m,m]),["Runic","Binding","Runic"],["Thermal","Thermal","Runic"],["Binding","Runic","Binding"],["Thermal","Binding","Runic"],["Runic","Thermal","Binding"]];
const rows=[];
for(const sequence of sequences){
 let v=api.start(),stage="opening",opening;
 const observe=x=>{v=x};
 try {
  v=unmanagedRoute(api,{sequence,observer:observe});audit(v);
  assert(api.macro(v),"foundry not reached");assert.deepEqual(["imprintRefine","imprintChannel","imprintAssembly"].map(k=>v.activeTraits[k]),sequence);
  opening=summary(v);stage="industrial";
  const result=industrial(v,observe);v=result.v;audit(v);
  rows.push({sequence,opening,stages:result.stages,terminal:summary(v),allContracts:result.stages.every(x=>x.record?.success)});
 } catch(e){
  if(e instanceof assert.AssertionError||e instanceof TypeError||e instanceof ReferenceError||e instanceof SyntaxError)throw e;
  audit(v);rows.push({sequence,stage,error:String(e.message),opening,terminal:summary(v)});
 }
}
console.log(JSON.stringify({schema:"unmanaged-progression-2",description:"F2b paid reserve/supply preparation and bounded useful construction; no controls, masks or stock grants. Failure to find route is not proof of impossibility.",rows},null,2));

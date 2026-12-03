// Current paid mature lifecycle comparison. Historical fixture screens remain in Git history.
import {readFile} from "node:fs/promises";
import assert from "node:assert/strict";
import {conversionOpening as api} from "./conversion-opening.mjs";
const req=(v,r)=>api.submit(v,r);
const delta=(a,b)=>Object.fromEntries(Object.keys(a).map(k=>[k,b[k]-a[k]]));
const metric=(a,v)=>({seconds:(v.now-a.now)/1000,births:v.stats.births-a.stats.births,stock:v.stock,produced:delta(a.stats.produced,v.stats.produced),spent:delta(a.stats.spent,v.stats.spent),lost:delta(a.stats.lost,v.stats.lost),population:api.population(v),queued:api.queued(v),delegated:api.delegated(v)});
function audit(v){
 for(const k of Object.keys(v.stock))if(k==="mana")assert.equal(BigInt(v.stock.mana)*1000000n+BigInt(v.manaFraction),BigInt(v.stats.produced.mana-v.stats.spent.mana-v.stats.lost.mana)*1000000n+BigInt(v.manaProducedFraction)-BigInt(v.manaSpentFraction),"mana ledger");else assert.equal(v.stock[k],v.stats.produced[k]-v.stats.spent[k]-v.stats.lost[k],"stock "+k);
 assert.equal(api.population(v),v.stats.births-v.stats.sacrificed,"population");
 assert.deepEqual(api.load(api.save(v)),v,"replay");
 for(const a of v.commissionLedger.filter(a=>a.salvage)){const z=a.salvage;assert(z.recovered<=z.bound,"salvage bound");assert.equal(z.recovered,z.settlements.reduce((n,x)=>n+x.quantity,0),"salvage receipts")}
}
function buy(v,op){const n=v.civilization.counts[op]??0;for(let i=0;i<60;i++){const q=api.status(v,op);if(q.ready){v=req(v,{type:"invoke",op});assert.equal(api.lichJob(v)?.op,op,"paid admission");v=api.advanceTo(v,api.lichJob(v).due);assert((v.civilization.counts[op]??0)>n,"paid completion "+op);return v}const a=api.available(v),lack=Object.entries(q.cost).find(([k,n])=>a[k]<n);if(!lack)throw Error(op+" "+q.missing);const work={mana:"draw",remains:"recover",material:"refine"}[lack[0]];if(!work||!api.status(v,work).ready)throw Error("supply "+work);v=req(v,{type:"invoke",op:work});v=api.advanceTo(v,api.lichJob(v).due)}throw Error("buy bound "+op)}
function retire(v,salvage,transitions){const p=api.abandonPreview(v,"imprintAssembly"),start=v;v=req(v,{type:"abandonArchitecture",stage:p.stage,assetId:p.assetId});if(salvage&&p.salvageMaterial){v=req(v,{type:"salvageArchitecture",assetId:p.assetId,quantity:p.salvageMaterial});v=api.advanceTo(v,api.lichJob(v).due)}transitions.push({preview:p,actual:metric(start,v)});return v}
function commission(v,method){const op="trialAssembly"+method;for(let i=0;i<5&&!api.status(v,op).trial.qualified;i++){if(method!=="Thermal")throw Error("Runic qualification lost");v=req(v,{type:"modifyTarget",op:"empower",kind:"channeler"});v=buy(v,"empower")}assert(api.status(v,op).trial.qualified,"underprepared "+op);v=buy(v,op);assert.equal(v.activeTraits.imprintAssembly,method,"paid commissioning");return v}
function wave(v,count,horizon){const start=v;v=req(v,{type:"demand",kind:"refiner",count});while(v.now<start.now+horizon&&(api.queued(v)||api.delegated(v)))v=api.advanceTo(v,Math.min(start.now+horizon,v.now+2000));const operating=metric(start,v);assert.equal(operating.births+operating.queued+operating.delegated,count,"demand ledger");v=req(v,{type:"cancelDemand",kind:"refiner"});audit(v);return {v,operating}}
function run(source){
 const initial=api.load(JSON.stringify(source.rows.find(r=>r.family==="Runic"&&r.success).save));
 let origin=initial;for(const op of ["developAssembly","developAssembly","expandWorkshop","createAssembler","crypt"])origin=buy(origin,op);
 for(const [kind,resource] of [["collector","remains"],["refiner","material"],["channeler","mana"]]){const cap=api.storageCaps(origin)[resource];origin=req(origin,{type:"productionPolicy",kind,output:{resource,low:Math.floor(cap/3),high:Math.floor(cap*.8)},inputs:{}})}
 audit(origin);const rows=[];
 for(const mode of ["stay","thermal","dip","dip-salvage"]){
  let v=origin;const transitions=[];
  if(mode==="stay"){v=buy(v,"developAssembly");v=req(v,{type:"patientReplication",enabled:true})}else{v=retire(v,mode==="dip-salvage",transitions);v=commission(v,"Thermal");v=buy(v,"developAssembly")}
  const prep=metric(origin,v),w=wave(v,24,180000);v=w.v;const mid=v;
  if(mode.startsWith("dip")){v=retire(v,mode==="dip-salvage",transitions);v=commission(v,"Runic");v=buy(v,"developAssembly");v=req(v,{type:"patientReplication",enabled:true})}
  const rebuild=metric(mid,v),w2=wave(v,30,240000);v=w2.v;
  assert.deepEqual(v.discoveries.imprintAssembly,origin.discoveries.imprintAssembly,"historical discovery");
  assert.equal(v.workshopExtra,origin.workshopExtra,"independent station capacity");
  assert.equal(api.workerStatus(v,"assembler").total,api.workerStatus(origin,"assembler").total,"surviving assemblers");
  audit(v);
  rows.push({mode,prep,first:w.operating,rebuild,second:w2.operating,total:metric(origin,v),transitions,retained:v.activeTraits,assets:v.commissionLedger.filter(a=>a.stage==="imprintAssembly"),exactReplay:true,save:JSON.parse(api.save(v))});
 }
 return {schema:"lifecycle-trajectory-2",description:"Matched actual mature RRR continuity origin, two paid Runic matrices, independent second assembler and common optional bands. Stay vs permanent Thermal adoption vs temporary dip with and without salvage; 24 then 30 refiner orders at bounded horizons. Commissioning births and all preparation costs included separately. No stock grants, no claim of globally optimal paths.",commonPreparation:metric(initial,origin),origin:JSON.parse(api.save(origin)),rows};
}
const source=JSON.parse(await readFile(new URL("./evidence/unmanaged-industrial-schema59.json",import.meta.url),"utf8"));
console.log(JSON.stringify(run(source),null,2));

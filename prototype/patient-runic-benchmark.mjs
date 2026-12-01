// D2-13 native paid-work benchmark; no stock injection or architecture overrides.
import {conversionOpening as api} from "./conversion-opening.mjs";
import {containmentTrainedRoute} from "./containment-trained-fixtures.mjs";
const req=(v,r)=>api.submit(v,r),wait=(v,t)=>api.advanceTo(v,v.now+t);
const once=(v,op)=>{const n=v.civilization.counts[op]??0;v=req(v,{type:"invoke",op});const j=api.lichJob(v);if(j?.op!==op)throw Error("admission "+op);v=api.advanceTo(v,j.due);if((v.civilization.counts[op]??0)<=n)throw Error("completion "+op);return v};
const buy=(v,op)=>{for(let i=0;i<200;i++){const q=api.status(v,op);if(q.ready)return once(v,op);const c=q.cost;if((c.mana??0)>v.stock.mana)v=once(v,"draw");else if((c.remains??0)>v.stock.remains)v=once(v,"recover");else if((c.material??0)>v.stock.material){const r=api.status(v,"refine");if(r.ready)v=once(v,"refine");else if((r.cost.mana??0)>v.stock.mana)v=once(v,"draw");else v=once(v,"recover")}else throw Error(op+JSON.stringify(q.missing))}throw Error("buy loop")};
const diff=(a,b)=>Object.fromEntries(Object.keys(a).map(k=>[k,b[k]-a[k]]));
const metric=(start,v)=>({seconds:(v.now-start.now)/1000,births:v.stats.births-start.stats.births,refiners:(v.assemblyKinds.refiner??0)-(start.assemblyKinds.refiner??0),queued:api.queued(v),delegated:api.delegated(v),stock:{...v.stock},produced:diff(start.stats.produced,v.stats.produced),spent:diff(start.stats.spent,v.stats.spent),lost:diff(start.stats.lost,v.stats.lost),charged:api.chamberStatus(v).completed-api.chamberStatus(start).completed,failed:v.stats.failed-start.stats.failed,interrupted:v.stats.interrupted-start.stats.interrupted});
const audit=v=>{for(const k of Object.keys(v.stock))if(v.stock[k]!==v.stats.produced[k]-v.stats.spent[k]-v.stats.lost[k])throw Error("stock "+k);if(api.population(v)!==v.stats.births-v.stats.sacrificed)throw Error("population");if(JSON.stringify(api.load(api.save(v)))!==JSON.stringify(v))throw Error("replay")};



const rows=[];
for(const sequence of [["Runic","Runic","Runic"],["Thermal","Thermal","Runic"],["Binding","Binding","Runic"]]){
 let origin=containmentTrainedRoute(api,{sequence});origin=req(origin,{type:"suspendMask",id:"benchmark",tag:"all",value:true});origin=wait(origin,120000);
 for(const supply of ["continuous","finite-mana"])for(const policy of ["cold-ordinary","prepared-ordinary","prepared-patient"]){
  let v=origin;if(policy!=="cold-ordinary")v=buy(v,"developAssembly");
  if(policy==="prepared-patient")v=req(v,{type:"patientReplication",enabled:true});
  v=req(v,{type:"productionPolicy",kind:"refiner",output:{resource:"material",low:8,high:24},inputs:{}});
  v=req(v,{type:"priority",actor:"assembler",value:2});
  if(supply==="finite-mana")v=req(v,{type:"suspend",kind:"channeler",value:true});
  const prep=metric(origin,v),start=v;
  v=req(v,{type:"demand",kind:"refiner",count:80});v=req(v,{type:"suspendMask",id:"benchmark",value:false});
  for(let i=0;i<300&&api.queued(v)+api.delegated(v)>0;i++)v=wait(v,2000);
  const completed=v.events.filter(e=>e.type==="completed"&&e.op==="assemble"&&e.at>start.now),patterns=v.events.filter(e=>e.type==="started"&&e.op==="assemble"&&e.at>=start.now&&e.pattern);
  const bodyCount=v.events.filter(e=>e.type==="demandFulfilled"&&e.kind==="refiner"&&e.at>start.now).reduce((n,e)=>n+e.count,0);
  const assemblySpend=Object.fromEntries(Object.keys(v.stock).map(k=>[k,completed.reduce((n,e)=>n+(e.cost[k]??0),0)]));
  audit(v);if(bodyCount!==metric(start,v).refiners||bodyCount+api.queued(v)+api.delegated(v)!==80)throw Error("demand ledger");
  rows.push({sequence,supply,policy,prep,operating:metric(start,v),total:metric(origin,v),bodyCount,assemblySpend,patternAdmissions:patterns.length,admittedPatternBodies:patterns.reduce((n,e)=>n+e.birthCount,0),assemblyOperations:completed.reduce((n,e)=>n+e.count,0)});
 }
}
const result={schema:"patient-runic-benchmark-1",description:"Matched native Foundry starts; actual paid one-level assembly development; 80 refiner demand; continuous or finite mana supply (channelers suspended); maximum 600s operating; actual assembly-only spending and demand ledger, exact replay and conservation.",rows};console.log(JSON.stringify(result,null,2));

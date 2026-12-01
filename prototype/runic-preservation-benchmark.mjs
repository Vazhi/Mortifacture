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
for(const family of ["Thermal","Binding","Runic"]){
 let origin=containmentTrainedRoute(api,{method:family});origin=req(origin,{type:"suspendMask",id:"benchmark",tag:"all",value:true});origin=wait(origin,120000);origin=buy(origin,"lattice");
 for(const policy of ["ordinary","ward1","ward2","crypt","band"]){
  let v=origin;
  if(policy.startsWith("ward"))for(let i=0;i<Number(policy.slice(4));i++)v=buy(v,"installWard");
  if(policy==="crypt")v=buy(v,"crypt");
  const prep=metric(origin,v);
  for(const k of ["refiner","channeler","assembler"])if(api.workerStatus(v,k).total)v=req(v,{type:"suspend",kind:k,value:true});
  if(policy==="band"){const c=api.storageCaps(v).remains;v=req(v,{type:"productionPolicy",kind:"collector",output:{resource:"remains",low:c-12,high:c},inputs:{}})}
  v=req(v,{type:"suspendMask",id:"benchmark",value:false});v=wait(v,180000);v=req(v,{type:"suspend",kind:"collector",value:true});
  const gathered=metric(origin,v),start=v;
  v=req(v,{type:"productionPolicy",kind:"refiner",output:{resource:"material",low:8,high:24},inputs:{}});v=req(v,{type:"priority",actor:"assembler",value:2});v=req(v,{type:"demand",kind:"refiner",count:40});
  for(const k of ["refiner","channeler","assembler"])if(api.workerStatus(v,k).total)v=req(v,{type:"suspend",kind:k,value:false});
  for(let i=0;i<90&&api.queued(v)+api.delegated(v)>0;i++)v=wait(v,2000);
  audit(v);rows.push({family,policy,prep,gathered,operating:metric(start,v),total:metric(origin,v),ward:api.wardStatus(v).resources.remains.level,nominal:api.storageCaps(v).remains});
 }
}
const result={schema:"runic-preservation-1",description:"Paid investment, 180s collector-only accumulation, then 180s maximum reproduction/refinement without collectors. Actual native routes, no grants, exact replay and conservation.",rows};console.log(JSON.stringify(result,null,2));

// D2-13 native paid-work benchmark; no stock injection or architecture overrides.
import {conversionOpening as api} from "./conversion-opening.mjs";
import {containmentTrainedRoute} from "./containment-trained-fixtures.mjs";
const req=(v,r)=>api.submit(v,r),wait=(v,t)=>api.advanceTo(v,v.now+t);
const once=(v,op)=>{const n=v.civilization.counts[op]??0;v=req(v,{type:"invoke",op});const j=api.lichJob(v);if(j?.op!==op)throw Error("admission "+op);v=api.advanceTo(v,j.due);if((v.civilization.counts[op]??0)<=n)throw Error("completion "+op);return v};
const buy=(v,op)=>{for(let i=0;i<200;i++){const q=api.status(v,op);if(q.ready)return once(v,op);const c=q.cost;if((c.mana??0)>v.stock.mana)v=once(v,"draw");else if((c.remains??0)>v.stock.remains)v=once(v,"recover");else if((c.material??0)>v.stock.material){const r=api.status(v,"refine");if(r.ready)v=once(v,"refine");else if((r.cost.mana??0)>v.stock.mana)v=once(v,"draw");else v=once(v,"recover")}else throw Error(op+JSON.stringify(q.missing))}throw Error("buy loop")};
const diff=(a,b)=>Object.fromEntries(Object.keys(a).map(k=>[k,b[k]-a[k]]));
const metric=(start,v)=>({seconds:(v.now-start.now)/1000,births:v.stats.births-start.stats.births,refiners:(v.assemblyKinds.refiner??0)-(start.assemblyKinds.refiner??0),queued:api.queued(v),delegated:api.delegated(v),stock:{...v.stock},produced:diff(start.stats.produced,v.stats.produced),spent:diff(start.stats.spent,v.stats.spent),lost:diff(start.stats.lost,v.stats.lost),charged:api.chamberStatus(v).completed-api.chamberStatus(start).completed,failed:v.stats.failed-start.stats.failed,interrupted:v.stats.interrupted-start.stats.interrupted});
const audit=v=>{for(const k of Object.keys(v.stock))if(v.stock[k]!==v.stats.produced[k]-v.stats.spent[k]-v.stats.lost[k])throw Error("stock "+k);if(api.population(v)!==v.stats.births-v.stats.sacrificed)throw Error("population");if(JSON.stringify(api.load(api.save(v)))!==JSON.stringify(v))throw Error("replay")};

const sequences=[["Thermal","Thermal","Thermal"],["Binding","Binding","Binding"],["Runic","Runic","Runic"],["Thermal","Thermal","Binding"],["Thermal","Runic","Thermal"]];
const rows=[];
for(const sequence of sequences){
 let base=containmentTrainedRoute(api,{sequence});base=req(base,{type:"suspendMask",id:"benchmark",tag:"all",value:true});base=wait(base,120000);base=buy(base,"lattice");
 for(const policy of ["ordinary","priority","band","floor","directed","band-directed","floor-directed"]){
  let v=base;const directed=policy.includes("directed"),band=policy.includes("band"),floor=policy.includes("floor");
  if(directed){v=buy(v,"installCirculation");v=req(v,{type:"circulationRoute",kind:"assembler",resource:"mana",target:12,mode:"auto",direction:"deliver"})}
  if(band||floor)v=req(v,{type:"productionPolicy",kind:"refiner",output:{resource:"material",low:8,high:24},inputs:floor?{mana:12}:{}});
  if(policy!=="ordinary")v=req(v,{type:"priority",actor:"assembler",value:2});
  const prep=metric(base,v),start=v;v=req(v,{type:"demand",kind:"refiner",count:40});v=req(v,{type:"suspendMask",id:"benchmark",value:false});
  v=wait(v,300000);audit(v);
  const c=api.circulationStatus(v);if(c.stored!==c.delivered-c.returned-c.consumed-c.lost)throw Error("directed ledger");
  const births=v.events.filter(e=>e.type==="demandFulfilled"&&e.kind==="refiner"&&e.at>start.now);let n=0,at=null;for(const e of births){n+=e.count;if(n>=40&&at===null)at=e.at}
  rows.push({sequence:sequence.map(s=>s[0]).join(""),policy,preparation:prep,operation:metric(start,v),whole:metric(base,v),completionSeconds:at===null?null:(at-base.now)/1000,route:c});
 }
}
const result={schema:"binding-reserve-benchmark-1",sourceCommit:"36e0677ed0763237db5c0cf1c69730f826069a6c",rows};console.log(JSON.stringify(result,null,2));

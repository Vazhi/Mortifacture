// D2-13 native paid-work benchmark; no stock injection or architecture overrides.
import {conversionOpening as api} from "./conversion-opening.mjs";
import {containmentTrainedRoute} from "./containment-trained-fixtures.mjs";
const req=(v,r)=>api.submit(v,r),wait=(v,t)=>api.advanceTo(v,v.now+t);
const once=(v,op)=>{const n=v.civilization.counts[op]??0;v=req(v,{type:"invoke",op});const j=api.lichJob(v);if(j?.op!==op)throw Error("admission "+op);v=api.advanceTo(v,j.due);if((v.civilization.counts[op]??0)<=n)throw Error("completion "+op);return v};
const buy=(v,op)=>{for(let i=0;i<200;i++){const q=api.status(v,op);if(q.ready)return once(v,op);const c=q.cost;if((c.mana??0)>v.stock.mana)v=once(v,"draw");else if((c.remains??0)>v.stock.remains)v=once(v,"recover");else if((c.material??0)>v.stock.material){const r=api.status(v,"refine");if(r.ready)v=once(v,"refine");else if((r.cost.mana??0)>v.stock.mana)v=once(v,"draw");else v=once(v,"recover")}else throw Error(op+JSON.stringify(q.missing))}throw Error("buy loop")};
const diff=(a,b)=>Object.fromEntries(Object.keys(a).map(k=>[k,b[k]-a[k]]));
const metric=(start,v)=>({seconds:(v.now-start.now)/1000,births:v.stats.births-start.stats.births,refiners:(v.assemblyKinds.refiner??0)-(start.assemblyKinds.refiner??0),queued:api.queued(v),delegated:api.delegated(v),stock:{...v.stock},produced:diff(start.stats.produced,v.stats.produced),spent:diff(start.stats.spent,v.stats.spent),lost:diff(start.stats.lost,v.stats.lost),charged:api.chamberStatus(v).completed-api.chamberStatus(start).completed,failed:v.stats.failed-start.stats.failed,interrupted:v.stats.interrupted-start.stats.interrupted});
const audit=v=>{for(const k of Object.keys(v.stock))if(v.stock[k]!==v.stats.produced[k]-v.stats.spent[k]-v.stats.lost[k])throw Error("stock "+k);if(api.population(v)!==v.stats.births-v.stats.sacrificed)throw Error("population");if(JSON.stringify(api.load(api.save(v)))!==JSON.stringify(v))throw Error("replay")};



let origin=containmentTrainedRoute(api,{method:"Runic"});origin=req(origin,{type:"suspendMask",id:"benchmark",tag:"all",value:true});origin=wait(origin,120000);origin=buy(origin,"developTransmutation");origin=buy(origin,"developAssembly");if(api.status(origin,"lattice").ready)origin=buy(origin,"lattice");while(origin.stock.material>8)origin=once(origin,"densifyMaterial");while(origin.stock.remains>20)origin=once(origin,"compactRemains");
const rows=[];
for(const supply of ["continuous","finite-remains"])for(const mode of ["ordinary","patient"]){
 let v=origin;if(mode==="patient"){v=req(v,{type:"patientProcess",kind:"refiner",batch:3})}
 if(supply==="finite-remains")v=req(v,{type:"suspend",kind:"collector",value:true});
 v=req(v,{type:"productionPolicy",kind:"refiner",output:{resource:"material",low:8,high:24},inputs:{}});v=req(v,{type:"priority",actor:"assembler",value:2});
 const start=v;v=req(v,{type:"demand",kind:"refiner",count:30});v=req(v,{type:"suspendMask",id:"benchmark",value:false});
 for(let i=0;i<60&&api.queued(v)+api.delegated(v)>0;i++)v=wait(v,4000);
 audit(v);const m=metric(start,v);if(m.refiners+m.queued+m.delegated!==30)throw Error("demand ledger");rows.push({supply,mode,...m,patientStarts:v.events.filter(e=>e.type==="started"&&e.at>=start.now&&(e.patientProcess||e.pattern)).length});
}
const result={schema:"runic-process-screen-2",description:"Actual paid pure Runic Foundry, one Transmutation and Assembly development; matched installed capital; raw material and remains allocated into dense stock through actual paid conversions before comparison; isolate patient refinement; 30 refiner demand, max 240s operating, no granted stock; continuous vs suspended collectors.",rows};console.log(JSON.stringify(result,null,2));

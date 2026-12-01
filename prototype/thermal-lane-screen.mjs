// D2-13 native paid-work benchmark; no stock injection or architecture overrides.
import {conversionOpening as api} from "./conversion-opening.mjs";
import {containmentTrainedRoute} from "./containment-trained-fixtures.mjs";
const req=(v,r)=>api.submit(v,r),wait=(v,t)=>api.advanceTo(v,v.now+t);
const once=(v,op)=>{const n=v.civilization.counts[op]??0;v=req(v,{type:"invoke",op});const j=api.lichJob(v);if(j?.op!==op)throw Error("admission "+op);v=api.advanceTo(v,j.due);if((v.civilization.counts[op]??0)<=n)throw Error("completion "+op);return v};
const buy=(v,op)=>{for(let i=0;i<200;i++){const q=api.status(v,op);if(q.ready)return once(v,op);const c=q.cost;if((c.mana??0)>v.stock.mana)v=once(v,"draw");else if((c.remains??0)>v.stock.remains)v=once(v,"recover");else if((c.material??0)>v.stock.material){const r=api.status(v,"refine");if(r.ready)v=once(v,"refine");else if((r.cost.mana??0)>v.stock.mana)v=once(v,"draw");else v=once(v,"recover")}else throw Error(op+JSON.stringify(q.missing))}throw Error("buy loop")};
const diff=(a,b)=>Object.fromEntries(Object.keys(a).map(k=>[k,b[k]-a[k]]));
const metric=(start,v)=>({seconds:(v.now-start.now)/1000,births:v.stats.births-start.stats.births,refiners:(v.assemblyKinds.refiner??0)-(start.assemblyKinds.refiner??0),queued:api.queued(v),delegated:api.delegated(v),stock:{...v.stock},produced:diff(start.stats.produced,v.stats.produced),spent:diff(start.stats.spent,v.stats.spent),lost:diff(start.stats.lost,v.stats.lost),charged:api.chamberStatus(v).completed-api.chamberStatus(start).completed,failed:v.stats.failed-start.stats.failed,interrupted:v.stats.interrupted-start.stats.interrupted});
const audit=v=>{for(const k of Object.keys(v.stock))if(v.stock[k]!==v.stats.produced[k]-v.stats.spent[k]-v.stats.lost[k])throw Error("stock "+k);if(api.population(v)!==v.stats.births-v.stats.sacrificed)throw Error("population");if(JSON.stringify(api.load(api.save(v)))!==JSON.stringify(v))throw Error("replay")};



let origin=containmentTrainedRoute(api,{method:"Thermal"});origin=req(origin,{type:"suspendMask",id:"benchmark",tag:"all",value:true});origin=wait(origin,120000);origin=buy(origin,"lattice");origin=buy(origin,"expandWorkshop");origin=buy(origin,"createAssembler");
const rows=[];
for(const mode of ["ordinary","single-burst","parallel-burst"]){
 let v=origin;
 if(mode!=="ordinary"){v=buy(v,"installCompression");v=buy(v,"installPressureChamber");if(mode==="parallel-burst")v=buy(v,"expandPressureChamber");v=req(v,{type:"compressionBatch",batch:3});for(let i=0;i<3;i++)v=buy(v,"condenseMana");v=req(v,{type:"chamberRoute",operation:"assemble",materialTarget:null});const target=mode==="parallel-burst"?8:4;v=req(v,{type:"chamberPolicy",mode:"burst",target});v=req(v,{type:"chamberReserve",quantity:target})}
 v=req(v,{type:"productionPolicy",kind:"refiner",output:{resource:"material",low:8,high:24},inputs:{}});v=req(v,{type:"priority",actor:"assembler",value:2});
 const prep=metric(origin,v),start=v;v=req(v,{type:"demand",kind:"refiner",count:40});v=req(v,{type:"suspendMask",id:"benchmark",value:false});
 for(let i=0;i<60&&api.queued(v)+api.delegated(v)>0;i++)v=wait(v,4000);
 audit(v);const operating=metric(start,v);if(operating.refiners+operating.queued+operating.delegated!==40)throw Error("demand ledger");
 const charges=v.events.filter(e=>e.type==="started"&&e.chamber&&e.at>=start.now);let concurrent=0,peak=0;for(const [,d] of charges.flatMap(e=>[[e.at,1],[e.due,-1]]).sort((a,b)=>a[0]-b[0]||a[1]-b[1])){concurrent+=d;peak=Math.max(peak,concurrent)}
 rows.push({mode,prep,operating,total:metric(origin,v),peakAdmittedChargeOverlap:peak,fuel:api.chamberStatus(v).fuel-api.chamberStatus(start).fuel});
}
const result={schema:"thermal-lane-screen-1",description:"Pure Thermal trained route with two paid assemblers; matched origin; 40 requested refiners, 240s operating max. Burst pressure uses actual paid capital and finite crystal charge; exact replay and accounting. Peak overlap describes admissions, not successful completions.",rows};console.log(JSON.stringify(result,null,2));

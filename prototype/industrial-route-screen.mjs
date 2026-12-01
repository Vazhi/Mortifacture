// D2-13 native paid-work benchmark; no stock injection or architecture overrides.
import {conversionOpening as api} from "./conversion-opening.mjs";
import {containmentTrainedRoute} from "./containment-trained-fixtures.mjs";
const req=(v,r)=>api.submit(v,r),wait=(v,t)=>api.advanceTo(v,v.now+t);
const once=(v,op)=>{const n=v.civilization.counts[op]??0;v=req(v,{type:"invoke",op});const j=api.lichJob(v);if(j?.op!==op)throw Error("admission "+op);v=api.advanceTo(v,j.due);if((v.civilization.counts[op]??0)<=n)throw Error("completion "+op);return v};
const buy=(v,op)=>{for(let i=0;i<200;i++){const q=api.status(v,op);if(q.ready)return once(v,op);const c=q.cost;if((c.mana??0)>v.stock.mana)v=once(v,"draw");else if((c.remains??0)>v.stock.remains)v=once(v,"recover");else if((c.material??0)>v.stock.material){const r=api.status(v,"refine");if(r.ready)v=once(v,"refine");else if((r.cost.mana??0)>v.stock.mana)v=once(v,"draw");else v=once(v,"recover")}else throw Error(op+JSON.stringify(q.missing))}throw Error("buy loop")};
const diff=(a,b)=>Object.fromEntries(Object.keys(a).map(k=>[k,b[k]-a[k]]));
const metric=(start,v)=>({seconds:(v.now-start.now)/1000,births:v.stats.births-start.stats.births,refiners:(v.assemblyKinds.refiner??0)-(start.assemblyKinds.refiner??0),queued:api.queued(v),delegated:api.delegated(v),stock:{...v.stock},produced:diff(start.stats.produced,v.stats.produced),spent:diff(start.stats.spent,v.stats.spent),lost:diff(start.stats.lost,v.stats.lost),charged:api.chamberStatus(v).completed-api.chamberStatus(start).completed,failed:v.stats.failed-start.stats.failed,interrupted:v.stats.interrupted-start.stats.interrupted});
const audit=v=>{for(const k of Object.keys(v.stock))if(v.stock[k]!==v.stats.produced[k]-v.stats.spent[k]-v.stats.lost[k])throw Error("stock "+k);if(api.population(v)!==v.stats.births-v.stats.sacrificed)throw Error("population");if(JSON.stringify(api.load(api.save(v)))!==JSON.stringify(v))throw Error("replay")};



const families=["Thermal","Binding","Runic"],rows=[];
const summaries=(a,v)=>({ ...metric(a,v), population:api.population(v),workers:Object.fromEntries(["collector","refiner","channeler","assembler"].map(k=>[k,api.workerStatus(v,k).total])),stations:{channeler:api.limit(v,"channeler"),assembler:api.limit(v,"assembler")},nominal:api.storageCaps(v),work:v.events.filter(e=>e.type==="completed"&&e.at>a.now).reduce((r,e)=>(r[e.op]=(r[e.op]??0)+e.count,r),{}),stockChange:diff(a.stock,v.stock)});
function screen(sequence){
 let origin;try{origin=containmentTrainedRoute(api,{sequence})}catch(e){return {sequence,status:"opening-blocked",reason:String(e.message)}}
 let v=req(origin,{type:"suspendMask",id:"screen",tag:"all",value:true});v=wait(v,120000);
 v=req(v,{type:"productionPolicy",kind:"refiner",output:{resource:"material",low:8,high:24},inputs:{}});v=req(v,{type:"priority",actor:"assembler",value:2});
 const start=v;v=req(v,{type:"demand",kind:"refiner",count:40});v=req(v,{type:"suspendMask",id:"screen",value:false});v=wait(v,120000);const mid=v;v=wait(v,120000);audit(v);if(metric(start,v).refiners+api.queued(v)+api.delegated(v)!==40)throw Error("demand ledger");
 return {sequence,status:"executed",retained:origin.activeTraits,openingSeconds:origin.now/1000,preparation:summaries(origin,start),first:summaries(start,mid),second:summaries(mid,v),total:summaries(start,v)};
}
for(const b of families)for(const c of families)rows.push(screen([process.argv[2]??"Thermal",b,c]));
const result={schema:"industrial-route-screen-1",description:"All legal paid opening choices in each first-family slice; 120s actual stabilization and two continuous 120s operation windows, 40 requested refiners, fixed material band and assembly priority, no manual supply, no forced replacement. Opening blocks retained, exact replay/conservation. This is a baseline policy, not optimized route search.",rows};console.log(JSON.stringify(result,null,2));

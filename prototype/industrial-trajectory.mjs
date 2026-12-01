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
const freeze=v=>req(v,{type:"suspendMask",id:"contract-screen",tag:"all",value:true});
const sequenceList=(process.argv[2]??"pure")==="pure"?families.map(m=>[m,m,m]):[["Thermal","Binding","Runic"],["Binding","Thermal","Runic"],["Runic","Thermal","Binding"],["Runic","Binding","Runic"],["Thermal","Thermal","Runic"],["Binding","Runic","Runic"]];
for(const sequence of sequenceList){
 let origin;try{origin=containmentTrainedRoute(api,{sequence})}catch(e){rows.push({sequence,openingBlocked:String(e.message)});continue}
 let v=wait(freeze(origin),120000);if(!v.discoveries.lattice)v=buy(v,"lattice");while(v.stock.material>8)v=once(v,"densifyMaterial");
 v=req(v,{type:"productionPolicy",kind:"refiner",output:{resource:"material",low:8,high:24},inputs:{}});v=req(v,{type:"priority",actor:"assembler",value:2});
 const ready=v,stages=[];
 for(const [profile,kind,count] of [["provision","refiner",24],["expansion","collector",24],["continuity","refiner",40]]){
  const before=v;v=req(v,{type:"beginIndustrial",profile});v=req(v,{type:"demand",kind,count});v=req(v,{type:"suspendMask",id:"contract-screen",value:false});v=api.advanceTo(v,api.industrialStatus(v).active.end);const record=api.industrialStatus(v).last;
  const operating=metric(before,v);const full=api.queued(v)+api.delegated(v);if(operating.births+full!==count)throw Error("demand ledger");
  v=freeze(v);v=req(v,{type:"cancelDemand",kind});stages.push({record,operating,transition:metric(before,v),terminalWorkers:Object.fromEntries(["collector","refiner","channeler","assembler"].map(k=>[k,api.workerStatus(v,k).total]))});
 }
 audit(v);rows.push({sequence,retained:v.activeTraits,openingSeconds:origin.now/1000,preparation:metric(origin,ready),stages,total:metric(origin,v),certified:api.industrialStatus(v).certified});
}
const result={schema:"industrial-trajectory-1",description:"Actual paid Foundry, fixed preparation including densification of existing raw material, common material band and assembly priority, three consecutive industrial contracts on one evolving civilization; leftover demand explicitly canceled and workers suspended at transitions, no injected stocks or manual supply inside proofs. Baseline not optimized; not campaign balance.",rows};console.log(JSON.stringify(result,null,2));

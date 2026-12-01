// D2-13 native paid-work benchmark; no stock injection or architecture overrides.
import {conversionOpening as api} from "./conversion-opening.mjs";
import {containmentTrainedRoute} from "./containment-trained-fixtures.mjs";
const req=(v,r)=>api.submit(v,r),wait=(v,t)=>api.advanceTo(v,v.now+t);
const once=(v,op)=>{const n=v.civilization.counts[op]??0;v=req(v,{type:"invoke",op});const j=api.lichJob(v);if(j?.op!==op)throw Error("admission "+op);v=api.advanceTo(v,j.due);if((v.civilization.counts[op]??0)<=n)throw Error("completion "+op);return v};
const buy=(v,op)=>{for(let i=0;i<200;i++){const q=api.status(v,op);if(q.ready)return once(v,op);const c=q.cost;if((c.mana??0)>v.stock.mana)v=once(v,"draw");else if((c.remains??0)>v.stock.remains)v=once(v,"recover");else if((c.material??0)>v.stock.material){const r=api.status(v,"refine");if(r.ready)v=once(v,"refine");else if((r.cost.mana??0)>v.stock.mana)v=once(v,"draw");else v=once(v,"recover")}else throw Error(op+JSON.stringify(q.missing))}throw Error("buy loop")};
const diff=(a,b)=>Object.fromEntries(Object.keys(a).map(k=>[k,b[k]-a[k]]));
const metric=(start,v)=>({seconds:(v.now-start.now)/1000,births:v.stats.births-start.stats.births,refiners:(v.assemblyKinds.refiner??0)-(start.assemblyKinds.refiner??0),queued:api.queued(v),delegated:api.delegated(v),stock:{...v.stock},produced:diff(start.stats.produced,v.stats.produced),spent:diff(start.stats.spent,v.stats.spent),lost:diff(start.stats.lost,v.stats.lost),charged:api.chamberStatus(v).completed-api.chamberStatus(start).completed,failed:v.stats.failed-start.stats.failed,interrupted:v.stats.interrupted-start.stats.interrupted});
const audit=v=>{for(const k of Object.keys(v.stock))if(v.stock[k]!==v.stats.produced[k]-v.stats.spent[k]-v.stats.lost[k])throw Error("stock "+k);if(api.population(v)!==v.stats.births-v.stats.sacrificed)throw Error("population");if(JSON.stringify(api.load(api.save(v)))!==JSON.stringify(v))throw Error("replay")};



const rows=[],freeze=v=>req(v,{type:"suspendMask",id:"lifecycle",tag:"all",value:true});
const stage="imprintAssembly";
function retire(v,withSalvage){const p=api.abandonPreview(v,stage);v=req(v,{type:"abandonArchitecture",stage,assetId:p.assetId});if(withSalvage&&p.salvageMaterial){while(v.stock.mana<p.salvageCost.mana)v=once(v,"draw");v=req(v,{type:"salvageArchitecture",assetId:p.assetId,quantity:p.salvageMaterial});v=api.advanceTo(v,api.lichJob(v).due)}return v}
function commission(v,method){const op="trialAssembly"+method;for(let i=0;i<8&&!api.status(v,op).trial.qualified;i++){const q=api.status(v,op).trial;if(method==="Thermal"){v=req(v,{type:"modifyTarget",op:"empower",kind:"channeler"});v=buy(v,"empower")}else if(method==="Runic"){if(q.gen<1){v=req(v,{type:"modifyTarget",op:"advance",kind:"channeler"});v=buy(v,"advance")}else {v=req(v,{type:"modifyTarget",op:"empower",kind:"channeler"});v=buy(v,"empower")}}}
 if(!api.status(v,op).trial.qualified)throw Error("underprepared "+op+" "+api.status(v,op).trial.metric);v=buy(v,op);if(v.activeTraits[stage]!==method)throw Error("recommission "+method);return v}
function wave(v,kind,count,ms,lean){if(lean)v=req(v,{type:"suspend",kind:"channeler",value:true});v=req(v,{type:"productionPolicy",kind:"refiner",output:{resource:"material",low:8,high:24},inputs:{}});v=req(v,{type:"priority",actor:"assembler",value:2});const before=v;v=req(v,{type:"demand",kind,count});v=req(v,{type:"suspendMask",id:"lifecycle",value:false});for(let i=0;i<ms/4000&&api.queued(v)+api.delegated(v)>0;i++)v=wait(v,4000);const operating=metric(before,v);if(operating.births+api.queued(v)+api.delegated(v)!==count)throw Error("demand ledger");v=freeze(v);v=req(v,{type:"cancelDemand",kind});return {v,operating}}
for(const mature of [false,true]){
 let origin=containmentTrainedRoute(api,{method:"Runic"});origin=wait(freeze(origin),120000);if(!origin.discoveries.lattice)origin=buy(origin,"lattice");if(mature)for(let i=0;i<2;i++)origin=buy(origin,"developAssembly");
 for(const mode of ["stay","switch","dip","dip-salvage"]){
  let v=origin;const initialDiscovery=JSON.stringify(v.discoveries.imprintAssembly);let error=null,first=null,second=null,prep=null,rebuild=null;
  try{
   if(mode==="stay")v=buy(v,"developAssembly");else{v=retire(v,mode==="dip-salvage");v=commission(v,"Thermal");v=buy(v,"developAssembly")}
   prep=metric(origin,v);first=wave(v,"refiner",24,180000,false);v=first.v;const beforeRebuild=v;
   if(mode.startsWith("dip")){v=retire(v,mode==="dip-salvage");v=commission(v,"Runic");v=buy(v,"developAssembly")}
   if(v.activeTraits[stage]==="Runic")v=req(v,{type:"patientReplication",enabled:true});
   rebuild=metric(beforeRebuild,v);second=wave(v,"refiner",30,240000,true);v=second.v;
   if(JSON.stringify(v.discoveries.imprintAssembly)!==initialDiscovery)throw Error("discovery mutation");audit(v);
  }catch(e){error=String(e.message);audit(v)}
  rows.push({mature,mode,error,prep,first:first?.operating??null,rebuild,second:second?.operating??null,total:metric(origin,v),retained:v.activeTraits,assets:v.commissionLedger.filter(a=>a.stage===stage).map(a=>({id:a.id,method:a.method,at:a.at,retiredAt:a.retiredAt,development:a.development,principal:api.capitalPrincipal(a),salvage:a.salvage??null})),population:api.population(v)});
 }
}
const result={schema:"lifecycle-trajectory-1",description:"Matched native pure Runic Foundry origin at assembly level zero or two. Continue depth vs paid permanent Thermal assembly replacement vs temporary Thermal dip and return, with optional bounded material salvage. 24 refiner demand continuous supply followed by 30 demand with channelers suspended. Actual costs, elapsed, failures, replay/conservation; no injected stock, no forced replacement.",rows};console.log(JSON.stringify(result,null,2));

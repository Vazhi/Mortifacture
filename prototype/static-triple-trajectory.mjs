// D2-13 native paid-work benchmark; no stock injection or architecture overrides.
import {conversionOpening as api} from "./conversion-opening.mjs";
import {containmentTrainedRoute} from "./containment-trained-fixtures.mjs";
const req=(v,r)=>api.submit(v,r),wait=(v,t)=>api.advanceTo(v,v.now+t);
const once=(v,op)=>{const n=v.civilization.counts[op]??0;v=req(v,{type:"invoke",op});const j=api.lichJob(v);if(j?.op!==op)throw Error("admission "+op);v=api.advanceTo(v,j.due);if((v.civilization.counts[op]??0)<=n)throw Error("completion "+op);return v};
const buy=(v,op)=>{for(let i=0;i<200;i++){const q=api.status(v,op);if(q.ready)return once(v,op);const c=q.cost;if((c.mana??0)>v.stock.mana)v=once(v,"draw");else if((c.remains??0)>v.stock.remains)v=once(v,"recover");else if((c.material??0)>v.stock.material){const r=api.status(v,"refine");if(r.ready)v=once(v,"refine");else if((r.cost.mana??0)>v.stock.mana)v=once(v,"draw");else v=once(v,"recover")}else throw Error(op+JSON.stringify(q.missing))}throw Error("buy loop")};
const diff=(a,b)=>Object.fromEntries(Object.keys(a).map(k=>[k,b[k]-a[k]]));
const metric=(start,v)=>({seconds:(v.now-start.now)/1000,births:v.stats.births-start.stats.births,refiners:(v.assemblyKinds.refiner??0)-(start.assemblyKinds.refiner??0),queued:api.queued(v),delegated:api.delegated(v),stock:{...v.stock},produced:diff(start.stats.produced,v.stats.produced),spent:diff(start.stats.spent,v.stats.spent),lost:diff(start.stats.lost,v.stats.lost),charged:api.chamberStatus(v).completed-api.chamberStatus(start).completed,failed:v.stats.failed-start.stats.failed,interrupted:v.stats.interrupted-start.stats.interrupted});
const audit=v=>{for(const k of Object.keys(v.stock))if(v.stock[k]!==v.stats.produced[k]-v.stats.spent[k]-v.stats.lost[k])throw Error("stock "+k);if(api.population(v)!==v.stats.births-v.stats.sacrificed)throw Error("population");if(JSON.stringify(api.load(api.save(v)))!==JSON.stringify(v))throw Error("replay")};



const rows=[],freeze=v=>req(v,{type:"suspendMask",id:"contract-screen",tag:"all",value:true});
const band=(v,kind,resource,low,high)=>req(v,{type:"productionPolicy",kind,output:{resource,low,high},inputs:{}});
const run=(v,profile,kind,count)=>{const before=v;v=req(v,{type:"beginIndustrial",profile});v=req(v,{type:"demand",kind,count});v=req(v,{type:"suspendMask",id:"contract-screen",value:false});v=api.advanceTo(v,api.industrialStatus(v).active.end);const record=api.industrialStatus(v).last,operating=metric(before,v);if(operating.births+api.queued(v)+api.delegated(v)!==count)throw Error("demand ledger");v=freeze(v);v=req(v,{type:"cancelDemand",kind});return {v,record,operating}};
for(const sequence of [["Thermal","Binding","Runic"],["Thermal","Runic","Binding"],["Binding","Thermal","Runic"],["Binding","Runic","Thermal"],["Runic","Thermal","Binding"],["Runic","Binding","Thermal"]]){
 let origin=containmentTrainedRoute(api,{sequence,assemblyEmpowerAttempts:5}),v=wait(freeze(origin),120000);if(!v.discoveries.lattice)v=buy(v,"lattice");while(v.stock.material>8)v=once(v,"densifyMaterial");
 v=band(v,"refiner","material",8,24);v=req(v,{type:"priority",actor:"assembler",value:2});
 const p=run(v,"provision","refiner",24),e=run(p.v,"expansion","collector",24),post=e.v;
 for(const mode of ["capital-reserves"]){
  let z=post;
  if(mode==="capital-reserves"){
   z=buy(z,"vault");z=buy(z,"crypt");
   // Preserve surplus as paid dense working reserves, never discard stock.
   for(const [r,op,d] of [["mana","condenseMana","crystal"],["remains","compactRemains","compact"],["material","densifyMaterial","matrix"]]){
    const target=r==="material"?8:Math.floor(api.storageCaps(z)[r]/3);
    while(z.stock[r]>target+3&&z.stock[d]<api.storageCaps(z)[d]&&api.status(z,op).ready)z=once(z,op);
   }
  }
  if(mode!=="baseline"){
   for(const [k,r] of [["collector","remains"],["channeler","mana"]]){const cap=api.storageCaps(z)[r];z=band(z,k,r,Math.floor(cap/2),Math.floor(cap*0.8))}
  }
  const prep=metric(post,z),c=run(z,"continuity","refiner",40);audit(c.v);
  rows.push({sequence,mode,openingSeconds:origin.now/1000,provision:p.record,expansion:e.record,prep,operating:c.operating,record:c.record,total:metric(origin,c.v),retained:c.v.activeTraits,retired:c.v.commissionLedger.filter(a=>a.retiredAt!==null).length});
 }
}
const result={schema:"static-triple-trajectory-1",description:"Actual paid static three-family openings with up to five Thermal assembly empowerment attempts, provision/expansion and paid reserve preparation for continuity, no retirement or injected stocks. Same common policy, not optimized architecture-specific strategies.",rows};console.log(JSON.stringify(result,null,2));

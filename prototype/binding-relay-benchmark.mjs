// D2-13 native paid-work benchmark; no stock injection or architecture overrides.
import {conversionOpening as api} from "./conversion-opening.mjs";
import {containmentTrainedRoute} from "./containment-trained-fixtures.mjs";
const req=(v,r)=>api.submit(v,r),wait=(v,t)=>api.advanceTo(v,v.now+t);
const once=(v,op)=>{const n=v.civilization.counts[op]??0;v=req(v,{type:"invoke",op});const j=api.lichJob(v);if(j?.op!==op)throw Error("admission "+op);v=api.advanceTo(v,j.due);if((v.civilization.counts[op]??0)<=n)throw Error("completion "+op);return v};
const buy=(v,op)=>{for(let i=0;i<200;i++){const q=api.status(v,op);if(q.ready)return once(v,op);const c=q.cost;if((c.mana??0)>v.stock.mana)v=once(v,"draw");else if((c.remains??0)>v.stock.remains)v=once(v,"recover");else if((c.material??0)>v.stock.material){const r=api.status(v,"refine");if(r.ready)v=once(v,"refine");else if((r.cost.mana??0)>v.stock.mana)v=once(v,"draw");else v=once(v,"recover")}else throw Error(op+JSON.stringify(q.missing))}throw Error("buy loop")};
const diff=(a,b)=>Object.fromEntries(Object.keys(a).map(k=>[k,b[k]-a[k]]));
const metric=(start,v)=>({seconds:(v.now-start.now)/1000,births:v.stats.births-start.stats.births,refiners:(v.assemblyKinds.refiner??0)-(start.assemblyKinds.refiner??0),queued:api.queued(v),delegated:api.delegated(v),stock:{...v.stock},produced:diff(start.stats.produced,v.stats.produced),spent:diff(start.stats.spent,v.stats.spent),lost:diff(start.stats.lost,v.stats.lost),charged:api.chamberStatus(v).completed-api.chamberStatus(start).completed,failed:v.stats.failed-start.stats.failed,interrupted:v.stats.interrupted-start.stats.interrupted});
const audit=v=>{for(const k of Object.keys(v.stock))if(v.stock[k]!==v.stats.produced[k]-v.stats.spent[k]-v.stats.lost[k])throw Error("stock "+k);if(api.population(v)!==v.stats.births-v.stats.sacrificed)throw Error("population");if(JSON.stringify(api.load(api.save(v)))!==JSON.stringify(v))throw Error("replay")};


const sequences=[["Thermal","Thermal","Thermal"],["Binding","Binding","Binding"],["Runic","Runic","Runic"],["Thermal","Thermal","Binding"],["Thermal","Runic","Thermal"]],rows=[];
const relay=(v,id,kind,resource,target)=>req(v,{type:"relayRoute",id,kind,resource,target,enabled:true,direction:"deliver"});
for(const sequence of sequences){
 let base=containmentTrainedRoute(api,{sequence});base=req(base,{type:"suspendMask",id:"benchmark",tag:"all",value:true});base=wait(base,120000);base=buy(base,"lattice");
 for(const policy of ["band","basic","relay-one","relay-two","pressure-instant","pressure-linked","pressure-condense"]){
  let v=base;const pressure=policy.startsWith("pressure"),condense=policy==="pressure-condense",linked=policy==="pressure-linked"||condense;
  if(policy==="basic"||policy.startsWith("relay")||linked)v=buy(v,"installCirculation");
  if(policy==="basic")v=req(v,{type:"circulationRoute",kind:"assembler",resource:"mana",target:12,mode:"auto",direction:"deliver"});
  if(policy.startsWith("relay")){v=buy(v,"installRelay");v=relay(v,1,"assembler","mana",12);if(policy==="relay-two"){v=buy(v,"installRelay");v=relay(v,2,"assembler","remains",12)}}
  if(pressure){v=buy(v,"installCompression");v=buy(v,"installPressureChamber");v=req(v,{type:"compressionBatch",batch:3});if(!condense)for(let i=0;i<3;i++)v=buy(v,"condenseMana");v=req(v,{type:"chamberRoute",operation:"assemble",materialTarget:null});v=req(v,{type:"chamberPolicy",mode:linked?"linked":"sustain",target:4});if(linked){v=buy(v,"installRelay");v=condense?req(v,{type:"relayRoute",id:1,kind:"chamber",resource:"crystal",target:4,enabled:true,direction:"condense"}):relay(v,1,"chamber","crystal",4)}}
  v=req(v,{type:"productionPolicy",kind:"refiner",output:{resource:"material",low:8,high:24},inputs:{}});v=req(v,{type:"priority",actor:"assembler",value:2});const prep=metric(base,v),start=v;
  v=req(v,{type:"demand",kind:"refiner",count:40});v=req(v,{type:"suspendMask",id:"benchmark",value:false});let chargeAttempts=0;
  for(let i=0;i<150;i++){if(pressure&&!condense&&api.queued(v)>0&&v.stock.crystal<=4&&api.available(v).mana>=32&&!api.lichJob(v)&&api.status(v,"condenseMana").ready){v=req(v,{type:"invoke",op:"condenseMana"});chargeAttempts++}v=wait(v,2000)}
  audit(v);const relays=api.relayStatus(v);for(const r of relays)if(r.kind!=="chamber"&&r.stored!==r.delivered-r.returned-r.consumed-r.lost)throw Error("relay ledger");
  const births=v.events.filter(e=>e.type==="demandFulfilled"&&e.kind==="refiner"&&e.at>start.now);let n=0,at=null;for(const e of births){n+=e.count;if(n>=40&&at===null)at=e.at}
  rows.push({sequence:sequence.map(s=>s[0]).join(""),policy,preparation:prep,operation:metric(start,v),whole:metric(base,v),completionSeconds:at===null?null:(at-base.now)/1000,relays,chargeAttempts,chamber:api.chamberStatus(v)});
 }
}
const dual=[];
for(const sequence of sequences){
 let base=containmentTrainedRoute(api,{sequence});base=req(base,{type:"suspendMask",id:"benchmark",tag:"all",value:true});base=wait(base,120000);base=buy(base,"lattice");
 for(const policy of ["band","pressure-instant","pressure-condense"]){
  let v=base;const pressure=policy!=="band",condense=policy==="pressure-condense";
  if(condense)v=buy(v,"installCirculation");
  if(pressure){v=buy(v,"installCompression");v=buy(v,"installPressureChamber");v=req(v,{type:"compressionBatch",batch:3});if(!condense)for(let i=0;i<3;i++)v=buy(v,"condenseMana");v=req(v,{type:"chamberRoute",operation:"assemble",materialTarget:null});v=req(v,{type:"chamberPolicy",mode:condense?"linked":"sustain",target:4});if(condense){v=buy(v,"installRelay");v=req(v,{type:"relayRoute",id:1,kind:"chamber",resource:"crystal",target:4,enabled:true,direction:"condense"})}}
  v=req(v,{type:"productionPolicy",kind:"refiner",output:{resource:"material",low:8,high:24},inputs:{}});v=req(v,{type:"priority",actor:"assembler",value:2});const start=v,initialVault=v.storage.mana;
  v=req(v,{type:"demand",kind:"refiner",count:40});v=req(v,{type:"suspendMask",id:"benchmark",value:false});let chargeAttempts=0,vaultAttempts=0;
  for(let i=0;i<225;i++){
   if(!api.lichJob(v)){
    if(pressure&&!condense&&api.queued(v)>0&&v.stock.crystal<=4&&api.available(v).mana>=32&&api.status(v,"condenseMana").ready){v=req(v,{type:"invoke",op:"condenseMana"});chargeAttempts++}
    else if(v.storage.mana<initialVault+2&&api.status(v,"vault").ready&&api.available(v).mana>=(api.status(v,"vault").cost.mana??0)+24){v=req(v,{type:"invoke",op:"vault"});vaultAttempts++}
   }
   v=wait(v,2000);
   if((v.assemblyKinds.refiner??0)-(start.assemblyKinds.refiner??0)>=40&&v.storage.mana>=initialVault+2)break;
  }
  audit(v);let n=0,birthAt=null,capital=0,capitalAt=null;for(const e of v.events.filter(e=>e.at>start.now)){if(e.type==="demandFulfilled"&&e.kind==="refiner"){n+=e.count;if(n>=40&&birthAt===null)birthAt=e.at}if(e.type==="completed"&&e.op==="vault"){capital+=e.count;if(capital>=2&&capitalAt===null)capitalAt=e.at}}
  dual.push({sequence:sequence.map(s=>s[0]).join(""),policy,preparation:metric(base,start),operation:metric(start,v),whole:metric(base,v),chargeAttempts,vaultAttempts,refinerCompletion:birthAt===null?null:(birthAt-base.now)/1000,vaultCompletion:capitalAt===null?null:(capitalAt-base.now)/1000,jointCompletion:birthAt===null||capitalAt===null?null:(Math.max(birthAt,capitalAt)-base.now)/1000,paidVaults:v.storage.mana-initialVault,relays:api.relayStatus(v),chamber:api.chamberStatus(v)});
 }
}
const result={schema:"binding-relay-benchmark-3",sourceCommit:"f248a98fddc7bd5e8bf46f2630274a1bb7a9fb7b",rows,dual};console.log(JSON.stringify(result,null,2));

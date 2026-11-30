// D2-13 native paid-work benchmark; no stock injection or architecture overrides.
import {conversionOpening as api} from "./conversion-opening.mjs";
import {containmentTrainedRoute} from "./containment-trained-fixtures.mjs";
const req=(v,r)=>api.submit(v,r),wait=(v,t)=>api.advanceTo(v,v.now+t);
const once=(v,op)=>{const n=v.civilization.counts[op]??0;v=req(v,{type:"invoke",op});const j=api.lichJob(v);if(j?.op!==op)throw Error("admission "+op);v=api.advanceTo(v,j.due);if((v.civilization.counts[op]??0)<=n)throw Error("completion "+op);return v};
const buy=(v,op)=>{for(let i=0;i<200;i++){const q=api.status(v,op);if(q.ready)return once(v,op);const c=q.cost;if((c.mana??0)>v.stock.mana)v=once(v,"draw");else if((c.remains??0)>v.stock.remains)v=once(v,"recover");else if((c.material??0)>v.stock.material){const r=api.status(v,"refine");if(r.ready)v=once(v,"refine");else if((r.cost.mana??0)>v.stock.mana)v=once(v,"draw");else v=once(v,"recover")}else throw Error(op+JSON.stringify(q.missing))}throw Error("buy loop")};
const diff=(a,b)=>Object.fromEntries(Object.keys(a).map(k=>[k,b[k]-a[k]]));
const metric=(start,v)=>({seconds:(v.now-start.now)/1000,births:v.stats.births-start.stats.births,refiners:(v.assemblyKinds.refiner??0)-(start.assemblyKinds.refiner??0),queued:api.queued(v),delegated:api.delegated(v),stock:{...v.stock},produced:diff(start.stats.produced,v.stats.produced),spent:diff(start.stats.spent,v.stats.spent),lost:diff(start.stats.lost,v.stats.lost),charged:api.chamberStatus(v).completed-api.chamberStatus(start).completed,failed:v.stats.failed-start.stats.failed,interrupted:v.stats.interrupted-start.stats.interrupted});
const audit=v=>{for(const k of Object.keys(v.stock))if(v.stock[k]!==v.stats.produced[k]-v.stats.spent[k]-v.stats.lost[k])throw Error("stock "+k);if(api.population(v)!==v.stats.births-v.stats.sacrificed)throw Error("population");if(JSON.stringify(api.load(api.save(v)))!==JSON.stringify(v))throw Error("replay")};
const prepare=sequence=>{let base=containmentTrainedRoute(api,{sequence});base=req(base,{type:"suspendMask",id:"benchmark",tag:"all",value:true});base=wait(base,120000);base=buy(base,"lattice");let equipped=buy(base,"installCompression");equipped=buy(equipped,"installPressureChamber");equipped=req(equipped,{type:"compressionBatch",batch:3});for(let i=0;i<3;i++)equipped=buy(equipped,"condenseMana");return {base,equipped}};
const name=sequence=>sequence.map(s=>s[0]).join("");
const windows=[],managed=[],alternatives=[];
const exactAt=(v,at)=>{const s=JSON.parse(api.save(v));s.at=at;s.journal=s.journal.filter(e=>e.at<=at);return api.load(JSON.stringify(s))};
for(const sequence of [["Thermal","Thermal","Thermal"],["Runic","Runic","Runic"],["Binding","Binding","Binding"],["Thermal","Thermal","Binding"],["Thermal","Runic","Thermal"]]){
 const {base,equipped}=prepare(sequence);
 for(const [route,mode] of [["none","ordinary"],["refine","off"],["refine","burst"],["refine","sustain"],["assemble","burst"],["assemble","sustain"]]){
  let v=mode==="ordinary"?base:equipped;if(mode!=="ordinary"){v=req(v,{type:"chamberRoute",operation:route,materialTarget:null});v=req(v,{type:"chamberPolicy",mode,target:4});if(mode!=="sustain")v=req(v,{type:"chamberReserve",quantity:4})}
  const start=v,prep=metric(base,v);v=req(v,{type:"demand",kind:"refiner",count:20});v=req(v,{type:"suspendMask",id:"benchmark",value:false});
  const short=wait(v,12000),cold=wait(v,120000-(start.now-base.now)),long=wait(v,120000);audit(long);
  windows.push({sequence:name(sequence),route,mode,preparation:prep,short:metric(start,short),cold:metric(base,cold),operation:metric(start,long),whole:metric(base,long)});
 }
}
{
 const {base,equipped}=prepare(["Thermal","Thermal","Thermal"]);
 for(const policy of ["ordinary","off","assemble","assemble-replenish"])for(const control of [false,true]){
  let v=policy==="ordinary"?base:equipped;const pre=v;
  if(policy!=="ordinary"){v=req(v,{type:"chamberRoute",operation:"assemble",materialTarget:null});v=req(v,{type:"chamberPolicy",mode:policy==="off"?"off":"sustain",target:4})}
  v=req(v,{type:"demand",kind:"refiner",count:40});if(control){v=req(v,{type:"priority",actor:"assembler",value:2});v=req(v,{type:"suspend",kind:"refiner",value:true})}
  v=req(v,{type:"suspendMask",id:"benchmark",value:false});const start=v;let completedAt=null,first20At=null,switches=0,attemptedCharges=0;
  for(let i=0;i<150;i++){
   if(control){const a=api.available(v).material;if(a<=8&&v.suspended.refiner){v=req(v,{type:"suspend",kind:"refiner",value:false});switches++}if(a>=24&&!v.suspended.refiner){v=req(v,{type:"suspend",kind:"refiner",value:true});switches++}}
   if(policy==="assemble-replenish"&&api.queued(v)>0&&v.stock.crystal<=4&&api.available(v).mana>=32&&!api.lichJob(v)&&api.status(v,"condenseMana").ready){v=req(v,{type:"invoke",op:"condenseMana"});attemptedCharges++}
   v=wait(v,2000);
   const births=v.events.filter(e=>e.type==="demandFulfilled"&&e.kind==="refiner"&&e.at>start.now);
   let n=0;for(const e of births){n+=e.count;if(n>=20&&first20At===null)first20At=e.at;if(n>=40&&completedAt===null)completedAt=e.at}
  }
  audit(v);managed.push({policy,control,preparation:metric(base,pre),operation:metric(start,v),whole:metric(base,v),first20Seconds:first20At===null?null:(first20At-start.now)/1000,completionSeconds:completedAt===null?null:(completedAt-start.now)/1000,wholeCompletionSeconds:completedAt===null?null:(completedAt-base.now)/1000,switches,attemptedCharges,atCompletion:completedAt===null?null:metric(base,exactAt(v,completedAt))});
 }
}
{
 const {base}=prepare(["Thermal","Thermal","Thermal"]);
 for(const policy of ["empower-1","empower-2","empower-3","develop-1","develop-2","parallel-1","parallel-2","ordinary-draw"]){
  let v=base;
  if(policy.startsWith("empower")){v=req(v,{type:"modifyTarget",op:"empower",kind:"assembler"});for(let i=0;i<Number(policy.at(-1));i++)v=buy(v,"empower")}
  if(policy.startsWith("develop"))for(let i=0;i<Number(policy.at(-1));i++)v=buy(v,"developAssembly");
  if(policy.startsWith("parallel"))for(let i=0;i<Number(policy.at(-1));i++){v=buy(v,"expandWorkshop");v=buy(v,"createAssembler")}
  const pre=v;v=req(v,{type:"demand",kind:"refiner",count:40});v=req(v,{type:"priority",actor:"assembler",value:2});v=req(v,{type:"suspend",kind:"refiner",value:true});v=req(v,{type:"suspendMask",id:"benchmark",value:false});const start=v;let completedAt=null,switches=0,manualDraws=0;
  for(let i=0;i<150;i++){
   const a=api.available(v).material;if(a<=8&&v.suspended.refiner){v=req(v,{type:"suspend",kind:"refiner",value:false});switches++}if(a>=24&&!v.suspended.refiner){v=req(v,{type:"suspend",kind:"refiner",value:true});switches++}
   if(policy==="ordinary-draw"&&api.queued(v)>0&&api.available(v).mana<32&&!api.lichJob(v)&&api.status(v,"draw").ready){v=req(v,{type:"invoke",op:"draw"});manualDraws++}
   v=wait(v,2000);
   const births=v.events.filter(e=>e.type==="demandFulfilled"&&e.kind==="refiner"&&e.at>start.now);let n=0;for(const e of births){n+=e.count;if(n>=40&&completedAt===null)completedAt=e.at}
  }
  audit(v);alternatives.push({policy,preparation:metric(base,pre),operation:metric(start,v),whole:metric(base,v),completionSeconds:completedAt===null?null:(completedAt-start.now)/1000,wholeCompletionSeconds:completedAt===null?null:(completedAt-base.now)/1000,switches,manualDraws,atCompletion:completedAt===null?null:metric(base,exactAt(v,completedAt))});
 }
}
const result={schema:"thermal-downstream-benchmark-2",sourceCommit:"07de1bae83004bb5371afb709d17f232800d9571",windows,managed,alternatives};
console.log(JSON.stringify(result,null,2));

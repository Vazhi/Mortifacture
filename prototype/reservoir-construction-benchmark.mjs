// D2-13 native paid-work benchmark; no stock injection or architecture overrides.
import {conversionOpening as api} from "./conversion-opening.mjs";
import {containmentTrainedRoute} from "./containment-trained-fixtures.mjs";
const req=(v,r)=>api.submit(v,r),wait=(v,t)=>api.advanceTo(v,v.now+t);
const once=(v,op)=>{const n=v.civilization.counts[op]??0;v=req(v,{type:"invoke",op});const j=api.lichJob(v);if(j?.op!==op)throw Error("admission "+op);v=api.advanceTo(v,j.due);if((v.civilization.counts[op]??0)<=n)throw Error("completion "+op);return v};
const buy=(v,op)=>{for(let i=0;i<200;i++){const q=api.status(v,op);if(q.ready)return once(v,op);const c=q.cost;if((c.mana??0)>v.stock.mana)v=once(v,"draw");else if((c.remains??0)>v.stock.remains)v=once(v,"recover");else if((c.material??0)>v.stock.material){const r=api.status(v,"refine");if(r.ready)v=once(v,"refine");else if((r.cost.mana??0)>v.stock.mana)v=once(v,"draw");else v=once(v,"recover")}else throw Error(op+JSON.stringify(q.missing))}throw Error("buy loop")};
const diff=(a,b)=>Object.fromEntries(Object.keys(a).map(k=>[k,b[k]-a[k]]));
const metric=(start,v)=>({seconds:(v.now-start.now)/1000,births:v.stats.births-start.stats.births,refiners:(v.assemblyKinds.refiner??0)-(start.assemblyKinds.refiner??0),queued:api.queued(v),delegated:api.delegated(v),stock:{...v.stock},produced:diff(start.stats.produced,v.stats.produced),spent:diff(start.stats.spent,v.stats.spent),lost:diff(start.stats.lost,v.stats.lost),charged:api.chamberStatus(v).completed-api.chamberStatus(start).completed,failed:v.stats.failed-start.stats.failed,interrupted:v.stats.interrupted-start.stats.interrupted});
const audit=v=>{for(const k of Object.keys(v.stock))if(v.stock[k]!==v.stats.produced[k]-v.stats.spent[k]-v.stats.lost[k])throw Error("stock "+k);if(api.population(v)!==v.stats.births-v.stats.sacrificed)throw Error("population");if(JSON.stringify(api.load(api.save(v)))!==JSON.stringify(v))throw Error("replay")};



const freeze=v=>req(v,{type:"suspendMask",id:"screen",tag:"all",value:true}),band=(v,k,r,low,high)=>req(v,{type:"productionPolicy",kind:k,output:{resource:r,low,high},inputs:{}});
function originFor(method){let v=wait(freeze(containmentTrainedRoute(api,{method})),120000);if(!v.discoveries.lattice)v=buy(v,"lattice");// Provision through paid neutral storage, not Thermal-only concentration.
 v=buy(v,"crypt");const low=v.stock.material,high=low+20;if(high>api.storageCaps(v).material)throw Error("Insufficient paid material headroom");v=band(v,"refiner","material",low,high);v=req(v,{type:"priority",actor:"assembler",value:2});v=req(v,{type:"beginIndustrial",profile:"provision"});v=req(v,{type:"demand",kind:"refiner",count:24});v=req(v,{type:"suspendMask",id:"screen",value:false});v=api.advanceTo(v,api.industrialStatus(v).active.end);if(!api.industrialStatus(v).last.success)throw Error("provision not earned: "+JSON.stringify(api.industrialStatus(v).last.windows.map(w=>w.facts.filter(x=>!x.met))));v=freeze(v);v=req(v,{type:"cancelDemand",kind:"refiner"});v=band(v,"refiner","material",12,36);return v}
const args=process.argv.slice(2),roundLimit=args.length?Number(args[0]):1,stationControl=args[1]==="--station-control";
if(args.length>(stationControl?2:1)||!Number.isSafeInteger(roundLimit)||roundLimit<1||roundLimit>10)throw Error("Usage: node prototype/reservoir-construction-benchmark.mjs [rounds: 1–10] [--station-control]");
const rows=[];
for(const method of ["Thermal","Binding","Runic"]){
 const origin=originFor(method);audit(origin);
 for(const mode of stationControl?["delegated-neutral-staffed","delegated-native-staffed"]:["manual","delegated-base","delegated-native"]){
  let v=origin;
  if(mode==="delegated-native"||mode==="delegated-native-staffed"){
   v=buy(v,"developAssembly");
   if(method==="Binding"&&!stationControl){v=buy(v,"createAssembler");v=buy(v,"createAssembler")}
   if(method==="Runic")v=req(v,{type:"patientReplication",enabled:true});
  }
  let staffing=null;
  if(stationControl){const target=api.workerStatus(origin,"assembler").total+2;while(api.limit(v,"assembler")<target)v=buy(v,"expandWorkshop");while(api.workerStatus(v,"assembler").total<target)v=buy(v,"createAssembler");staffing={target,actual:api.workerStatus(v,"assembler").total,stations:api.limit(v,"assembler")};if(staffing.actual!==target)throw Error("Staffing control mismatch")}
  const prep=metric(origin,v),rounds=[];
  for(let round=0;round<roundLimit;round++){
  const start=v,network=v.storage.network,vault=v.storage.mana,goal=api.networkGoal(v);
  if(mode!=="manual")v=req(v,{type:"reservoirOrder",priority:"capital"});
  v=req(v,{type:"demand",kind:"refiner",count:24});
  if(round===0)v=req(v,{type:"suspendMask",id:"screen",value:false});
  let requests=0,networkAt=null,vaultAt=null,birthAt=null;
  for(let i=0;i<180;i++){
   if(v.storage.network>network&&networkAt===null)networkAt=(v.now-start.now)/1000;
   if(v.storage.mana>vault&&vaultAt===null)vaultAt=(v.now-start.now)/1000;
   if(!api.queued(v)&&!api.delegated(v)&&birthAt===null)birthAt=(v.now-start.now)/1000;
   if(networkAt!==null&&vaultAt!==null&&birthAt!==null)break;
   if(!api.lichJob(v)){
    const op=mode==="manual"&&networkAt===null?"network":vaultAt===null?"vault":null;
    if(op&&api.status(v,op).ready){v=req(v,{type:"invoke",op});requests++}
   }
   v=wait(v,2000);
  }
  if(v.storage.network>network&&networkAt===null)networkAt=(v.now-start.now)/1000;
  if(v.storage.mana>vault&&vaultAt===null)vaultAt=(v.now-start.now)/1000;
  if(!api.queued(v)&&!api.delegated(v)&&birthAt===null)birthAt=(v.now-start.now)/1000;
  audit(v);const operating=metric(start,v);if(operating.births+api.queued(v)+api.delegated(v)!==24)throw Error("birth demand ledger");
  const paid=v.events.filter(e=>e.type==="reservoirSegmentsPaid"&&e.at>start.now&&e.level===network);
  const amounts=Object.fromEntries(Object.keys(v.stock).map(k=>[k,paid.reduce((n,e)=>n+(e.cost[k]??0),0)]));
  const segments=paid.reduce((n,e)=>n+e.segments,0);if(segments+start.storage.project!==(networkAt===null?v.storage.project:goal))throw Error("segment ledger");
  const lichPaid=v.events.filter(e=>e.type==="completed"&&e.actor==="lich"&&e.at>start.now),lichStarts=v.events.filter(e=>e.type==="started"&&e.actor==="lich"&&e.at>=start.now);
  const lichBusy=lichStarts.reduce((n,e)=>n+Math.max(0,Math.min(e.due,v.now)-e.at),0)/1000;
  rounds.push({operating,total:metric(origin,v),networkAt,vaultAt,birthAt,requests,lichBusy,lichPaid:lichPaid.length,segments,delegatedSegments:paid.filter(e=>e.actor!=="lich").reduce((n,e)=>n+e.segments,0),reservoirCost:amounts,capacity:api.storageCaps(v),order:api.reservoirStatus(v).last??api.reservoirStatus(v).active,retained:v.activeTraits});
  if(networkAt===null||vaultAt===null||birthAt===null)break;
  }
  const first=rounds[0];rows.push({method,mode,originSeconds:origin.now/1000,originPopulation:api.population(origin),originStock:{...origin.stock},originCapacity:api.storageCaps(origin),prep,...(staffing?{staffing}:{}),...first,...(roundLimit>1?{rounds,completedRounds:rounds.filter(x=>x.networkAt!==null&&x.vaultAt!==null&&x.birthAt!==null).length,cumulative:metric(origin,v)}:{})});
 }
}
const result={schema:stationControl?"reservoir-construction-station-control-1":roundLimit===1?"reservoir-construction-2":"reservoir-construction-repeat-1",...(stationControl?{stationControl:"Both modes add two actually paid assemblers to the same family origin. Neutral workshop expansions supply any missing capacity; native mode also buys retained Assembly development and enables Runic patient replication. No gifted resources."}:{}),...(roundLimit>1?{requestedRounds:roundLimit,repeatPolicy:"Continuous follow-up from actual terminal state, no additional preparatory upgrades; stop at first incomplete workload."}:{}),description:"Actual earned pure Foundry origins with one paid neutral crypt and material headroom for industrial provisioning, matched within each family (not equal opening histories); simultaneous 24 delegated refiner births, one real reservoir and one paid vault. Manual lich network priority vs ordinary delegation vs native investment (Thermal/Binding/Runic retained Assembly development, two paid extra Binding assemblers, Runic patient policy). 360s maximum operation, 2s controller. Actual paid preparation, costs, progress, loss, intervention, replay and conservation.",rows};console.log(JSON.stringify(result,null,2));

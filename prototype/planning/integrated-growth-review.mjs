import {assemblyOpening as api} from "../assembly-opening.mjs";
import {assemblyRoute} from "../assembly-fixtures.mjs";
// Native integrated growth review: actual paid work, no injected inventory.
// Fixed comparable workloads with a neutral and architecture-informed policy.
export function review(api,route,sequence,policy="neutral",roundLimit=5){
 let v=route(api,{sequence}),start=v.now;
 const req=r=>v=api.submit(v,r),wait=t=>v=api.advanceTo(v,v.now+t);
 req({type:"default",op:null});req({type:"stop"});
 const initial={stock:{...v.stock},population:api.population(v),stats:JSON.parse(JSON.stringify(v.stats)),events:v.events.length};
 const rounds=[];let blocked=null;
 const perform=(op,deadline)=>{while(v.now<deadline&&!api.status(v,op).ready)wait(Math.min(4000,deadline-v.now));if(!api.status(v,op).ready)return false;const n=v.civilization.counts[op]??0;req({type:"invoke",op});const j=api.lichJob(v);if(j?.op!==op)return false;v=api.advanceTo(v,j.due);return (v.civilization.counts[op]??0)>n};
 for(let i=0;i<roundLimit;i++){
 const at=v.now,deadline=at+300000,pop=api.population(v);
 const a=api.workerStatus(v,"assembler").total,channels=api.workerStatus(v,"channeler").total;
 // Add one assembler and one channeler each round; paid stations when needed.
 if(api.limit(v,"assembler")<=a&&!perform("expandWorkshop",deadline)){blocked="workshop";break}
 if(api.limit(v,"channeler")<=channels&&!perform("expandConduit",deadline)){blocked="conduit";break}
 if(policy==="informed"){
 const method=sequence[2],kind=method==="Thermal"?"channeler":method==="Runic"?"assembler":null,op=method==="Thermal"?"empower":"advance";
 if(kind&&i<3){req({type:"modifyTarget",op,kind});if(api.status(v,op).ready)perform(op,deadline)}
 }
 for(const [kind,count] of [["assembler",1],["channeler",1],["collector",8],["refiner",4]])req({type:"demand",kind,count});
 while(v.now<deadline&&(api.queued(v)||api.delegated(v)))wait(Math.min(4000,deadline-v.now));
 const complete=!api.queued(v)&&!api.delegated(v);
 rounds.push({round:i+1,complete,seconds:(v.now-at)/1000,population:api.population(v),births:api.population(v)-pop,stock:{...v.stock},queued:api.queued(v),delegated:api.delegated(v)});
 if(!complete){blocked="demand";break}
 }
 const delta=Object.fromEntries(Object.keys(v.stock).map(k=>[k,{produced:v.stats.produced[k]-initial.stats.produced[k],spent:v.stats.spent[k]-initial.stats.spent[k],net:v.stock[k]-initial.stock[k]}]));
 const manual=v.events.slice(initial.events).filter(e=>e.type==="completed"&&e.actor==="lich"&&["draw","recover","refine"].includes(e.op)).reduce((n,e)=>n+e.count,0);
 return {sequence,policy,complete:rounds.length===roundLimit&&rounds.every(x=>x.complete),blocked,seconds:(v.now-start)/1000,initialPopulation:initial.population,finalPopulation:api.population(v),initialStock:initial.stock,finalStock:v.stock,rounds,delta,manual,failed:v.stats.failed-initial.stats.failed,replay:JSON.stringify(v)===JSON.stringify(api.load(api.save(v)))};
}

if(typeof process!=="undefined"){const rows=[];for(const seq of [["Thermal","Thermal","Thermal"],["Binding","Binding","Binding"],["Runic","Runic","Runic"],["Runic","Thermal","Thermal"],["Runic","Thermal","Binding"],["Thermal","Binding","Runic"]])for(const p of ["neutral","informed"]){try{rows.push(review(api,assemblyRoute,seq,p))}catch(e){rows.push({sequence:seq,policy:p,error:e.message})}}console.log(JSON.stringify(rows,null,2))}

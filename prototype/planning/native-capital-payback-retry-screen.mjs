import {capitalOpening as api} from "../capital-opening.mjs";
import {assemblyRoute} from "../assembly-fixtures.mjs";
// Identical initial native state within each pair; explicit investment, no lich-generated resources.
export function compareCapital(initial,develop){
 let v=api.load(api.save(initial));const start=v.now,req=r=>v=api.submit(v,r),wait=t=>v=api.advanceTo(v,v.now+t);
 req({type:"default",op:null});req({type:"stop"});
 const before={population:api.population(v),stock:{...v.stock},events:v.events.length,failed:v.stats.failed,spent:{...v.stats.spent},produced:{...v.stats.produced}};
 const run=(op,deadline)=>{while(v.now<deadline){while(v.now<deadline&&!api.status(v,op).ready)wait(Math.min(4000,deadline-v.now));if(v.now>=deadline||!api.status(v,op).ready)return false;const n=v.civilization.counts[op]??0;req({type:"invoke",op});const j=api.lichJob(v);if(j?.op!==op)return false;v=api.advanceTo(v,j.due);if((v.civilization.counts[op]??0)>n)return true;}return false};
 const installations=[];let blocked=null;
 if(develop)for(const op of ["developTransmutation","developConduction","developAssembly"]){const q=api.status(v,op);if(!run(op,v.now+180000)){blocked=op;break}installations.push({op,cost:q.cost,at:(v.now-start)/1000})}
 const rounds=[];
 if(!blocked)for(let i=0;i<12;i++){
 const at=v.now,deadline=at+300000,p=api.population(v);
 if(api.workerStatus(v,"assembler").total>=api.limit(v,"assembler")&&!run("expandWorkshop",deadline)){blocked="workshop";break}
 if(api.workerStatus(v,"channeler").total>=api.limit(v,"channeler")&&!run("expandConduit",deadline)){blocked="conduit";break}
 for(const [kind,count] of [["assembler",1],["channeler",1],["collector",8],["refiner",4]])req({type:"demand",kind,count});
 while(v.now<deadline&&(api.queued(v)||api.delegated(v)))wait(Math.min(4000,deadline-v.now));
 const completed=!api.queued(v)&&!api.delegated(v);
 if(!completed){blocked="construction";break}
 // End each round with a common reserve standard, not only a burst of births.
 const caps=api.storageCaps(v),adequate=()=>["mana","remains","material"].every(k=>v.stock[k]>=Math.floor(caps[k]*.75));
 while(v.now<deadline&&!adequate())wait(Math.min(4000,deadline-v.now));
 rounds.push({round:i+1,seconds:(v.now-at)/1000,births:api.population(v)-p,stock:{...v.stock},restoredReserve:adequate()});
 if(!adequate()){blocked="reserve";break}
 }
 const manual=v.events.slice(before.events).filter(e=>e.type==="completed"&&e.actor==="lich"&&["draw","recover","refine"].includes(e.op)).reduce((n,e)=>n+e.count,0);
 const spending=Object.fromEntries(Object.keys(v.stock).map(k=>[k,v.stats.spent[k]-before.spent[k]])),production=Object.fromEntries(Object.keys(v.stock).map(k=>[k,v.stats.produced[k]-before.produced[k]]));
 return {blocker:blocked?api.status(v,blocked==="conduit"?"expandConduit":blocked==="workshop"?"expandWorkshop":blocked):null,failedEvents:v.events.slice(before.events).filter(e=>e.type==="failed"&&e.actor==="lich"),develop,complete:!blocked&&rounds.length===12,blocked,seconds:(v.now-start)/1000,installations,rounds,initialStock:before.stock,finalStock:{...v.stock},births:api.population(v)-before.population,spending,production,manual,failed:v.stats.failed-before.failed,replay:JSON.stringify(v)===JSON.stringify(api.load(api.save(v)))};
}
export function screen(filter=process.argv[2]){const rows=[];for(const sequence of [["Thermal","Thermal","Thermal"],["Binding","Binding","Binding"],["Runic","Runic","Runic"],["Runic","Thermal","Thermal"],["Runic","Thermal","Binding"],["Thermal","Binding","Runic"]]){if(filter&&sequence.map(m=>m[0]).join("")!==filter)continue;const v=assemblyRoute(api,{sequence});for(const develop of [false,true]){try{rows.push({sequence,...compareCapital(v,develop)})}catch(e){rows.push({sequence,develop,error:e.message})}}}return rows}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("native-capital-payback-retry-screen.mjs"))console.log(JSON.stringify(screen(),null,2));

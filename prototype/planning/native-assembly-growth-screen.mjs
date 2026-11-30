import {assemblyOpening as api} from "../assembly-opening.mjs";
import {assemblyRoute} from "../assembly-fixtures.mjs";
// Fixed policy for comparing paid endogenous growth; not optimal routes.
export function growth(sequence){
 let v=assemblyRoute(api,{sequence}),start=v.now;const req=r=>v=api.submit(v,r),wait=t=>v=api.advanceTo(v,v.now+t);
 req({type:"default",op:null});req({type:"stop"});const initial={stock:{...v.stock},population:api.population(v),stats:JSON.parse(JSON.stringify(v.stats)),events:v.events.length},rounds=[];
 const perform=(op,deadline)=>{while(v.now<deadline&&!api.status(v,op).ready)wait(Math.min(4000,deadline-v.now));if(!api.status(v,op).ready)return false;req({type:"invoke",op});const j=api.lichJob(v);if(j?.op!==op)return false;v=api.advanceTo(v,j.due);return true};
 for(let i=0;i<3;i++){
 const at=v.now,deadline=at+240000,pop=api.population(v),a=api.workerStatus(v,"assembler").total;
 // Reinvest actual output into extra construction capacity at the start of each round.
 if(api.limit(v,"assembler")<=a&&!perform("expandWorkshop",deadline)){rounds.push({round:i+1,complete:false,reason:"capacity investment",elapsed:(v.now-at)/1000});break}
 req({type:"demand",kind:"assembler",count:1});
 req({type:"demand",kind:"collector",count:6});req({type:"demand",kind:"refiner",count:3});
 while(v.now<deadline&&(api.queued(v)||api.delegated(v)))wait(Math.min(4000,deadline-v.now));
 const complete=!api.queued(v)&&!api.delegated(v);
 rounds.push({round:i+1,complete,seconds:(v.now-at)/1000,population:api.population(v),births:api.population(v)-pop,assemblers:api.workerStatus(v,"assembler").total,stock:{...v.stock},queued:api.queued(v),delegated:api.delegated(v)});
 if(!complete)break;
 }
 const replay=JSON.stringify(v)===JSON.stringify(api.load(api.save(v)));
 const delta=Object.fromEntries(Object.keys(v.stock).map(k=>[k,{produced:v.stats.produced[k]-initial.stats.produced[k],spent:v.stats.spent[k]-initial.stats.spent[k]}]));
 return {sequence,complete:rounds.length===3&&rounds.every(r=>r.complete),seconds:(v.now-start)/1000,initialPopulation:initial.population,initialStock:initial.stock,finalPopulation:api.population(v),finalStock:{...v.stock},rounds,delta,manualIncome:Object.fromEntries(["draw","recover","refine"].map(op=>[op,v.events.slice(initial.events).filter(e=>e.type==="completed"&&e.actor==="lich"&&e.op===op).reduce((n,e)=>n+e.count,0)])),replay};
}
export function screen(){const rows=[];for(const a of ["Thermal","Binding","Runic"])for(const b of ["Thermal","Binding","Runic"])for(const c of ["Thermal","Binding","Runic"]){if(b==="Binding"&&c==="Thermal")continue;try{rows.push(growth([a,b,c]))}catch(e){rows.push({sequence:[a,b,c],error:e.message})}}return rows}
if(typeof process!=="undefined")console.log(JSON.stringify(screen(),null,2));

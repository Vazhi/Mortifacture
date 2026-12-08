import {revisedFurnace,revisedRelease} from "./thermal-opening-polish-law.mjs";
import {developmentLevel} from "./thermal-opening-development.mjs";
import {job,openingCopy,openingNat,openingNeed,workerPaused} from "./thermal-opening-state.mjs";

// Furnace capital has no machine identity: sparse vacant levels plus actual worker entitlements.
export function furnaceWorkers(v){return v.workers.filter(w=>w.kind==="stoker"&&openingNat(w.furnaceLevel))}
export function furnaceVacant(v){return Object.values(v.furnaceVacancies).reduce((n,c)=>n+c,0)}
export function furnaceCount(v){return furnaceVacant(v)+furnaceWorkers(v).reduce((n,w)=>n+w.count,0)}
export function changeFurnaceVacancy(v,level,delta){
 const n=(v.furnaceVacancies[level]??0)+delta;
 openingNeed(openingNat(level)&&openingNat(n),"Invalid furnace vacancy");
 if(n)v.furnaceVacancies[level]=n;
 else delete v.furnaceVacancies[level];
}

function furnaceCapacity(v,level){return 96*2**(developmentLevel(v,"imprintRefine")+level)}
function furnaceTiers(v){
 const tiers=new Map();
 function row(level){
  if(!tiers.has(level))tiers.set(level,{level,installed:0,staffed:0,vacant:0,capacity:furnaceCapacity(v,level)});
  return tiers.get(level);
 }
 for(const [level,count] of Object.entries(v.furnaceVacancies)){
  const tier=row(Number(level));
  tier.vacant+=count;
  tier.installed+=count;
 }
 for(const worker of furnaceWorkers(v)){
  const tier=row(worker.furnaceLevel);
  tier.staffed+=worker.count;
  tier.installed+=worker.count;
 }
 return [...tiers.values()].sort((a,b)=>a.level-b.level);
}
export function highestFurnaceVacancy(v){return furnaceTiers(v).filter(t=>t.vacant>0).at(-1)?.level}
export function furnaceDevelopment(v,tier=null){
 const tiers=furnaceTiers(v),level=tier??tiers[0]?.level,selected=tiers.find(t=>t.level===level);
 if(!selected)return null;
 const worker=furnaceWorkers(v).filter(w=>w.furnaceLevel===level).sort((a,b)=>a.firstMember-b.firstMember)[0];
 const active=worker?job(v,worker.id):null;
 const capacity=selected.capacity,nextCapacity=capacity*2;
 const cost={mana:180*3**level,remains:80*3**level,material:144*3**level},duration=8000+4000*level;
 const consequence=worker?(active?.actor==="lich"?"occupied":active?.op==="stoke"?"working":workerPaused(v,worker)?"suspended":"staffed"):"vacant";
 return {level,member:worker?.firstMember??null,consequence,capacity,nextCapacity,cost,duration,
  supported:openingNat(capacity)&&openingNat(nextCapacity)&&Object.values(cost).every(openingNat)&&openingNat(duration)};
}
export function furnaceRecipientValid(v,q){return !!q&&(q.member===null?(v.furnaceVacancies[q.level]??0)>0:furnaceWorkers(v).some(w=>w.firstMember===q.member&&w.furnaceLevel===q.level&&w.count===1))}

// Quote against the engine's live inventory/claims rules, or a dispatch-pass budget.
// Admission, charge claims, paid settlement and recipient changes remain engine operations.
export function createFurnaceQuotes({uncommitted,proofRoute}){
 function furnaceQuote(v,w,scratch=null){
  if(!openingNat(w.furnaceLevel))return {cost:{},out:{},duration:4000,missing:"No staffed furnace"};
  const f=v.furnacePolicy,cap=furnaceCapacity(v,w.furnaceLevel),a=scratch??uncommitted(v),power=Math.max(0,w.power-w.generation),maxMana=power?96*Math.floor(a.mana/power):cap;
  const B=Math.max(0,Math.min(cap,f.target??cap,a.material-f.retention,maxMana));
  if(!openingNat(cap)||!openingNat(B)||!B)return {cost:{},out:{},duration:4000,missing:"Furnace feed unavailable or unsupported",capacity:cap};
  const q=revisedFurnace(cap,w.power,w.generation,w.mastery,B),desired=f.charge,active=job(v,w.id),quoteView=active?.op==="stoke"?{...v,jobs:v.jobs.filter(j=>j!==active)}:v;
  let C=desired,route=proofRoute(quoteView,[],C,"installed",scratch?.crystal??Infinity);
  if(!route&&C>0&&f.fallback){C=0;route=proofRoute(quoteView,[],0,"installed")}
  if(!route)return {...q,missing:"Configured furnace charge or lane unavailable",capacity:cap};
  return {...q,cost:{...q.cost,crystal:C},duration:2000+revisedRelease(C,2000),route,capacity:cap,level:w.furnaceLevel,retention:f.retention,desiredCharge:desired};
 }
 function furnaceStatus(v){
  const tiers=furnaceTiers(v),installed=furnaceCount(v);
  const workers=furnaceWorkers(v).map(w=>{
   const j=job(v,w.id);
   return {member:w.firstMember,workerId:w.id,level:w.furnaceLevel,power:w.power,
    generation:w.generation,mastery:w.mastery,capacity:furnaceCapacity(v,w.furnaceLevel),
    quote:furnaceQuote(v,w),job:j?.op==="stoke"?openingCopy(j):null,
    occupation:j?.actor==="lich"?j.op:null,suspended:workerPaused(v,w)};
  });
  return {installed,staffed:workers.length,vacant:furnaceVacant(v),
   working:workers.filter(w=>w.job).length,occupied:workers.filter(w=>w.occupation).length,
   suspended:workers.filter(w=>w.suspended).length,
   average:installed?tiers.reduce((n,t)=>n+t.level*t.installed,0)/installed:null,
   capacity:tiers.reduce((n,t)=>n+t.capacity*t.installed,0),tiers,policy:openingCopy(v.furnacePolicy),
   workers,highestVacancy:highestFurnaceVacancy(v)??null,development:furnaceDevelopment(v)};
 }
 return {furnaceQuote,furnaceStatus};
}

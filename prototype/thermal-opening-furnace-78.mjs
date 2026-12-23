import {revisedFurnace,revisedRelease} from "./thermal-opening-polish-law.mjs";
import {chooseReleaseRoute,claimedChamberCharge} from "./thermal-opening-release-77.mjs";
import {developmentLevel} from "./thermal-opening-development.mjs";
import {job,openingCopy,openingNat,openingNeed,workerPaused} from "./thermal-opening-state.mjs";

// Furnace capital has no machine identity: sparse vacant levels plus actual worker entitlements.
/** Finds stokers with a valid nonnegative furnace level. */
export function furnaceWorkers(v){return v.workers.filter(w=>w.kind==="stoker"&&openingNat(w.furnaceLevel))}
/** Sums vacant furnace entitlements across levels. */
export function furnaceVacant(v){return Object.values(v.furnaceVacancies).reduce((n,c)=>n+c,0)}
/** Counts vacant entitlements plus staffed worker counts. */
export function furnaceCount(v){return furnaceVacant(v)+furnaceWorkers(v).reduce((n,w)=>n+w.count,0)}
/** Mutates the sparse vacancy ledger, validating the resulting count and removing zero entries. */
export function changeFurnaceVacancy(v,level,delta){
 const n=(v.furnaceVacancies[level]??0)+delta;
 openingNeed(openingNat(level)&&openingNat(n),"Invalid furnace vacancy");
 if(n)v.furnaceVacancies[level]=n;
 else delete v.furnaceVacancies[level];
}

/** Capacity per entitlement: 96 times 2 raised to native refinement development plus furnace level. */
function furnaceCapacity(v,level){return 96*2**(developmentLevel(v,"imprintRefine")+level)}
/** Aggregates staffed and vacant entitlements by level, sorted ascending. */
function furnaceTiers(v){
 const tiers=new Map();
 // Lazily initialize the aggregate for a furnace level.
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
/** Returns the highest vacant level, or undefined when none exists. */
export function highestFurnaceVacancy(v){return furnaceTiers(v).filter(t=>t.vacant>0).at(-1)?.level}
/** Quotes development for the requested tier (lowest by default), preferring the earliest staffed member over a vacancy. Reports occupation consequences and numeric support, not admission. */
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
/** Checks that the quoted vacant entitlement or individual staffed member still exists at the quoted level. */
export function furnaceRecipientValid(v,q){return !!q&&(q.member===null?(v.furnaceVacancies[q.level]??0)>0:furnaceWorkers(v).some(w=>w.firstMember===q.member&&w.furnaceLevel===q.level&&w.count===1))}

/** Creates the default uncharged policy with no target limit or retention floor. */
export const ordinaryFurnacePolicy = () => ({target:null,retention:0,charge:0,fallback:true});

/** Checks request key count, target, retention, charge limit and required fallback flag. */
export function furnacePolicyValid(request,maximum){
 return Object.keys(request).length===5&&(request.target===null||openingNat(request.target))
  &&openingNat(request.retention)&&openingNat(request.charge)&&request.charge<=maximum&&request.fallback===true;
}

// The engine supplies the same worker budget used by admission and checks
// authoritative job constraints. This module owns the requested/actual mode.
/** Creates furnace read models using engine-supplied budget, chamber and admission queries. */
export function createFurnaceQuotes({uncommitted,releaseChamber,checkAdmission}){
 /** Quotes a funded dose within capacity, target and retention limits; reports blocked requirements or actual ordinary/charged terms. */
 function furnaceQuote(v,w,budget=uncommitted(v)){
  const f=v.furnacePolicy,desiredCharge=f.charge;
  const blocked=(reason,missing,capacity)=>({cost:{},out:{},duration:4000,desiredCharge,capacity,reason,missing});
  if(!openingNat(w.furnaceLevel)||v.activeTraits.imprintChannel!=="Thermal")
   return blocked("entitlement","Requires a staffed furnace and retained Thermal Conduction.");
  const capacity=furnaceCapacity(v,w.furnaceLevel),feed=budget.material-f.retention;
  const dose=Math.min(capacity,f.target??capacity,feed);
  if(!openingNat(capacity))return blocked("range","Furnace capacity exceeds the supported range.",capacity);
  if(f.target===0)return blocked("dose","Set a positive material dose in Advanced settings.",capacity);
  if(dose<=0)return blocked("feed",f.retention?"Supply material above the fleet retention setting.":"Supply material to the furnace.",capacity);
  const unitMana=Math.max(0,w.power-w.generation);
  // Cap material dose by affordable 96-unit upkeep batches when excess power costs mana.
  const affordableDose=unitMana?Math.min(dose,96*Math.floor(budget.mana/unitMana)):dose;
  if(!affordableDose)return blocked("ordinary-funding","Supply "+(unitMana-budget.mana)+" more mana for Stoker upkeep.",capacity);
  let batch;
  try{batch=revisedFurnace(capacity,w.power,w.generation,w.mastery,affordableDose)}
  catch(e){if(e.message!=="Thermal quote exceeds supported integer range")throw e;
   return blocked("range","Stoking terms exceed the supported range.",capacity);}
  const chamber=releaseChamber(v,budget.crystal);
  // Preserve desired charge separately from actual charge and resulting release duration.
  const terms=(charge,route,reason=null,shortfall=0)=>({...batch,cost:{...batch.cost,crystal:charge},
   duration:2000+revisedRelease(charge,2000),route,capacity,level:w.furnaceLevel,retention:f.retention,desiredCharge,
   mode:charge>0?"charged":"ordinary",reason,shortfall});
  const ordinary=()=>chooseReleaseRoute(0,"none",chamber,v.jobs);
  // Delegate authoritative admission constraints to the engine.
  const checked=(candidate,ignoreCrystalShortage=false)=>{
   const missing=checkAdmission(v,w,candidate,ignoreCrystalShortage);
   return missing.length?blocked("admission",missing.join(" · "),capacity):candidate;
  };
  if(!desiredCharge)return checked(terms(0,ordinary()));
  if(chamber.installation===null)return blocked("installation","Install a pressure chamber to run charged batches.",capacity);
  if(desiredCharge>chamber.maximum)return blocked("charge-capacity","Lower the charge or expand compression capacity.",capacity);

  // Probe with the funding cap lifted. The shared route law still enforces
  // installation, lane occupancy and unclaimed assigned backing.
  const route=chooseReleaseRoute(desiredCharge,"installed",{...chamber,general:Infinity},v.jobs);
  if(!route)return blocked("lane","All pressure chamber lanes are occupied. Wait for a lane or expand the chamber.",capacity);
  const charged=terms(desiredCharge,route);
  // Ordinary fallback is allowed only for crystal shortage after other charged admission checks pass.
  const shortfall=route.general-chamber.general;
  if(shortfall<=0)return checked(charged);
  const otherwiseLawful=checked(charged,true);
  if(otherwiseLawful.missing)return otherwiseLawful;
  return checked(terms(0,ordinary(),"crystal-shortage",shortfall));
 }
 /** Builds fleet and worker read models, including funding, tiers, copied active jobs and development terms. */
 function furnaceStatus(v){
  const tiers=furnaceTiers(v),installed=furnaceCount(v),budget=uncommitted(v);
  const chamber=releaseChamber(v,budget.crystal);
  const workers=furnaceWorkers(v).map(w=>{
   const j=job(v,w.id);
   return {member:w.firstMember,workerId:w.id,level:w.furnaceLevel,power:w.power,
    generation:w.generation,mastery:w.mastery,capacity:furnaceCapacity(v,w.furnaceLevel),
    quote:furnaceQuote(v,w,budget),job:j?.op==="stoke"?openingCopy(j):null,
    occupation:j?.actor==="lich"?j.op:null,suspended:workerPaused(v,w)};
  });
  return {funding:{assigned:Math.max(0,chamber.stored-claimedChamberCharge(v.jobs)),general:chamber.general},
   installed,staffed:workers.length,vacant:furnaceVacant(v),
   working:workers.filter(w=>w.job).length,occupied:workers.filter(w=>w.occupation).length,
   suspended:workers.filter(w=>w.suspended).length,
   average:installed?tiers.reduce((n,t)=>n+t.level*t.installed,0)/installed:null,
   capacity:tiers.reduce((n,t)=>n+t.capacity*t.installed,0),tiers,policy:openingCopy(v.furnacePolicy),
   workers,highestVacancy:highestFurnaceVacancy(v)??null,development:furnaceDevelopment(v)};
 }
 return {furnaceQuote,furnaceStatus};
}

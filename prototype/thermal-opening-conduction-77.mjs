import {revisedReceiver} from "./thermal-opening-polish-law.mjs";
import {retainedAsset} from "./thermal-opening-development.mjs";
import {job,openingCopy,openingNat,openingNeed,worker,workerPaused} from "./thermal-opening-state.mjs";

import {completionLocked} from "./thermal-opening-state-77.mjs";

/** Returns the retained imprint-refining asset only if its method is Thermal; otherwise returns null. */
export function pilotSource(v){const a=retainedAsset(v,"imprintRefine");return a?.method==="Thermal"?a:null}

// Query the shared stock, worker and release-lane authorities. A quote holds
// no resources or actors. The engine validates its signature before admission.
/** Creates quote and request-validation helpers using injected stock, production, station, route, duration and trait authorities. */
export function createConductionQuotes({available,production,stationAllowance,proofRoute,refineDuration,conductionTrait}){
 /** Allows refiners with positive station allowance and no completion lock; an existing job must belong to this worker and be refining. Pause filtering is separate. */
 function proofEligible(v,w){const j=job(v,w.id);return w.kind==="refiner"&&stationAllowance(v,w)>0&&!completionLocked(v,w.id)&&(!j||j.actor===w.id&&j.op==="refine")}
 /** Builds a non-reserving quote for selected cohort counts and crystal charge. Base cost is two mana and two material plus the charge; feed costs and yields scale by participant count. */
 function revisedProofQuote(v,parts,C=0,choice){
  openingNeed(openingNat(C)&&[undefined,"none","manual","installed"].includes(choice),"Invalid crystal charge or route");const cost={mana:2,remains:0,material:2,crystal:C};
  const feed=parts.map(x=>{const w=worker(v,x.id),p=production(w,v);const f={id:w.id,member:w.firstMember,count:x.count,power:w.power,generation:w.generation,mastery:w.mastery,material:p.out.material*x.count,duration:p.duration??refineDuration(),cost:{mana:(p.cost.mana??0)*x.count,remains:(p.cost.remains??0)*x.count}};cost.mana+=f.cost.mana;cost.remains+=f.cost.remains;return f});
  // Feed runs in parallel: Y sums material, P is the longest feed duration (4000 if empty), and total time adds receiver release. Receiver energy is 4*Y.
  const Y=feed.reduce((n,f)=>n+f.material,0),P=feed.length?Math.max(...feed.map(f=>f.duration)):4000,receiver=revisedReceiver(Y,C),route=proofRoute(v,parts,C,choice),duration=P+receiver.release;
  openingNeed(Object.values(cost).every(openingNat)&&openingNat(duration),"Unsupported experiment quote");
  // Readiness combines source/trait eligibility, participant selection, route availability and available stock. Crystal availability is delegated to the route authority.
  const missing=[];if(!pilotSource(v)||v.activeTraits.imprintChannel)missing.push("Conduction unavailable");if(!parts.length)missing.push("Choose an eligible refiner");if(!route)missing.push("Crystal charge or release lane unavailable");
  const av=available(v);for(const k of ["mana","remains","material"])if(cost[k]>av[k])missing.push("Need "+(cost[k]-av[k])+" more "+k);
  // The serialized signature binds the source, participants, feed, costs, duration, receiver and route for later admission validation.
  const asset=pilotSource(v)?.id??null,signature=JSON.stringify({asset,parts,feed,cost,duration,receiver,route});
  return {cost,out:{},birth:null,ids:parts.map(x=>x.id),parts,participantCount:parts.reduce((n,x)=>n+x.count,0),method:"Thermal",trait:conductionTrait(),power:feed[0]?.power??0,gen:Math.max(0,...feed.map(x=>x.generation)),integrated:true,qualified:receiver.qualified,metric:receiver.delivered+"/384 mana in first second",duration,required:1,coordination:null,feed,upstreamAsset:asset,netMana:-cost.mana,internallyRefined:Y,reaction:{grossMana:receiver.energy,feedDuration:P,duration:receiver.release,charge:C},receiver:{...receiver,sourceAsset:asset,stockCost:openingCopy(cost)},route,signature,missing,ready:!missing.length};
 }
 /** Validates the request shape and current cohort identity, rejects duplicate or unavailable targets, and recomputes the quote from current state. */
 function revisedTrialPlan(v,r){
  openingNeed(r.type==="invokeTrial"&&r.op==="trialConductionThermal"&&Array.isArray(r.targets)&&openingNat(r.intensity??0)&&Object.keys(r).every(k=>["type","op","targets","intensity","route","signature"].includes(k)),"Invalid Conduction request");
  const seen=new Set();for(const x of r.targets){const w=worker(v,x.id);openingNeed(w&&proofEligible(v,w)&&!seen.has(w.id)&&x.firstMember===w.firstMember&&x.cohortCount===w.count&&openingNat(x.count)&&x.count>0&&x.count<=stationAllowance(v,w),"Stale or unavailable participant interval");seen.add(w.id)}
  return revisedProofQuote(v,r.targets,r.intensity??0,r.route);
 }
 /** Greedily proposes affordable participants toward the receiver's minimum material target; returns the selected quote, funded yield and total eligible yield. */
 function conductionDraft(v,C=0,mode="auto",choice){
  // Deterministic priority: highest material output, then shortest duration, lowest mana cost, lowest remains cost and earliest first member.
  const ranked=v.workers.filter(w=>proofEligible(v,w)&&!workerPaused(v,w)).map(w=>({w,p:production(w,v)})).sort((a,b)=>b.p.out.material-a.p.out.material||(a.p.duration??4000)-(b.p.duration??4000)||(a.p.cost.mana??0)-(b.p.cost.mana??0)||(a.p.cost.remains??0)-(b.p.cost.remains??0)||a.w.firstMember-b.w.firstMember);
  const a=available(v),budget={mana:a.mana-2,remains:a.remains},target=revisedReceiver(0,C).minimumY,parts=[];let Y=0;
  // Reserve the base quote costs in the calculation only. Each count is bounded by station capacity, remaining mana/remains and the ceiling of the remaining target divided by per-participant yield.
  if(a.material>=2&&budget.mana>=0)for(const {w,p} of ranked){const m=p.cost.mana??0,h=p.cost.remains??0,y=p.out.material;let n=Math.min(stationAllowance(v,w),m?Math.floor(budget.mana/m):Infinity,h?Math.floor(budget.remains/h):Infinity,Math.ceil(Math.max(0,target-Y)/y));if(n<1)continue;parts.push({id:w.id,firstMember:w.firstMember,cohortCount:w.count,count:n});Y+=n*y;budget.mana-=m*n;budget.remains-=h*n;if(Y>=target)break}
  // Bank mode retains the funded selection even below target; other modes fall back to one participant from the first funded cohort when the target is unmet.
  const chosen=mode==="bank"||Y>=target?parts:parts.length?[{...parts[0],count:1}]:[];
  return {targets:chosen,quote:revisedProofQuote(v,chosen,C,choice),fundedY:Y,eligibleY:ranked.reduce((n,{w,p})=>n+stationAllowance(v,w)*p.out.material,0)};
 }
 return {proofEligible,revisedProofQuote,revisedTrialPlan,conductionDraft};
}

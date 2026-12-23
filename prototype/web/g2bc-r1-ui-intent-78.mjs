// UI-only intent normalization. Never derives economic terms.
/** Validates and reconstructs saved UI proof intent. Rejects invalid modes, intensities, duplicate participant IDs and invalid interval counts with null; normalizes optional route fields. Does not establish gameplay eligibility. */
export function restoreG2bcProof(raw){
 if(!raw||typeof raw!=="object"||!["auto","bank","manual"].includes(raw.mode)||!Number.isSafeInteger(raw.intensity)||raw.intensity<0||!Array.isArray(raw.manual))return null;
 const ids=new Set(),manual=[];for(const t of raw.manual){if(!t||!["id","firstMember","cohortCount","count"].every(k=>Number.isSafeInteger(t[k])&&t[k]>0)||t.count>t.cohortCount||ids.has(t.id))return null;ids.add(t.id);manual.push({id:t.id,firstMember:t.firstMember,cohortCount:t.cohortCount,count:t.count})}
 const route=["none","manual","installed"].includes(raw.route)?raw.route:undefined,routeIntent=typeof raw.routeIntent==="string"?raw.routeIntent:null;
 return {mode:raw.mode,intensity:raw.intensity,manual,route,routeIntent};
}
/** Serializes route, lane, assigned/general values and optional installation identity for comparison. Returns null for absent route; does not calculate route economics. */
export function g2bcRouteIdentity(route){
 if(!route)return null;
 const identity=[route.route,route.lane??null,route.assigned,route.general];
 // Legacy installed intents lack a chamber identity and require explicit refresh.
 if(route.installation!=null)identity.push(route.installation);
 return JSON.stringify(identity);
}
/** Returns the next pressure input string for auto, max, minus or plus. Empty string represents auto or an unset draft; invalid or disallowed operations return null. Numeric steps clamp to supplied bounds. */
export function g2bcPressureDraftStep(value,min,max,step,allowAuto){
 if(step==="auto")return allowAuto?"":null;
 if(!Number.isSafeInteger(min)||!Number.isSafeInteger(max)||min>max)return null;
 if(step==="max")return String(max);if(!["minus","plus"].includes(step))return null;
 if(value==="")return String(min);const n=Number(value);if(!Number.isSafeInteger(n))return null;
 return String(Math.max(min,Math.min(max,n+(step==="plus"?1:-1))));
}

// Full interval identity, not a cohort ID that can survive splitting.
/** Compares cohort ID, first member and cohort size together; a matching ID alone does not establish interval identity. */
export function g2bcSameInterval(a,b){return a.id===b.id&&a.firstMember===b.firstMember&&a.cohortCount===b.cohortCount}
/** Adjusts selection by one for the exact worker interval, rejecting invalid deltas or counts outside zero through maximum. Replaces any old same-ID selection, omits zero counts and returns a new array. */
export function g2bcAdjustParticipant(targets,w,delta){
 if(![1,-1].includes(delta))return null;
 const exact=targets.find(t=>g2bcSameInterval(t,w)),n=(exact?.count??0)+delta;
 if(n<0||n>w.maximum)return null;
 // Explicit reselection of a changed same-ID interval starts from zero.
 const next=targets.filter(t=>t.id!==w.id).map(t=>({...t}));
 if(n)next.push({id:w.id,firstMember:w.firstMember,cohortCount:w.cohortCount,count:n});
 return next;
}

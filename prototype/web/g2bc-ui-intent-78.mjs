// UI-only intent normalization. Never derives economic terms.
export function restoreG2bcProof(raw){
 if(!raw||typeof raw!=="object"||!["auto","bank","manual"].includes(raw.mode)||!Number.isSafeInteger(raw.intensity)||raw.intensity<0||!Array.isArray(raw.manual))return null;
 const ids=new Set(),manual=[];for(const t of raw.manual){if(!t||!["id","firstMember","cohortCount","count"].every(k=>Number.isSafeInteger(t[k])&&t[k]>0)||t.count>t.cohortCount||ids.has(t.id))return null;ids.add(t.id);manual.push({id:t.id,firstMember:t.firstMember,cohortCount:t.cohortCount,count:t.count})}
 const route=["none","manual","installed"].includes(raw.route)?raw.route:undefined,routeIntent=typeof raw.routeIntent==="string"?raw.routeIntent:null;
 return {mode:raw.mode,intensity:raw.intensity,manual,route,routeIntent};
}
export function g2bcRouteIdentity(route){return route?JSON.stringify([route.route,route.lane??null,route.assigned,route.general]):null}
export function g2bcPressureDraftStep(value,min,max,step,allowAuto){
 if(step==="auto")return allowAuto?"":null;
 if(!Number.isSafeInteger(min)||!Number.isSafeInteger(max)||min>max)return null;
 if(step==="max")return String(max);if(!["minus","plus"].includes(step))return null;
 if(value==="")return String(min);const n=Number(value);if(!Number.isSafeInteger(n))return null;
 return String(Math.max(min,Math.min(max,n+(step==="plus"?1:-1))));
}

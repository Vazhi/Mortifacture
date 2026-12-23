import {MANA_SCALE} from "./mana-flow.mjs";

// Fixed read-side attribution, exact millionths, weakly keyed by engine state.
// No save, journal, event, scheduling or inventory fields.
/** Fixed resource keys tracked by the read-side observation ledger. */
export const g2dResources=Object.freeze(["mana","remains","material","crystal","compact","matrix","cinder"]);
/** Recognized attribution sources; record ignores sources outside this list. */
export const g2dSources=Object.freeze(["collect","refine","channel","stoke","harvestStructure","relay"]);
/** Classifies recurring non-lich jobs from recognized sources, excluding births, station orders and relays. */
export function g2dPersistentJob(p){
 return p.actor!=="lich"&&p.scope==="recurring"&&!p.birth&&!p.stationOrder&&g2dSources.includes(p.op)&&p.op!=="relay";
}
/** Creates an isolated observation ledger keyed by engine state objects. Counters use BigInt scaled units; this ledger does not modify gameplay inventory or saves. */
export function createG2dObservation(){
 const states=new WeakMap(),scale=BigInt(MANA_SCALE);
 const blank=()=>Object.fromEntries(g2dSources.map(s=>[s,Object.fromEntries(g2dResources.map(k=>[k,{input:0n,output:0n,loss:0n}]))]));
 const clone=a=>Object.fromEntries(g2dSources.map(s=>[s,Object.fromEntries(g2dResources.map(k=>[k,{...a[s][k]}]))]));
 const get=v=>{let a=states.get(v);if(!a){a=blank();states.set(v,a)}return a};
 return Object.freeze({
  // Copy existing counters to the next state without sharing mutable counter objects.
  fork(v,next){const a=states.get(v);if(a)states.set(next,clone(a));return next},
  // Discard counters for this state; subsequent reads start at zero.
  reset(v){states.delete(v);return v},
  // Return a detached copy of the current counters.
  snapshot(v){return clone(get(v))},
  // Add whole-resource amounts scaled by MANA_SCALE, plus already-scaled mana input/output. Loss is tracked separately.
  record(v,source,cost={},out={}, {manaInput=0n,manaOutput=0n,loss={}}={}){
   if(!g2dSources.includes(source))return;
   const a=get(v)[source];
   for(const k of g2dResources){
    a[k].input+=BigInt(cost[k]??0)*scale+(k==="mana"?manaInput:0n);
    a[k].output+=BigInt(out[k]??0)*scale+(k==="mana"?manaOutput:0n);
    a[k].loss+=BigInt(loss[k]??0)*scale;
   }
  }
 });
}
/** Computes per-resource and per-source rates from counter differences divided by scale and elapsed duration. Net is output minus input and loss. Zero elapsed yields zero totals and empty source lists; callers supply comparable snapshots and elapsed units. */
export function g2dOperatingWindow(current,first,elapsed){
 const actual={},sources={};
 for(const k of g2dResources){
  const total={input:0n,output:0n,loss:0n};sources[k]=[];
  for(const s of g2dSources){
   const d=Object.fromEntries(Object.keys(total).map(t=>[t,current[s][k][t]-first[s][k][t]]));
   for(const t of Object.keys(total))total[t]+=d[t];
   if(elapsed&&Object.values(d).some(x=>x!==0n))sources[k].push({source:s,...Object.fromEntries(Object.entries(d).map(([t,n])=>[t,Number(n)/MANA_SCALE/elapsed])),net:Number(d.output-d.input-d.loss)/MANA_SCALE/elapsed});
  }
  actual[k]={...Object.fromEntries(Object.entries(total).map(([t,n])=>[t,elapsed?Number(n)/MANA_SCALE/elapsed:0])),net:elapsed?Number(total.output-total.input-total.loss)/MANA_SCALE/elapsed:0};
 }
 return {actual,sources};
}

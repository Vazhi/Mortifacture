// Shared schema 74 state reads. The transient query index never enters a save.
export const openingNeed=(ok,message)=>{if(!ok)throw Error(message)};
export const openingNat=n=>Number.isSafeInteger(n)&&n>=0;
export const openingCopy=value=>JSON.parse(JSON.stringify(value));

const queryWorkers=Symbol("queryWorkers");
export function workerQueryView(v){return {...v,[queryWorkers]:new Map(v.workers.map(w=>[w.id,w]))}}
export const worker=(v,id)=>v[queryWorkers]?v[queryWorkers].get(id):v.workers.find(w=>w.id===id);
export const job=(v,id)=>v.jobs.find(j=>j.actors.includes(id));
export const lichJob=v=>job(v,"lich");
export const locked=(v,id)=>!!worker(v,id)?.titanId||(lichJob(v)?.actors.includes(id)??false)||!!job(v,id)?.prepaid;
export const workerPaused=(v,w)=>v.suspendAll?!(!w?.titanId&&w?.resumeDuringAll):!!w&&(!!v.suspended[w.kind]||!w.titanId&&!!w.suspended);

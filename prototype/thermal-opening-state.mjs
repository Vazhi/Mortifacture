// Shared schema 74 state reads. The transient query index never enters a save.
/** Throws an error with the supplied message when the condition is falsy. */
export const openingNeed=(ok,message)=>{if(!ok)throw Error(message)};
/** Checks whether a value is a nonnegative safe integer. */
export const openingNat=n=>Number.isSafeInteger(n)&&n>=0;
/** Copies JSON-compatible data through serialization; does not preserve non-JSON types. */
export const openingCopy=value=>JSON.parse(JSON.stringify(value));

const queryWorkers=Symbol("queryWorkers");
/** Creates a shallow state view with a transient worker ID index. Rebuild the view if worker membership or IDs change. */
export function workerQueryView(v){return {...v,[queryWorkers]:new Map(v.workers.map(w=>[w.id,w]))}}
/** Looks up a worker by ID using the transient index when present, otherwise scans the worker array. */
export const worker=(v,id)=>v[queryWorkers]?v[queryWorkers].get(id):v.workers.find(w=>w.id===id);
/** Returns the first job whose actors include the supplied ID, or undefined. */
export const job=(v,id)=>v.jobs.find(j=>j.actors.includes(id));
/** Looks up the job containing the lich actor. */
export const lichJob=v=>job(v,"lich");
/** Reports whether the actor belongs to a titan, participates in the lich job, or has a prepaid job. */
export const locked=(v,id)=>!!worker(v,id)?.titanId||(lichJob(v)?.actors.includes(id)??false)||!!job(v,id)?.prepaid;
/** Checks global suspension first, allowing non-titan workers marked resumeDuringAll to continue. Otherwise checks kind suspension and non-titan individual suspension. */
export const workerPaused=(v,w)=>v.suspendAll?!(!w?.titanId&&w?.resumeDuringAll):!!w&&(!!v.suspended[w.kind]||!w.titanId&&!!w.suspended);

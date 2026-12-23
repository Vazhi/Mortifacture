// Deterministic shared scheduler primitives. Resource payment and effects belong to task adapter.
/** Min-heap of job IDs and due times, ordered by due time then ID. Optional backing array is mutated in place and must already satisfy heap ordering. */
export function eventQueue(jobs=[],backing=null){
 const heap=backing??[],less=(a,b)=>a.due<b.due||a.due===b.due&&a.id<b.id;
 // Insert a job snapshot and restore heap order toward the root.
 function push(j){const x={id:j.id,due:j.due};let i=heap.length;heap.push(x);while(i){let p=(i-1)>>1;if(!less(heap[i],heap[p]))break;[heap[i],heap[p]]=[heap[p],heap[i]];i=p}}
 // Remove the earliest job and restore heap order toward the leaves; empty queue returns null.
 function pop(){if(!heap.length)return null;const first=heap[0],last=heap.pop();if(heap.length){heap[0]=last;let i=0;while(true){let a=2*i+1,b=a+1,k=i;if(a<heap.length&&less(heap[a],heap[k]))k=a;if(b<heap.length&&less(heap[b],heap[k]))k=b;if(k===i)break;[heap[i],heap[k]]=[heap[k],heap[i]];i=k}}return first}
 for(const j of jobs)push(j);
 return {push,pop,peek:()=>heap[0]??null};
}
/** Computes the feasible prefix of n uniform tasks using current stock, per-resource caps and aggregate cost/output quotes. Assumes positive n and complete stock/cap keys; rejects noninteger per-task quotes. Does not mutate resources. */
export function affordablePrefix(stock,caps,cost,out,n){
 let k=n;for(const key of Object.keys(stock)){let c=(cost[key]??0)/n,o=(out[key]??0)/n,d=o-c,s=stock[key];if(!Number.isSafeInteger(c)||!Number.isSafeInteger(o))throw Error("Nonuniform cohort quote");if(s<c||s+d>caps[key])return 0;if(d<0)k=Math.min(k,1+Math.floor((s-c)/-d));if(d>0)k=Math.min(k,Math.floor((caps[key]-s)/d))}
 return Math.max(0,k);
}
/** Sorts a copy of jobs using compare. Attempts pure jobs first, then other jobs, then retries deferred pure remainders once. Remaining failures go to fail; attempt owns payment and effects. */
export function settlePhases(jobs,{compare,pure,attempt,fail}){
 const ordered=jobs.slice().sort(compare),deferred=[];
 for(const j of ordered.filter(pure)){const rest=attempt(j);if(rest)deferred.push(rest)}
 for(const j of ordered.filter(j=>!pure(j))){const rest=attempt(j);if(rest)fail(rest)}
 for(const j of deferred){const rest=attempt(j);if(rest)fail(rest)}
}

// Continuous channel arithmetic. No inventory mutation or timers.
// Mana is measured in millionths; material inputs remain whole units.
/** Number of micro-units in one whole mana unit. */
export const MANA_SCALE=1000000;
const scale=BigInt(MANA_SCALE);
/** Tests for a nonnegative safe integer. */
const nat=n=>Number.isSafeInteger(n)&&n>=0;
/** Throws with the supplied reason when an accounting precondition fails. */
const need=(ok,why)=>{if(!ok)throw Error(why)};
/** Converts a nonnegative BigInt within the safe integer range to Number. */
function safe(n){need(n>=0n&&n<=BigInt(Number.MAX_SAFE_INTEGER),"Channel accounting exceeds supported range");return Number(n)}
/** Checks core immutable quote fields; does not exhaustively validate optional feed schedules. */
function validate(q){need(q&&nat(q.duration)&&q.duration>0&&nat(q.mana)&&(q.mana>0||q.ritual===true)&&nat(q.count)&&q.count>0&&nat(q.drain??0)&&nat(q.outputDelay??0)&&(q.outputDelay??0)<q.duration&&q.fuel&&Object.values(q.fuel).every(nat),"Invalid immutable channel quote")}
/** Validates elapsed time within the quote duration and converts it to BigInt. */
function time(q,t){need(nat(t)&&t<=q.duration,"Invalid channel elapsed time");return BigInt(t)}
/** Computes cumulative earned micro-mana after output delay, rounding per member before multiplying by count. */
function earned(q,t){const at=time(q,t),delay=BigInt(q.outputDelay??0),elapsed=at>delay?at-delay:0n;return BigInt(q.count)*(BigInt(q.mana)*scale*elapsed/BigInt(q.duration-(q.outputDelay??0)))}
/** Computes cumulative whole fuel due: scheduled setup and feed cycles when present, otherwise per-member proportional ceiling payments. */
function paid(q,k,t){const at=time(q,t);if(q.feedSchedule){let total=at?BigInt(q.setup?.[k]??0):0n;for(const s of q.feedSchedule){const d=BigInt(s.duration),cycles=(at+d-1n)/d,n=cycles>BigInt(s.cycles)?BigInt(s.cycles):cycles;total+=n*BigInt(s.cost[k]??0)}return total}const d=BigInt(q.duration),numerator=BigInt(q.fuel[k])*at;return BigInt(q.count)*((numerator+d-1n)/d)}
/** Finds the next elapsed millisecond at which a positive fuel payment becomes due; Infinity means no further boundary. */
export function nextPhysicalBoundary(q,from){validate(q);time(q,from);let next=Infinity;if(q.feedSchedule){if(from===0&&Object.values(q.setup??{}).some(n=>n>0))next=1;for(const s of q.feedSchedule){if(!Object.values(s.cost).some(n=>n>0))continue;const d=BigInt(s.duration),paid=(BigInt(from)+d-1n)/d;if(paid<BigInt(s.cycles))next=Math.min(next,Number(paid*d)+1)}return next}
 for(const x of Object.values(q.fuel)){if(!x)continue;const d=BigInt(q.duration),n=BigInt(x),paid=(n*BigInt(from)+d-1n)/d;if(paid<n)next=Math.min(next,Number(paid*d/n)+1)}return next}

/** Splits micro-mana into whole stock and fractional remainder. */
function pair(micro){return {whole:safe(micro/scale),fraction:Number(micro%scale)}}
// Per-member cumulative rounding is deliberate: splitting identical cohorts
// cannot mint fractional mana or avoid discrete fuel payments.
/** Returns cumulative differences in earned mana, optional drain and fuel between two elapsed times without mutating inventory. */
export function channelDelta(q,from,to){validate(q);time(q,from);time(q,to);need(to>=from,"Channel time cannot reverse");const drain=BigInt(q.count)*(BigInt(q.drain??0)*scale*BigInt(to)/BigInt(q.duration)-BigInt(q.drain??0)*scale*BigInt(from)/BigInt(q.duration));return {mana:pair(earned(q,to)-earned(q,from)),...(q.drain?{drain:pair(drain)}:{}),fuel:Object.fromEntries(Object.keys(q.fuel).map(k=>[k,safe(paid(q,k,to)-paid(q,k,from))]))}}
// The caller must debit fuel before crediting mana. Return the last affordable
// millisecond, allowing a partial interval without a free output or negative stock.
/** Binary-searches the latest elapsed time whose incremental fuel cost fits available stock. */
export function fundedThrough(q,from,to,available){validate(q);time(q,from);time(q,to);need(to>=from&&available&&Object.values(available).every(nat),"Invalid channel funding");const can=t=>Object.keys(q.fuel).every(k=>paid(q,k,t)-paid(q,k,from)<=BigInt(available[k]??0));let lo=from,hi=to;while(lo<hi){const mid=lo+Math.ceil((hi-lo)/2);if(can(mid))lo=mid;else hi=mid-1}return lo}
// Convert earned mana into spendable whole stock without losing its remainder.
/** Adds a validated mana delta to whole stock and fractional balance, carrying excess fraction into whole units. */
export function addChannelMana(stock,fraction,delta){need(nat(stock)&&nat(fraction)&&fraction<MANA_SCALE&&delta&&nat(delta.whole)&&nat(delta.fraction)&&delta.fraction<MANA_SCALE,"Invalid mana balance");return pair((BigInt(stock)+BigInt(delta.whole))*scale+BigInt(fraction)+BigInt(delta.fraction))}
// Find the next whole-mana credit boundary without per-unit or per-ms polling.
// 'fraction' is the civilization's unspent fractional balance.
/** Binary-searches the next elapsed time when earned output fills the supplied fractional balance to one whole mana; null if unreachable. */
export function nextManaBoundary(q,from,fraction=0){validate(q);time(q,from);need(nat(fraction)&&fraction<MANA_SCALE,"Invalid mana remainder");const needMicro=scale-BigInt(fraction),base=earned(q,from);if(earned(q,q.duration)-base<needMicro)return null;let lo=from+1,hi=q.duration;while(lo<hi){const mid=lo+Math.floor((hi-lo)/2);if(earned(q,mid)-base>=needMicro)hi=mid;else lo=mid+1}return lo}

/** Converts whole and fractional components to BigInt micro-mana without validating the components. */
export const manaMicro=(whole,fraction=0)=>BigInt(whole)*scale+BigInt(fraction);
/** Converts micro-mana to whole and fractional components through pair. */
export const manaPair=micro=>pair(micro);
// Find first unsupported millisecond of a simultaneous flow. Each cumulative
// contribution is linear between discrete fuel boundaries, with at most one
// micro-unit rounding error per member. Skip provably funded intervals; only
// subdivide the narrow uncertain range. No polling of healthy channels.
/** Finds the earliest millisecond with negative combined mana balance across supplied flows, or null if none; flow lengths cap contributions and callers supply physical funding limits. */
export function firstManaShortage(balance,flows,span){
 need(typeof balance==="bigint"&&balance>=0n&&nat(span),"Invalid shared mana funding");
 if(!span||!flows.some(f=>f.q.drain))return null;
 const at=t=>balance+flows.reduce((sum,f)=>{const d=channelDelta(f.q,f.from,f.from+Math.min(t,f.length));return sum+manaMicro(d.mana.whole,d.mana.fraction)-(d.drain?manaMicro(d.drain.whole,d.drain.fraction):0n)},0n);
 const error=flows.reduce((n,f)=>n+BigInt(f.q.count)*BigInt((f.q.mana?1:0)+(f.q.drain?1:0))*2n,0n);
 // A producer or consumer can stop at a physical-fuel boundary. Split at
 // those knees before using a linear lower bound.
 const ends=[...new Set([span,...flows.flatMap(f=>[Math.min(span,f.length),Math.min(span,f.length,Math.max(0,(f.q.outputDelay??0)-f.from))])])].filter(x=>x>0).sort((a,b)=>a-b);
 // Search earlier intervals first; skip intervals whose endpoint balances exceed the conservative rounding bound.
 function find(lo,hi,a,b){if(a>=error&&b>=error)return null;if(lo===hi)return b<0n?hi:null;const mid=lo+Math.floor((hi-lo)/2),x=at(mid);return find(lo,mid,a,x)??find(mid+1,hi,at(mid+1),b)}
 let prev=0;for(const end of ends){if(end>prev){const hit=find(prev+1,end,at(prev+1),at(end));if(hit!==null)return hit;prev=end}}return null;
}

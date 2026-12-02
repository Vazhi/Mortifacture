// Continuous channel arithmetic. No inventory mutation or timers.
// Mana is measured in millionths; material inputs remain whole units.
export const MANA_SCALE=1000000;
const scale=BigInt(MANA_SCALE);
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const need=(ok,why)=>{if(!ok)throw Error(why)};
function safe(n){need(n>=0n&&n<=BigInt(Number.MAX_SAFE_INTEGER),"Channel accounting exceeds supported range");return Number(n)}
function validate(q){need(q&&nat(q.duration)&&q.duration>0&&nat(q.mana)&&(q.mana>0||q.ritual===true)&&nat(q.count)&&q.count>0&&q.fuel&&Object.values(q.fuel).every(nat),"Invalid immutable channel quote")}
function time(q,t){need(nat(t)&&t<=q.duration,"Invalid channel elapsed time");return BigInt(t)}
function earned(q,t){return BigInt(q.count)*(BigInt(q.mana)*scale*time(q,t)/BigInt(q.duration))}
function paid(q,k,t){const d=BigInt(q.duration),numerator=BigInt(q.fuel[k])*time(q,t);return BigInt(q.count)*((numerator+d-1n)/d)}
function pair(micro){return {whole:safe(micro/scale),fraction:Number(micro%scale)}}
// Per-member cumulative rounding is deliberate: splitting identical cohorts
// cannot mint fractional mana or avoid discrete fuel payments.
export function channelDelta(q,from,to){validate(q);time(q,from);time(q,to);need(to>=from,"Channel time cannot reverse");return {mana:pair(earned(q,to)-earned(q,from)),fuel:Object.fromEntries(Object.keys(q.fuel).map(k=>[k,safe(paid(q,k,to)-paid(q,k,from))]))}}
// The caller must debit fuel before crediting mana. Return the last affordable
// millisecond, allowing a partial interval without a free output or negative stock.
export function fundedThrough(q,from,to,available){validate(q);time(q,from);time(q,to);need(to>=from&&available&&Object.values(available).every(nat),"Invalid channel funding");const can=t=>Object.keys(q.fuel).every(k=>paid(q,k,t)-paid(q,k,from)<=BigInt(available[k]??0));let lo=from,hi=to;while(lo<hi){const mid=lo+Math.ceil((hi-lo)/2);if(can(mid))lo=mid;else hi=mid-1}return lo}
// Convert earned mana into spendable whole stock without losing its remainder.
export function addChannelMana(stock,fraction,delta){need(nat(stock)&&nat(fraction)&&fraction<MANA_SCALE&&delta&&nat(delta.whole)&&nat(delta.fraction)&&delta.fraction<MANA_SCALE,"Invalid mana balance");return pair((BigInt(stock)+BigInt(delta.whole))*scale+BigInt(fraction)+BigInt(delta.fraction))}
// Find the next whole-mana credit boundary without per-unit or per-ms polling.
// 'fraction' is the civilization's unspent fractional balance.
export function nextManaBoundary(q,from,fraction=0){validate(q);time(q,from);need(nat(fraction)&&fraction<MANA_SCALE,"Invalid mana remainder");const needMicro=scale-BigInt(fraction),base=earned(q,from);if(earned(q,q.duration)-base<needMicro)return null;let lo=from+1,hi=q.duration;while(lo<hi){const mid=lo+Math.floor((hi-lo)/2);if(earned(q,mid)-base>=needMicro)hi=mid;else lo=mid+1}return lo}

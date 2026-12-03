// Diagnostic evidence only. The engine remains the settlement authority.
import assert from "node:assert/strict";
import {conversionOpening as api} from "./conversion-opening.mjs";

const scale=1000000n;
function integer(n,label){assert(Number.isSafeInteger(n)&&n>=0,"Invalid "+label);return BigInt(n)}
function fraction(n,label){const x=integer(n,label);assert(x<scale,"Invalid "+label);return x}
// Separate physical capital and allocated stock are not additional general income.
function auditOwnership(v){
 const sum=(xs,label)=>xs.reduce((n,x)=>n+integer(x,label),0n);
 const t=v.thermal,g=v.titans;
 for(const l of t.lots)assert(integer(l.remaining,"substrate remaining")<=integer(l.initial,"substrate principal"),"substrate exceeds principal");
 assert.equal(integer(t.feed,"thermal feed"),sum(t.lots.map(l=>l.remaining),"substrate remaining")+integer(t.pending?.mass??0,"pending substrate")+sum([t.waste,t.preserved,t.reclaimed,t.overflowLost],"substrate disposition"),"thermal substrate ledger");
 for(const l of g.lots)assert(integer(l.remaining,"structure remaining")<=integer(l.mass,"structure principal"),"structure exceeds principal");
 assert.equal(integer(g.harvested,"structure harvested"),sum(g.lots.map(l=>l.mass),"structure mass"),"structure receipt mass");
 assert.equal(integer(g.harvested,"structure harvested"),sum(g.lots.map(l=>l.remaining),"structure remaining")+sum([g.used,g.fragmented,g.lost],"structure disposition"),"structural remains ledger");
 assert(integer(t.combustion.cinderSpent,"Cinder spent")<=integer(t.combustion.cinderProduced,"Cinder produced"),"Cinder overdrawn");
 const allocated=Object.fromEntries(["mana","remains","material","crystal","compact","matrix"].map(k=>[k,0n]));
 const allocate=(asset,label)=>{const n=integer(asset.stored,label);if(n){assert(["mana","remains","material"].includes(asset.resource),"Invalid "+label+" resource");allocated[asset.resource]+=n}};
 const c=v.circulation;
 assert.equal(integer(c.delivered,"circulation delivered")-sum([c.returned,c.consumed,c.lost],"circulation disposition"),integer(c.stored,"circulation stored"),"circulation ledger");allocate(c,"circulation stored");
 for(const r of v.relays){if(r.kind==="chamber"||r.kind==="reserve")assert.equal(r.stored,0,"chamber/reserve relay has duplicate local stock");else allocate(r,"relay stored")}
 const ch=v.compression.chamber;allocated.crystal+=integer(ch.stored,"chamber stored");
 assert(sum(v.jobs.map(j=>j.chamber?.charge??0),"charge commitment")<=allocated.crystal,"chamber charge overcommitted");
 for(const [k,n] of Object.entries(allocated))assert(n<=integer(v.stock[k],"stock "+k),"Allocated "+k+" exceeds total stock");
}
export function auditEconomy(v,{replay=true}={}){
 for(const k of ["mana","remains","material","crystal","compact","matrix"]){
  let actual=integer(v.stock[k],"stock "+k),expected=integer(v.stats.produced[k],"produced "+k)-integer(v.stats.spent[k],"spent "+k)-integer(v.stats.lost[k],"lost "+k);
  if(k==="mana"){actual=actual*scale+fraction(v.manaFraction,"mana fraction");expected=expected*scale+fraction(v.manaProducedFraction,"produced mana fraction")-fraction(v.manaSpentFraction,"spent mana fraction")}
  assert.equal(actual,expected,"stock "+k);
 }
 assert.equal(BigInt(api.population(v)),integer(v.stats.births,"births")-integer(v.stats.sacrificed,"sacrificed"),"population");
 auditOwnership(v);
 if(replay)assert.deepEqual(api.load(api.save(v)),v,"exact journal replay");
 return true;
}

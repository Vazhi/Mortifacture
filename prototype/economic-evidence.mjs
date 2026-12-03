// Diagnostic evidence only. The engine remains the settlement authority.
import assert from "node:assert/strict";
import {conversionOpening as api} from "./conversion-opening.mjs";

const scale=1000000n;
function integer(n,label){assert(Number.isSafeInteger(n)&&n>=0,"Invalid "+label);return BigInt(n)}
function fraction(n,label){const x=integer(n,label);assert(x<scale,"Invalid "+label);return x}
export function auditEconomy(v,{replay=true}={}){
 for(const k of ["mana","remains","material","crystal","compact","matrix"]){
  let actual=integer(v.stock[k],"stock "+k),expected=integer(v.stats.produced[k],"produced "+k)-integer(v.stats.spent[k],"spent "+k)-integer(v.stats.lost[k],"lost "+k);
  if(k==="mana"){actual=actual*scale+fraction(v.manaFraction,"mana fraction");expected=expected*scale+fraction(v.manaProducedFraction,"produced mana fraction")-fraction(v.manaSpentFraction,"spent mana fraction")}
  assert.equal(actual,expected,"stock "+k);
 }
 assert.equal(BigInt(api.population(v)),integer(v.stats.births,"births")-integer(v.stats.sacrificed,"sacrificed"),"population");
 if(replay)assert.deepEqual(api.load(api.save(v)),v,"exact journal replay");
 return true;
}

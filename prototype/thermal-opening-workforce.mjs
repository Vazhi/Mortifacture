import {locked,openingNat,openingNeed} from "./thermal-opening-state.mjs";

// Practice, lineage and power terms shared by worker production and upgrades.
export function collectorProficiency(cycles){openingNeed(openingNat(cycles),"Invalid collector service history");let tier=0,next=6;while(next!==null&&cycles>=next){tier++;next=next<=Math.floor(Number.MAX_SAFE_INTEGER/2)?next*2:null}return {cycles,tier,next,remaining:next===null?null:next-cycles}}
export function serviceMastery(w,cycles,prior=w.mastery){const limit=w.kind==="collector"?Number.MAX_SAFE_INTEGER:12;return prior+Math.min(cycles,Math.max(0,limit-prior))}
export function baseProduction(w){const m=w.kind==="collector"?collectorProficiency(Math.max(w.mastery,w.inheritedPractice??0)).tier:Math.floor(w.mastery/6),p=w.power,g=w.generation;return w.kind==="collector"?{cost:p?{mana:Math.max(0,p-g)}:{},out:{remains:1+m+2*p}}:w.kind==="refiner"?{cost:{remains:g?1:2,...(p?{mana:Math.max(0,p-g)}:{})},out:{material:1+m+2*p}}:w.kind==="channeler"?{cost:p?{remains:Math.max(0,p-g)}:{},out:{mana:4+2*m+4*p}}:{cost:p?{mana:Math.max(0,p-g)}:{},out:{},duration:Math.max(4000,12000-1000*m-2000*p)}}

export const legacyInheritanceTier=k=>k==="collector"?2:3;
export function inheritanceLevel(v,k,template=v.architecture[k]){return Math.min(template,v.inheritance[k]??legacyInheritanceTier(k),1)}
export function inheritancePremium(k,g){const x=Math.max(0,g-legacyInheritanceTier(k));return {mana:2*x+x*x,remains:x}}
export function lineagePractice(v,k,g){return (v.lineagePractice[k]??[]).filter(x=>x.generation<=g).reduce((best,x)=>x.practice>best.practice?x:best,{practice:0,generation:0,sourceMember:null,jobId:null})}
export function inheritanceStatus(v,k){const generation=inheritanceLevel(v,k);return {kind:k,known:v.architecture[k],selected:v.inheritance[k]??null,defaultGeneration:Math.min(v.architecture[k],legacyInheritanceTier(k),1),generation,premium:inheritancePremium(k,generation),practice:lineagePractice(v,k,generation)}}
export function addInheritance(cost,k,g){const premium=inheritancePremium(k,g);for(const [r,n] of Object.entries(premium))if(n)cost[r]=(cost[r]??0)+n;openingNeed(Object.values(cost).every(openingNat),"Inherited recipe exceeds supported integer range");return cost}

export function growthCost(op,w){if(op==="empower"){const mana=8*2**w.power;openingNeed(openingNat(mana),"Empowerment cost exceeds supported integer range");return {mana}}const x=Math.max(0,w.generation-legacyInheritanceTier(w.kind)+1);return {mana:8+4*w.generation+4*x*x,remains:6+3*w.generation+2*x*x}}
export function modificationCost(v,op,w){const c=growthCost(op,w);if(op!=="empower"||v.compression.empowerMode==="raw")return c;const crystal=c.mana/4+(v.compression.empowerMode==="pressure"?v.compression.charge:0);openingNeed(openingNat(crystal)&&openingNat(4*crystal),"Empowerment cost exceeds supported integer range");return {crystal}}
export function representableEmpowerment(v,w){try{return openingNat(w.power+1)&&!!modificationCost(v,"empower",w)}catch{return false}}
export function empowermentPlan(v){
const mode=v.empowerPolicy??"legacy",pool=v.workers.filter(w=>!v.modifyTarget.empower||w.kind===v.modifyTarget.empower),count=pool.reduce((n,w)=>n+BigInt(w.count),0n),sum=pool.reduce((n,w)=>n+BigInt(w.count)*BigInt(w.power),0n),floor=count?Number(sum/count):0,ceiling=count?Number((sum+count-1n)/count):0;
const eligible=pool.filter(w=>!locked(v,w.id)&&representableEmpowerment(v,w)),tie=(a,b)=>b.mastery-a.mastery||a.firstMember-b.firstMember,high=(a,b)=>b.power-a.power||tie(a,b),low=(a,b)=>a.power-b.power||tie(a,b);
let ranked=eligible.slice().sort(mode==="lowest"?low:high),goal=null;
if(mode==="equalize"&&pool.length){const min=pool.reduce((n,w)=>Math.min(n,w.power),Infinity),max=pool.reduce((n,w)=>Math.max(n,w.power),0);
if(min===max){goal=openingNat(max+1)?max+1:max;ranked=eligible.slice().sort(low)}
else {goal=pool.some(w=>w.power<floor)?floor:ceiling;ranked=eligible.filter(w=>w.power<goal).sort(high)}}
return {mode,count:Number(count),floor,ceiling,goal,target:ranked[0]?.id??null};
}

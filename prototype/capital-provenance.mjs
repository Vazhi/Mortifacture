// Independent reconstruction of actual paid source receipts, NOT a live reclamation authority.
import assert from "node:assert/strict";
import {conversionOpening as api} from "./conversion-opening.mjs";
import {auditEconomy} from "./economic-evidence.mjs";
const keys=["mana","remains","material","crystal","compact","matrix"];
const ordinary=new Set(["animate","forge","createChanneler","createAssembler","assemble"]);
const fixed=new Set(["conduit","workshop","foundry","lattice"]);
const expansion=new Set(["expandWorkshop","expandConduit","installCompression","expandCompression","installPressureChamber","expandPressureChamber","installCirculation","expandCirculation","installRelay","expandRelay"]);
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const copy=x=>JSON.parse(JSON.stringify(x));
const sum=(a,b)=>{const n=a+b;assert(nat(n),"unsafe capital total");return n};
const equivalent=(cost,k,d)=>sum(cost[k]??0,4*(cost[d]??0));
// Reconstruct paid marginals from the frozen inputs, independently of the
// engine's range summation and salvage implementation.
function paidMember(range,offset){
 const n=BigInt(range.first)+BigInt(offset);
 const nominal=range.kind==="refiner"?[15n+16n*n+8n*n*n,7n+4n*n+2n*n*n,11n+16n*n+13n*n*n]:[90n,45n,62n];
 return Object.fromEntries(["mana","remains","material"].map((k,i)=>{
  const surcharge=Number((nominal[i]*BigInt(20-range.discount)+19n)/20n);
  return [k,sum(range.base?.[k]??0,surcharge)];
 }));
}
function rangedReceipt(e,b,bodyCost){
 const {range,unit,premium,rune,setupSaved,operatingMana}=e.formation;
 assert(["refiner","channeler"].includes(range.kind)&&range.kind===b.kind&&nat(range.first)&&nat(range.discount)&&range.discount<=3,"invalid frozen formation interval");
 const physicalRange={...range,base:{remains:unit.remains+premium.remains,material:unit.material}},gross={mana:0,remains:0,material:0};
 for(let i=0;i<b.count;i++)for(const [k,n] of Object.entries(paidMember(range,i)))gross[k]=sum(gross[k],n);
 for(const k of keys){
  const paid=(gross[k]??0)+((unit[k]??0)+(premium[k]??0)+(rune[k]??0)+(k==="mana"?operatingMana:0))*b.count-(k==="mana"?setupSaved:0);
  const fuel=e.formationFuel.filter(f=>f.resource===k).reduce((n,f)=>sum(n,f.quantity),0);
  assert(nat(paid)&&nat(paid+fuel));
  assert.equal(e.cost[k]??0,paid+fuel,"gross formation payment "+k);
  assert.equal(bodyCost[k]??0,paid-(rune[k]??0)*b.count,"paid body capital "+k);
 }
 return physicalRange;
}
export function auditCapital(v,{replay=true}={}){
 const workers=[],infrastructure=[],inscriptions=[],masters=[],removals=[],runesByJob=new Map(),structures=new Map(),formationAdmissions=new Map(),combustion=new Map(),totals=Object.fromEntries(keys.map(k=>[k,0]));
 const relayLocal=new Map(v.relays.map(r=>["relay "+r.id,0n]));
 let member=1,pendingBirth=null,pendingReceiver=null;
 for(const [i,e] of v.events.entries()){
  // Chamber transfers allocate shared crystal, and reserve conversion creates general stock.
  // Only ordinary routes own a distinct local balance, even after rerouting.
  const relayKey=e.type==="directedStockReturned"?e.asset:"relay "+e.id;
  if(relayLocal.has(relayKey)){
   let delta=0n;
   if(e.type==="relayCompleted"&&e.kind!=="chamber"&&e.kind!=="reserve")delta=BigInt(e.quantity)*(e.direction==="return"?-1n:1n);
   else if(["relayConsumed","relayLoss","directedStockReturned"].includes(e.type))delta=-BigInt(e.quantity);
   const next=relayLocal.get(relayKey)+delta;assert(next>=0n,"negative historical relay stock");relayLocal.set(relayKey,next);
  }
  if(["runeEmbedded","masterRuneCreated","runeRemoved"].includes(e.type)){const {type,...receipt}=copy(e);assert(!runesByJob.has(receipt.jobId),"duplicate rune receipt");runesByJob.set(receipt.jobId,receipt);(type==="runeEmbedded"?inscriptions:type==="masterRuneCreated"?masters:removals).push(receipt)}
  if(e.type==="relayExpanded"&&e.structure)structures.set(e.jobId,copy(e.structure));
  if(e.type==="started"&&(e.pattern?.formation||e.singleFormation&&e.chamber?.burn))formationAdmissions.set(e.jobId,e);
  if(e.type==="combustionSettled")combustion.set(e.jobId,e);
  if(e.type==="birth"){
   assert(!pendingBirth,"unpaired birth");assert(nat(e.count)&&e.count>0);
   pendingBirth={firstMember:member,count:e.count,kind:e.kind,generation:e.generation};member=sum(member,e.count);
  }
  if(e.type==="thermalReceiverCommissioned"&&e.conduitNeeded){assert(!pendingReceiver,"unpaired receiver payment");pendingReceiver=e}
  if(e.type!=="completed")continue;
  const grossCost=copy(e.cost??{}),cost=copy(grossCost),mark=runesByJob.get(e.jobId);assert(Object.values(cost).every(nat),"invalid paid quote");
  if(mark&&!pendingBirth)assert.deepEqual(mark.cost,grossCost,"standalone rune payment");
  let attributed=false;
  if(pendingBirth){
   const b=pendingBirth;assert(!fixed.has(e.op)&&!expansion.has(e.op),"birth paired with infrastructure");
   const exact=ordinary.has(e.op);
   if(mark){assert(inscriptions.includes(mark)&&mark.firstMember===b.firstMember&&mark.count===b.count,"inherited inscription interval");for(const [k,n] of Object.entries(mark.cost)){assert(nat(n)&&nat((cost[k]??0)-n),"inherited inscription payment exceeds birth payment");cost[k]-=n}}
   const physical={remains:0,material:0};
   let physicalRange;
   const admission=formationAdmissions.get(e.jobId);
   const burn=combustion.get(e.jobId);
   const ordinaryFuel=!admission?.pattern&&admission?.chamber?.burn&&["compact","matrix"].includes(admission.chamber.burn.resource);
   if(ordinaryFuel){
    assert(exact&&b.kind==="refiner"&&b.count===1&&burn,"ordinary formation combustion");
    const {resource,quantity}=admission.chamber.burn;
    assert.deepEqual({resource:burn.resource,quantity:burn.quantity},{resource,quantity},"actual formation burn");
    assert.deepEqual(e.formationFuel,[{resource,quantity}],"ordinary physical fuel");
    assert.deepEqual(admission.cost,grossCost,"frozen ordinary gross cost");
   }
   if(e.formation||ordinaryFuel)for(const fuel of e.formationFuel){
    assert(nat(fuel.quantity)&&nat((cost[fuel.resource]??0)-fuel.quantity));
    cost[fuel.resource]-=fuel.quantity;
   }
   if(e.formation){
    assert(admission&&exact);
    assert.equal(admission.birthCount,b.count,"frozen formation count");
    assert.deepEqual(admission.pattern.formation,e.formation,"frozen formation breakdown");
    assert.deepEqual(admission.cost,grossCost,"frozen formation gross cost");
    physicalRange=rangedReceipt(e,b,cost);
   }
   if(exact&&!physicalRange)for(const [k,d] of [["remains","compact"],["material","matrix"]]){
    const paid=equivalent(cost,k,d);assert.equal(paid%b.count,0,"nonintegral per-body payment");
    physical[k]=paid/b.count;
   }
   workers.push({...b,receipt:i+1,jobId:e.jobId,at:e.at,op:e.op,cost,...(mark?{runeReceiptId:e.jobId}:{}),...(physicalRange?{physicalRange}:{physicalPerBody:physical}),attributable:exact});
   pendingBirth=null;attributed=true;
  }
  if(fixed.has(e.op)||expansion.has(e.op)){
   assert(!attributed,"duplicate receipt");
   infrastructure.push({receipt:i+1,jobId:e.jobId,at:e.at,op:e.op,cost,...(structures.has(e.jobId)?{structure:structures.get(e.jobId)}:{}),foundational:fixed.has(e.op),physical:{remains:fixed.has(e.op)?0:equivalent(cost,"remains","compact"),material:fixed.has(e.op)?0:equivalent(cost,"material","matrix")}});
   attributed=true;
  }
  if(pendingReceiver){
   const q=pendingReceiver,principal=q.conduitPhysical;
   assert(!attributed&&q.jobId===e.jobId&&e.op==="trialConductionThermal","receiver must pair with the paid experiment");
   assert(q.delivered===q.load+q.surplus&&q.load===q.core+q.conduitEnergy,"receiver energy partition");
   for(const [k,n] of Object.entries(principal)){
    assert(nat(n)&&n<=(grossCost[k]??0),"receiver principal exceeds experiment payment");
    totals[k]=sum(totals[k],n);
   }
   infrastructure.push({receipt:i+1,jobId:e.jobId,at:e.at,op:"conduit",cost:copy(principal),internalMana:q.conduitEnergy,foundational:true,physical:{remains:0,material:0}});
   pendingReceiver=null;
  }
  if(attributed||mark)for(const k of keys)totals[k]=sum(totals[k],grossCost[k]??0);
 }
 for(const r of v.relays)assert.equal(relayLocal.get("relay "+r.id),BigInt(r.stored),"relay local receipt ledger "+r.id);
 assert(!pendingBirth&&!pendingReceiver,"unclosed receipt");
 assert.equal(member,v.nextMember);assert.equal(member-1,v.stats.births);
 const live=v.workers.slice().sort((a,b)=>a.firstMember-b.firstMember);let cursor=0,covered=0;
 const matches=[];
 for(const w of live){
  let left=w.firstMember,end=sum(left,w.count);
  while(cursor<workers.length&&workers[cursor].firstMember+workers[cursor].count<=left)cursor++;
  for(let steps=0;left<end;steps++){
   assert(steps<workers.length,"source traversal bound");
   const src=workers[cursor];assert(src&&src.firstMember<=left&&left<src.firstMember+src.count,"unattributed live member");
   const next=Math.min(end,src.firstMember+src.count),n=next-left;assert(n>0,"source traversal must advance");
   matches.push({firstMember:left,count:n,role:w.kind,birthRole:src.kind,receipt:src.receipt,...(src.physicalRange?{physicalRange:{...src.physicalRange,first:src.physicalRange.first+(left-src.firstMember)}}:{physicalPerBody:src.physicalPerBody})});
   covered=sum(covered,n);left=next;if(left===src.firstMember+src.count)cursor++;
  }
 }
 assert.equal(covered,api.population(v),"live source coverage");
 for(const k of keys)assert(totals[k]<=v.stats.spent[k],"attributed payment exceeds total spend "+k);
 const retired=new Set(v.capital.retired.map(x=>x.jobId));assert.equal(retired.size,v.capital.retired.length,"duplicate infrastructure retirement");for(const x of v.capital.retired){const a=infrastructure.find(y=>y.jobId===x.jobId);assert(a&&!a.foundational,"retirement without attributable installed receipt");assert.deepEqual(x.output,{remains:Math.floor(a.physical.remains/2),material:Math.floor(a.physical.material/3)},"retirement bound")}
 const count=op=>infrastructure.filter(x=>x.op===op&&!retired.has(x.jobId)).length;
 for(const [op,n] of Object.entries({expandWorkshop:v.workshopExtra,expandConduit:v.conduitExtra,installCompression:+!!v.compression.installation,expandCompression:v.compression.expansions.length,installPressureChamber:+!!v.compression.chamber.installation,expandPressureChamber:v.compression.chamber.expansions.length,installCirculation:+!!v.circulation.installation,expandCirculation:v.circulation.expansions.length,installRelay:v.relays.length,expandRelay:v.relays.reduce((a,r)=>a+r.expansions.length,0)}))assert.equal(count(op),n,"installed receipts "+op);
 auditEconomy(v,{replay});
 assert.deepEqual(v.capital.bodies,workers.map(({receipt,...x})=>x),"native body capital matches independent history");
 assert.deepEqual(v.capital.infrastructure,infrastructure.map(({receipt,...x})=>x),"native infrastructure capital matches independent history");
 assert.deepEqual(v.capital.inscriptions,inscriptions,"native inscriptions match independent history");
 assert.deepEqual(v.capital.masterRunes,masters,"native master patterns match independent history");
 assert.deepEqual(v.capital.inscriptionRemovals,removals,"native inscription removals match independent history");
 return {birthReceipts:workers,infrastructureReceipts:infrastructure,inscriptions,masters,removals,liveSources:matches,attributedGross:totals};
}

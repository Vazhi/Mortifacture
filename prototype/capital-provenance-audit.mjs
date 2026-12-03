// Independent reconstruction of actual paid source receipts, NOT a live reclamation authority.
import assert from "node:assert/strict";
import {conversionOpening as api} from "./conversion-opening.mjs";
import {containmentTrainedRoute} from "./containment-trained-fixtures.mjs";
const keys=["mana","remains","material","crystal","compact","matrix"];
const ordinary=new Set(["animate","forge","createChanneler","createAssembler","assemble"]);
const fixed=new Set(["conduit","workshop","foundry","lattice"]);
const expansion=new Set(["vault","crypt","ossuary","expandWorkshop","expandConduit","installCompression","expandCompression","installPressureChamber","expandPressureChamber","installCirculation","expandCirculation","installRelay","expandRelay","installWard","inscribeContainer","network","fabricateReservoir"]);
const nat=n=>Number.isSafeInteger(n)&&n>=0;
const copy=x=>JSON.parse(JSON.stringify(x));
const sum=(a,b)=>{const n=a+b;assert(nat(n),"unsafe capital total");return n};
const equivalent=(cost,k,d)=>sum(cost[k]??0,4*(cost[d]??0));
export function auditCapital(v){
 const workers=[],infrastructure=[],inscriptions=[],masters=[],removals=[],runesByJob=new Map(),rituals=new Map(),structures=new Map(),totals=Object.fromEntries(keys.map(k=>[k,0]));
 let member=1,pendingBirth=null,pendingReservoir=null;
 for(const [i,e] of v.events.entries()){
  if(["runeEmbedded","masterRuneCreated","runeRemoved"].includes(e.type)){const {type,...receipt}=copy(e);assert(!runesByJob.has(receipt.jobId),"duplicate rune receipt");runesByJob.set(receipt.jobId,receipt);(type==="runeEmbedded"?inscriptions:type==="masterRuneCreated"?masters:removals).push(receipt)}
  if(e.type==="wardInstalled"&&e.ritual)rituals.set(e.jobId,copy(e.ritual));
  if(e.type==="relayExpanded"&&e.structure)structures.set(e.jobId,copy(e.structure));
  if(e.type==="birth"){
   assert(!pendingBirth,"unpaired birth");assert(nat(e.count)&&e.count>0);
   pendingBirth={firstMember:member,count:e.count,kind:e.kind,generation:e.generation};member=sum(member,e.count);
  }
  if(e.type==="reservoirSegmentsPaid"){assert(!pendingReservoir,"unpaired reservoir payment");pendingReservoir=copy(e)}
  if(e.type!=="completed")continue;
  const grossCost=copy(e.cost??{}),cost=copy(grossCost),mark=runesByJob.get(e.jobId);assert(Object.values(cost).every(nat),"invalid paid quote");
  if(mark&&!pendingBirth)assert.deepEqual(mark.cost,grossCost,"standalone rune payment");
  let attributed=false;
  if(pendingBirth){
   const b=pendingBirth;assert(!fixed.has(e.op)&&!expansion.has(e.op),"birth paired with infrastructure");
   const exact=ordinary.has(e.op);
   if(mark){assert(inscriptions.includes(mark)&&mark.firstMember===b.firstMember&&mark.count===b.count,"inherited inscription interval");for(const [k,n] of Object.entries(mark.cost)){assert(nat(n)&&nat((cost[k]??0)-n),"inherited inscription payment exceeds birth payment");cost[k]-=n}}
   const physical={remains:0,material:0};
   if(exact)for(const [k,d] of [["remains","compact"],["material","matrix"]]){
    const paid=equivalent(cost,k,d);assert.equal(paid%b.count,0,"nonintegral per-body payment");
    physical[k]=paid/b.count;
   }
   workers.push({...b,receipt:i+1,jobId:e.jobId,at:e.at,op:e.op,cost,...(mark?{runeReceiptId:e.jobId}:{}),physicalPerBody:physical,attributable:exact});
   pendingBirth=null;attributed=true;
  }
  if(fixed.has(e.op)||expansion.has(e.op)){
   assert(!attributed,"duplicate receipt");
   const reservoir=e.op==="network"||e.op==="fabricateReservoir";
   if(reservoir){assert(pendingReservoir&&pendingReservoir.jobId===e.jobId,"missing segment receipt");assert.deepEqual(pendingReservoir.cost,cost)}
   infrastructure.push({receipt:i+1,jobId:e.jobId,at:e.at,op:e.op,cost,...(rituals.has(e.jobId)?{ritual:rituals.get(e.jobId)}:{}),...(structures.has(e.jobId)?{structure:structures.get(e.jobId)}:{}),foundational:fixed.has(e.op),...(reservoir?{level:pendingReservoir.level,segments:pendingReservoir.segments}:{}),physical:{remains:fixed.has(e.op)?0:equivalent(cost,"remains","compact"),material:fixed.has(e.op)?0:equivalent(cost,"material","matrix")}});
   pendingReservoir=null;attributed=true;
  }
  if(attributed||mark)for(const k of keys)totals[k]=sum(totals[k],grossCost[k]??0);
 }
 assert(!pendingBirth&&!pendingReservoir,"unclosed receipt");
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
   matches.push({firstMember:left,count:n,role:w.kind,birthRole:src.kind,receipt:src.receipt,physicalPerBody:src.physicalPerBody});
   covered=sum(covered,n);left=next;if(left===src.firstMember+src.count)cursor++;
  }
 }
 assert.equal(covered,api.population(v),"live source coverage");
 for(const k of keys)assert(totals[k]<=v.stats.spent[k],"attributed payment exceeds total spend "+k);
 const retired=new Set(v.capital.retired.map(x=>x.jobId));assert.equal(retired.size,v.capital.retired.length,"duplicate infrastructure retirement");for(const x of v.capital.retired){const a=infrastructure.find(y=>y.jobId===x.jobId);assert(a&&!a.foundational,"retirement without attributable installed receipt");assert.deepEqual(x.output,{remains:Math.floor(a.physical.remains/2),material:Math.floor(a.physical.material/3)},"retirement bound")}
 const count=op=>infrastructure.filter(x=>x.op===op&&!retired.has(x.jobId)).length;
 for(const [op,n] of Object.entries({vault:v.storage.mana,crypt:v.storage.physical,ossuary:v.storage.ossuary,expandWorkshop:v.workshopExtra,expandConduit:v.conduitExtra,inscribeContainer:v.storage.inscription,installCompression:+!!v.compression.installation,expandCompression:v.compression.expansions.length,installPressureChamber:+!!v.compression.chamber.installation,expandPressureChamber:v.compression.chamber.expansions.length,installCirculation:+!!v.circulation.installation,expandCirculation:v.circulation.expansions.length,installRelay:v.relays.length,expandRelay:v.relays.reduce((a,r)=>a+r.expansions.length,0),installWard:Object.values(v.wards.levels).reduce((a,r)=>a+r.length,0)}))assert.equal(count(op),n,"installed receipts "+op);
 const segments=infrastructure.filter(x=>x.segments&&!retired.has(x.jobId));
 for(let level=0;level<=v.storage.network;level++){
  const total=segments.filter(x=>x.level===level).reduce((a,r)=>sum(a,r.segments),0);
  assert.equal(total,level===v.storage.network?v.storage.project:Math.ceil(10*1.5**level),"paid reservoir level "+level);
 }
 assert.deepEqual(api.load(api.save(v)),v,"replay");
 assert.deepEqual(v.capital.bodies,workers.map(({receipt,...x})=>x),"native body capital matches independent history");
 assert.deepEqual(v.capital.infrastructure,infrastructure.map(({receipt,...x})=>x),"native infrastructure capital matches independent history");
 assert.deepEqual(v.capital.inscriptions,inscriptions,"native inscriptions match independent history");
 assert.deepEqual(v.capital.masterRunes,masters,"native master patterns match independent history");
 assert.deepEqual(v.capital.inscriptionRemovals,removals,"native inscription removals match independent history");
 return {birthReceipts:workers,infrastructureReceipts:infrastructure,inscriptions,masters,removals,liveSources:matches,attributedGross:totals};
}
const once=(v,op)=>{const count=v.civilization.counts[op]??0;v=api.submit(v,{type:"invoke",op});const j=api.lichJob(v);assert.equal(j?.op,op);v=api.advanceTo(v,j.due);assert((v.civilization.counts[op]??0)>count,"paid "+op);return v};
const buy=(v,op)=>{for(let i=0;i<250;i++){const q=api.status(v,op);if(q.ready)return once(v,op);const av=api.available(v),lack=Object.entries(q.cost).find(([k,n])=>av[k]<n);if(!lack)throw Error(op+" "+q.missing.join("; "));let work={mana:"draw",remains:"recover",material:"refine"}[lack[0]];if(work==="refine"){const r=api.status(v,work),m=Object.entries(r.cost).find(([k,n])=>av[k]<n);if(m)work={mana:"draw",remains:"recover"}[m[0]]}assert(work&&api.status(v,work).ready,"supply "+op);v=once(v,work)}throw Error("buy bound "+op)};
const rows=[];
for(const method of ["Thermal","Binding","Runic"]){
 let v=containmentTrainedRoute(api,{method});const opening=auditCapital(v);
 v=api.submit(v,{type:"suspendMask",id:"capital-audit",tag:"all",value:true});v=api.advanceTo(v,v.now+120000);
 // Cancel unpaid expansion; receipt count must remain unchanged.
 for(let i=0;i<250&&!api.status(v,"vault").ready;i++)v=once(v,"draw");assert(api.status(v,"vault").ready,"vault supply bound");
 const pre=auditCapital(v);v=api.submit(v,{type:"invoke",op:"vault"});v=api.submit(v,{type:"stop"});assert.deepEqual(auditCapital(v).infrastructureReceipts,pre.infrastructureReceipts);
 v=once(v,"vault");const post=auditCapital(v);assert.equal(post.infrastructureReceipts.length,pre.infrastructureReceipts.length+1);
 // The paid vault is passive energy capital; it must not invent physical reclaim.
 assert.deepEqual(post.infrastructureReceipts.at(-1).physical,{remains:0,material:0});
 const q=api.infrastructureQuote(v,"vault"),retirement={type:"retireInfrastructure",op:"vault",jobId:q.jobId};let retired=api.submit(v,retirement);retired=api.advanceTo(retired,api.lichJob(retired).due);assert.equal(retired.storage.mana,v.storage.mana-1);assert.equal(retired.capital.retired.length,1);auditCapital(retired);
 // Source coverage through actual macro delegated production and cohort splitting.
 let b=v.discoveries.lattice?v:buy(v,"lattice");b=buy(b,"crypt");b=api.submit(b,{type:"demand",kind:"collector",count:12});
 if(method==="Runic"){b=buy(b,"developAssembly");b=api.submit(b,{type:"patientReplication",enabled:true})}
 b=api.submit(b,{type:"suspendMask",id:"capital-audit",value:false});
 b=api.advanceTo(b,b.now+180000);const delegated=auditCapital(b);assert(delegated.birthReceipts.some(x=>x.op==="assemble"&&x.at>post.infrastructureReceipts.at(-1).at),"new paid delegated births");
 b=api.submit(b,{type:"suspendMask",id:"capital-audit",tag:"all",value:true});b=api.submit(b,{type:"cancelDemand",kind:"collector"});
 // Partial paid reservoir is infrastructure even without a completed level.
 b=buy(b,"network");const partial=auditCapital(b);assert(partial.infrastructureReceipts.some(x=>x.op==="network"));assert(b.storage.project>0||b.storage.network>0);
 rows.push({method,delegated:{live:delegated.liveSources.length,birthReceipts:delegated.birthReceipts.filter(x=>x.op==="assemble").length,patientBatch:delegated.birthReceipts.some(x=>x.op==="assemble"&&x.count>1),reservoir:partial.infrastructureReceipts.filter(x=>x.segments).at(-1)},opening:{births:opening.birthReceipts.length,live:opening.liveSources.length,installed:opening.infrastructureReceipts.length,converted:opening.liveSources.filter(x=>x.role!==x.birthRole),gross:opening.attributedGross},paidVault:post.infrastructureReceipts.at(-1),canceledReceipt:false});
}
console.log(JSON.stringify({schema:"capital-provenance-audit-2",scope:"Current paid body, inscription and infrastructure receipts compared against independent historical audit",rows},null,2));

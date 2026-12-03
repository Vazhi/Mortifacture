// Independent reconstruction of actual paid source receipts, NOT a live reclamation authority.
import assert from "node:assert/strict";
import {conversionOpening as api} from "./conversion-opening.mjs";
import {containmentTrainedRoute} from "./containment-trained-fixtures.mjs";
import {auditCapital} from "./capital-provenance.mjs";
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

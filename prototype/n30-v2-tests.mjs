import assert from "node:assert/strict";
import {conversionOpening as api,thermalFormationTotal} from "./conversion-opening.mjs";
import {auditCapital} from "./capital-provenance.mjs";

// Paid owner opening used by thermal-pilot-tests.mjs. All route stock comes
// from journaled actions. Only the formation overflow test uses synthetic data.
const opening=[
 [0,"protectLichCommitment"],[2732,"select","draw"],[9232,"select","recover"],
 [11632,"invoke","embody"],[21132,"select","recover"],[27132,"select","draw"],
 [29232,"select","animate"],[34032,"select","draw"],[38432,"select","animate"],
 [42932,"select","draw"],[51432,"select","recover"],[55032,"select","animate"],
 [67372,"select","animate"],[76072,"select","draw"],[81872,"select","animate"],
 [85272,"empowerPolicy"],[161471,"select","draw"],[172472,"select","empower"],
 [367672,"select","draw"],[380571,"select","empower"],[388172,"select","draw"],
 [460372,"project","trialTransmutationThermal"]
];
const req=(v,r)=>api.submit(v,r),wait=(v,ms)=>api.advanceTo(v,v.now+ms);
const pause=(v,kind,value=true)=>req(v,{type:"suspend",kind,value});
const active=(v,kind)=>v.workers.filter(w=>w.kind===kind);
const total=(v,kind)=>active(v,kind).reduce((n,w)=>n+w.count,0);
const target=(w,count=w.count)=>({id:w.id,firstMember:w.firstMember,cohortCount:w.count,count});
const strongest=v=>active(v,"refiner").sort((a,b)=>b.power-a.power||b.mastery-a.mastery)[0];
const trial=(v,op,options={},forms=active(v,op.includes("Conduction")?"refiner":"channeler"))=>({
 type:"invokeTrial",op,targets:forms.map(w=>target(w,api.stationAllowance(v,w))).filter(x=>x.count),...options
});
const receiver=(v,intensity=6,forms)=>trial(v,"trialConductionThermal",{intensity},forms);
const pilot=(v,forms=active(v,"refiner"))=>({type:"thermalPilot",targets:forms.map(w=>target(w)),intensity:1,repeat:false});
const count=(v,op)=>v.civilization.counts[op]??0;
const mana=v=>v.stock.mana+v.manaFraction/1e6;
const report=(name,data)=>console.log(name,JSON.stringify(data));
const levels=(v,kind)=>api.developmentLevel(v,kind);
const mod=(v,op,kind)=>req(v,{type:"modifyTarget",op,kind});
function reject(v,r,reason){
 const before=api.save(v);
 assert.throws(()=>req(v,r),reason);
 assert.equal(api.save(v),before);
}
function finish(v,job=api.lichJob(v)){
 assert(job,"missing paid commitment");
 const end=api.advanceTo(v,job.due);
 assert(end.events.some(e=>e.type==="completed"&&e.jobId===job.id),`settlement ${job.op}`);
 return end;
}
function once(v,op){
 const q=api.status(v,op);
 assert(q.ready,`${op}: ${q.missing.join(" · ")}`);
 return finish(req(v,{type:"invoke",op}));
}
function work(v,op,ms){
 const started=req(v,{type:"select",op});
 return req(wait(started,ms),{type:"stop"});
}
function funded(v,getQuote,{usePilot=true,channelOnly=false}={}){
 for(let i=0;i<100;i++){
  const q=getQuote(v),av=api.available(v);
  if(q.ready??Object.entries(q.cost).every(([k,n])=>av[k]>=n))return v;
  const shortage=Object.entries(q.cost).find(([k,n])=>av[k]<n);
  assert(shortage,`Unfundable quote: ${q.missing?.join(" · ")}`);
  const [kind,needed]=shortage;
  if(kind==="mana"||kind==="material"&&!api.status(v,"refine").ready&&av.mana<api.status(v,"refine").cost.mana){
   if(usePilot){
    const order=pilot(v),p=api.pilotPlan(v,order);
    if(p.ready&&p.netMana>=8){v=finish(req(v,order));continue}
   }
   if(channelOnly){v=wait(v,24000);continue}
   const wasPaused=v.suspended.refiner;
   v=pause(v,"refiner");
   v=work(v,"draw",Math.min(60000,Math.max(4000,Math.ceil((needed-av[kind])*1000))));
   if(!wasPaused)v=pause(v,"refiner",false);
  }else if(kind==="material"){
   const personal=api.status(v,"refine");
   if(!personal.ready){v=work(v,"recover",12000);continue}
   const feed=v.jobs.filter(j=>j.op==="refine"&&j.actor!=="lich");
   if(feed.length&&av.mana<feed.reduce((n,j)=>n+(j.cost.mana??0),0)*3&&usePilot){
    const order=pilot(v),p=api.pilotPlan(v,order);
    if(p.ready&&p.netMana>=8){v=finish(req(v,order));continue}
   }
   v=work(v,"refine",Math.min(40000,Math.max(4000,Math.ceil((needed-av.material)/personal.workQuote.out.material)*4000)));
  }else if(kind==="remains")v=work(v,"recover",24000);
  else if(kind==="crystal")v=buy(v,"condenseMana",{usePilot,channelOnly});
  else assert.fail(`Unexpected funding resource: ${kind}`);
 }
 const q=getQuote(v);
 assert.fail(`Bounded funding exhausted at ${v.now}ms: ${JSON.stringify({cost:q.cost,stock:v.stock,missing:q.missing})}`);
}
const buy=(v,op,options)=>once(funded(v,x=>api.status(x,op),options),op);
const stock=(v,cost,options)=>funded(v,()=>({cost}),options);
const settleTrial=(v,make,options)=>{
 const ready=funded(v,x=>api.trialPlan(x,make(x)),options),r=make(ready);
 return finish(req(ready,r));
};
const repurpose=w=>({type:"workforceOrder",id:w.id,firstMember:w.firstMember,cohortCount:w.count,quantity:1,mode:"repurpose",to:"refiner"});
const byMember=(v,member)=>v.capital.bodies.find(r=>r.firstMember<=member&&member<r.firstMember+r.count);
const lastPaid=(v,op)=>v.events.findLast(e=>e.type==="completed"&&e.op===op);
function exactSpend(before,after,cost){
 for(const [k,n] of Object.entries(after.stats.spent))assert.equal(n-before.stats.spent[k],cost[k]??0,k+" gross debit");
}
function partition(v,due){
 let split=v;for(const d of [173,911,2177])if(split.now+d<due)split=wait(split,d);
 assert.deepEqual(api.advanceTo(split,due),api.advanceTo(v,due),"irregular partition must match");
}
let common=api.start();
for(const [at,type,op] of opening)common=req(api.advanceTo(common,at),{type,...(op?{op}:{}),...(type==="empowerPolicy"?{mode:"highest"}:{})});
common=api.advanceTo(common,482572);
const tAt=common.events.find(e=>e.type==="thermalMatured")?.at;
assert(tAt&&common.activeTraits.imprintRefine==="Thermal"&&common.schema==="awakening-conversion-68","paid opening through Transmutation");
assert.equal(strongest(common).power,2);
assert.equal(byMember(common,strongest(common).firstMember).kind,"collector","converted participant keeps original receipt");
assert.throws(()=>api.load(api.save(common).replace("awakening-conversion-68","awakening-conversion-67")),/Incompatible save/);

let a=buy(common,"refine",{usePilot:false});
assert.deepEqual(a.events.findLast(e=>e.type==="completed"&&e.op==="refine"&&e.actor==="lich").out,{material:3});
assert(a.events.some(e=>e.type==="completed"&&e.op==="refine"&&e.actor!=="lich"),"paid independent refinement");
assert.deepEqual(api.developmentQuote(a,"imprintRefine").cost,{mana:80,remains:32,material:120});
a=buy(a,"developTransmutation");
assert.deepEqual(api.developmentQuote(a,"imprintRefine").cost,{mana:320,remains:128,material:480});
assert.deepEqual(api.status(a,"refine").workQuote.out,{material:7});
const core=strongest(a),firstFeed=api.production(core,a);
assert.equal(firstFeed.out.material,3+Math.floor(core.mastery/6)+4+4);
assert.deepEqual(firstFeed.cost,{mana:5,remains:2});
a=pause(a,"refiner");
a=buy(buy(a,"lattice"),"installCompression");
a=mod(a,"empower","refiner");
assert.deepEqual(api.status(a,"empower").cost,{mana:16});
a=req(a,{type:"empowerMode",mode:"crystal"});
assert.deepEqual(api.status(a,"empower").cost,{crystal:4});
a=req(a,{type:"empowerMode",mode:"pressure"});
assert.deepEqual(api.status(a,"empower").cost,{crystal:8});
a=req(a,{type:"empowerMode",mode:"raw"});
a=buy(a,"empower",{usePilot:false});
assert.deepEqual(api.status(a,"empower").cost,{mana:80});
a=req(a,{type:"empowerMode",mode:"pressure"});
assert.deepEqual(api.status(a,"empower").cost,{crystal:24});
a=req(a,{type:"empowerMode",mode:"crystal"});
assert.deepEqual(api.status(a,"empower").cost,{crystal:20});
const alternate=stock(a,{crystal:20},{usePilot:false});
a=once(alternate,"empower");
assert.equal(strongest(a).power,4);
assert.deepEqual(lastPaid(a,"empower").cost,{crystal:20});
assert.equal(alternate.stock.crystal-a.stock.crystal,20);
a=req(a,{type:"empowerMode",mode:"raw"});
a=pause(a,"refiner",false);
for(const expected of [{mana:44,remains:16,material:41},{mana:84,remains:26,material:96}]){
 assert.deepEqual(api.recipe(a,"refiner"),expected);
 a=funded(a,x=>api.status(x,"forge"));
 const start=pause(pause(a,"refiner"),"collector"),paid=once(start,"forge");
 exactSpend(start,paid,expected);
 assert.deepEqual(byMember(paid,paid.nextMember-1).cost,expected);
 a=pause(pause(paid,"collector",false),"refiner",false);
}
a=mod(a,"advance","refiner");
a=buy(a,"advance");
const lineage=api.inheritanceStatus(a,"refiner");
assert.equal(lineage.generation,1,"paid template inheritance");
const lineagePrice=api.recipe(a,"refiner");
assert.deepEqual(lineagePrice,{mana:133,remains:38,material:169});
a=buy(a,"forge");
assert.equal(byMember(a,a.nextMember-1).generation,1);
assert.deepEqual(byMember(a,a.nextMember-1).cost,lineagePrice);
const replacement=v=>repurpose(active(v,"collector")[0]);
a=funded(a,v=>api.workforceQuote(v,replacement(v)));
const correction=api.workforceQuote(a,replacement(a)),prep=req(a,replacement(a));
assert.equal(api.pendingBirth(prep,"refiner"),1);
assert.deepEqual(api.workforceQuote(prep,replacement(prep)).cost,correction.cost,"replacement quote excludes its own canceled admission");
const repaid=finish(req(prep,replacement(prep)));
assert.equal(repaid.capital.bodies.length,a.capital.bodies.length);
assert.equal(repaid.capital.repurposed.at(-1).reused.remains,correction.reused.remains);
a=repaid;
assert.throws(()=>thermalFormationTotal({kind:"refiner",first:100_000_000,discount:3},2),/supported integer range/);
assert.deepEqual(thermalFormationTotal({kind:"refiner",first:1,discount:0},2),{mana:118,remains:36,material:135});
report("A", {awakeningToTransmutationMs:tAt,firstChamber:{mana:80,remains:32,material:120},lineagePrice,repurpose:correction.cost,reuse:correction.reused,alternateCrystal:20,syntheticBoundary:"rejected"});

const lowStock=work(pause(common,"refiner"),"draw",1200000);
const low=api.trialPlan(lowStock,receiver(lowStock));
assert(mana(lowStock)>1152&&low.receiver.delivered<1152&&!low.qualified);
reject(lowStock,receiver(lowStock),/Receiver underprepared/);
let noPilot=buy(common,"deepenDraw",{usePilot:false});
noPilot=buy(noPilot,"developTransmutation",{usePilot:false});
noPilot=buy(noPilot,"forge",{usePilot:false});
assert.equal(count(noPilot,"thermalPilot"),0);
assert(count(noPilot,"draw")>count(common,"draw")&&noPilot.stats.produced.material>common.stats.produced.material);
const measuredPilot=pilot(a,[strongest(a)]),pilotQuote=api.pilotPlan(a,measuredPilot);
a=funded(a,v=>api.pilotPlan(v,pilot(v,[strongest(v)])),{usePilot:false});
const reaction=pilot(a,[strongest(a)]),pilotBefore=a;
a=finish(req(a,reaction));
const pilotEvent=a.events.findLast(e=>e.type==="thermalPilotSettled");
assert.equal(pilotEvent.reaction.grossMana,pilotEvent.reaction.burnMana+pilotEvent.out.mana);
assert(a.stats.produced.mana>pilotBefore.stats.produced.mana);
for(let i=0;i<4;i++)a=buy(a,"developExcavation");
for(let i=0;i<2;i++)a=buy(a,"deepenDraw");
while(levels(a,"imprintRefine")<5){
 const level=levels(a,"imprintRefine");
 while(total(a,"refiner")<Math.min(16,4+2*level))a=buy(a,"forge");
 a=buy(a,"developTransmutation");
}
while(total(a,"refiner")<16)a=buy(a,"forge");
report("B productive capital", {at:a.now,refiners:total(a,"refiner"),chambers:levels(a,"imprintRefine"),stock:a.stock,pilots:count(a,"thermalPilot")});
a=wait(a,48000);
const ready=funded(a,v=>api.trialPlan(v,receiver(v)));
const c5=api.trialPlan(ready,receiver(ready,5));
assert(c5.receiver.delivered>=1152&&c5.reaction.duration===1054&&!c5.qualified);
reject(ready,receiver(ready,5),/Receiver underprepared/);
const direct=api.trialPlan(ready,receiver(ready));
assert(direct.ready&&direct.qualified&&direct.reaction.duration===985);
assert.equal(direct.reaction.grossMana,direct.reaction.burnMana+direct.receiver.load+direct.receiver.surplus);
assert.equal(direct.receiver.conduitEnergy,96);
assert.deepEqual(direct.receiver.conduitPhysical,{remains:96,material:128});
assert.equal(direct.cost.mana,direct.receiver.feedCost.mana+2);
const admitted=req(ready,receiver(ready)),cJob=api.lichJob(admitted);
const conducted=finish(admitted);
partition(admitted,cJob.due);
const conduit=conducted.capital.infrastructure.find(r=>r.op==="conduit");
assert.deepEqual(conduit.cost,{remains:96,material:128});
assert.equal(conduit.internalMana,96);
assert.equal(conducted.investments.material-ready.investments.material,128);
assert.equal(conducted.stats.produced.material-ready.stats.produced.material,0);
assert.equal(conducted.stats.spent.mana-ready.stats.spent.mana,direct.cost.mana);
assert.equal(conducted.thermal.combustion.cinderProduced-ready.thermal.combustion.cinderProduced,direct.reaction.cinder);
report("B receiver", {at:cJob.due,transmutationToConductionMs:cJob.due-tAt,feed:direct.internallyRefined,paid:cJob.cost,principal:direct.receiver.conduitPhysical,gross:direct.reaction.grossMana,load:direct.receiver.load,surplus:direct.receiver.surplus,burn:direct.reaction.burnMana,cinder:direct.reaction.cinder});
let existing=settleTrial(ready,v=>trial(v,"trialConductionBinding",{},[strongest(v)]));
assert.equal(existing.activeTraits.imprintChannel,"Binding");
existing=buy(existing,"conduit");
assert.deepEqual(lastPaid(existing,"conduit").cost,{mana:6,remains:8,material:4});
existing=req(existing,{type:"abandonArchitecture",stage:"imprintChannel",assetId:api.abandonPreview(existing,"imprintChannel").assetId});
assert.equal(api.trialPlan(existing,receiver(existing)).receiver.load,1056);
const originalConduit=existing.capital.infrastructure.find(r=>r.op==="conduit");
existing=settleTrial(existing,receiver);
assert.deepEqual(existing.capital.infrastructure.filter(r=>r.op==="conduit"),[originalConduit]);

let energy=funded(conducted,v=>api.status(v,"createChanneler"));
assert.deepEqual(api.status(energy,"createChanneler").cost,{mana:96,remains:48,material:64});
energy=once(energy,"createChanneler");
const firstChanneler=active(energy,"channeler")[0];
assert.deepEqual(api.production(firstChanneler,energy),{cost:{remains:24},out:{mana:192},duration:12000});
const firstDraws=count(energy,"draw");
let independent=buy(energy,"createChanneler",{usePilot:false,channelOnly:true});
assert.equal(count(independent,"draw"),firstDraws);
assert(independent.stats.produced.mana>energy.stats.produced.mana,"independent paid generation during reinvestment");
assert.deepEqual(api.developmentQuote(independent,"imprintChannel").cost,{mana:240,remains:96,material:160});
independent=buy(independent,"developConduction",{usePilot:false,channelOnly:true});
assert.deepEqual(api.developmentQuote(independent,"imprintChannel").cost,{mana:960,remains:384,material:640});

let flow=pause(pause(pause(energy,"refiner"),"collector"),"channeler");
flow=stock(flow,{remains:74},{usePilot:false});
while(flow.stock.remains%72>=4)flow=once(flow,"compactRemains");
flow=pause(flow,"channeler",false);
const steady=flow.jobs.find(j=>j.op==="channel");
assert(steady?.flow&&!steady.outputDelay);
assert(mana(wait(flow,173))>mana(flow),"actual fractional steady flow");
flow=pause(flow,"channeler");
flow=req(flow,{type:"thermalFiring",mode:"burst"});
flow=pause(flow,"channeler",false);
const burst=flow.jobs.find(j=>j.op==="channel");
assert(burst?.outputDelay===8000&&burst.cost.remains===72);
const charged=wait(flow,8000);
assert.equal(mana(charged),mana(flow),"paid charge produces no early mana");
assert(charged.stats.spent.remains>flow.stats.spent.remains);
assert.equal(mana(api.advanceTo(charged,burst.due))-mana(flow),burst.out.mana);
const finalBurst=wait(flow,(Math.floor(flow.stock.remains/72)-1)*12000);
assert(finalBurst.jobs.some(j=>j.op==="channel")&&finalBurst.stock.remains>=72);
const dry=wait(once(finalBurst,"compactRemains"),12000);
assert(dry.events.some(e=>e.type==="channelFuelBlocked"&&e.at>=flow.now),"actual ongoing burst runs out of fuel");
const restarting=pause(dry,"collector",false);
const resumed=wait(restarting,48000);
assert(mana(resumed)>mana(dry),"paid remains supply resumes channeling");

const assembly=(v,method="Thermal",form=active(v,"channeler")[0],extra={})=>trial(v,"trialAssembly"+method,{
 birthGoal:6,...(method==="Thermal"?{intensity:2}:{}),...extra
},[form]);
let foundry=settleTrial(independent,assembly);
assert.equal(foundry.activeTraits.imprintAssembly,"Thermal");
foundry=buy(buy(foundry,"workshop"),"createAssembler");
foundry=req(foundry,{type:"demand",kind:"collector",count:1});
assert(foundry.jobs.some(j=>j.op==="assemble"),"paid ordinary delegated continuation");
foundry=finish(foundry,foundry.jobs.find(j=>j.op==="assemble"));
foundry=buy(foundry,"foundry");
if(!api.macro(foundry))foundry=wait(foundry,24000);
assert(api.macro(foundry),"paid Foundry");
report("B",{
 transmutationToConductionMs:cJob.due-tAt,conductionAt:cJob.due,
 productive:{refiners:total(ready,"refiner"),chambers:levels(ready,"imprintRefine"),materialFeed:direct.internallyRefined,pilots:count(ready,"thermalPilot"),produced:ready.stats.produced,spent:ready.stats.spent,stock:ready.stock,capital:api.capitalPrincipal(ready.commissionLedger.find(x=>x.stage==="imprintRefine"))},
 receiver:{load:direct.receiver.load,delivered:direct.receiver.delivered,surplus:direct.receiver.surplus,cinder:direct.reaction.cinder,existing:1056,underloadStock:mana(lowStock),c5ms:c5.reaction.duration},
 pilot:{paid:pilotEvent.cost,output:pilotEvent.out,quoted:pilotQuote.out},noPilot:{stock:noPilot.stock,refiners:total(noPilot,"refiner"),draws:count(noPilot,"draw")-count(common,"draw")},
 channel:{steady:steady.out,burst:burst.out,paidBurst:burst.cost,independentDraws:count(independent,"draw")-firstDraws,amplifier:1},foundryAt:foundry.now
});

function demand(v,n){return req(v,{type:"demand",kind:"refiner",count:n})}
function cancel(v){return req(v,{type:"cancelDemand",kind:"refiner"})}
function nativeRange(v,n,first=total(v,"refiner")+api.pendingBirth(v,"refiner"),assembler=active(v,"assembler")[0]){
 const discount=Math.min(3,v.architecture.refiner+assembler.generation);
 function base(k,x){return Math.max(1,x-Math.floor((x+1)*discount/4)-(k==="mana"&&v.activeTraits.imprintAssembly==="Runic"?1:0))}
 const inherited=api.inheritanceStatus(v,"refiner").premium;
 return Array.from({length:n},(_,i)=>{
  const m=first+i,nominal=[15+16*m+8*m*m,7+4*m+2*m*m,11+16*m+13*m*m];
  return Object.fromEntries(["mana","remains","material"].map((k,j)=>[k,base(k,[5,3,1][j])+Math.ceil(nominal[j]*(20-discount)/20)+(inherited[k]??0)]));
 });
}
function ordinaryGross(v,n,first){
 const assembler=active(v,"assembler")[0],bodies=nativeRange(v,n,first,assembler),fuel=api.production(assembler,v).cost.mana??0;
 return bodies.reduce((t,c)=>({mana:t.mana+c.mana+fuel,remains:t.remains+c.remains,material:t.material+c.material}),{mana:0,remains:0,material:0});
}
const withFuel=(cost,k,n)=>({...cost,[k]:(cost[k]??0)+n});
let c=buy(foundry,"developAssembly");
c=stock(c,{crystal:2});
c=req(c,{type:"thermalForgeBatch",batch:2});
const n=total(c,"refiner"),want=withFuel(ordinaryGross(c,2,n+1),"crystal",1);
const pending=v=>repurpose(active(v,"collector")[0]);
const qRep=api.workforceQuote(c,pending(c));
c=stock(c,Object.fromEntries(Object.keys(want).map(k=>[k,want[k]+(qRep.cost[k]??0)])));
const pendingRep=req(c,pending(c));
assert.equal(api.pendingBirth(pendingRep,"refiner"),1);
const competing=demand(pendingRep,2),frozen=competing.jobs.find(j=>j.birth==="refiner"&&j.pattern);
assert(frozen,"actual paid-input heated marginal admission competing with repurpose");
assert.deepEqual(frozen.cost,want);
assert.equal(frozen.pattern.formation.range.first,n+1);
const without=req(competing,{type:"stop"});
assert.equal(api.pendingBirth(without,"refiner"),2);
assert.deepEqual(without.jobs.find(j=>j.id===frozen.id).cost,want);
const canceled=cancel(without);
assert.equal(api.pendingBirth(canceled,"refiner"),0);
assert.deepEqual(canceled.stock,without.stock);
assert.equal(canceled.capital.bodies.length,without.capital.bodies.length);
assert.equal(canceled.events.findLast(e=>e.type==="demandReturned").count,2);
const admittedAgain=demand(canceled,2),batch=admittedAgain.jobs.find(j=>j.pattern?.method==="Thermal");
assert(batch&&batch.pattern.formation.range.first===n);
assert.deepEqual(batch.cost,withFuel(ordinaryGross(canceled,2,n),"crystal",1));
partition(admittedAgain,batch.due);
c=finish(admittedAgain,batch);
const exact=nativeRange(canceled,2,n),receipt=byMember(c,admittedAgain.nextMember);
assert.equal(receipt.count,2);
assert.deepEqual(receipt.physicalRange.base,{remains:1,material:1});
assert.equal(receipt.cost.material,exact[0].material+exact[1].material);
assert.notEqual(exact[0].material,exact[1].material);
const built=c.workers.find(w=>w.firstMember===receipt.firstMember);
const quote=api.workforceQuote(c,{id:built.id,firstMember:built.firstMember,cohortCount:built.count,quantity:built.count,mode:"reclaim"});
assert.deepEqual(quote.principal,{remains:receipt.cost.remains,material:receipt.cost.material});
assert.equal(quote.output.material,exact.reduce((n,m)=>n+Math.floor(m.material/3),0));
const capital=auditCapital(c);
assert(capital.birthReceipts.some(r=>r.jobId===batch.id&&r.physicalRange));
assert.deepEqual(api.load(api.save(c)),c,"exact schema68 journal replay");

let binding=req(c,{type:"abandonArchitecture",stage:"imprintAssembly",assetId:api.abandonPreview(c,"imprintAssembly").assetId});
binding=settleTrial(binding,v=>assembly(v,"Binding"));
assert.equal(binding.activeTraits.imprintAssembly,"Binding");
binding=req(binding,{type:"bindingAssemblyBatch",batch:2});
binding=stock(binding,ordinaryGross(binding,2));
const bindingStart=demand(binding,2),bindingBatch=bindingStart.jobs.find(j=>j.pattern?.method==="Binding");
assert(bindingBatch&&bindingBatch.pattern.formation.range.kind==="refiner","paid mixed Thermal/Binding marginal quote");
assert.deepEqual(bindingBatch.cost,ordinaryGross(binding,2));
binding=finish(bindingStart,bindingBatch);
auditCapital(binding,{replay:false});

let runic=req(c,{type:"abandonArchitecture",stage:"imprintAssembly",assetId:api.abandonPreview(c,"imprintAssembly").assetId});
runic=buy(mod(runic,"advance","collector"),"advance");
for(let i=0;i<8&&runic.architecture.collector<2;i++)runic=buy(wait(runic,12000),"advance");
assert.equal(runic.architecture.collector,2,"earned collector template for the Runic remains ratio");
const runicTrial=v=>{
 const w=active(v,"channeler")[0],q=api.production(w,v,true);
 return assembly(v,"Runic",w,{birthGoal:q.cost.remains});
};
const runicQuote=api.trialPlan(runic,runicTrial(runic));
assert(runicQuote.qualified,runicQuote.metric);
runic=settleTrial(runic,runicTrial);
runic=buy(runic,"developAssembly");
const patient=api.demandStatus(runic,"refiner").patientQuote;
assert(patient?.formation&&patient.savedMana>0);
const unsaved=ordinaryGross(runic,patient.count);
assert.deepEqual(patient.cost,{...unsaved,mana:unsaved.mana-patient.savedMana});
assert(patient.savedMana<=patient.formation.unit.mana*patient.count);
report("C",{nonuniform:{frozen:want,paid:batch.cost,memberPhysical:exact.map(({remains,material})=>({remains,material})),reclaim:quote.output},
 mixedBinding:{paid:bindingBatch.cost},runic:{qualification:runicQuote.metric,patient:patient.cost,oldSetupSaved:patient.savedMana},
 audit:{capital:true,replay:true,partition:true,schema67Rejected:true}});

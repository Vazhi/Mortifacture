import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {createHash} from "node:crypto";
import {closeSync,existsSync,fsyncSync,mkdirSync,openSync,readFileSync,realpathSync,renameSync,writeFileSync} from "node:fs";
import {isAbsolute,join,relative,resolve} from "node:path";
import {fileURLToPath} from "node:url";
import {conversionOpening as api,thermalFormationTotal} from "./conversion-opening.mjs";
import {auditCapital} from "./capital-provenance.mjs";

const [selector,flag,dir,...extra]=process.argv.slice(2);
const stage={"--stage=remaining":"remaining","--stage=downstream":"downstream"}[selector];
assert(["remaining","downstream"].includes(stage)&&flag==="--checkpoint-dir"&&dir&&extra.length===0,
 "Usage: node prototype/n30-v2-tests.mjs --stage=remaining|--stage=downstream --checkpoint-dir <local-dir>");
const root=realpathSync(fileURLToPath(new URL("../",import.meta.url)));
function outsideRoot(path){
 const rel=relative(root,path);
 return rel===".."||rel.startsWith("../")||isAbsolute(rel);
}
const directory=resolve(dir);
assert(outsideRoot(directory),"Use a checkpoint directory outside the repository");
let ancestor=directory;
while(!existsSync(ancestor))ancestor=resolve(ancestor,"..");
assert(outsideRoot(realpathSync(ancestor)),"Checkpoint directory resolves inside the repository");
mkdirSync(directory,{recursive:true,mode:0o700});
const checkpointDir=realpathSync(directory);
const files=["conversion-opening.mjs","task-scheduler.mjs","mana-flow.mjs","capital-provenance.mjs","economic-evidence.mjs","n30-v2-tests.mjs"];
const hash=(value,algorithm="sha256")=>createHash(algorithm).update(value).digest("hex");
const source={
 revision:execFileSync("git",["rev-parse","HEAD"],{cwd:root,encoding:"utf8"}).trim(),
 blobs:Object.fromEntries(files.map(file=>{
  const bytes=readFileSync(new URL(file,import.meta.url));
  return [file,hash(Buffer.concat([Buffer.from("blob "+bytes.length+"\0"),bytes]),"sha1")];
 }))
};
const checkpointPath=name=>join(checkpointDir,name+".json");
function writeDurable(path,value,flag){
 const fd=openSync(path,flag,0o600);
 try{writeFileSync(fd,JSON.stringify(value)+"\n");fsyncSync(fd)}finally{closeSync(fd)}
}
function syncCheckpointDirectory(){
 const fd=openSync(checkpointDir,"r");
 try{fsyncSync(fd)}finally{closeSync(fd)}
}
function checkpointSummary(v,name){
 const op=name==="foundry"?"foundry":"createChanneler",receipt=lastPaid(v,op);
 assert.equal(v.schema,"awakening-conversion-68");
 assert.equal(v.activeTraits.imprintChannel,"Thermal");
 assert(receipt&&total(v,"channeler")>0,"Checkpoint lacks a paid channeler");
 if(name==="foundry"){
  assert(api.macro(v)&&v.activeTraits.imprintAssembly==="Thermal"&&api.developmentLevel(v,"imprintChannel")===1,
   "Checkpoint lacks paid Thermal Foundry and amplifier");
  assert(lastPaid(v,"developConduction")&&lastPaid(v,"trialAssemblyThermal")&&lastPaid(v,"assemble"));
 }else assert(!api.macro(v)&&total(v,"channeler")===1&&count(v,"createChanneler")===1,"Expected first paid channeler");
 return {at:v.now,stock:v.stock,manaFraction:v.manaFraction,roles:Object.fromEntries(Object.keys(api.kinds).map(k=>[k,total(v,k)])),
  receipt:{jobId:receipt.jobId,op:receipt.op,cost:receipt.cost},bodyReceipts:v.capital.bodies.length,
  infrastructureReceipts:v.capital.infrastructure.length,commands:v.journal.length};
}
function stateHash(v){
 return hash(JSON.stringify(v,(_,value)=>value&&typeof value==="object"&&!Array.isArray(value)
  ?Object.fromEntries(Object.keys(value).sort().map(key=>[key,value[key]])):value));
}
function saveCheckpoint(name,v){
 const path=checkpointPath(name),temp=path+"."+process.pid+".tmp",journal=api.save(v);
 assert(!existsSync(path),"Existing checkpoint must be preserved: "+path);
 const summary=checkpointSummary(v,name);
 writeDurable(temp,{format:1,stage:name,source,summary,journal,journalHash:hash(journal),stateHash:stateHash(v)},"wx");
 renameSync(temp,path);
 syncCheckpointDirectory();
 report("checkpoint saved",{path,source,summary});
}
function loadCheckpoint(name){
 const path=checkpointPath(name),data=JSON.parse(readFileSync(path,"utf8"));
 assert(data.format===1&&data.stage===name&&/^[0-9a-f]{40}$/.test(data.source?.revision??"")
  &&files.every(file=>/^[0-9a-f]{40}$/.test(data.source?.blobs?.[file]??"")),"Invalid checkpoint provenance: "+path);
 assert.equal(hash(data.journal),data.journalHash,"Journal checksum: "+path);
 const v=api.load(data.journal);
 assert.equal(api.save(v),data.journal,"Canonical journal: "+path);
 assert.deepEqual(checkpointSummary(v,name),data.summary,"Paid checkpoint summary: "+path);
 assert.equal(stateHash(v),data.stateHash,"Exact checkpoint state under current source: "+path);
 report("checkpoint replayed",{path,recordedSource:data.source,currentSource:source,summary:data.summary});
 return v;
}

// Paid owner opening used by thermal-pilot-tests.mjs. All route stock comes
// from journaled actions.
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
function report(name,data){
 writeDurable(join(checkpointDir,"outcomes.jsonl"),{name,recordedAt:new Date().toISOString(),revision:source.revision,stage,data},"a");
 console.log(name,JSON.stringify(data));
}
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
function funded(v,getQuote,{usePilot=true}={}){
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
  else if(kind==="crystal")v=buy(v,"condenseMana",{usePilot});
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
function prepareFirstChanneler(){
 let common=api.start();
 for(const [at,type,op] of opening)common=req(api.advanceTo(common,at),{type,...(op?{op}:{}),...(type==="empowerPolicy"?{mode:"highest"}:{})});
 common=api.advanceTo(common,482572);
 const tAt=common.events.find(e=>e.type==="thermalMatured")?.at;
 assert(tAt&&common.activeTraits.imprintRefine==="Thermal"&&common.schema==="awakening-conversion-68","paid opening through Transmutation");
 assert.equal(strongest(common).power,2);
 assert.equal(byMember(common,strongest(common).firstMember).kind,"collector","converted participant keeps original receipt");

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
 report("prefix affected admission", {at:a.now,transmutationAt:tAt,lineagePrice,repurpose:correction.cost,reuse:correction.reused});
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
 const direct=api.trialPlan(ready,receiver(ready));
 assert(direct.ready&&direct.qualified&&direct.reaction.duration===985);
 assert.equal(direct.reaction.grossMana,direct.reaction.burnMana+direct.receiver.load+direct.receiver.surplus);
 assert.equal(direct.receiver.conduitEnergy,96);
 assert.deepEqual(direct.receiver.conduitPhysical,{remains:96,material:128});
 assert.equal(direct.cost.mana,direct.receiver.feedCost.mana+2);
 const admitted=req(ready,receiver(ready)),cJob=api.lichJob(admitted);
 const conducted=finish(admitted);
 const conduit=conducted.capital.infrastructure.find(r=>r.op==="conduit");
 assert.deepEqual(conduit.cost,{remains:96,material:128});
 assert.equal(conduit.internalMana,96);
 assert.equal(conducted.investments.material-ready.investments.material,128);
 assert.equal(conducted.stats.produced.material-ready.stats.produced.material,0);
 assert.equal(conducted.stats.spent.mana-ready.stats.spent.mana,direct.cost.mana);
 assert.equal(conducted.thermal.combustion.cinderProduced-ready.thermal.combustion.cinderProduced,direct.reaction.cinder);
 report("B receiver", {at:cJob.due,transmutationToConductionMs:cJob.due-tAt,feed:direct.internallyRefined,paid:cJob.cost,principal:direct.receiver.conduitPhysical,gross:direct.reaction.grossMana,load:direct.receiver.load,surplus:direct.receiver.surplus,burn:direct.reaction.burnMana,cinder:direct.reaction.cinder});
 let energy=funded(conducted,v=>api.status(v,"createChanneler"));
 assert.deepEqual(api.status(energy,"createChanneler").cost,{mana:96,remains:48,material:64});
 energy=once(energy,"createChanneler");
 const firstChanneler=active(energy,"channeler")[0];
 assert.deepEqual(api.production(firstChanneler,energy),{cost:{remains:24},out:{mana:192},duration:12000});
 return energy;
}

function ledger(v){
 return {at:v.now,stock:v.stock,netMana:mana(v),grossMana:v.stats.produced.mana+v.manaProducedFraction/1e6,
  spentMana:v.stats.spent.mana+v.manaSpentFraction/1e6,producedRemains:v.stats.produced.remains,
  spentRemains:v.stats.spent.remains,manaFraction:v.manaFraction};
}
function fundIndependent(v,op){
 for(let i=0;i<6;i++){
  const q=api.status(v,op);
  if(q.ready)return v;
  const a=api.available(v),jobs=v.jobs.filter(j=>j.op==="channel");
  assert(jobs.length&&jobs.every(j=>j.flow&&!j.outputDelay),JSON.stringify({op,ledger:ledger(v),missing:q.missing,jobs}));
  const material=Math.max(0,q.cost.material-a.material);
  const refine=api.status(v,"refine").workQuote,cycles=Math.ceil(material/refine.out.material);
  const neededMana=q.cost.mana+cycles*refine.cost.mana,neededRemains=q.cost.remains+cycles*refine.cost.remains;
  if(a.mana<neededMana){
   const rate=jobs.reduce((n,j)=>n+j.out.mana/(j.due-j.start),0);
   const before=ledger(v),ms=Math.min(...jobs.map(j=>j.due-v.now),Math.ceil((neededMana-a.mana)/rate)+1);
   v=wait(v,ms);
   assert(mana(v)>before.netMana,JSON.stringify({op,neededMana,neededRemains,before,after:ledger(v)}));
  }else if(a.remains<neededRemains){
   const next=v.jobs.filter(j=>j.op==="collect").reduce((t,j)=>Math.min(t,j.due),Infinity);
   assert(Number.isFinite(next),JSON.stringify({op,neededRemains,ledger:ledger(v)}));
   v=api.advanceTo(v,next);
  }else if(cycles){
   v=work(v,"refine",cycles*refine.duration);
  }else assert.fail(op+": "+q.missing.join(" · "));
 }
 assert(api.status(v,op).ready,JSON.stringify({op,ledger:ledger(v),missing:api.status(v,op).missing}));
 return v;
}
const assembly=(v,method="Thermal",form=active(v,"channeler")[0],extra={})=>trial(v,"trialAssembly"+method,{
 birthGoal:6,...(method==="Thermal"?{intensity:2}:{}),...extra
},[form]);
function prepareFoundry(energy){
 let independent=pause(energy,"refiner");
 const start=ledger(independent);
 independent=fundIndependent(independent,"createChanneler");
 independent=once(independent,"createChanneler");
 assert.equal(total(independent,"channeler"),2);
 const second=lastPaid(independent,"createChanneler"),secondAt=ledger(independent);
 assert.deepEqual(second.cost,{mana:96,remains:48,material:64});
 assert(secondAt.grossMana>start.grossMana,"Independent mana during second channeler settlement");
 assert.deepEqual(api.developmentQuote(independent,"imprintChannel").cost,{mana:240,remains:96,material:160});
 independent=once(fundIndependent(independent,"developConduction"),"developConduction");
 const amp=lastPaid(independent,"developConduction");
 assert.deepEqual(amp.cost,{mana:240,remains:96,material:160});
 assert.deepEqual(api.developmentQuote(independent,"imprintChannel").cost,{mana:960,remains:384,material:640});
 for(const op of ["draw","thermalPilot"])assert.equal(count(independent,op),count(energy,op));
 assert(!independent.journal.slice(energy.journal.length).some(({request:r})=>r.op==="draw"||r.type==="thermalPilot"));
 report("B independent reinvestment",{start,second:{paid:second.cost,ledger:secondAt},amplifier:{paid:amp.cost,ledger:ledger(independent)},personalDraws:0,pilots:0});

 let flow=pause(pause(energy,"refiner"),"channeler");
 flow=stock(flow,{remains:74},{usePilot:false});
 flow=pause(flow,"collector");
 // Set the last funded burst to leave at most three remains. One paid compact
 // during that final service deprives the channeler of its remaining fuel.
 for(let i=0;flow.stock.remains%72>=4&&i<18;i++)flow=once(flow,"compactRemains");
 assert(flow.stock.remains%72<4);
 flow=pause(flow,"channeler",false);
 const steady=flow.jobs.find(j=>j.op==="channel");
 assert(steady?.flow&&!steady.outputDelay);
 const partial=wait(flow,173);
 assert.equal(Math.round((mana(partial)-mana(flow))*1e6),steady.out.mana*173*1e6/12000);
 assert.notEqual(partial.manaFraction,flow.manaFraction);
 report("B steady fraction",{before:ledger(flow),after:ledger(partial),quote:steady.out});
 flow=req(pause(flow,"channeler"),{type:"thermalFiring",mode:"burst"});
 flow=pause(flow,"channeler",false);
 const burst=flow.jobs.find(j=>j.op==="channel");
 assert(burst?.outputDelay===8000&&burst.cost.remains===72);
 const charged=wait(flow,8000),released=api.advanceTo(charged,burst.due);
 assert.equal(mana(charged),mana(flow),"Paid charge produces no early mana");
 assert(charged.stats.spent.remains>flow.stats.spent.remains);
 assert.equal(mana(released)-mana(flow),burst.out.mana);
 const cycles=Math.floor(flow.stock.remains/72);
 assert(cycles>=1&&cycles<=256,"Bounded paid fuel allocation: "+flow.stock.remains);
 const finalBurst=wait(flow,(cycles-1)*12000);
 const finalJob=finalBurst.jobs.find(j=>j.op==="channel");
 assert(finalJob&&finalBurst.stock.remains>=72&&finalBurst.stock.remains<76);
 const dry=api.advanceTo(once(finalBurst,"compactRemains"),finalJob.due);
 const blocked=dry.events.find(e=>e.type==="channelFuelBlocked"&&e.jobId===finalJob.id);
 assert(blocked&&dry.stock.remains<72,"Actual ongoing burst runs out of remains");
 const resumed=wait(pause(dry,"collector",false),48000);
 assert(mana(resumed)>mana(dry)&&resumed.events.some(e=>e.type==="started"&&e.op==="channel"&&e.at>dry.now),
  "Paid collectors automatically resume channeling");
 report("B delayed burst and fuel",{start:ledger(flow),charge:ledger(charged),release:ledger(released),lastAllocation:ledger(finalBurst),
  dry:ledger(dry),blocked,resumed:ledger(resumed),burstOutput:burst.out});

 let foundry=settleTrial(independent,assembly);
 assert.equal(foundry.activeTraits.imprintAssembly,"Thermal");
 const assembled=lastPaid(foundry,"trialAssemblyThermal");
 foundry=buy(buy(foundry,"workshop"),"createAssembler");
 foundry=req(foundry,{type:"demand",kind:"collector",count:1});
 const delegated=foundry.jobs.find(j=>j.op==="assemble");
 assert(delegated,"Paid ordinary delegated continuation");
 foundry=finish(foundry,delegated);
 foundry=buy(foundry,"foundry");
 if(!api.macro(foundry))foundry=wait(foundry,24000);
 assert(api.macro(foundry),"Paid Foundry");
 saveCheckpoint("foundry",foundry);
 report("B paid Assembly and Foundry",{assembly:assembled.cost,delegated:delegated.cost,foundry:lastPaid(foundry,"foundry").cost,ledger:ledger(foundry)});
 return foundry;
}

function demand(v,n){return req(v,{type:"demand",kind:"refiner",count:n})}
function cancel(v){return req(v,{type:"cancelDemand",kind:"refiner"})}
const resources=["mana","remains","material"];
const combine=(...costs)=>Object.fromEntries([...new Set(costs.flatMap(Object.keys))]
 .map(k=>[k,costs.reduce((sum,c)=>sum+(c[k]??0),0)]));
function marginal(first,discount){
 const n=BigInt(first);
 const coefficients=[15n+16n*n+8n*n*n,7n+4n*n+2n*n*n,11n+16n*n+13n*n*n];
 return Object.fromEntries(resources.map((k,i)=>[k,Number((coefficients[i]*BigInt(20-discount)+19n)/20n)]));
}
function oldBase(v,kind,discount,delegated=false){
 const nominal={collector:{mana:3,remains:2},refiner:{mana:5,remains:3,material:1}}[kind];
 const base=Object.fromEntries(Object.entries(nominal).map(([k,n])=>[k,Math.max(1,n-Math.floor((n+1)*discount/4))]));
 if(v.familyResearch?.Runic&&Object.values(v.activeTraits).includes("Runic"))base.mana=Math.max(1,base.mana-1);
 if(delegated&&v.activeTraits.imprintAssembly==="Runic"){
  base.mana=Math.max(1,base.mana-1);
  base.remains=Math.max(1,base.remains-1);
  if(base.material)base.material=Math.max(1,base.material-Math.min(3,levels(v,"imprintAssembly")));
 }
 return base;
}
function inheritancePremium(v,kind){
 const cap=kind==="collector"?2:3;
 const gen=Math.min(v.architecture[kind],v.inheritance[kind]??cap),excess=Math.max(0,gen-cap);
 return excess?{mana:2*excess+excess*excess,remains:excess}:{};
}
function nativeRange(v,n,first,assembler){
 const discount=Math.min(3,v.architecture.refiner+assembler.generation);
 const base=combine(oldBase(v,"refiner",discount,true),inheritancePremium(v,"refiner"));
 const members=Array.from({length:n},(_,i)=>combine(base,marginal(first+i,discount)));
 const operatingMana=Math.max(0,assembler.power-assembler.generation)+(v.activeTraits.imprintAssembly==="Thermal"?1+levels(v,"imprintAssembly"):0);
 const master=v.capital.masterRunes.find(r=>r.jobId===v.runeInheritance&&v.commissionLedger.some(a=>a.id===r.sourceAssetId&&a.retiredAt===null&&a.method==="Runic"));
 const rune=master?{mana:4,material:2}:{};
 return {members,base,cost:combine(...members,{mana:n*operatingMana},...Array.from({length:n},()=>rune))};
}
function manualRefiner(v,first){
 const d=Math.min(3,v.architecture.refiner);
 return combine(oldBase(v,"refiner",d),marginal(first,d),inheritancePremium(v,"refiner"));
}
function arithmetic(){
 const max=Number.MAX_SAFE_INTEGER;
 assert.throws(()=>thermalFormationTotal({kind:"refiner",first:100_000_000,discount:3},2),/supported integer range/);
 for(const discount of [0,3]){
  const range={kind:"refiner",first:17,discount},base={remains:2,material:1},divisor={remains:2,material:3};
  const expected=combine(...Array.from({length:63},(_,i)=>Object.fromEntries(Object.entries(combine(base,marginal(17+i,discount)))
   .map(([k,n])=>[k,Math.floor(n/(divisor[k]??1))]))));
  assert.deepEqual(thermalFormationTotal(range,63,{base,divisor}),expected);
  assert.deepEqual(combine(thermalFormationTotal(range,31,{base,divisor}),
   thermalFormationTotal({...range,first:48},32,{base,divisor})),expected);
  assert.deepEqual(thermalFormationTotal(range,0,{base,divisor}),{mana:0,remains:0,material:0});
 }
 const range={kind:"refiner",first:1,discount:0};
 assert.equal(thermalFormationTotal(range,1,{base:{material:max-40}}).material,max);
 assert.throws(()=>thermalFormationTotal(range,1,{base:{material:max-39}}),/supported integer range/);
 report("C synthetic arithmetic",{discounts:[0,3],count:63,split:31,safeInteger:max,overLimit:"rejected"});
}
const canceledEffects=(before,after)=>{
 assert.deepEqual(after.stock,before.stock);
 assert.deepEqual(after.stats.spent,before.stats.spent);
 assert.deepEqual(after.capital.bodies,before.capital.bodies);
 assert.deepEqual(after.thermal.combustion,before.thermal.combustion);
 assert.equal(after.nextMember,before.nextMember);
};
const quiet=v=>pause(pause(pause(v,"collector"),"refiner"),"channeler");
const unquiet=v=>pause(pause(v,"collector",false),"channeler",false);
const pending=v=>repurpose(active(v,"collector")[0]);
const cinder=v=>v.thermal.combustion.cinderProduced;
function replacementEdge(foundry){
 let v=foundry;
 for(let tries=0;tries<4;tries++){
  const n=total(v,"refiner"),lower=manualRefiner(v,n),higher=manualRefiner(v,n+1);
  const correction=api.workforceQuote(v,pending(v));
  const floor=Object.fromEntries(resources.map(k=>[k,Math.max(lower[k],correction.cost[k]??0)]));
  const fundedEdge=quiet(stock(v,floor,{usePilot:false}));
  const a=api.available(fundedEdge);
  if(resources.some(k=>a[k]<lower[k])||!Object.entries(correction.cost).every(([k,x])=>a[k]>=x)){
   v=unquiet(fundedEdge);
   continue;
  }
  if(resources.every(k=>a[k]>=higher[k])){
   v=unquiet(once(fundedEdge,"forge"));
   continue;
  }
  const r=pending(fundedEdge),before=req(fundedEdge,r),old=api.lichJob(before),q=api.status(before,"forge");
  assert.equal(api.pendingBirth(before,"refiner"),1);
  assert.deepEqual(api.recipe(before,"refiner"),higher,"Concurrent acquisitions retain incoming commitment");
  assert(q.ready,q.missing.join(" · "));
  assert.deepEqual(q.cost,lower);
  const admitted=req(before,{type:"invoke",op:"forge"}),job=api.lichJob(admitted);
  assert.equal(job?.op,"forge");
  assert.deepEqual(job.cost,q.cost);
  assert.deepEqual(api.status(admitted,"forge").cost,job.cost,"Current admission remains frozen");
  assert(!admitted.jobs.some(j=>j.id===old.id));
  assert(admitted.events.some(e=>e.type==="stopped"&&e.jobId===old.id));
  canceledEffects(before,admitted);
  const settled=finish(admitted);
  exactSpend(admitted,settled,lower);
  assert.deepEqual(byMember(settled,admitted.nextMember).cost,lower);
  report("C D2 manual replacement",{available:a,paid:job.cost,oldMargin:higher,canceledJob:old.id,birthJob:job.id});
  return settled;
 }
 assert.fail("Unable to prepare paid manual affordability edge: "+JSON.stringify(ledger(v)));
}
function collectCancellation(v,job){
 const after=cancel(v);
 canceledEffects(v,after);
 assert(!after.jobs.some(j=>j.id===job.id));
 assert.equal(after.events.findLast(e=>e.type==="demandReturned"&&e.id===job.demandId)?.count,job.birthCount);
 assert.equal(api.queued(after,"refiner"),0);
 return after;
}
function verifyDownstream(foundry){
 arithmetic();
 let c=unquiet(replacementEdge(foundry));
 c=buy(buy(buy(c,"developAssembly"),"expandWorkshop"),"createAssembler");
 c=buy(c,"installPressureChamber");
 c=stock(buy(c,"densifyMaterial"),{crystal:2});
 c=req(c,{type:"thermalForgeBatch",batch:2});
 const n=total(c,"refiner"),[a,b]=active(c,"assembler");
 assert(a&&b,"Two independent paid assembler commitments");
 const earliest=combine(nativeRange(c,2,n+1,a).cost,{crystal:1});
 const later=combine(nativeRange(c,2,n+3,b).cost,{crystal:1});
 const qRep=api.workforceQuote(c,pending(c));
 const repurposeCost=combine(oldBase(c,"refiner",0),marginal(n+2,0));
 c=pause(c,"refiner",false);
 c=quiet(stock(c,combine(earliest,later,
  Object.fromEntries(Object.keys(repurposeCost).map(k=>[k,Math.max(repurposeCost[k],qRep.cost[k]??0)])))));
 const incoming=req(c,pending(c));
 assert.equal(api.pendingBirth(incoming,"refiner"),1);
 const competing=demand(incoming,4);
 const first=competing.jobs.find(j=>j.actor===a.id),survivor=competing.jobs.find(j=>j.actor===b.id);
 assert(first?.pattern?.method==="Thermal"&&survivor?.pattern?.method==="Thermal","Two paid-input batch admissions");
 assert.equal(first.pattern.formation.range.first,n+1);
 assert.equal(survivor.pattern.formation.range.first,n+3);
 assert.deepEqual(first.cost,earliest);
 assert.deepEqual(survivor.cost,later);
 const changeRole=repurpose(competing.workers.find(w=>w.id===first.actor)),quote=api.workforceQuote(competing,changeRole);
 const assemblerReceipt=byMember(competing,changeRole.firstMember);
 const reuse={remains:Math.floor(assemblerReceipt.physicalPerBody.remains/2),material:Math.floor(assemblerReceipt.physicalPerBody.material/3)};
 assert.deepEqual(quote.reused,reuse);
 assert.equal(quote.formation.range.first,n+2,"Projected margin excludes selected batch and replaced lich job");
 assert.deepEqual(quote.cost,combine(repurposeCost,{remains:-reuse.remains,material:-reuse.material}));
 const correction=req(competing,changeRole),correctionJob=api.lichJob(correction);
 assert.deepEqual(correctionJob.cost,quote.cost);
 canceledEffects(competing,correction);
 assert.deepEqual(correction.jobs.find(j=>j.id===survivor.id),survivor,"Surviving immutable admission");
 assert(!correction.jobs.some(j=>j.id===first.id||j.id===api.lichJob(incoming).id));
 assert.equal(api.queued(correction,"refiner"),2);
 assert.equal(api.pendingBirth(correction,"refiner"),3);
 assert.equal(correction.events.findLast(e=>e.type==="demandReturned"&&e.id===first.demandId)?.count,2);
 c=collectCancellation(correction,survivor);
 const corrected=finish(c,correctionJob);
 exactSpend(c,corrected,quote.cost);
 assert.equal(cinder(corrected),cinder(c));
 assert.equal(corrected.nextMember,c.nextMember);
 assert.equal(total(corrected,"refiner"),n+1);
 assert.equal(byMember(corrected,changeRole.firstMember).jobId,assemblerReceipt.jobId);
 const reused=corrected.capital.repurposed.at(-1);
 assert.deepEqual(reused.reused,reuse);
 assert.equal(reused.firstMember,changeRole.firstMember);
 report("C D1 selected cancellation",{selected:first.id,frozen:survivor.cost,returned:2,secondCancellation:survivor.birthCount,
  margin:quote.formation.range.first,paid:quote.cost,reused,body:assemblerReceipt.jobId});
 c=corrected;

 const assembler=active(c,"assembler")[0],margin=total(c,"refiner"),expected=nativeRange(c,2,margin,assembler);
 const admittedAgain=demand(c,2),batch=admittedAgain.jobs.find(j=>j.pattern?.method==="Thermal");
 assert(batch&&batch.pattern.formation.range.first===margin);
 assert.deepEqual(batch.cost,combine(expected.cost,{crystal:1}));
 assert.equal(expected.base.remains,2);
 assert.equal(expected.base.material,1);
 assert.deepEqual(batch.pattern.formation.unit,oldBase(c,"refiner",1,true));
 const reserved=admittedAgain.stock.crystal;
 assert(reserved<=api.chamberStatus(admittedAgain).capacity,"Paid crystals fit in the installed chamber");
 const reserve={type:"chamberReserve",quantity:reserved};
 const withoutFuel=req(c,reserve);
 assert(Object.entries(nativeRange(c,1,margin,assembler).cost).every(([k,x])=>api.available(withoutFuel)[k]>=x),
  "An ordinary member is affordable at the aggregate batch fuel shortage");
 const blocked=demand(withoutFuel,2);
 assert.equal(api.queued(blocked,"refiner"),2);
 assert.equal(api.pendingBirth(blocked,"refiner"),0);
 const deprived=req(admittedAgain,reserve),failed=api.advanceTo(deprived,batch.due);
 const failure=failed.events.find(e=>e.type==="failed"&&e.jobId===batch.id);
 assert.equal(failure?.settlement.blocker,"input-shortage");
 canceledEffects(deprived,failed);
 assert.equal(api.queued(failed,"refiner"),2);
 assert.equal(api.pendingBirth(failed,"refiner"),0);
 report("C indivisible insufficient batch",{cost:batch.cost,stored:reserved,returned:2,failure:failure.settlement});

 partition(admittedAgain,batch.due);
 c=finish(admittedAgain,batch);
 exactSpend(admittedAgain,c,batch.cost);
 assert.equal(cinder(c)-cinder(admittedAgain),1);
 const receipt=byMember(c,admittedAgain.nextMember);
 assert.equal(receipt.count,2);
 assert.deepEqual(receipt.physicalRange.base,{remains:2,material:1});
 assert.equal(receipt.cost.material,expected.members.reduce((sum,m)=>sum+m.material,0));
 assert.notEqual(expected.members[0].material,expected.members[1].material);
 const recovered=[];
 for(const [i,member] of expected.members.entries()){
  const identity=receipt.firstMember+i,w=c.workers.find(w=>w.firstMember===identity);
  assert(w,"Expected paid member at recoverable prefix");
  const request={type:"workforceOrder",id:w.id,firstMember:identity,cohortCount:w.count,quantity:1,mode:"reclaim"};
  const q=api.workforceQuote(c,request),out={remains:Math.floor(member.remains/2),material:Math.floor(member.material/3)};
  assert.deepEqual(q.principal,{remains:member.remains,material:member.material});
  assert.deepEqual(q.output,out);
  const before=c;
  c=finish(req(c,request));
  exactSpend(before,c,{});
  for(const [k,n] of Object.entries(out))assert.equal(c.stock[k]-before.stock[k],n);
  assert(c.events.some(e=>e.type==="workforceDismantled"&&e.firstMember===identity));
  recovered.push({identity,principal:q.principal,credited:out});
 }
 assert.notDeepEqual(recovered[0].credited,recovered[1].credited);
 report("C paid nonuniform and individual salvage",{paid:batch.cost,recovered,partition:true});

 c=req(c,{type:"thermalForgeBatch",batch:1});
 c=req(c,{type:"chamberRoute",operation:"assemble",materialTarget:null});
 c=req(c,{type:"combustionFuel",resource:"matrix"});
 c=req(c,{type:"chamberPolicy",mode:"combustion",target:0});
 const body=nativeRange(c,1,total(c,"refiner"),active(c,"assembler")[0]);
 c=quiet(stock(unquiet(c),combine(body.cost,{matrix:1})));
 const heated=demand(c,1),ordinary=heated.jobs.find(j=>j.birth==="refiner");
 assert(ordinary&&!ordinary.pattern&&ordinary.chamber?.burn?.resource==="matrix","Ordinary refiner acquisition burns paid matrix");
 assert.deepEqual(ordinary.cost,combine(body.cost,{matrix:1}));
 c=finish(heated,ordinary);
 exactSpend(heated,c,ordinary.cost);
 assert.equal(cinder(c)-cinder(heated),3);
 assert.equal(c.thermal.combustion.fuel.matrix-heated.thermal.combustion.fuel.matrix,1);
 const ordinaryReceipt=byMember(c,heated.nextMember);
 assert.deepEqual(ordinaryReceipt.physicalPerBody,{remains:body.members[0].remains,material:body.members[0].material});
 const capital=auditCapital(c);
 assert(capital.birthReceipts.some(r=>r.jobId===batch.id&&r.physicalRange));
 report("C D3 ordinary physical fuel",{gross:ordinary.cost,principal:ordinaryReceipt.physicalPerBody,paidMatrix:1,cinder:3,
  audit:{independentCapital:true,economy:true,exactReplay:true}});

 let binding=req(c,{type:"chamberPolicy",mode:"off",target:0});
 binding=req(unquiet(binding),{type:"abandonArchitecture",stage:"imprintAssembly",assetId:api.abandonPreview(binding,"imprintAssembly").assetId});
 binding=settleTrial(binding,v=>assembly(v,"Binding"));
 assert.equal(binding.activeTraits.imprintAssembly,"Binding");
 binding=req(binding,{type:"bindingAssemblyBatch",batch:2});
 const bindingCost=nativeRange(binding,2,total(binding,"refiner"),active(binding,"assembler")[0]).cost;
 const collector=active(binding,"assembler")[0],nonThermal=combine(
  oldBase(binding,"collector",Math.min(3,binding.architecture.collector+collector.generation),true),
  inheritancePremium(binding,"collector"),{mana:Math.max(0,collector.power-collector.generation)});
 assert.deepEqual(api.demandStatus(binding,"collector").cost,nonThermal);
 binding=quiet(stock(binding,bindingCost));
 const bindingStart=demand(binding,2),bindingBatch=bindingStart.jobs.find(j=>j.pattern?.method==="Binding");
 assert(bindingBatch?.pattern?.formation?.range.kind==="refiner","Paid mixed Thermal/Binding marginal quote");
 assert.deepEqual(bindingBatch.cost,bindingCost);
 binding=finish(bindingStart,bindingBatch);
 exactSpend(bindingStart,binding,bindingCost);
 auditCapital(binding,{replay:false});
 report("C mixed Binding",{paid:bindingBatch.cost,nonThermalCollector:nonThermal,capitalAudit:true});

 let runic=req(c,{type:"chamberPolicy",mode:"off",target:0});
 runic=req(unquiet(runic),{type:"abandonArchitecture",stage:"imprintAssembly",assetId:api.abandonPreview(runic,"imprintAssembly").assetId});
 runic=buy(mod(runic,"advance","collector"),"advance");
 for(let i=0;i<8&&runic.architecture.collector<2;i++)runic=buy(wait(runic,12000),"advance");
 assert.equal(runic.architecture.collector,2,"Earned collector template for the Runic remains ratio");
 const runicTrial=v=>{
  const w=active(v,"channeler")[0],q=api.production(w,v,true);
  return assembly(v,"Runic",w,{birthGoal:q.cost.remains});
 };
 const runicQuote=api.trialPlan(runic,runicTrial(runic));
 assert(runicQuote.qualified,runicQuote.metric);
 runic=buy(settleTrial(runic,runicTrial),"developAssembly");
 runic=stock(runic,{mana:8,remains:6});
 runic=req(runic,{type:"buyFamilyResearch",family:"Runic"});
 const patient=api.demandStatus(runic,"refiner").patientQuote,worker=active(runic,"assembler")[0];
 assert(patient?.formation&&patient.savedMana>0);
 const old=oldBase(runic,"refiner",Math.min(3,runic.architecture.refiner+worker.generation),true);
 const saved=old.mana*patient.count-Math.ceil(old.mana*(patient.count+1)/2);
 const unsaved=nativeRange(runic,patient.count,total(runic,"refiner"),worker).cost;
 assert.deepEqual(patient.formation.unit,old);
 assert.equal(patient.savedMana,saved);
 assert.deepEqual(patient.cost,combine(unsaved,{mana:-saved}));
 report("C Runic patient quote",{qualification:runicQuote.metric,patient:patient.cost,oldSetup:old,oldSetupSaved:saved});
}

let foundry;
if(stage==="downstream"||existsSync(checkpointPath("foundry"))){
 assert(existsSync(checkpointPath("foundry")),"Downstream requires an existing paid Foundry checkpoint");
 foundry=loadCheckpoint("foundry");
}else{
 let energy;
 if(existsSync(checkpointPath("first-channeler")))energy=loadCheckpoint("first-channeler");
 else{
  const attempt=checkpointPath("prefix-attempt");
  assert(!existsSync(attempt),"Paid prefix was already attempted. Recover a checkpoint or hand off: "+attempt);
  writeDurable(attempt,{startedAt:new Date().toISOString(),source},"wx");
  syncCheckpointDirectory();
  energy=prepareFirstChanneler();
  saveCheckpoint("first-channeler",energy);
 }
 foundry=prepareFoundry(energy);
}
verifyDownstream(foundry);

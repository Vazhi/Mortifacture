import {conversionOpening as api} from "./conversion-opening.mjs";
import {auditCapital} from "./capital-provenance.mjs";
import {channelDelta} from "./mana-flow.mjs";
// Focused developmental evidence, not a prescribed player route or balance target.
// Schema61 owner opening journal through first Transmutation, retained as a counterexample.
const commands=[[0,"protectLichCommitment"],[2732,"select","draw"],[9232,"select","recover"],[11632,"invoke","embody"],[21132,"select","recover"],[27132,"select","draw"],[29232,"select","animate"],[34032,"select","draw"],[38432,"select","animate"],[42932,"select","draw"],[51432,"select","recover"],[55032,"select","animate"],[67372,"select","animate"],[76072,"select","draw"],[81872,"select","animate"],[85272,"empowerPolicy"],[161471,"select","draw"],[172472,"select","empower"],[367672,"select","draw"],[380571,"select","empower"],[388172,"select","draw"],[460372,"project","trialTransmutationThermal"]];
const ok=(x,m)=>{if(!x)throw Error(m)};
const eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m);
const account=v=>{eq(api.load(api.save(v)),v,"exact replay");for(const k of Object.keys(v.stock))if(k==="mana")eq(String(BigInt(v.stock.mana)*1000000n+BigInt(v.manaFraction)),String(BigInt(v.stats.produced.mana-v.stats.spent.mana-v.stats.lost.mana)*1000000n+BigInt(v.manaProducedFraction)-BigInt(v.manaSpentFraction)),"mana accounting");else eq(v.stock[k],v.stats.produced[k]-v.stats.spent[k]-v.stats.lost[k],"stock "+k);eq(api.population(v),v.stats.births-v.stats.sacrificed,"population")};
function runThermal(){let v=api.start();const send=r=>v=api.submit(v,r),at=t=>v=api.advanceTo(v,t),once=op=>{send({type:"invoke",op});const j=api.lichJob(v);ok(j?.op===op,"start "+op);at(j.due);ok(v.events.some(x=>x.jobId===j.id&&x.type==="completed"),"settle "+op)};
for(const [t,type,op] of commands){at(t);send({type,...(op?{op}:{}),...(type==="empowerPolicy"?{mode:"highest"}:{})})}at(482572);
const transmutationAt=v.events.find(e=>e.type==="thermalMatured")?.at;
ok(Number.isSafeInteger(transmutationAt),"paid Transmutation through the opening journal");
const trial=(op,intensity,birthGoal)=>{const kind=op==="trialConductionThermal"?"refiner":"channeler",w=v.workers.find(w=>w.kind===kind);return {type:"invokeTrial",op,targets:[{id:w.id,firstMember:w.firstMember,cohortCount:w.count,count:1}],intensity,...(birthGoal?{birthGoal}:{})}};
const quote=(op,i,n)=>api.trialPlan(v,trial(op,i,n));
const weak=quote("trialConductionThermal",1),hot=quote("trialConductionThermal",2);ok(!weak.qualified&&!hot.qualified,"old shortcut rejected");ok(hot.reaction.duration<weak.reaction.duration&&hot.receiver.delivered<weak.receiver.delivered,"real heat/energy tradeoff");
function fund(op){for(let i=0;i<200&&!api.status(v,op).ready;i++){const q=api.status(v,op);if(q.missing.some(x=>x.includes("material"))&&api.status(v,"refine").ready)once("refine");else if(q.missing.some(x=>x.includes("remains")))once("recover");else once("draw")}ok(api.status(v,op).ready,"fund "+op+" "+api.status(v,op).missing.join(";"));once(op)}
send({type:"refinerPolicyPatch",mana:64});
for(let i=0;i<3;i++)fund("developTransmutation");
while(api.workerStatus(v,"refiner").total<8)fund("forge");
const conductionOp="trialConductionThermal",receiver=()=>({type:"invokeTrial",op:conductionOp,intensity:6,targets:api.trialOptions(v,conductionOp).map(w=>({id:w.id,firstMember:w.firstMember,cohortCount:w.cohortCount,count:w.maximum}))});
for(let i=0;i<200&&!api.trialPlan(v,receiver()).ready;i++){const q=api.trialPlan(v,receiver());ok(q.qualified,q.metric);if(q.missing.some(x=>x.includes("material"))&&api.status(v,"refine").ready)once("refine");else if(q.missing.some(x=>x.includes("remains")))once("recover");else once("draw")}
const prepared=api.trialPlan(v,receiver());ok(prepared.ready&&prepared.qualified,"paid chamber and parallel feed");
send(receiver());at(api.lichJob(v).due);ok(v.activeTraits.imprintChannel==="Thermal"&&v.discoveries.conduit,"paid direct receiver settled");
const conductionAt=v.events.find(e=>e.type==="thermalReceiverCommissioned").at;
fund("createChanneler");send({type:"refinerPolicyPatch",mana:0});
const w=()=>v.workers.find(x=>x.kind==="channeler");
const steady=api.production(w(),v),early=quote("trialAssemblyThermal",2,6);ok(!early.qualified,"new channeler should not bypass assembly preparation");
fund("developConduction");const amplified=api.production(w(),v);ok(amplified.out.mana>=2*steady.out.mana,"amplifier pays for material productive growth");
send({type:"thermalFiring",mode:"burst"});const burst=api.production(w(),v);ok(burst.out.mana===2*amplified.out.mana&&burst.cost.remains===3*amplified.cost.remains&&burst.outputDelay===8000,"firing tradeoff");
let j=v.jobs.find(j=>j.op==="channel"&&j.outputDelay);for(let i=0;i<10&&!j;i++){at(v.now+12000);j=v.jobs.find(j=>j.op==="channel"&&j.outputDelay)}ok(j,"real burst job");const q={duration:j.due-j.start,count:j.n,mana:j.out.mana/j.n,outputDelay:j.outputDelay,fuel:{remains:j.cost.remains/j.n}};const charge=channelDelta(q,0,8000),release=channelDelta(q,8000,12000);eq(charge.mana,{whole:0,fraction:0},"no early mana");eq(release.mana,{whole:j.out.mana,fraction:0},"actual burst");ok(charge.fuel.remains>0,"charge costs fuel");
const before=v;at(v.now+7000);eq(api.advanceTo(api.advanceTo(before,before.now+173),before.now+7000),v,"partition through burst");account(v);
let assembly=quote("trialAssemblyThermal",2,6);for(let i=0;i<100&&!assembly.ready;i++){if(assembly.missing.some(x=>x.includes("material"))&&api.status(v,"refine").ready)once("refine");else once("draw");assembly=quote("trialAssemblyThermal",2,6)}ok(assembly.ready&&assembly.qualified,"developed burst assembly: "+assembly.missing+" "+assembly.metric);send(trial("trialAssemblyThermal",2,6));at(api.lichJob(v).due);ok(v.activeTraits.imprintAssembly==="Thermal","actual assembly");account(v);
const assemblyAt=v.now;
send({type:"thermalFiring",mode:"steady"});fund("workshop");fund("createAssembler");send({type:"demand",kind:"collector",count:1});for(let i=0;i<100&&!(v.demonstration.assemble>0);i++)at(v.now+2000);ok(v.demonstration.assemble>0,"delegated construction");fund("foundry");for(let i=0;i<20&&!api.macro(v);i++)at(v.now+2000);ok(api.macro(v),"Foundry");
fund("lattice");fund("installCompression");fund("developAssembly");fund("createChanneler");ok(api.thermalConcentrationReady(v),"industrial concentration available");
const second=v.workers.filter(x=>x.kind==="channeler").at(-1);
const concentrateSecond={type:"thermalFiring",id:second.id,firstMember:second.firstMember,cohortCount:second.count,mode:"concentrate"};
const fork = v;
// Isolate the fuel-shortage witness from refiner mana consumption, not from channeling.
send({type:"suspend",kind:"refiner",value:true});
send({type:"thermalForgeBatch",batch:4});
send({type:"demand",kind:"collector",count:4});
// Demand is already armed, but the selected crystal fuel is absent. Pay actual quoted ordinary inputs.
for(let i=0;i<100;i++){
  const q=api.demandStatus(v,"collector").nextQuote, av=api.available(v);
  ok(q?.thermalForge,"heated quote available while funding");
  const lacking=Object.keys(q.cost).find(k=>k!=="crystal"&&av[k]<q.cost[k]);
  if(!lacking)break;
  const op={mana:"draw",remains:"recover",material:"refine"}[lacking];
  ok(op,"unsupported nonfuel deficit "+lacking);
  if(api.status(v,op).ready)once(op);else once("draw");
}
const blocked = api.demandStatus(v,"collector");
ok(blocked.queued===4&&blocked.committed===0&&blocked.nextQuote?.thermalForge,"heated demand waits as an uncommitted order");
ok(blocked.missing.length===1&&blocked.missing[0].includes("crystal"),"sole blocker is crystal fuel: "+blocked.missing);
ok(blocked.nextQuote.count===4&&api.available(v).crystal<blocked.nextQuote.cost.crystal,"heated quote exceeds available fuel");
const beforeWait = v;
at(v.now+24000);
const stillBlocked = api.demandStatus(v,"collector");
eq(stillBlocked.missing,blocked.missing,"crystal shortage persists without replenishment");
eq([stillBlocked.queued,stillBlocked.committed],[4,0],"unfunded order remains queued");
eq(api.population(v),api.population(beforeWait),"waiting preserves existing forms");
eq(v.thermal.combustion.fuel,beforeWait.thermal.combustion.fuel,"waiting consumes no combustion fuel");
ok(v.manaProducedFraction!==beforeWait.manaProducedFraction||v.stats.produced.mana>beforeWait.stats.produced.mana,"ordinary mana production continues while the order is blocked");
account(v);

send(concentrateSecond);
let resumed = v.jobs.find(j=>j.pattern?.method==="Thermal");
for(let i=0;i<50&&!resumed;i++){
  at(v.now+1000);
  resumed=v.jobs.find(j=>j.pattern?.method==="Thermal");
}
ok(resumed?.birthCount===4,"queued heated order automatically resumes after fuel production");
eq(resumed.cost,blocked.nextQuote.cost,"admitted cost matches estimate with unchanged construction settings");
eq(resumed.due-resumed.start,blocked.nextQuote.duration,"admitted duration matches estimate with unchanged construction settings");
at(resumed.due);
eq(api.population(v),api.population(beforeWait)+4,"resumed batch delivers requested forms");
eq(v.thermal.combustion.fuel.crystal,beforeWait.thermal.combustion.fuel.crystal+resumed.pattern.burn.quantity,"resume burns exactly the quoted fuel");
eq(v.thermal.combustion.cinderProduced,beforeWait.thermal.combustion.cinderProduced+resumed.pattern.burn.cinder,"resume settles quoted Cinder");
account(v);
const fuelShortage={missing:blocked.missing,quote:blocked.nextQuote,waitMs:24000,resumedAt:resumed.start,settledAt:v.now};

v=fork;
send(concentrateSecond);
const concentration=api.production({...second,thermalFiring:"concentrate"},v);

ok(concentration.out.mana===0&&concentration.out.crystal>0,"concentration routes energy into crystal");
for(let i=0;i<50&&v.stock.crystal<2;i++)at(v.now+2000);ok(v.stock.crystal>=2,"actual independently concentrated fuel");
ok(v.jobs.some(j=>j.op==="channel"&&j.flow&&j.out.mana>0),"ordinary energy remains supplied");
const passiveStart = api.submit(v, {type:"demand",kind:"collector",count:4});
const passive = api.advanceTo(passiveStart, passiveStart.now + 48000);
const passiveBirths = api.population(passive) - api.population(passiveStart);
ok(passiveBirths > 0, "unheated construction proceeds");
eq(passive.thermal.combustion.fuel.crystal, passiveStart.thermal.combustion.fuel.crystal, "waiting with crystals and construction demand leaves forge unheated");
account(passive);

function compareFoundryFuels(){
  const original=v;
  for(const kind of ["collector","refiner","channeler"])send({type:"suspend",kind,value:true});
  const residueBefore=api.chamberStatus(v).combustion.cinder, spentBefore=v.thermal.combustion.cinderSpent;let liningPrincipal=0;
  for(const [stage,op] of [["imprintRefine","developTransmutation"],["imprintAssembly","developAssembly"]]){
    send({type:"developmentMode",stage,mode:"thermal"});
    const price=api.status(v,op).development.cinderCost;fund(op);liningPrincipal+=price;
  }
  eq(v.thermal.combustion.cinderSpent-spentBefore,liningPrincipal,"actual lining principal paid");
  eq(api.chamberStatus(v).combustion.cinder,residueBefore-liningPrincipal,"unspent pre-existing residue retained");
  send({type:"thermalForgeBatch",batch:4});
  for(let i=0;i<40&&v.stock.mana<30;i++)once("draw");
  const base=v,lining=api.developmentQuote(base,"imprintAssembly");
  const outcomes=[];
  for(const [resource,op] of [["crystal","condenseMana"],["compact","compactRemains"],["matrix","densifyMaterial"]]){
    v=base;
    send({type:"thermalForgeFuel",resource});
    eq(api.chamberStatus(v).combustion.selected,"crystal","Foundry fuel belongs to its own policy");
    const fuelCost=api.status(v,op).cost,stockBefore=v.stock[resource],paidBefore=v.stats.spent,fuelStarted=v.now;
    if(resource!=="crystal"){
      send({type:"demand",kind:"collector",count:4});
      const waiting=api.demandStatus(v,"collector");
      eq(waiting.queued,4,"unfunded alternate-fuel order remains queued");
      eq(waiting.committed,0,"missing selected fuel grants no reservation");
      ok(waiting.missing.includes("Need 2 more "+resource),"actual selected-fuel shortage");
    }
    once(op);
    once(op);
    const fuelAcquisitionMs=v.now-fuelStarted;
    eq(v.stock[resource],stockBefore+2,"actual fuel produced twice");
    for(const [input,price] of Object.entries(fuelCost))eq(v.stats.spent[input]-paidBefore[input],2*price,"gross fuel acquisition paid");
    if(resource==="crystal")send({type:"demand",kind:"collector",count:4});
    const job=v.jobs.find(j=>j.pattern?.method==="Thermal");
    ok(job?.birthCount===4,"actual equal heated order for "+resource);
    const burn=job.pattern.burn,stats=v.stats;
    eq(burn.resource,resource,"admission uses selected fuel");
    eq(job.cost[resource],burn.quantity,"gross quote includes selected fuel");
    send({type:"thermalForgeFuel",resource:resource==="crystal"?"compact":"crystal"});
    eq(v.jobs.find(j=>j.id===job.id),job,"policy change preserves the admitted quote");
    const committed=v;
    at(job.due);
    eq(api.advanceTo(api.advanceTo(committed,job.start+173),job.due),v,"fuel settlement partition");
    eq(v.stats.births-stats.births,4,"actual four forms delivered");
    eq(v.stats.spent[resource]-stats.spent[resource],burn.quantity,"actual fuel consumed exactly once");
    eq(v.thermal.combustion.fuel[resource]-base.thermal.combustion.fuel[resource],burn.quantity,"combustion fuel ledger");
    eq(v.thermal.combustion.releasedMana-base.thermal.combustion.releasedMana,burn.mana,"actual energy released");
    eq(api.chamberStatus(v).combustion.cinder,api.chamberStatus(base).combustion.cinder+burn.cinder,"actual incremental productive residue");
    account(v);
    outcomes.push({resource,fuelCostForTwo:Object.fromEntries(Object.entries(fuelCost).map(([k,n])=>[k,2*n])),bodyCost:job.pattern.unit,
      fuelAcquisitionMs,duration:job.due-job.start,cinder:burn.cinder,releasedMana:burn.mana,incrementalCinderCoversLining:burn.cinder>=lining.cinderCost});
    if(resource==="compact"){
      const spent=v.thermal.combustion.cinderSpent;
      fund("developAssembly");
      eq(v.thermal.combustion.cinderSpent,spent+lining.cinderCost,"next lining pays actual principal");
      eq(api.chamberStatus(v).combustion.cinder,api.chamberStatus(base).combustion.cinder+burn.cinder-lining.cinderCost,"post-lining residue preserves paid baseline plus incremental return less principal");
      account(v);
    }
  }
  const [crystal,compact,matrix]=outcomes;
  ok(crystal.duration<compact.duration&&compact.duration<matrix.duration,"higher release shortens the same heated work");
  ok(!crystal.incrementalCinderCoversLining&&compact.incrementalCinderCoversLining&&matrix.cinder>compact.cinder,"incremental residue differs at equal batch size");
  v=original;
  return {residueBeforeFirstLinings:residueBefore,firstLiningPrincipal:liningPrincipal,retainedResidue:api.chamberStatus(base).combustion.cinder,nextLiningCost:lining.cinderCost,outcomes};
}
const fuelChoice=compareFoundryFuels();
for(const version of [66,65,64]){
 const saved=api.save(v),archived=saved.replace('"awakening-conversion-67"','"awakening-conversion-'+version+'"');
 ok(archived!==saved,"actual schema substitution "+version);
 let rejected=false;try{api.load(archived)}catch(error){rejected=error.message==="Incompatible save"}
 ok(rejected,"schema "+version+" uses its pinned replay engine");
}

function heatedBatch(){
  // Keep channelers producing, isolate competing refiner consumption for matched paid batch comparison.
  send({type:"suspend",kind:"refiner",value:true});
  const beforeBirth = api.population(v);
  const beforeBurn = v.thermal.combustion.fuel.crystal;
  const beforeCinder = v.thermal.combustion.cinderProduced;
  send({type:"demand",kind:"collector",count:4});
  let forge = v.jobs.find(j=>j.pattern?.method==="Thermal");
  for(let i=0;i<100&&!forge;i++){
    const q=api.demandStatus(v,"collector").nextQuote,av=api.available(v);
    ok(q?.thermalForge,"heated batch quote while awaiting admission");
    const lacking=Object.keys(q.cost).find(k=>k!=="crystal"&&av[k]<q.cost[k]);
    if(lacking){const op={mana:"draw",remains:"recover",material:"refine"}[lacking];ok(op,"unsupported batch deficit "+lacking);if(api.status(v,op).ready)once(op);else once("draw")}else at(v.now+2000);
    forge=v.jobs.find(j=>j.pattern?.method==="Thermal");
  }
  ok(forge?.birthCount===4,"actual heated industrial batch: "+api.demandStatus(v,"collector").missing);
  const burn = forge.pattern.burn;
  const result = {count:forge.birthCount,cost:forge.cost,duration:forge.due-forge.start,ordinaryDuration:burn.ordinaryDuration,retrofitLevel:burn.retrofitLevel};
  at(forge.due);
  ok(v.events.some(e=>e.type==="combustionSettled"&&e.jobId===forge.id),"heated batch combustion settled");
  eq(api.population(v),beforeBirth+4,"heated batch settled");
  eq(v.thermal.combustion.fuel.crystal,beforeBurn+burn.quantity,"actual crystal fuel consumed");
  eq(v.thermal.combustion.cinderProduced,beforeCinder+burn.cinder,"actual Cinder produced");
  account(v);
  return result;
}

send({type:"thermalForgeBatch",batch:4});
const forgeQuote = heatedBatch();
send({type:"developmentMode",stage:"imprintAssembly",mode:"thermal"});
const retrofit = api.status(v,"developAssembly").development;
const spentBefore = v.thermal.combustion.cinderSpent;
ok(retrofit?.cinderCost>0,"forge retrofit costs Cinder");
fund("developAssembly");
eq(v.thermal.combustion.cinderSpent,spentBefore+retrofit.cinderCost,"Cinder paid for retrofit");
const improved = heatedBatch();
eq(improved.cost,forgeQuote.cost,"equivalent batch payment");
eq(improved.ordinaryDuration,forgeQuote.ordinaryDuration,"equivalent ordinary work");
eq(improved.retrofitLevel,forgeQuote.retrofitLevel+1,"installed lining used by subsequent forge batch");
ok(improved.duration<forgeQuote.duration,"lining accelerates paid heated construction");
auditCapital(v);
return {timing:{awakeningToTransmutationMs:transmutationAt,transmutationToConductionMs:conductionAt-transmutationAt},initial:{weak:weak.metric,hot:hot.metric},developed:prepared.metric,steady,amplified,burst,assembly:{forms:assembly.birthCount,energy:assembly.internalMana,charge:assembly.charge,duration:assembly.duration,at:assemblyAt},foundry:{concentration,fuelShortage,passive:{elapsed:passive.now-passiveStart.now,births:passiveBirths,crystalsBurned:0},fuelChoice,forge:forgeQuote,retrofit:{cinder:retrofit.cinderCost,cost:retrofit.cost},improved},elapsed:v.now,workers:api.population(v),remainingRefiners:v.workers.filter(w=>w.kind==="refiner").length,replay:true}}
console.log(JSON.stringify(runThermal(),null,2));

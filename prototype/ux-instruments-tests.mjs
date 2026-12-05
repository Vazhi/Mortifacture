import assert from "node:assert/strict";
import {mkdirSync, writeFileSync} from "node:fs";
import {pathToFileURL} from "node:url";
import {conversionOpening as api} from "./conversion-opening.mjs";

const receiverOp = "trialConductionThermal";
const outputDirectory = new URL("./web/test-output/", import.meta.url);
const paid = (v, op) => {
  const admitted = api.submit(v, {type:"invoke", op});
  const job = api.lichJob(admitted);
  assert.equal(job?.op, op, "Expected admission: " + op);
  const next = api.advanceTo(admitted, job.due);
  assert(next.events.some(e => e.type === "completed" && e.jobId === job.id), "Expected payment: " + op);
  return next;
};

function withFunds(v, needed) {
  // Reuse the schema69 liquidity witness's finite manual funding prefix through Transmutation.
  for (let i = 0; i < 160; i++) {
    if (v.stock.mana < (needed.mana ?? 0)) v = paid(v,"draw");
    else if (v.stock.remains < (needed.remains ?? 0)) v = paid(v,"recover");
    else if (v.stock.material < (needed.material ?? 0)) {
      const refine = api.status(v,"refine");
      v = refine.ready ? paid(v,"refine") : withFunds(v,refine.cost);
    } else return v;
  }
  assert.fail("Bounded funding prefix exhausted");
}

function fundAndBuy(v, op) {
  const q = api.status(v,op);
  v = withFunds(v,q.cost);
  assert(api.status(v,op).ready, api.status(v,op).missing.join(" · "));
  return paid(v,op);
}

function legalCheckpoints() {
  const initial = api.submit(api.start(), {type:"protectLichCommitment"});
  let v = paid(paid(initial,"draw"),"recover");
  v = fundAndBuy(v,"embody");
  const embodied = v;
  for (let i = 0; i < 4; i++) v = fundAndBuy(v,"animate");
  v = api.advanceTo(v,v.now+12000);
  v = api.submit(v,{type:"modifyTarget",op:"empower",kind:"collector"});
  v = api.submit(v,{type:"empowerPolicy",mode:"highest"});
  v = withFunds(v,{mana:28});
  v = fundAndBuy(fundAndBuy(v,"empower"),"empower");
  v = withFunds(v,{mana:48,remains:12});
  const collector = v.workers.find(w => w.kind==="collector" && w.power===2 && w.mastery>=1);
  assert(collector, "Experienced P2 participant");
  v = api.submit(v,{type:"thermalParticipant",id:collector.id});
  const inquiry = v;
  v = api.submit(v,{type:"project",op:"trialTransmutationThermal"});
  for (let i = 0; i < 40 && v.project; i++) v = api.advanceTo(v,api.lichJob(v).due);
  assert.equal(v.activeTraits.imprintRefine,"Thermal");
  assert(v.events.some(e => e.type === "thermalConverted"),"Actual paid conversion");
  const postT = v;
  v = api.submit(v,{type:"suspend",kind:"refiner",value:true});
  v = api.submit(v,{type:"modifyTarget",op:"empower",kind:"refiner"});
  v = withFunds(v,api.status(v,"forge").cost);
  assert(api.status(v,"forge").ready);
  return {initial,embodied,inquiry,postT,fundedForge:v};
}

export function receiverTargets(v) {
  return v.workers.filter(w => w.kind==="refiner").map(w => ({
    id:w.id, firstMember:w.firstMember, cohortCount:w.count, count:w.count,
  }));
}

// Isolated query and render fixture with artificial stocks and production. No legal-replay claim.
export function isolatedReceiver({yielded=392, existing=false, funded=true, groups=1}={}) {
  const v=api.start(), family=yielded===1?"Runic":"Thermal";
  v.phase="founding";
  v.discoveries.embody={at:0};
  v.discoveries.imprintRefine={at:0,method:family};
  v.activeTraits.imprintRefine=family;
  v.commissionLedger.push({id:1, stage:"imprintRefine", method:family, at:0, retiredAt:null, development:[], bonusStations:0});
  v.nextCommission=2;
  if (existing) v.discoveries.conduit={at:0};
  v.stock={...v.stock,mana:funded?10000:0,remains:10000,material:10000};
  v.empowerPolicy="highest";
  v.modifyTarget.empower="refiner";
  v.suspendAll=true;
  const make = (kind,power,mastery,count) => {
    v.workers.push({kind,power,mastery,count,id:v.nextId++,firstMember:v.nextMember,generation:0,generationWork:1,serviceAt:0});
    v.nextMember+=count;
  };
  const extra = Math.max(0,yielded-3);
  make("refiner",Math.floor(extra/2),extra%2*6,1);
  if (groups>1) {
    v.phase="expansion";
    for (let i=1;i<groups;i++) make(i%2?"refiner":"collector",i%3,6,4);
  }
  return v;
}

function checkBoundaries() {
  for (const [existing,yielded,load,ready] of [
    [false,391,1152,false],[false,392,1152,true],[true,359,1056,false],[true,360,1056,true],
  ]) {
    const v=isolatedReceiver({yielded,existing});
    const selected=api.receiverInstrument(v,receiverTargets(v),6);
    const q=selected.quote;
    assert.equal(q.receiver.load,load);
    assert.equal(q.internallyRefined,yielded);
    assert.equal(q.reaction.internalCrystal,6);
    assert.equal(q.receiver.release,985);
    assert.equal(q.receiver.delivered,ready?load:load-3);
    assert.equal(Number(q.feedRequired),existing?360:392);
    assert.equal(q.qualified,ready);
    assert.equal(selected.ready,ready);
    assert.equal(q.receiver.surplus,0);
    assert.equal(q.stockManaChange,-q.cost.mana);
    assert.equal(q.directAfterInput,q.receiver.delivered-q.cost.mana);
    assert.deepEqual(q.receiver.conduitPhysical,existing?{}:{remains:96,material:128});
  }
  const abundant=isolatedReceiver({yielded:420});
  const c5=api.receiverInstrument(abundant,receiverTargets(abundant),5);
  assert(c5.quote.receiver.delivered>=c5.quote.receiver.load);
  assert(c5.quote.receiver.release>c5.quote.releaseLimit && !c5.ready);
  const tiny=isolatedReceiver({yielded:1});
  const c0=api.receiverInstrument(tiny,receiverTargets(tiny),6).quote;
  assert.deepEqual([c0.requestedCharge,c0.reaction.internalCrystal,c0.receiver.delivered,c0.receiver.release],[6,0,3,4000]);
  const unfunded=isolatedReceiver({funded:false});
  const short=api.receiverInstrument(unfunded,receiverTargets(unfunded),6);
  assert(short.quote.qualified && !short.ready);
  assert(short.missing.some(x=>/mana/.test(x)));
}

function checkMixedAndAccounting(legal) {
  const v=legal.fundedForge, op="trialConductionBinding", w=api.trialOptions(v,op)[0];
  const request={type:"invokeTrial",op,targets:[{id:w.id,firstMember:w.firstMember,cohortCount:w.cohortCount,count:1}]};
  const q=api.trialPlan(v,request);
  assert(q.ready&&!q.qualified,"Lawful mixed-family underprepared attempt");
  const a=api.submit(v,request),j=api.lichJob(a),next=api.advanceTo(a,j.due);
  assert.equal(j.op,op);
  const receipt=next.events.find(x=>x.type==="completed"&&x.jobId===j.id);
  assert(receipt);assert.deepEqual(receipt.cost,q.cost);
  assert.deepEqual(receipt.out,q.out);
  assert(!next.activeTraits.imprintChannel,"Partial attempt is not a breakthrough");
  assert.deepEqual(api.load(api.save(next)),next);
  console.log("PASS legally progressed Thermal/Binding paid partial inquiry; no mandatory pilot");
  const iso=isolatedReceiver(),i=api.receiverInstrument(iso,receiverTargets(iso)),c=api.submit(iso,i.request);
  const done=api.advanceTo(c,api.lichJob(c).due),ev=done.events.find(x=>x.type==="thermalReceiverCommissioned");
  assert(ev);assert.equal(ev.surplus,0);
  assert.deepEqual(ev.stockCost,i.quote.cost);
  for(const k of Object.keys(iso.stock)){
    const paid=ev.stockCost[k]??0;
    assert.equal(done.stats.spent[k]-iso.stats.spent[k],paid);
    assert.equal(done.stats.produced[k]-iso.stats.produced[k],0);
    assert.equal(done.stock[k]-iso.stock[k],paid?-paid:0);
  }
  console.log("PASS isolated zero-surplus receiver exact counter and stock reconciliation");
}
function checkMatchedPaid(legal) {
  for (const op of ["empower","developTransmutation"]) {
    let v=legal.fundedForge;
    v=withFunds(v,api.status(v,op).cost);
    const chosen=api.receiverInstrument(v).parts.find(x=>x.id===api.status(v,op).target)??api.receiverInstrument(v).parts[0];
    const targets=[{...chosen,count:1}];
    const p=api.receiverInvestment(v,op,targets,6);
    assert(p.ready,p.missing.join(" · "));
    const a=api.submit(v,p.request),j=api.lichJob(a);
    assert.equal(j.op,op);assert.deepEqual(j.cost,p.cost);assert.equal(j.due-j.start,p.duration);
    const next=api.advanceTo(a,j.due);
    const receipt=next.events.find(x=>x.type==="completed"&&x.jobId===j.id);
    assert(receipt,"Actual paid "+op);assert.deepEqual(receipt.cost,p.cost);
    const member=chosen.firstMember;
    const w=next.workers.find(x=>x.kind==="refiner"&&x.firstMember===member);
    assert(w,"Exact selected member retained");
    if(op==="empower") assert.equal(w.power,p.powerAfter);
    else {assert.equal(api.developmentLevel(next,"imprintRefine"),p.levelAfter);
      assert(next.events.some(x=>x.type==="architectureDeveloped"&&x.jobId===j.id&&x.level===p.levelAfter));}
    const actual=api.receiverInstrument(next,[{id:w.id,firstMember:w.firstMember,cohortCount:w.count,count:1}],6);
    assert(actual.quote,actual.missing.join(" · "));
    assert.deepEqual([actual.quote.internallyRefined,actual.quote.receiver.delivered,actual.quote.feed],[p.after.internallyRefined,p.after.receiver.delivered,p.after.feed]);
    const q=api.production(w,next);
    assert.deepEqual(p.recurringAfter,[{member:w.firstMember,count:1,input:q.cost,output:q.out,duration:q.duration??api.durations.refine}]);
    assert.deepEqual(api.load(api.save(next)),next);
    console.log("PASS matched paid "+op+" member #"+member+" feed "+p.before.internallyRefined+" → "+p.after.internallyRefined+" delivery "+p.before.receiver.delivered+" → "+p.after.receiver.delivered+" cost "+JSON.stringify(p.cost));
  }
}
function checkInvestmentsAndStates(legal) {
  const v=legal.fundedForge, reference=api.receiverInstrument(v);
  assert.equal(reference.kind,"reference");
  const json=JSON.stringify(v), save=api.save(v);
  for (const op of ["forge","empower","developTransmutation"]) {
    const p=api.receiverInvestment(v,op);
    assert(p.after,p.missing.join(" · "));
    const status=api.status(v,op);
    assert.deepEqual(p.cost,status.cost,op+" gross payment");
    assert.equal(p.duration,status.duration);
    const q=api.trialPlan(v,reference.request);
    assert.deepEqual(p.before.feed,q.feed,op+" actual feed builder");
    assert.equal(p.before.receiver.delivered,q.receiver.delivered);
    assert(p.after.internallyRefined>p.before.internallyRefined);
    assert(p.after.receiver.delivered>p.before.receiver.delivered);
    if(op==="forge"){
      assert.equal(p.recurringAfter.length,p.recurringBefore.length+1);
      assert.equal(p.affected[0].member,"Additional refiner");
      assert.equal(p.affected[0].generation,api.inheritanceStatus(v,"refiner").generation);
    } else {
      assert(p.affected.some(x=>x.member===reference.parts[0].firstMember));
      assert(p.recurringAfter[0].input.mana>p.recurringBefore[0].input.mana);
    }
  }
  assert.equal(JSON.stringify(v),json,"Queries preserve all in-memory canonical state");
  assert.equal(api.save(v),save,"Queries preserve exact save");
  const p=api.receiverInvestment(v,"forge"), a=api.submit(v,p.request), j=api.lichJob(a);
  assert.deepEqual(j.cost,p.cost);
  assert.equal(j.due-j.start,p.duration);
  const completed=api.advanceTo(a,j.due);
  assert(completed.capital.bodies.some(r=>r.jobId===j.id),"Actual paid body receipt");
  const settled=api.receiverInstrument(completed).quote;
  assert.deepEqual([settled.internallyRefined,settled.receiver.delivered],[p.after.internallyRefined,p.after.receiver.delivered]);
  assert.deepEqual(api.load(api.save(completed)),completed,"Exact schema69 paid path replay");
  const legacy=JSON.parse(api.save(completed));legacy.schema="awakening-conversion-68";
  assert.throws(()=>api.load(JSON.stringify(legacy)),/Incompatible save/);

  const isolated=isolatedReceiver(), selected=receiverTargets(isolated);
  const empty=structuredClone(isolated);empty.workers=[];
  assert.equal(api.receiverInstrument(empty).kind,"empty");
  const locked=structuredClone(isolated);locked.workers[0].titanId=1;
  assert.equal(api.receiverInstrument(locked).kind,"locked");
  const stale=structuredClone(isolated);stale.workers[0].firstMember++;
  assert.equal(api.receiverInstrument(stale,selected).kind,"invalid");
  assert.equal(api.receiverInstrument(stale).parts[0].firstMember,selected[0].firstMember+1);
  const actual=api.receiverInstrument(isolated,selected);
  const committed=api.submit(isolated,{type:"invokeTrial",op:receiverOp,targets:selected,intensity:6});
  const quote=api.receiverInstrument(committed);
  assert.equal(quote.kind,"committed");
  assert.deepEqual(quote.quote.receiver,actual.quote.receiver);
  api.receiverInvestment(committed,"forge");
  assert.deepEqual(api.receiverInstrument(committed).quote,quote.quote,"Separate preview keeps the commitment immutable");
  const cancelled=api.submit(committed,{type:"stop"});
  assert.equal(api.receiverInstrument(cancelled).lastAttempt?.type,"stopped");
  const delivered=api.advanceTo(committed,quote.due);
  assert.equal(api.receiverInstrument(delivered).kind,"settled");
  assert.equal(api.receiverInstrument(delivered).quote.receiver.delivered,1152);
}

function run() {
  assert.equal(process.argv.length,2,"This finite entry point takes no suite selectors");
  checkBoundaries();
  console.log("PASS isolated receiver boundaries and gross/direct/stock accounting");
  const legal=legalCheckpoints();
  checkInvestmentsAndStates(legal);
  checkMatchedPaid(legal);
  checkMixedAndAccounting(legal);
  console.log("PASS three paired quotes, paid construction, exact schema69 replay, schema68 rejection, empty/locked/stale/committed/cancelled/settled");
  mkdirSync(outputDirectory,{recursive:true});
  const states=Object.fromEntries(Object.entries(legal).map(([key,v])=>[key,{save:api.save(v),now:v.now}]));
  writeFileSync(new URL("ux-a-paid-checkpoints.json",outputDirectory),JSON.stringify(states));
  console.log("Wrote legal opening, embodied, pre-T, post-T and funded construction checkpoints for the browser group");
}
if (import.meta.url===pathToFileURL(process.argv[1]).href) run();

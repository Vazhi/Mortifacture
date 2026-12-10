import assert from "node:assert/strict";
import {conversionOpening as api} from "./thermal-opening-polish-78-g2d-engine.mjs";
import {conversionOpening as prior} from "./thermal-opening-polish-78-engine.mjs";
import {paidFurnaceFleet,fleetPolicy} from "./thermal-opening-g2a-78-test.mjs";
import {g2dResources,g2dSources,createG2dObservation,g2dPersistentJob,g2dOperatingWindow} from "./thermal-opening-g2d-observation-78.mjs";
import {MANA_SCALE,manaMicro,channelDelta,fundedThrough} from "./mana-flow.mjs";
import {sampleResourceTotals,projectResourceFlows,g2dMeasuredRate} from "./web/workshop-resource-view-g2d-78.mjs";

const scale=BigInt(MANA_SCALE),zero=api.operatingTotals(api.start());
const pause=(kind,value)=>({type:"suspend",kind,value});
const batch=v=>v.jobs.find(j=>j.op==="stoke");
const event=(v,j,type)=>v.events.find(e=>e.jobId===j.id&&e.type===type);
const sameMechanical=v=>{assert.deepEqual(prior.load(api.save(v)),v);assert.equal(prior.save(v),api.save(v));};
function preparation(seed){
 let v=seed;
 const send=r=>{v=api.submit(v,r)};
 const advance=ms=>{v=api.advanceTo(v,v.now+ms)};
 const work=(op,ms)=>{send({type:"select",op});advance(ms);send({type:"stop"})};
 const supply=({mana=0,remains=0,material=0})=>{
  for(let i=0;i<50;i++){
   if(v.stock.mana<mana)work("draw",20000);
   else if(v.stock.remains<remains)work("recover",15000);
   else if(v.stock.material<material){
    if(v.stock.mana<120)work("draw",30000);
    else if(v.stock.remains<80)work("recover",30000);
    else work("refine",12000);
   }else return;
  }assert.fail("Paid supply was insufficient");
 };
 const buy=op=>{supply(api.status(v,op).cost);assert(api.status(v,op).ready,api.status(v,op).missing.join(" · "));send({type:"invoke",op});const j=api.lichJob(v);assert(j);advance(j.due-v.now);assert(event(v,j,"completed"),JSON.stringify(event(v,j,"failed")))};
 return {get state(){return v},send,advance,work,buy};
}
const fleet=()=>api.load(prior.save(paidFurnaceFleet()));
// Independent oracle: actual completed receipts, never stock delta or quotes.
// Autonomous channels and relays are dormant in the public pure Thermal path.
function checkWindow(before,after){
 const a=api.operatingTotals(before),b=api.operatingTotals(after);
 const expected=structuredClone(zero),events=after.events.slice(before.events.length);
 const paid=events.filter(e=>e.type==="completed"&&e.actor!=="lich"&&["collect","refine","stoke","harvestStructure"].includes(e.op));
 assert(!events.some(e=>e.type==="relayCompleted"||e.type==="completed"&&e.actor!=="lich"&&e.op==="channel"),"Expand oracle for newly reachable autonomous channels or relays");
 for(const e of paid){
  for(const k of g2dResources){expected[e.op][k].input+=BigInt(e.cost[k]??0)*scale;expected[e.op][k].output+=BigInt(e.out[k]??0)*scale}
  for(const x of events.filter(x=>x.jobId===e.jobId&&["productiveCinder","combustionSettled"].includes(x.type)))
   expected[e.op].cinder.output+=BigInt(x.type==="productiveCinder"?x.quantity:x.cinder)*scale;
 }
 for(const s of g2dSources)for(const k of g2dResources)for(const t of ["input","output","loss"])assert.equal(b[s][k][t]-a[s][k][t],expected[s][k][t],s+" "+k+" "+t);
 return expected;
}
const personal=preparation(api.start()),initial=personal.state,first=sampleResourceTotals(api,initial);
assert.equal(g2dMeasuredRate(projectResourceFlows(api,initial,first),"mana"),"—/s");
personal.work("draw",4000);personal.work("recover",1500);personal.buy("embody");
assert.deepEqual(api.operatingTotals(personal.state),zero);
const ph=projectResourceFlows(api,personal.state,first);
assert(ph.historical.mana.output>0&&ph.historical.mana.input>0&&ph.historical.remains.output>0);
for(const k of g2dResources)assert.equal(g2dMeasuredRate(ph,k),"0/s");
sameMechanical(personal.state);

const workers=preparation(fleet());assert.deepEqual(api.operatingTotals(workers.state),zero);
workers.send(pause("collector",false));workers.send(pause("refiner",false));const workerBase=workers.state;
workers.advance(24000);const wp=checkWindow(workerBase,workers.state);
assert(wp.collect.remains.output>0n,"A real collector settlement required");
assert(wp.refine.material.output>0n&&wp.refine.remains.input>0n,"A real funded refinement required");
workers.send(pause("collector",true));workers.send(pause("refiner",true));workers.send(pause("stoker",true));const parked=workers.state;
workers.advance(15000);assert.deepEqual(checkWindow(parked,workers.state),zero);
sameMechanical(workers.state);

// Reuse the accepted paid fallback / charged Cinder trajectory.
const c=preparation(fleet());c.send(fleetPolicy(1));
c.send({type:"productionPolicy",kind:"refiner",inputs:{},output:{resource:"material",low:120,high:170}});
c.send(pause("refiner",false));assert(!c.state.jobs.some(j=>j.op==="refine"));
c.send({type:"productionPolicy",kind:"stoker",inputs:{crystal:1},output:null});c.send(pause("stoker",false));assert(!batch(c.state));
c.send({type:"productionPolicy",kind:"stoker",inputs:{},output:null});const ordinary=batch(c.state);assert(ordinary&&ordinary.furnaceMode.actual==="ordinary");
const c0=c.state;c.buy("condenseMana");const charged=batch(c.state);assert(charged&&charged.furnaceMode.actual==="charged");assert(event(c.state,ordinary,"completed"));
const beforeCharged=c.state,cs=sampleResourceTotals(api,beforeCharged);
assert(checkWindow(c0,beforeCharged).stoke.mana.output>0n);
c.send(fleetPolicy(0));const atDue=api.advanceTo(c.state,charged.due),half=api.advanceTo(c.state,c.state.now+7),split=api.advanceTo(half,charged.due);
assert.deepEqual(split,atDue);assert.deepEqual(api.operatingTotals(split),api.operatingTotals(atDue));
assert.equal(event(atDue,charged,"productiveCinder")?.quantity,1);
const cp=checkWindow(beforeCharged,atDue);assert.equal(cp.stoke.cinder.output,scale);assert(cp.stoke.crystal.input>0n&&cp.stoke.material.input>0n&&cp.stoke.mana.output>0n);
const cf=projectResourceFlows(api,atDue,cs);assert(cf.actual.cinder.net>0);assert(cf.actual.material.net<0);assert(cf.possible.material&&cf.committed.material&&cf.nonOperating.material);
const restored=api.load(api.save(half));assert.deepEqual(restored,half);assert.deepEqual(api.operatingTotals(restored),zero);
const resumed=api.advanceTo(restored,charged.due);assert.deepEqual(resumed,atDue);checkWindow(restored,resumed);
sameMechanical(atDue);

// Existing unprotected extraction competes with a charged Stoker. Failed
// gross settlement must never enter observed production or consumption.
const f=preparation(fleet());while(f.state.stock.crystal<6)f.buy("condenseMana");
const transferBefore=f.state;f.send({type:"chamberReserve",quantity:2});
assert.deepEqual(api.operatingTotals(f.state),api.operatingTotals(transferBefore));assert.deepEqual(f.state.stock,transferBefore.stock);
f.send(fleetPolicy(3));f.buy("expandPressureChamber");f.buy("expandPressureChamber");
assert(!f.state.lichCommitmentProtection);
const request={type:"thermalPilot",dose:3,intensity:4,route:"installed"},q=api.pilotPlan(f.state,request);assert(q.ready,q.missing.join(" · "));
f.send({...request,signature:q.signature});const lich=api.lichJob(f.state);f.advance(lich.due-f.state.now-1);f.send(pause("stoker",false));
const pending=f.state,started=pending.jobs.filter(j=>j.op==="stoke"),failed=started.find(j=>j.furnaceMode.actual==="charged");assert(failed&&started.length===2);
f.advance(lich.due-f.state.now);f.advance(Math.max(...started.map(j=>j.due))-f.state.now);
assert.equal(event(f.state,failed,"failed")?.settlement.blocker,"input-shortage");assert(!event(f.state,failed,"completed"));assert(event(f.state,lich,"thermalPilotSettled"));
const fp=checkWindow(pending,f.state);assert.equal(fp.stoke.cinder.output,0n);sameMechanical(f.state);

// Explicit seam fixture: autonomous channeler/relay commands are not
// reachable through schema78's public pure Thermal command set.
const o=createG2dObservation(),v={},b=o.snapshot(v);
const quote={duration:1000,count:1,mana:1,drain:0,fuel:{remains:2}},funded=fundedThrough(quote,0,1000,{remains:1});assert.equal(funded,500);
const d=channelDelta(quote,0,funded);
assert(g2dPersistentJob({actor:7,scope:"recurring",op:"channel"}));
for(const op of ["draw","recover","refine","thermalPilot"])assert(!g2dPersistentJob({actor:"lich",scope:"recurring",op}));
assert(!g2dPersistentJob({actor:7,scope:"recurring",op:"assemble",birth:"refiner"}));
o.record(v,"channel",d.fuel,{}, {manaOutput:manaMicro(d.mana.whole,d.mana.fraction)});
o.record(v,"relay",{remains:1},{});const x=o.snapshot(v);
assert.equal(x.channel.mana.output,500000n);assert.equal(x.channel.remains.input,scale);assert.equal(x.relay.remains.input,scale);assert.equal(x.relay.remains.output,0n);
assert.equal(g2dOperatingWindow(x,b,0.5).actual.mana.net,1);
const huge={},h=o.snapshot(huge);o.record(huge,"channel",{mana:Number.MAX_SAFE_INTEGER},{mana:Number.MAX_SAFE_INTEGER},{manaOutput:1n});
assert.equal(g2dOperatingWindow(o.snapshot(huge),h,1).actual.mana.net,0.000001);
assert.deepEqual(o.snapshot(o.reset(v)),b);
console.log("PASS schema78 mechanical state/replay; paid worker/Cinder, failure/suspension, personal/finite exclusion, stock/assignment, reset/partition; fractional and relay seam fixture (dormant public commands)");

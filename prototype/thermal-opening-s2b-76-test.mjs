import assert from "node:assert/strict";
import {conversionOpening as api} from "./thermal-opening-polish-76-engine.mjs";
import {conversionOpening as schema75} from "./thermal-opening-polish-75-engine.mjs";

const quote = (v, role = "collector", mode = "highest", quantity = 1) => api.roleEmpowerQuote(v, role, mode, quantity);
const active = v => v.empowerOrders.active;
const last = v => v.empowerOrders.records.at(-1);
const stop = v => ({type:"stop", orderId:active(v).id, jobId:api.lichJob(v).id});

function scenario(initial = api.start()) {
 let v = initial;
 const submit = r => v = api.submit(v, r);
 const advance = ms => v = api.advanceTo(v, v.now + ms);
 const due = () => advance(api.lichJob(v).due - v.now);
 function work(op, ms) {
  submit({type:"select", op});
  advance(ms);
  submit({type:"stop"});
 }
 function empower(role, mode, quantity) {
  const q = quote(v, role, mode, quantity);
  assert(q.ready, q.missing.join(" · "));
  submit(q.request);
  for (let i = 0; i < q.quantity && active(v); i++) due();
 }
 function buy(op) {
  const q = api.status(v, op);
  assert(q.ready, op + " " + q.missing.join(" · "));
  submit({type:"invoke", op});
  assert.equal(api.lichJob(v)?.op, op);
  due();
 }
 function supply(cost) {
  for (let i = 0; i < 60; i++) {
   if (v.stock.mana < (cost.mana ?? 0)) work("draw", 20000);
   else if (v.stock.remains < (cost.remains ?? 0)) work("recover", 15000);
   else if (v.stock.material < (cost.material ?? 0)) {
    if (v.stock.mana < 120) work("draw", 30000);
    else if (v.stock.remains < 80) work("recover", 30000);
    else work("refine", 12000);
   } else return;
  }
  assert.fail("Paid supply exhausted for " + JSON.stringify(cost) + "; actual " + JSON.stringify(v.stock));
 }
 function acquire(op) {
  supply(api.status(v, op).cost);
  buy(op);
 }
 return {get state() {return v}, submit, advance, due, work, empower, buy, supply, acquire};
}

function opening(collectors, protectedLich) {
 const s = scenario();
 if (protectedLich) s.submit({type:"protectLichCommitment"});
 s.work("draw", 16000);
 s.work("recover", 9000);
 s.buy("embody");
 for (let i = 0; i < collectors; i++) s.acquire("animate");
 s.advance(15000);
 return s;
}

export function paidEmpowerSeed({stage = "collectors", protectedLich = true} = {}) {
 const s = opening(stage === "exposure" ? 2 : 4, protectedLich);
 s.work("draw", 65000);
 if (stage === "collectors" || stage === "exposure") return s.state;
 s.empower("collector");
 s.empower("collector");
 s.work("draw", 20000);
 s.submit({type:"project", op:"trialTransmutationThermal"});
 s.advance(16000);
 assert.equal(s.state.activeTraits.imprintRefine, "Thermal");
 if (stage === "transmutation") return s.state;
 for (let i = 0; i < 4; i++) s.acquire("deepenDraw");
 s.acquire("developExcavation");
 for (let i = 0; i < 3; i++) s.acquire("forge");
 s.supply({mana:300, remains:80});
 if (stage === "refiners") return s.state;
 s.submit({type:"suspend", kind:"refiner", value:true});
 s.acquire("developTransmutation");
 s.acquire("developTransmutation");
 for (let i = 0; i < 4; i++) s.acquire("forge");
 s.acquire("lattice");
 s.acquire("installPressureChamber");
 for (let i = 0; i < 4; i++) s.acquire("condenseMana");
 s.supply({mana:420, remains:250, material:320});
 s.submit({type:"suspend", kind:"refiner", value:false});
 const d = api.conductionDraft(s.state, 4, "auto");
 assert(d.quote.ready && d.quote.qualified, JSON.stringify(d.quote.missing));
 s.submit({type:"invokeTrial", op:"trialConductionThermal", intensity:4, targets:d.targets, signature:d.quote.signature});
 assert(api.lichJob(s.state).prepaid);
 s.due();
 assert.equal(s.state.activeTraits.imprintChannel, "Thermal");
 s.submit({type:"suspend", kind:"refiner", value:true});
 s.acquire("buildManaFurnace");
 s.acquire("createStoker");
 s.submit({type:"suspend", kind:"stoker", value:true});
 s.supply({mana:100, material:96});
 for (let i = 0; i < 3; i++) s.acquire("condenseMana");
 s.submit({type:"chamberReserve", quantity:2});
 s.submit({type:"setFurnaceFleet", target:16, retention:0, charge:2, fallback:false});
 s.submit({type:"suspend", kind:"stoker", value:false});
 return s.state;
}

function replay(v) {
 assert.deepEqual(api.load(api.save(v)), v);
 assert.equal(api.macro(v), false);
 assert(v.workers.every(w => w.count === 1));
}
function rejects(v, command, pattern) {
 const before = api.save(v);
 assert.throws(() => api.submit(v, command), pattern);
 assert.equal(api.save(v), before);
}

function verify() {
 const seed = paidEmpowerSeed();
 const q = quote(seed, "collector", "equalize", 2);
 assert(q.ready && q.allEqual && q.frontier === 0 && q.maximum === 4);
 assert.deepEqual(q.steps.map(s => s.power), [0, 0]);
 assert.equal(new Set(q.steps.map(s => s.incarnation)).size, 2);
 assert.deepEqual(q.cost, {mana:16});
 assert.equal(q.duration, 12000);
 for (const n of [0, 1.5, 5]) assert(!quote(seed, "collector", "equalize", n).ready);
 rejects(seed, {...q.request, quantity:5}, /Choose 1/);
 for (const type of ["default","select","invoke","project"]) rejects(seed, {type,op:"empower"}, /finite role Empower/);
 rejects(seed, {type:"invoke",op:"foundry"}, /outside/);
 assert.throws(() => api.load(schema75.save(schema75.start())), /Incompatible save/);

 const t = scenario(seed);
 const collectorJob = v => v.jobs.find(j => j.actor === q.steps[0].incarnation);
 assert(collectorJob(seed));
 t.submit(q.request);
 assert.deepEqual(collectorJob(t.state), collectorJob(seed));
 assert.deepEqual(t.state.stock, seed.stock, "no admission payment");
 rejects(t.state, q.request, /order is active/);
 rejects(t.state, {type:"stop"}, /Stale Empower stop/);
 const firstStop = stop(t.state), firstDue = api.lichJob(t.state).due;
 t.due();
 assert.equal(t.state.now, firstDue);
 assert.equal(active(t.state).receipts.length, 1);
 assert.equal(active(t.state).receipts[0].jobId, firstStop.jobId);
 assert.equal(api.lichJob(t.state).start, firstDue);
 assert.equal(api.lichJob(t.state).target, q.steps[1].incarnation);
 rejects(t.state, firstStop, /Stale Empower stop/);
 const nextStep = t.state;
 const cancel = scenario(t.state);
 cancel.submit(stop(cancel.state));
 cancel.advance(12000);
 assert.equal(last(cancel.state).reason, "explicit");
 assert.equal(last(cancel.state).receipts.length, 1);
 assert.equal(cancel.state.stats.spent.mana - seed.stats.spent.mana, 8);
 replay(cancel.state);
 t.due();
 const completed = t.state;
 const mastery = (v,id) => v.workers.find(w=>w.id===id).mastery;
 assert(mastery(completed,q.steps[1].incarnation)>mastery(nextStep,q.steps[1].incarnation),
  "service can change mastery across a paid order");
 assert.equal(active(completed), null);
 assert.equal(last(completed).reason, "complete");
 assert.equal(completed.stats.interrupted, seed.stats.interrupted);
 assert.equal(completed.stats.spent.mana - seed.stats.spent.mana, 16);
 for (const [i,r] of last(completed).receipts.entries()) {
  assert.equal(r.index, i);
  assert.equal(r.member, q.steps[i].member);
  assert.deepEqual(r.cost, q.steps[i].cost);
  assert.equal(r.duration, q.steps[i].duration);
  assert.equal(completed.events.filter(e => e.type === "completed" && e.jobId === r.jobId).length, 1);
 }
 let partition = api.submit(seed, q.request);
 for (const dt of [431, 2705, 2864, 1, 5999]) partition = api.advanceTo(partition, partition.now + dt);
 assert.deepEqual(partition, completed);
 replay(completed);
 rejects(completed, firstStop, /stale stop/i);

 const exposure = scenario(paidEmpowerSeed({stage:"exposure"}));
 const e = quote(exposure.state, "collector", "equalize", 2);
 assert.equal(e.projectedExposure.step, 2);
 exposure.submit(e.request);
 exposure.due();
 assert.equal(last(exposure.state).receipts.length, 1);
 assert.match(last(exposure.state).reason, /New recovery exposure/);
 const exposed = quote(exposure.state, "collector", "lowest");
 assert(exposed.recoveryExposure);
 rejects(exposure.state, exposed.request, /Explicit recovery exposure/);
 exposure.submit({...exposed.request, acceptExposure:true});
 exposure.due();
 assert.equal(last(exposure.state).receipts[0].member, exposed.recoveryExposure.member);
 replay(exposure.state);

 const selector = scenario(paidEmpowerSeed({stage:"refiners"}));
 selector.empower("refiner","lowest");
 selector.supply({mana:220});
 const hi = quote(selector.state,"refiner","highest"), low = quote(selector.state,"refiner","lowest");
 const mix = quote(selector.state,"refiner","equalize",3);
 assert.equal(hi.maximum, 1);
 assert.equal(hi.steps[0].power, 2);
 assert.equal(low.maximum, 2);
 assert.equal(low.steps[0].power, 0);
 assert.equal(mix.frontier, 2);
 assert(!mix.allEqual);
 assert.deepEqual(mix.steps.map(s => s.power), [0,0,1]);
 const rank = selector.state.workers.filter(w=>w.kind==="refiner"&&w.power===0)
  .sort((a,b)=>b.mastery-a.mastery||a.firstMember-b.firstMember);
 assert.deepEqual(mix.steps.slice(0,2).map(s=>s.member),rank.map(w=>w.firstMember));
 selector.submit(mix.request);
 const interrupted = selector.state.stats.interrupted;
 for (let i=0; i<3; i++) selector.due();
 assert.equal(selector.state.stats.interrupted, interrupted);
 assert.deepEqual(last(selector.state).receipts.map(r=>r.from), [0,0,1]);
 replay(selector.state);

 const stale = scenario(seed);
 stale.empower("collector");
 stale.empower("collector");
 const donorQuote = quote(stale.state);
 stale.submit({type:"thermalParticipant",id:donorQuote.steps[0].incarnation});
 stale.submit({type:"project",op:"trialTransmutationThermal"});
 const locked = quote(stale.state);
 assert.equal(locked.steps[0].power,0);
 assert.equal(locked.frontier,2);
 stale.advance(16000);
 assert.equal(stale.state.activeTraits.imprintRefine,"Thermal");
 assert(!stale.state.workers.some(w=>w.id===donorQuote.steps[0].incarnation));
 rejects(stale.state, donorQuote.request, /Stale finite Empower quote/);
 replay(stale.state);

 const contested = scenario(paidEmpowerSeed({stage:"refiners", protectedLich:false}));
 contested.submit({type:"priority",actor:"lich",value:0});
 contested.submit({type:"priority",actor:"refiner",value:2});
 contested.advance(138000);
 const costly = quote(contested.state,"refiner");
 assert(costly.ready && costly.steps[0].power===2);
 const beforeContest = contested.state;
 const lean=api.advanceTo(beforeContest,beforeContest.now+8000);
 const deficit=quote(lean,"refiner","lowest",3);
 assert(deficit.ready && deficit.nextMissing.length===0);
 assert.deepEqual(deficit.deficit,{mana:2});
 assert.deepEqual(deficit.cost,{mana:24});
 contested.submit(costly.request);
 const contestedJob = api.lichJob(contested.state);
 contested.due();
 const failed = contested.state.events.find(e=>e.type==="failed"&&e.jobId===contestedJob.id);
 assert.equal(failed?.settlement?.blocker,"input-shortage");
 assert(contested.state.events.some(e=>e.type==="completed"&&e.op==="refine"&&e.at===failed.at));
 assert.deepEqual(last(contested.state).receipts,[]);
 assert.equal(contested.state.stats.empowered,beforeContest.stats.empowered);
 assert(!contested.state.events.some(e=>e.type==="completed"&&e.jobId===contestedJob.id));
 const paidWorkerMana = contested.state.events.slice(beforeContest.events.length)
  .filter(e=>e.type==="completed"&&e.op==="refine").reduce((sum,e)=>sum+e.cost.mana,0);
 assert.equal(contested.state.stats.spent.mana-beforeContest.stats.spent.mana,paidWorkerMana);
 const expensive = quote(contested.state,"refiner");
 assert.equal(expensive.steps[0].member,costly.steps[0].member);
 assert(!expensive.ready && quote(contested.state,"refiner","lowest").ready);
 contested.work("draw",20000);
 assert.equal(contested.state.stats.empowered,beforeContest.stats.empowered,"no idle retry");
 replay(contested.state);

 const stoker = scenario(paidEmpowerSeed({stage:"stoker"}));
 const batch = stoker.state.jobs.find(j=>j.op==="stoke");
 assert(batch?.releaseRoute?.assigned>0 && !batch.prepaid);
 const furnace = quote(stoker.state,"stoker");
 assert(furnace.ready && furnace.forecasts.length===1);
 const industry = stoker.state;
 stoker.submit(furnace.request);
 assert.deepEqual(stoker.state.jobs.find(j=>j.id===batch.id),batch);
 assert.equal(api.chamberStatus(stoker.state).locked,api.chamberStatus(industry).locked);
 stoker.due();
 assert(stoker.state.events.some(e=>e.type==="completed"&&e.jobId===batch.id));
 assert.equal(stoker.state.stats.interrupted,industry.stats.interrupted);
 assert.equal(last(stoker.state).receipts.length,1);
 replay(stoker.state);

 return {equalizeReceipts:last(completed).receipts.length, mixedTiers:[0,0,1],
  sameTimeContinuation:firstDue, recoveryStop:1, dueShortage:failed.settlement.shortages[0],
  stokerCharge:batch.releaseRoute.assigned};
}

if (import.meta.main) console.log("S2b native Empower witness", verify());

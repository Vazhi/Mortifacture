import assert from "node:assert/strict";
import {conversionOpening as api} from "./engine.mjs";

// Paid scenarios generated directly by the active engine; no old saves or engine imports.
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
  const level=q.productiveInvestment?.level;
  due();
  if(q.investmentProgress)while(api.lichJob(v)?.investmentSlice&&api.lichJob(v).op===op&&v.civilization.counts[op]!==level+1)due();
  if(q.investmentProgress)assert.equal(v.civilization.counts[op],level+1,"Paid fixture must complete every funded slice");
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
  const q=api.status(v,op);supply(q.investmentProgress?q.investmentProgress.totalCost:q.cost);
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

export function paidEmpowerSeed({stage = "refiners", protectedLich = false} = {}) {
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
 throw Error('Unsupported paid fixture stage');
}

const proofOp = "trialConductionThermal";
const pause = (kind, value) => ({type: "suspend", kind, value});
export const fleetPolicy = (charge, target = 16, retention = 0) =>
  ({type: "setFurnaceFleet", target, retention, charge, fallback: true});
const batch = (v, member) => v.jobs.find(j => j.op === "stoke" && (member === undefined || j.furnaceMember === member));
const event = (v, j, type) => v.events.find(e => e.jobId === j.id && e.type === type);
const replay = v => assert.deepEqual(api.load(api.save(v)), v);

function preparation(seed) {
  let v = seed;
  const send = r => { v = api.submit(v, r); };
  const advance = ms => { v = api.advanceTo(v, v.now + ms); };
  const work = (op, ms) => {
    send({type: "select", op});
    advance(ms);
    send({type: "stop"});
  };
  const supply = ({mana = 0, remains = 0, material = 0}) => {
    for (let i = 0; i < 50; i++) {
      if (v.stock.mana < mana) work("draw", 20000);
      else if (v.stock.remains < remains) work("recover", 15000);
      else if (v.stock.material < material) {
        if (v.stock.mana < 120) work("draw", 30000);
        else if (v.stock.remains < 80) work("recover", 30000);
        else work("refine", 12000);
      } else return;
    }
    assert.fail("Paid supply was insufficient");
  };
  const finish = () => {
    const j = api.lichJob(v);
    assert(j);
    advance(j.due - v.now);
    assert(event(v, j, "completed"), JSON.stringify(event(v, j, "failed")));
  };
  const buy = op => {
    supply(api.status(v, op).cost);
    assert(api.status(v, op).ready, api.status(v, op).missing.join(" · "));
    send({type: "invoke", op});
    finish();
  };
  return {get state() { return v; }, send, advance, supply, finish, buy};
}

let cachedFleet;
export function paidFurnaceFleet() {
  if (cachedFleet) return structuredClone(cachedFleet);
  const fresh = api.start();
  const s = preparation(paidEmpowerSeed({stage:'refiners',protectedLich:false}));
  s.send(pause("refiner", true));
  s.buy("developTransmutation");
  s.buy("developTransmutation");
  for (let i = 0; i < 4; i++) s.buy("forge");
  s.buy("lattice");
  s.buy("installPressureChamber");
  while (s.state.stock.crystal < 4) s.buy("condenseMana");
  s.supply({mana: 420, remains: 250, material: 320});
  s.send(pause("refiner", false));
  const draft = api.conductionDraft(s.state, 4, "bank", "installed");
  const r = {type: "invokeTrial", op: proofOp, targets: draft.targets, intensity: 4, route: "installed"};
  const q = api.trialPlan(s.state, r);
  assert(q.ready && q.qualified, q.missing.join(" · "));
  s.send({...r, signature: q.signature});
  const proof = api.lichJob(s.state);
  s.finish();
  assert.equal(s.state.activeTraits.imprintChannel, "Thermal");
  assert(!event(s.state, proof, "thermalReceiverCommissioned"));
  assert(!event(s.state, proof, "productiveCinder"));
  s.send(pause("refiner", true));
  assert.deepEqual(s.state.furnacePolicy, fresh.furnacePolicy);
  s.buy("buildManaFurnace");
  s.buy("createStoker");
  assert.equal(batch(s.state)?.furnaceMode.actual, "ordinary");
  s.send(pause("stoker", true));
  s.buy("buildManaFurnace");
  s.buy("createStoker");
  s.supply({mana: 360, remains: 196, material: 180});
  assert.equal(s.state.furnacePolicy.charge, 0);
  assert.equal(api.furnaceStatus(s.state).staffed, 2);
  assert(!batch(s.state));
  cachedFleet = s.state;
  return structuredClone(cachedFleet);
}


import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";
import {conversionOpening as api} from "./thermal-opening-polish-78-engine.mjs";
import {conversionOpening as prior} from "./thermal-opening-polish-77-engine.mjs";
import {paidS3Seed} from "./thermal-opening-s3-77-test.mjs";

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
  // Replay only the compatible pre-S3 command prefix, using fresh schema78.
  // The public loader rejects the unmodified schema77 save.
  const seed = paidS3Seed("refiners");
  const old = JSON.parse(prior.save(seed));
  const fresh = api.start();
  assert.throws(() => api.load(prior.save(seed)), /Incompatible save/);
  assert(!old.journal.some(e => ["invokeTrial", "thermalPilot", "setFurnaceFleet"].includes(e.request.type)));
  const s = preparation(api.load(JSON.stringify({...old, schema: fresh.schema})));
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

function startExtraction(v, intensity = 4) {
  const request = {type: "thermalPilot", dose: 3, intensity, route: "installed"};
  const q = api.pilotPlan(v, request);
  assert(q.ready, q.missing.join(" · "));
  return api.submit(v, {...request, signature: q.signature});
}

function competition() {
  const s = preparation(paidFurnaceFleet());
  while (s.state.stock.crystal < 6) s.buy("condenseMana");
  s.send({type: "chamberReserve", quantity: 2});
  s.send(fleetPolicy(3));

  const blocked = api.submit(startExtraction(s.state), pause("stoker", false));
  assert(!batch(blocked), "A busy lane must never cause ordinary fallback");
  assert(api.furnaceStatus(blocked).workers.every(w => w.quote.reason === "lane"));
  s.buy("expandPressureChamber");
  s.buy("expandPressureChamber");

  for (const protectedLich of [true, false]) {
    const seed = protectedLich ? api.submit(s.state, {type: "protectLichCommitment"}) : s.state;
    let v = startExtraction(seed), lich = api.lichJob(v);
    assert.equal(lich.releaseRoute.assigned, 2);
    assert.equal(lich.releaseRoute.general, 2);
    assert.equal(api.furnaceStatus(v).funding.general, protectedLich ? 2 : 4);
    assert.equal(api.furnaceStatus(v).funding.assigned, 0);

    // Resume just before extraction settles so the unprotected Lich can
    // spend the shared general backing after a charged Stoker has committed.
    v = api.advanceTo(v, lich.due - 1);
    const before = v;
    v = api.submit(v, pause("stoker", false));
    const started = v.jobs.filter(j => j.op === "stoke");
    assert.equal(started.length, 2);
    assert.deepEqual(v.stock, before.stock);
    assert.equal(started[0].furnaceMode.actual, protectedLich ? "ordinary" : "charged");
    assert.equal(started[1].furnaceMode.reason, "crystal-shortage");
    assert.equal(v.furnacePolicy.charge, 3);
    assert.deepEqual(api.lichJob(v), lich);
    assert.equal(api.chamberStatus(v).locked, 2);
    if (protectedLich) {
      assert.equal(started[0].furnaceMode.shortfall, 1);
      assert.equal(started[1].furnaceMode.shortfall, 1);
      assert(api.furnaceStatus(v).workers.every(w => w.quote.mode === "ordinary" && w.quote.shortfall === 1));
    } else {
      assert.equal(started[0].releaseRoute.general, 3);
      assert.equal(started[1].furnaceMode.shortfall, 2);
    }
    const ongoing = batch(v);
    const afterPreference = api.submit(v, fleetPolicy(0, 4));
    assert.deepEqual(batch(afterPreference), ongoing);
    v = api.advanceTo(v, lich.due);
    assert(event(v, lich, "thermalPilotSettled"));
    assert.equal(api.chamberStatus(v).locked, 0);
    v = api.advanceTo(v, Math.max(...started.map(j => j.due)));
    for (const j of started) {
      if (j.furnaceMode.actual === "charged") {
        const fail = event(v, j, "failed");
        assert.equal(fail?.settlement.blocker, "input-shortage");
        assert.deepEqual(fail.settlement.shortages, [{resource: "crystal", required: 3, available: 2}]);
        assert(!event(v, j, "completed"));
      } else {
        assert.deepEqual(event(v, j, "completed")?.out, j.out);
      }
      assert(!event(v, j, "productiveCinder"));
    }
    replay(v);
  }

  let v = startExtraction(s.state);
  const lich = api.lichJob(v);
  const stopped = api.submit(v, api.pilotStatus(v).abort);
  assert.deepEqual(stopped.stock, v.stock);
  assert(event(stopped, lich, "experimentAborted"));
  assert.equal(api.furnaceStatus(stopped).funding.assigned, 2);
  v = api.submit(stopped, pause("stoker", false));
  const j = batch(v);
  assert.deepEqual({assigned: j.releaseRoute.assigned, general: j.releaseRoute.general}, {assigned: 2, general: 1});
  assert.equal(api.furnaceStatus(v).funding.assigned, 0);
  assert(api.furnaceStatus(v).workers.every(w => w.quote.route?.assigned === 0));
  const interrupted = api.submit(v, pause("stoker", true));
  assert(event(interrupted, j, "interrupted"));
  assert(!event(interrupted, j, "productiveCinder"));
  assert.equal(api.furnaceStatus(interrupted).funding.assigned, 2);
  assert.deepEqual(interrupted.stock, v.stock);
  console.log("PASS paid mixed claims, two Stokers and installed extraction, protection on/off, busy lane, due shortage and claim release");
}

function fallbackAndPolicy() {
  const s = preparation(paidFurnaceFleet());
  s.send(fleetPolicy(1));
  assert.throws(() => api.submit(s.state, {...fleetPolicy(1), fallback: false}), /Invalid fleet policy/);
  assert(!batch(s.state), "Opt-in respects suspension");
  const band = {resource: "material", low: 120, high: 170};
  assert.throws(() => api.submit(s.state, {type: "productionPolicy", kind: "stoker", inputs: {}, output: band}),
    /Invalid production band/);
  s.send({type: "productionPolicy", kind: "refiner", inputs: {}, output: band});
  s.send(pause("refiner", false));
  assert(api.productionPolicyStatus(s.state, "refiner").output.held);
  assert(!s.state.jobs.some(j => j.op === "refine"));
  const floor = {type: "productionPolicy", kind: "stoker", inputs: {crystal: 1}, output: null};
  s.send(floor);
  s.send(pause("stoker", false));
  assert(!batch(s.state), "An input floor is not a charged funding shortage");
  assert.match(api.furnaceStatus(s.state).workers[0].quote.missing, /crystal floor/);
  s.send({type: "productionPolicy", kind: "stoker", inputs: {}, output: null});
  const ordinary = batch(s.state);
  assert(ordinary);
  assert.equal(ordinary.furnaceMode.reason, "crystal-shortage");
  assert.equal(ordinary.due - ordinary.start, 4000);
  s.buy("condenseMana");
  const charged = batch(s.state);
  assert(charged);
  assert.equal(charged.furnaceMode.actual, "charged");
  assert.equal(s.state.furnacePolicy.charge, 1);
  assert.deepEqual(charged.out, ordinary.out);
  assert.equal(charged.cost.material, ordinary.cost.material);
  assert(charged.due - charged.start < ordinary.due - ordinary.start);
  assert.deepEqual(event(s.state, ordinary, "completed")?.out, ordinary.out);
  assert(!event(s.state, ordinary, "productiveCinder"));
  const pending = s.state;
  s.send(fleetPolicy(0));
  assert.deepEqual(batch(s.state), charged);
  const atDue = api.advanceTo(s.state, charged.due);
  assert.deepEqual(event(atDue, charged, "completed")?.cost, charged.cost);
  assert.equal(event(atDue, charged, "productiveCinder")?.quantity, 1);
  assert.equal(atDue.stats.spent.crystal - pending.stats.spent.crystal, 1);
  const half = api.advanceTo(s.state, s.state.now + 7);
  assert.deepEqual(api.advanceTo(api.load(api.save(half)), charged.due), atDue);
  replay(atDue);

  const retained = api.submit(api.submit(paidFurnaceFleet(), fleetPolicy(1, 16, Number.MAX_SAFE_INTEGER)), pause("stoker", false));
  assert(!batch(retained));
  assert.match(api.furnaceStatus(retained).workers[0].quote.missing, /material above/);
  console.log("PASS ordinary-first, pause/floor/band/retention, paid fallback → refill → paid charged Cinder, frozen policy, partition, restore and schema rejection");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  competition();
  fallbackAndPolicy();
}

import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";
import {conversionOpening as api} from "./thermal-opening-polish-77-engine.mjs";
import {paidEmpowerSeed} from "./thermal-opening-s2b-76-test.mjs";

const proofOp = "trialConductionThermal";
const extractionOp = "thermalPilot";
const paidSeedCache = new Map();

// Reuse only the lawful command prefix through S2b. Replay it natively under
// schema77, before either S3 operation has occurred.
export function paidS3Seed(stage = "transmutation", protect = false) {
  if (!paidSeedCache.has(stage)) {
    const prior = paidEmpowerSeed({stage, protectedLich: false});
    const save = JSON.parse(api.save(prior));
    assert(save.journal.every(e => !["invokeTrial", extractionOp].includes(e.request.type)));
    paidSeedCache.set(stage, api.load(JSON.stringify({...save, schema: api.start().schema})));
  }
  const v = paidSeedCache.get(stage);
  return protect ? api.submit(v, {type: "protectLichCommitment"}) : structuredClone(v);
}

function paidPreparation(v) {
  const send = r => { v = api.submit(v, r); };
  const advance = ms => { v = api.advanceTo(v, v.now + ms); };
  const work = (op, ms) => {
    send({type: "select", op});
    advance(ms);
    send({type: "stop"});
  };
  const supply = ({mana = 0, remains = 0, material = 0}) => {
    for (let i = 0; i < 35; i++) {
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
  const buy = op => {
    supply(api.status(v, op).cost);
    assert(api.status(v, op).ready, api.status(v, op).missing.join(" · "));
    send({type: "invoke", op});
    const job = api.lichJob(v);
    assert.equal(job.op, op);
    advance(job.due - v.now);
  };
  return {get state() {return v;}, send, advance, buy, supply, work};
}

function extraction(v, options = {}) {
  const r = {type: extractionOp, dose: 1, ...options};
  const q = api.pilotPlan(v, r);
  assert(q.ready, q.missing.join(" · "));
  return {q, request: {...r, signature: q.signature}};
}

const protect = v => api.submit(v, {type: "protectLichCommitment"});
const due = v => api.advanceTo(v, api.lichJob(v).due);
const attemptEvent = (v, job, type) => v.events.find(e => e.jobId === job.id && e.type === type);
const proofTargets = ({id, firstMember, cohortCount, maximum}) => ({id, firstMember, cohortCount, count: maximum});
function proof(v, targets, intensity = 0, route) {
  const r = {type: "invokeTrial", op: proofOp, targets, intensity, ...(route ? {route} : {})};
  const q = api.trialPlan(v, r);
  assert(q.ready, q.missing.join(" · "));
  return {q, request: {...r, signature: q.signature}};
}
function assertUnspent(before, after) {
  assert.deepEqual(after.stock, before.stock);
  assert.deepEqual(after.stats.spent, before.stats.spent);
  assert.deepEqual(after.stats.produced, before.stats.produced);
}
function assertProofClean(v, job) {
  assert(!v.events.some(e => e.jobId === job.id && ["conductionFeed", "receiverInstalled", "productiveCinder"].includes(e.type)));
  for (const participant of job.participantState) {
    assert.equal(v.workers.find(w => w.firstMember === participant.firstMember).mastery, participant.mastery);
  }
}
function assertReplay(v) { assert.deepEqual(api.load(api.save(v)), v); }

function contention() {
  let v = paidS3Seed();
  v = api.submit(v, {type: "priority", actor: "refiner", value: 2});
  v = api.advanceTo(v, v.now + 36000);
  assert.equal(v.stock.mana, 9);
  for (const reserved of [false, true]) {
    const before = reserved ? protect(v) : v;
    const {q, request} = extraction(before, {dose: 6, repeat: true});
    assert.deepEqual(q.terms.out, {mana: 28});
    assert.equal(q.terms.capacity, 6);
    const active = api.submit(before, request), j = api.lichJob(active);
    const refiner = active.jobs.find(x => x.op === "refine");
    assertUnspent(before, active);
    assert.deepEqual(j.actors, ["lich"]);
    assert.deepEqual(refiner, before.jobs.find(x => x.op === "refine"));
    const after = due(active);
    const refinements = after.events.slice(active.events.length).filter(e => e.type === "completed" && e.op === "refine");
    assert(refinements.some(e => e.jobId === refiner.id));
    if (reserved) {
      assert.deepEqual(api.lichReservation(active), q.terms.cost);
      assert(attemptEvent(after, j, "thermalPilotSettled"));
      assert.equal(after.stock.mana, 31);
      assert.equal(api.lichJob(after).intentId, j.intentId);
    } else {
      assert(refinements.some(e => e.at === j.due));
      assert.deepEqual(attemptEvent(after, j, "failed").settlement.shortages, [{resource: "mana", required: 2, available: 1}]);
      assert.equal(after.stock.mana, 1);
      assert.equal(after.stats.produced.mana, active.stats.produced.mana);
      assert(!attemptEvent(after, j, "thermalPilotSettled"));
      assert.equal(after.extractionIntent, null);
      const revived = paidPreparation(after);
      revived.work("draw", 20000);
      assert.equal(revived.state.events.filter(e => e.type === "started" && e.op === extractionOp).length, 1);
      assertReplay(revived.state);
    }
  }

  v = paidS3Seed("refiners");
  v = api.submit(v, {type: "priority", actor: "refiner", value: 2});
  v = api.advanceTo(v, v.now + 149000);
  assert.equal(v.stock.mana, 18);
  v = api.submit(v, {type: "suspend", kind: "refiner", value: true});
  v = api.submit(v, {type: "suspend", kind: "refiner", value: false});
  const target = proofTargets(api.trialOptions(v, proofOp).find(w => w.power === 0));
  for (const reserved of [false, true]) {
    const before = reserved ? protect(v) : v;
    const {q, request} = proof(before, [target]);
    assert(!q.qualified);
    const active = api.submit(before, request), j = api.lichJob(active);
    assertUnspent(before, active);
    assert(!active.jobs.some(x => x.op === "refine" && x.actor === target.id));
    assert(active.jobs.some(x => x.op === "refine" && x.actor !== target.id));
    const after = due(active);
    assert(after.events.some(e => e.at === j.due && e.type === "completed" && e.op === "refine"));
    const weak = attemptEvent(after, j, "experimentUnderprepared");
    if (reserved) assert.deepEqual(weak.cost, q.cost);
    else {
      assert(!weak);
      assert.equal(attemptEvent(after, j, "failed").settlement.blocker, "input-shortage");
    }
    assert(!after.activeTraits.imprintChannel);
    assertProofClean(after, j);
    assertReplay(after);
  }
  const {request} = proof(v, [target]);
  assert.throws(() => api.submit(v, {...request, signature: "stale"}), /terms changed/);
  const active = api.submit(v, request), j = api.lichJob(active);
  const canceled = api.submit(active, {type: "stop"});
  assertUnspent(active, canceled);
  assert(attemptEvent(canceled, j, "experimentAborted"));
  assert(canceled.jobs.some(x => x.op === "refine" && x.actor === target.id));
  console.log("PASS lawful tied-due extraction and Conduction contention, protection on/off, gross ignition and unpaid abort");
}

function routesAndProof() {
  const s = paidPreparation(paidS3Seed("refiners", true));
  s.send({type: "suspend", kind: "refiner", value: true});
  s.buy("developTransmutation");
  s.buy("developTransmutation");
  for (let i = 0; i < 4; i++) s.buy("forge");
  s.buy("lattice");
  s.buy("installPressureChamber");
  for (let i = 0; i < 4; i++) s.buy("condenseMana");
  s.supply({mana: 420, remains: 250, material: 320});
  s.send({type: "chamberReserve", quantity: 2});
  s.send({type: "chamberLaneCharge", charge: 2});
  s.send({type: "chamberPolicy", mode: "burst", target: 2});
  s.send({type: "suspend", kind: "refiner", value: false});
  const v = s.state, charged = v.jobs.find(j => j.op === "refine" && j.chamber);
  assert(charged);
  assert.equal(api.chamberStatus(v).locked, 2);
  assert(!api.pilotPlan(v, {type: extractionOp, dose: 1, intensity: 4, route: "installed"}).ready);
  const manual = extraction(v, {intensity: 1, route: "manual"}), personal = api.submit(v, manual.request);
  assert.deepEqual(manual.q.route, {route: "manual", lane: null, assigned: 0, general: 1});
  assert.deepEqual(personal.jobs.find(j => j.id === charged.id), charged);
  assertUnspent(v, personal);
  const manualDone = due(personal);
  assert.equal(manualDone.stats.spent.crystal - personal.stats.spent.crystal,
    1 + manualDone.events.slice(personal.events.length).filter(e => e.op === "refine" && e.type === "completed").reduce((n,e) => n + (e.cost.crystal ?? 0), 0));

  const draft = api.conductionDraft(v, 4, "bank", "installed");
  const targets = [...draft.targets];
  if (!targets.some(t => t.id === charged.actor)) {
    targets.push(proofTargets(api.trialOptions(v, proofOp).find(w => w.id === charged.actor)));
  }
  const {q, request} = proof(v, targets, 4, "installed");
  assert(q.qualified && q.receiver.delivered >= 384);
  assert.equal(q.route.assigned, 2);
  assert.equal(q.route.general, 2);
  const committing = api.submit(v, request), j = api.lichJob(committing);
  assertUnspent(v, committing);
  assert(!committing.jobs.some(x => x.id === charged.id));
  assert.equal(api.chamberStatus(committing).locked, 2);
  assert.equal(api.lichReservation(committing).crystal, 2);
  assert(committing.jobs.some(x => x.op === "refine" && !j.actors.includes(x.actor)));
  const qualified = due(committing);
  assert.equal(qualified.activeTraits.imprintChannel, "Thermal");
  assert.deepEqual(attemptEvent(qualified, j, "completed").cost, q.cost);
  assert.deepEqual(attemptEvent(qualified, j, "completed").out, {});
  assertProofClean(qualified, j);
  assert(qualified.jobs.some(x => x.op === "refine" && j.actors.includes(x.actor)));
  assert.equal(qualified.stats.spent.crystal - committing.stats.spent.crystal, 4);
  assert(!qualified.discoveries.conduit);
  assertReplay(qualified);

  const fleet = paidPreparation(qualified);
  fleet.send({type: "suspend", kind: "refiner", value: true});
  fleet.send({type: "chamberPolicy", mode: "off", target: 2});
  fleet.buy("expandPressureChamber");
  fleet.buy("buildManaFurnace");
  fleet.buy("createStoker");
  fleet.send({type: "suspend", kind: "stoker", value: true});
  fleet.supply({mana: 100, material: 96});
  while (fleet.state.stock.crystal < 10) fleet.buy("condenseMana");
  fleet.send({type: "chamberReserve", quantity: 5});
  fleet.send({type: "setFurnaceFleet", target: 16, retention: 0, charge: 3, fallback: false});
  fleet.send({type: "suspend", kind: "stoker", value: false});
  const mixed = fleet.state, stoke = mixed.jobs.find(j => j.op === "stoke");
  assert.equal(stoke.releaseRoute.assigned, 3);
  const setup = extraction(mixed, {dose: 3, intensity: 4, route: "installed", repeat: true});
  const working = api.submit(mixed, setup.request), first = api.lichJob(working);
  assert.deepEqual(first.releaseRoute, {...setup.q.route, lane: 2, assigned: 2, general: 2});
  assertUnspent(mixed, working);
  assert.equal(api.chamberStatus(working).locked, 5);
  assert.deepEqual(api.lichReservation(working), {mana: 2, material: 3, crystal: 2});
  assert.throws(() => api.submit(working, {type: "chamberReserve", quantity: 4}), /committed/);
  const abort = api.submit(working, api.pilotStatus(working).abort);
  assertUnspent(working, abort);
  assert.equal(api.chamberStatus(abort).locked, 3);
  assert.deepEqual(abort.jobs.find(j => j.id === stoke.id), stoke);

  let refill = api.submit(working, {type: "suspend", kind: "stoker", value: true});
  refill = api.submit(refill, {type: "chamberPolicy", mode: "sustain", target: 6});
  const settled = due(refill), next = api.lichJob(settled);
  assert.equal(settled.stock.crystal, mixed.stock.crystal - 4);
  assert.equal(settled.stats.spent.crystal - mixed.stats.spent.crystal, 4);
  assert.equal(api.chamberStatus(settled).stored, 6);
  assert.equal(next.releaseRoute.lane, 1);
  assert.equal(next.releaseRoute.assigned, 4);
  assert.equal(next.releaseRoute.general, 0);
  assert.equal(next.intentId, first.intentId);
  assert.equal(settled.events.filter(e => e.op === extractionOp && e.type === "thermalPilotSettled").length, 1);
  assertReplay(settled);
  console.log("PASS manual C1, selected refiner claim transfer, qualified paid proof, C4 split with real stoke, release, refill and fresh Repeat lane");
}

function repeatAndRanges() {
  let v = paidS3Seed("transmutation", true);
  const repeat = extraction(v, {dose: 6, repeat: true});
  v = api.submit(v, repeat.request);
  const first = api.lichJob(v), stale = api.pilotStatus(v).abort, finish = api.pilotStatus(v).finish;
  const checkpoint = api.advanceTo(v, v.now + 3579);
  assertReplay(checkpoint);
  const next = due(v);
  assert.deepEqual(api.advanceTo(checkpoint, first.due), next);
  assert.equal(api.lichJob(next).intentId, first.intentId);
  assert.equal(api.lichJob(next).start, first.due);
  assert.throws(() => api.submit(next, stale), /Stale extraction stop/);
  assert.throws(() => api.submit(next, {type: "stop"}), /Stale extraction stop/);
  const stopped = api.submit(next, api.pilotStatus(next).abort);
  assertUnspent(next, stopped);
  assert.equal(stopped.extractionIntent, null);
  assert(attemptEvent(stopped, first, "thermalPilotSettled"));
  assert(attemptEvent(stopped, api.lichJob(next), "experimentAborted"));

  const finishing = api.submit(next, finish);
  assert.equal(finishing.extractionIntent, null);
  assert.equal(api.lichJob(finishing).id, api.lichJob(next).id);
  const finished = due(finishing);
  assert.equal(finished.events.filter(e => e.type === "thermalPilotSettled").length, 2);
  assert.equal(api.lichJob(finished), undefined);
  assertReplay(finished);
  const onlyFirst = due(api.submit(v, finish));
  assert.equal(onlyFirst.events.filter(e => e.type === "thermalPilotSettled").length, 1);
  assert.equal(api.lichJob(onlyFirst), undefined);

  let retained = paidS3Seed("transmutation", true);
  retained = api.submit(retained, {type: "suspend", kind: "refiner", value: true});
  const lastDose = extraction(retained, {dose: 6, retention: 5, repeat: true});
  assert.equal(lastDose.q.maximum, 6);
  const ended = due(api.submit(retained, lastDose.request));
  assert.equal(ended.stock.material, 5);
  assert.equal(ended.extractionIntent, null);
  assert.match(api.pilotStatus(ended).last.reason, /above retention/);
  assert(!api.pilotPlan(retained, {type: extractionOp, dose: 7}).ready);
  assert.throws(() => api.submit(retained, {...lastDose.request, retention: 4}), /terms changed/);
  assert.throws(() => api.load(JSON.stringify({...JSON.parse(api.save(v)),schema:"awakening-conversion-76"})), /Incompatible save/);

  const installed = paidPreparation(retained);
  installed.buy("lattice");
  installed.buy("installPressureChamber");
  installed.buy("condenseMana");
  installed.buy("condenseMana");
  installed.send({type: "chamberReserve", quantity: 1});
  const chargedOnce = extraction(installed.state, {dose: 1, intensity: 1, route: "manual", repeat: true});
  const noSubstitution = due(api.submit(installed.state, chargedOnce.request));
  assert.equal(noSubstitution.extractionIntent, null);
  assert.equal(noSubstitution.stock.crystal, 1);
  assert(api.pilotPlan(noSubstitution,{type:extractionOp,dose:1,intensity:1,route:"installed"}).ready);
  assert.match(api.pilotStatus(noSubstitution).last.reason, /Crystal charge or release lane unavailable/);

  // Inject unsupported/pathological state only to reach defensive adapter
  // checks that cannot be constructed through the current pure Thermal commands.
  const range = structuredClone(v);
  range.stats.produced.mana = Number.MAX_SAFE_INTEGER;
  const rangeEnd = due(range);
  assert.equal(attemptEvent(rangeEnd, first, "failed").settlement.blocker, "accounting-range");
  assert(!attemptEvent(rangeEnd, first, "thermalPilotSettled"));
  const lostSource = structuredClone(v);
  lostSource.commissionLedger.find(a => a.id === first.extraction.asset).retiredAt = v.now;
  const lostEnd = due(lostSource);
  assert.equal(attemptEvent(lostEnd, first, "failed").settlement.blocker, "dependency");
  assert(!attemptEvent(lostEnd, first, "thermalPilotSettled"));
  const changed = structuredClone(v);
  changed.civilization.counts.deepenDraw = 1;
  const changedEnd = due(changed);
  assert(attemptEvent(changedEnd, first, "thermalPilotSettled"));
  assert.equal(changedEnd.extractionIntent, null);
  assert.match(api.pilotStatus(changedEnd).last.reason, /terms changed/);
  for (const end of [rangeEnd, lostEnd]) {
    assert.equal(end.extractionIntent, null);
    assert(!end.events.some(e => e.jobId === first.id && e.type === "completed"));
  }
  console.log("PASS lawful Repeat, guarded boundary stops, retention, partition and replay. Synthetic range, lost source and changed terms PASS.");
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  contention();
  routesAndProof();
  repeatAndRanges();
}

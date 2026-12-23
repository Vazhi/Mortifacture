import {locked,openingNat,openingNeed} from "./thermal-opening-state.mjs";
import {modificationCost,representableEmpowerment} from "./thermal-opening-workforce.mjs";

/** Supported role-wide selection modes; callers validate mode before planning. */
export const roleEmpowerModes = Object.freeze(["highest", "lowest", "equalize"]);

// Schema76 cannot enter Foundry expansion. Every reachable member has its own
// worker record, and ordinary jobs may hold that record without locking it.
/** Requires an individual worker record, no occupation lock and a representable empowerment result. */
function eligibleEmpowerMember(state, member) {
 return member.count === 1 && !locked(state, member.id) && representableEmpowerment(state, member);
}

/** Selects eligible workers in a role by power tier. Highest sorts descending, other modes ascending; ties prefer mastery then first member. Equalize selects below the role frontier unless all members are equal. Invalid quantities return a blocker and no members. */
export function planEmpowerMembers(state, role, mode, quantity) {
 const members = state.workers.filter(w => w.kind === role);
 const frontier = members.reduce((highest, w) => Math.max(highest ?? w.power, w.power), null);
 const allEqual = members.every(w => w.power === frontier);
 const eligible = members.filter(w => eligibleEmpowerMember(state, w));
 const direction = mode === "highest" ? -1 : 1;
 eligible.sort((a, b) => direction * (a.power - b.power) || b.mastery - a.mastery || a.firstMember - b.firstMember);
 const selected = mode === "equalize"
  ? eligible.filter(w => allEqual || w.power < frontier)
  : eligible.filter(w => w.power === eligible[0]?.power);
 const maximum = selected.length;
 const blocker = !openingNat(quantity) || quantity < 1 || quantity > maximum
  ? maximum ? "Choose 1–"+maximum+" distinct eligible members" : "No eligible members in the selected role/tier"
  : null;
 return {frontier, allEqual, maximum, blocker, members: blocker ? [] : selected.slice(0, quantity)};
}

/** Re-resolves a quoted member by first-member and incarnation IDs, checking role, power, generation and current eligibility. Returns null if the quoted identity or eligibility no longer matches. */
export function resolveEmpowerMember(state, terms) {
 const w = state.workers.find(w => w.firstMember === terms.member && w.id === terms.incarnation);
 return w && w.kind === terms.role && w.power === terms.power && w.generation === terms.generation &&
  eligibleEmpowerMember(state, w) ? w : null;
}

/** Quotes one member's modification cost, identity, equipment and duration under the current compression mode. Non-raw modes require retained architecture and equipment; pressure mode records charge and its duration formula. Does not spend resources. */
export function quoteEmpowerMember(state, w, rawDuration, sourceId, chargeCapacity, thermal) {
 const mode = state.compression.empowerMode;
 const cost = modificationCost(state, "empower", w);
 const asset = mode === "raw" ? null : sourceId;
 const equipment = mode === "raw" ? null : state.compression.installation?.jobId;
 openingNeed(mode === "raw" || (asset != null && equipment != null),
  "Compression furnace and retained Thermal architecture required");
 const charge = state.compression.charge;
 const pressure = mode === "pressure" ? {charge, capacity: chargeCapacity, thermal,
  duration: Math.ceil(2000 / (1 + Math.sqrt(charge) * (thermal ? 1.25 : 1)))} : null;
 const duration = mode === "raw" ? rawDuration : pressure?.duration ?? 2000;
 return {member: w.firstMember, incarnation: w.id, role: w.kind, power: w.power,
  generation: w.generation, mode, cost, duration, asset, equipment, pressure};
}

/** Quotes each selected member, sums resource costs and sequential durations, and reports deficits against supplied availability. Rejects unsupported aggregate resource costs; does not admit the order. */
export function quoteEmpowerOrder(members, quoteMember, available) {
 const steps = members.map(quoteMember);
 const cost = {};
 let duration = 0;
 for (const step of steps) {
  for (const [resource, amount] of Object.entries(step.cost)) {
   cost[resource] = (cost[resource] ?? 0) + amount;
   openingNeed(openingNat(cost[resource]), "Order cost exceeds supported range");
  }
  duration += step.duration;
 }
 const deficit = Object.fromEntries(Object.entries(cost)
  .filter(([resource, amount]) => amount > available[resource])
  .map(([resource, amount]) => [resource, amount - available[resource]]));
 return {steps, cost, duration, deficit};
}

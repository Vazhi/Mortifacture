// Route and allocation queries. The engine supplies available stock and owns
// the live jobs, allocation and ledger writes.
import {openingNat} from "./thermal-opening-state.mjs";

export const releaseLane = job => job.chamber?.lane ?? job.releaseRoute?.lane;
export const assignedReleaseCharge = job => job.releaseRoute?.assigned ?? 0;
const assignedCharge = job => (job.chamber?.charge ?? 0) + assignedReleaseCharge(job);
export const claimedChamberCharge = jobs => jobs.reduce((total, job) => total + assignedCharge(job), 0);

export function chooseReleaseRoute(charge, choice, chamber, jobs) {
  if (!openingNat(charge)) return null;
  if (charge === 0) {
    return choice === undefined || choice === "none"
      ? {route: "none", lane: null, assigned: 0, general: 0}
      : null;
  }
  if (choice === "none") return null;
  if (charge === 1 && chamber.manual && chamber.general >= 1 && choice !== "installed") {
    return {route: "manual", lane: null, assigned: 0, general: 1};
  }
  if (choice === "manual" || chamber.installation === null || charge > chamber.maximum) return null;

  const occupied = new Set(jobs.map(releaseLane));
  let lane = 1;
  while (occupied.has(lane)) lane++;
  if (lane > chamber.lanes) return null;
  const assigned = Math.min(charge, Math.max(0, chamber.stored - claimedChamberCharge(jobs)));
  const general = charge - assigned;
  return general <= chamber.general
    ? {route: "installed", installation: chamber.installation, lane, assigned, general}
    : null;
}

export function releaseClaimValid(route, charge, chamber, otherJobs) {
  if (!route || !openingNat(route.assigned) || !openingNat(route.general)
    || route.assigned + route.general !== charge) return false;
  if (route.route === "none") return charge === 0 && route.lane === null;
  if (route.route === "manual") return chamber.manual && charge === 1 && route.assigned === 0 && route.lane === null;
  return route.route === "installed" && charge > 0 && charge <= chamber.maximum
    && chamber.installation !== null && route.installation === chamber.installation
    && openingNat(route.lane) && route.lane >= 1 && route.lane <= chamber.lanes
    && !otherJobs.some(job => releaseLane(job) === route.lane)
    && claimedChamberCharge(otherJobs) + route.assigned <= chamber.stored;
}

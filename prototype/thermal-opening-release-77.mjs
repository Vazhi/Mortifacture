// Route and allocation queries. The engine supplies available stock and owns
// the live jobs, allocation and ledger writes.
import {openingNat} from "./thermal-opening-state.mjs";

/** Reads a job's chamber lane, falling back to its release-route lane when nullish. */
export const releaseLane = job => job.chamber?.lane ?? job.releaseRoute?.lane;
/** Reads the release-route assigned charge, defaulting to zero. */
export const assignedReleaseCharge = job => job.releaseRoute?.assigned ?? 0;
/** Adds chamber charge and release-route assigned charge for one job. */
const assignedCharge = job => (job.chamber?.charge ?? 0) + assignedReleaseCharge(job);
/** Sums assigned chamber charge across the supplied jobs; does not reserve stock. */
export const claimedChamberCharge = jobs => jobs.reduce((total, job) => total + assignedCharge(job), 0);

/** Selects a feasible no-charge, manual or installed release route from supplied chamber state and jobs. Returns null when no permitted route fits; does not allocate resources or lanes. */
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

  // Select the lowest unoccupied positive lane for deterministic installed routing.
  const occupied = new Set(jobs.map(releaseLane));
  let lane = 1;
  while (occupied.has(lane)) lane++;
  if (lane > chamber.lanes) return null;
  // Prefer unclaimed stored chamber charge, then cover the remainder from general stock.
  const assigned = Math.min(charge, Math.max(0, chamber.stored - claimedChamberCharge(jobs)));
  const general = charge - assigned;
  return general <= chamber.general
    ? {route: "installed", installation: chamber.installation, lane, assigned, general}
    : null;
}

/** Checks route charge totals and route-specific claim constraints against the chamber and other jobs. Installed claims require matching installation, a free valid lane and sufficient stored charge. This is not a fresh general-stock affordability check. */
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

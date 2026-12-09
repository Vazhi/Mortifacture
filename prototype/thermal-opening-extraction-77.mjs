// Personal terms and receipt identity. Admission, reservation, settlement and
// scheduling are engine responsibilities.
import {revisedDraw, revisedRelease} from "./thermal-opening-polish-law.mjs";
import {openingNat, openingNeed} from "./thermal-opening-state.mjs";

export function personalExtractionQuote(request, {asset, level, migration, available, route}) {
  const {dose, intensity = 0, retention = 0, repeat = false} = request;
  openingNeed(request.type === "thermalPilot"
    && Object.keys(request).every(key => ["type", "dose", "intensity", "retention", "route", "repeat", "signature"].includes(key))
    && openingNat(dose) && dose > 0 && openingNat(intensity) && openingNat(retention)
    && typeof repeat === "boolean" && [undefined, "none", "manual", "installed"].includes(request.route),
  "Choose a valid extraction dose, charge, route and material retention");

  const draw = revisedDraw(level);
  const capacity = 6 * draw;
  const release = revisedRelease(intensity);
  const cost = {mana: 2, material: dose, crystal: intensity};
  const out = {mana: 4 * dose + 4 * draw};
  const duration = 4000 + release;
  openingNeed(openingNat(capacity) && openingNat(out.mana), "Extraction exceeds supported integer range");

  const maximum = Math.min(capacity, extractionMaterialAvailable(available, retention));
  const terms = {
    asset, level, draw, capacity, dose, intensity, retention, route: route?.route ?? null,
    installation: route?.installation ?? null, cost, out, duration,
  };
  const missing = [];
  if (asset === null || migration) missing.push("Retained Thermal Transmutation is required");
  if (dose > capacity) missing.push("Dose exceeds personal capacity");
  if (dose > extractionMaterialAvailable(available, retention)) missing.push("Need more accessible material above retention");
  if (cost.mana > available.mana) missing.push("Need " + (cost.mana - available.mana) + " more mana");
  if (!route) missing.push("Crystal charge or release lane unavailable");
  return {
    terms, route, maximum, missing, ready: missing.length === 0,
    signature: JSON.stringify({terms, route, repeat}),
  };
}

export const extractionMaterialAvailable = (available, retention) => Math.max(0, available.material - retention);

export function extractionSuccessorRequest(intent, receipt) {
  if (!intent || !receipt || intent.id !== receipt.intentId || intent.jobId !== receipt.jobId) return null;
  const {dose, intensity, retention, route} = intent.terms;
  return {type: "thermalPilot", dose, intensity, retention, route, repeat: true};
}

export const sameExtractionTerms = (a, b) => JSON.stringify(a) === JSON.stringify(b);

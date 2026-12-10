import {esc, money, num, request, seconds} from "./workshop-presentation.mjs";
import {renderU3aCard} from "./compact-actions-g2d-r1-78.mjs";

const extractionTitle = "Extract Mana";
const extractionBenefit = "The Lich converts stock material to mana. Inputs are due at completion.";
const routeLabel = route => route
  ? route.route + (route.lane ? " · lane " + num(route.lane) : "")
    + " · " + num(route.assigned) + " assigned / " + num(route.general) + " general"
  : "Route unavailable";

function extractionActions(status, quote, broken) {
  if (status.current) {
    return (status.finish ? request(status.finish, "Finish current", broken) : "")
      + request(status.abort, "Abort now", broken);
  }
  const disabled = broken || !quote?.ready ? "disabled" : "";
  return '<button class="u3-primary" data-pilot="once" ' + disabled + '>Extract once</button>'
    + '<button data-pilot="repeat" ' + disabled + '>Repeat</button>';
}

function extractionOutcome(event) {
  if (!event) return "";
  if (event.type === "thermalPilotSettled") {
    return "Last cycle paid " + money(event.cost) + " · produced " + money(event.out);
  }
  if (event.type === "thermalPilotStopped") return "Repeat ended · " + event.reason;
  return (event.type === "failed" ? "Unpaid failure" : "Aborted before payment") + " · " + event.reason;
}

export function renderExtractionPanel(status, quote, draft, now, broken) {
  const terms = quote?.terms;
  const projected = terms ? '<p>'+num(terms.dose)+' / '+num(terms.capacity)+' material · '
    +esc(money(terms.cost))+' due → '+num(terms.out.mana)+' mana · '+seconds(terms.duration)+'</p>'
    +'<p>'+esc(routeLabel(quote.route))+' · '+num(terms.retention)+' material retained</p>' : "";
  const reserved = status.current && Object.values(status.reserved).some(n => n > 0)
    ? '<p>Reserved for the Lich · '+esc(money(status.reserved))+'</p>' : "";
  const selectors = [["none","No charge"],["manual","Manual lattice"],["installed","Installed lane"]]
    .map(([route,label]) => '<button data-extract-route="'+route+'" aria-pressed="'+(draft.route===route)+'">'+label+'</button>').join("");
  const retention = '<label>Material retention <input data-extract-retention type="number" min="0" step="1" value="'+esc(draft.retention)+'"></label>';
  const dose = '<p>Dose '+num(draft.dose)+' material</p><div class="controls">'
    +'<button data-extract-dose="-1" aria-label="Decrease dose" '+(draft.dose<=1?"disabled":"")+'>−</button>'
    +'<button data-extract-dose="1" aria-label="Increase dose" '+(draft.dose>=(terms?.capacity??0)?"disabled":"")+'>+</button>'
    +'<button data-extract-dose="max" '+(!quote?.maximum?"disabled":"")+'>Available max</button></div>';
  const charge = draft.route === "installed" ? '<div class="controls">'
    +'<button data-extract-charge="-1" aria-label="Decrease crystal charge" '+(draft.intensity<=1?"disabled":"")+'>−</button>'
    +'<span>'+num(draft.intensity)+' crystals</span>'
    +'<button data-extract-charge="1" aria-label="Increase crystal charge" '+(draft.intensity>=draft.chargeMaximum?"disabled":"")+'>+</button></div>' : "";
  const controls = status.current
    ? '<p>'+(status.finish?"Repeating · ":"") +seconds(status.due-now)+' remaining</p>'
    : dose+retention+'<div class="controls">'+selectors+'</div>'+charge;
  const missing = quote?.missing?.length ? '<p class="risk">'+esc(quote.missing.join(" · "))+'</p>' : "";
  const outcome = extractionOutcome(status.last);
  return '<section class="allocation-panel" data-mw-key="extraction-panel"><p>'+extractionBenefit+'</p>'
    +controls+projected+reserved+missing+'<div class="controls">'+extractionActions(status,quote,broken)+'</div>'
    +(outcome?'<p role="status">'+esc(outcome)+'</p>':"")+'</section>';
}

export function renderExtractionCard(status, quote, broken, collapsed) {
  const terms = quote?.terms;
  const summary = terms ? num(terms.dose)+" / "+num(terms.capacity)+" material · "
    +num(terms.retention)+" retained · "+routeLabel(quote.route) : "";
  const reserved = status.current && Object.values(status.reserved).some(n => n > 0)
    ? " · Reserved "+money(status.reserved) : "";
  const outcome = extractionOutcome(status.last);
  return renderU3aCard({
    id: "thermalPilot", title: extractionTitle, icon: "mana", summary, benefit: extractionBenefit + reserved, collapsed, legacyExtraction: true,
    investments: [{
      id: "thermalPilot", transition: terms ? "→ "+num(terms.out.mana)+" mana on completion" : "",
      button: extractionActions(status,quote,broken), cost: terms?.cost ?? {}, duration: terms?.duration,
      missing: quote?.missing, current: status.current,
    }],
    extra: outcome ? '<p role="status">'+esc(outcome)+'</p>' : "",
  });
}

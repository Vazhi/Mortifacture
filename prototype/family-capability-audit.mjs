// Diagnostic only. Run: node prototype/family-capability-audit.mjs
// Paid fixtures are real engine states. Ablation is a synthetic, read-only quote
// counterfactual, NOT a legal retirement, new save, or proof of universal necessity.
import {conversionOpening as api} from "./conversion-opening.mjs";
import {containmentTrainedRoute} from "./containment-trained-fixtures.mjs";
const rows=[];
const summarize=q=>({qualified:q.qualified,metric:q.metric,cost:q.cost,out:q.out,duration:q.duration,participants:q.ids,feed:q.feed});
for(const family of ["Thermal","Binding","Runic"]){
  for(const [checkpoint,stage,previous] of [
    ["conductionReady","Conduction","imprintRefine"],
    ["assemblyReady","Assembly","imprintChannel"]
  ]){
    try{
      const v=containmentTrainedRoute(api,{method:family,checkpoint});
      const op="trial"+stage+family,full=api.status(v,op).trial;
      const ablated={...v,activeTraits:{...v.activeTraits}};
      delete ablated.activeTraits[previous];
      const quote=api.trialQuote(ablated,op,full.ids);
      rows.push({family,stage,previous,preparedAt:v.now,
        prepared:summarize(full),withoutPredecessorEffect:summarize(quote),
        exactReplay:JSON.stringify(api.load(api.save(v)))===JSON.stringify(v),
        qualificationGap:full.qualified&&quote.qualified});
    }catch(error){rows.push({family,stage,error:String(error.message??error)})}
  }
}
console.log(JSON.stringify({kind:"read-only capability ablation",rows,
  preparedQualified:rows.filter(r=>r.prepared?.qualified).length,
  qualificationGaps:rows.filter(r=>r.qualificationGap).length,
  caveat:"Retains worker preparation, paid capital, discovered stages and historical proof. Removes only the predecessor active-trait effect from the quote. Does not establish global necessity or hybrid viability."},null,2));

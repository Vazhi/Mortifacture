import { createEngine } from './engine.mjs';
import { createRecoveryEngine } from './recovery.mjs';
import { lifecycleRequests } from './lifecycle.mjs';
import { createObjectiveExperiment } from './objectives.mjs';
export function objectiveExperiment(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment){
 const x=createObjectiveExperiment(createEngine,createRecoveryEngine,lifecycleRequests),checks=[],profiles={equal:{thermal:1/3,binding:1/3,runic:1/3},binding:{thermal:.1,binding:.8,runic:.1},runic:{thermal:.1,binding:.15,runic:.75},thermal:{thermal:.8,binding:.1,runic:.1}},seeds=12;
 const assert=(name,pass)=>checks.push({name,pass:!!pass});
 const refs=["expansion","conservation","continuity"].map(name=>x.run(name,x.policies[name][{expansion:"conservative",conservation:"reconstruction",continuity:"renew"}[name]],123456789,profiles[{expansion:"thermal",conservation:"binding",continuity:"runic"}[name]],true));
 assert("Legal focused reference sequences achieve all three provisional objectives",refs.every(r=>r.valid&&r.met));
 assert("Expansion requires no specialist discovery; other focused reference preparations use no mandatory third affinity",refs[0].mastery.length===0&&refs[1].mastery.every(k=>k.endsWith(":binding"))&&refs[2].mastery.every(k=>!k.includes(":binding")&&!k.includes("forge:runic")&&!k.includes("retire:runic")));
 assert("Conservation witness represents reconstruction, material recovery and stable workforce, not mere population",refs[1].evidence.reconstructed>=4&&refs[1].evidence.reconstructed*2>=refs[1].evidence.births&&refs[1].evidence.retired>0&&refs[1].evidence.materialChange>=0);
 assert("Continuity witness preserves qualification through two renewed forms and subsequently uses it in forging",refs[2].evidence.renewals>=2&&refs[2].evidence.qualifiedUses>=1);
 const groups=[];
 for(const [name,policies] of Object.entries(x.policies))for(const [profile,w] of Object.entries(profiles))for(const [policy,p] of Object.entries(policies)){
   const results=[];for(let i=0;i<seeds;i++)results.push(x.run(name,p,Math.imul(i+101,2654435761)>>>0,w));
   const mean=f=>results.reduce((a,r)=>a+f(r),0)/seeds;
   groups.push({name,profile,policy,completed:results.filter(r=>r.met).length,firstTicks:results.filter(r=>r.met).map(r=>r.first),meanPopulation:mean(r=>r.finalPopulation),meanBirths:mean(r=>r.stats.births),meanReconstruction:mean(r=>r.stats.reconstructed),meanRenewals:mean(r=>r.counts.renewals),meanQualifiedUses:mean(r=>r.counts.qualifiedUses),meanConversion:mean(r=>r.stats.converted),meanSpent:Object.fromEntries(["remains","mana","material"].map(k=>[k,mean(r=>r.flow[k].spent)])),meanStockChange:Object.fromEntries(["remains","mana","material"].map(k=>[k,mean(r=>r.stockChange[k])])),results});
 }
 const adversarial=["expansion","conservation","continuity"].map(name=>x.run(name,x.policies[name][{expansion:"ambitious",conservation:"reconstruction",continuity:"renew"}[name]],123456789,profiles[{expansion:"thermal",conservation:"binding",continuity:"runic"}[name]],false));
 assert("All seeded and forced-failure evaluation runs retain recovery and reconcile actual input/output and population flows",groups.every(g=>g.results.every(r=>r.valid))&&adversarial.every(r=>r.valid));
 assert("Conservation direct/basic alternatives cannot qualify merely by maintaining workforce",groups.filter(g=>g.name==="conservation"&&g.policy!=="reconstruction").every(g=>g.completed===0));
 assert("Horizontal replacement cannot substitute for actual continuity of the selected qualification",groups.filter(g=>g.name==="continuity"&&g.policy==="horizontal").every(g=>g.completed===0));
 assert("Forced failure cannot manufacture evidence of reconstruction or lineage continuity",adversarial.slice(1).every(r=>!r.met));
 assert("Each advertised scenario objective has at least one seeded completion",["expansion","conservation","continuity"].every(n=>groups.some(g=>g.name===n&&g.completed>0)));
 return {checks,passed:checks.filter(c=>c.pass).length,total:checks.length,seeds,runs:groups.length*seeds+refs.length+adversarial.length,cycles:groups.reduce((n,g)=>n+seeds*(g.name==="expansion"?24:90),0)+2*(24+90+90),references:refs,adversarial,groups,notes:["Provisional first-passage objectives: Expansion gain >=3 workers in 12 cycles; Conservation 30 cycles with population >=3, no net loss, >=4 reconstruction births and >=half of births, >=1 retirement and nondecreasing material; Continuity two autonomous renewals of selected binding-qualified lineage followed by productive forging using that qualification.","Baseline authored supplies, not zero-passive-mana override. All preparation is legal and forced successful where stochastic; no post-preparation mastery changes or manual actions. Costs measured for the entire evaluation horizon, not to first completion. Basic comparison policies in conservation/continuity share the focused prepared checkpoint; this is not an independent minimal route for those controls.","All profiles and policies share twelve held-out seeds per scenario. Seeds are paired but random draws differ as operations differ. Objective completion is a finite historical demonstration, not permanent sustainability. Only one primary objective per authored scenario is evaluated."]};
}
const report=objectiveExperiment(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;

import { createEngine } from './engine.mjs';
import { createRecoveryEngine } from './recovery.mjs';
import { createScarcityExperiment } from './scarcity.mjs';
export function conservationExperiment(createEngine,createRecoveryEngine,createScarcityExperiment){
 const y=createScarcityExperiment(createEngine,createRecoveryEngine),checks=[],groups=[],seeds=16;
 const policies={direct:{independent:true},baseline:{recycle:true,reclaim:true},materialFirst:{recycle:true,reclaim:true,preferMaterial:true},focused:{recycle:true,reclaim:true,preferMaterial:true,target:7,binders:1}};
 for(const interval of [4,6,9])for(const [policy,p] of Object.entries(policies)){
   const results=[];for(let i=0;i<seeds;i++)results.push(y.run(interval,Math.imul(i+601,2654435761)>>>0,p,y.weights,undefined,p.independent?187:180));
   const mean=f=>results.reduce((a,r)=>a+f(r),0)/seeds,completed=results.filter(r=>r.met);
   groups.push({interval,policy,completed:completed.length,tailPopulation:mean(r=>r.tailPopulation),zeroRemains:mean(r=>r.zeroRemainsCycles),meanGrossSpent:Object.fromEntries(["remains","material","mana"].map(k=>[k,mean(r=>r.totalFlow[k].spent)])),meanTailDrift:Object.fromEntries(["remains","material","mana"].map(k=>[k,mean(r=>r.tailStockChange[k])])),meanReconstructed:mean(r=>r.reconstructed),costToCompletion:completed.length?Object.fromEntries(["remains","material","mana"].map(k=>[k,completed.reduce((a,r)=>a+r.firstCost[k],0)/completed.length])):null,results});
 }
 const assert=(name,pass)=>checks.push({name,pass:!!pass});
 assert("All held-out runs preserve recovery and accounting",groups.every(g=>g.results.every(r=>r.valid)));
 const direct=groups.find(g=>g.interval===6&&g.policy==="direct"),chosen=groups.find(g=>g.interval===6&&g.policy==="materialFirst");
 assert("Genuine raw scarcity: independent direct control exhausts raw supply and sustains fewer than six",direct.zeroRemains>100&&direct.tailPopulation<6);
 assert("Unchanged Conservation objective remains reachable at binding interval six",chosen.completed>0&&chosen.tailPopulation>direct.tailPopulation);
 const reference=y.run(6,123456789,policies.materialFirst,y.weights,true);
 assert("Deterministic legal reference completes unchanged Conservation objective under binding scarcity",reference.met&&reference.valid);
 const adverse=y.run(6,123456789,policies.materialFirst,y.weights,false);
 assert("All-failure material-first policy preserves recovery without false objective completion",adverse.valid&&!adverse.met&&adverse.reconstructed===0&&adverse.forged===0);
 return {checks,passed:checks.filter(c=>c.pass).length,total:checks.length,seeds,groups,reference,adverse,runs:groups.length*seeds+2,cycles:seeds*3*(187+3*180)+360,notes:["Policies changed; objective and recipes unchanged. Interval six candidate is not a final fixture; selection is evidence-supported stress configuration. Focused policy target seven differs from matched target ten.","All setup costs included in gross consumption; first-completion costs conditional on successful trials. Finite late-window drift not indefinite sustainability."]};
}
const report=conservationExperiment(createEngine,createRecoveryEngine,createScarcityExperiment);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;

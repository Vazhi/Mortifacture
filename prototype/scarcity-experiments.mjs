import { createEngine } from './engine.mjs';
import { createRecoveryEngine } from './recovery.mjs';
import { createScarcityExperiment } from './scarcity.mjs';
export function scarcityExperiment(createEngine,createRecoveryEngine,createScarcityExperiment){
 const y=createScarcityExperiment(createEngine,createRecoveryEngine),checks=[],groups=[],seeds=12,intervals=[1,3,6,9],policies={direct:{},independent:{independent:true},recycle:{recycle:true},reclaim:{recycle:true,reclaim:true}};
 const assert=(name,pass)=>checks.push({name,pass:!!pass});
 for(const interval of intervals)for(const [policy,p] of Object.entries(policies)){
   const results=[];
   for(let i=0;i<seeds;i++)results.push(y.run(interval,Math.imul(i+401,2654435761)>>>0,p,y.weights,undefined,p.independent?187:180));
   const mean=f=>results.reduce((n,r)=>n+f(r),0)/seeds,completed=results.filter(r=>r.met);
   groups.push({interval,policy,completed:completed.length,tailPopulation:mean(r=>r.tailPopulation),tailRemainsChange:mean(r=>r.tailStockChange.remains),tailMaterialChange:mean(r=>r.tailStockChange.material),meanZeroRemainsCycles:mean(r=>r.zeroRemainsCycles),meanTotalSpent:Object.fromEntries(["remains","material","mana"].map(k=>[k,mean(r=>r.totalFlow[k].spent)])),meanReconstructed:mean(r=>r.reconstructed),meanForged:mean(r=>r.forged),meanRetired:mean(r=>r.retired),meanBirths:mean(r=>r.births),completionCost:completed.length?Object.fromEntries(["remains","material","mana"].map(k=>[k,completed.reduce((n,r)=>n+r.firstCost[k],0)/completed.length])):null,results});
 }
 const adverse=intervals.map(interval=>y.run(interval,123456789,policies.reclaim,y.weights,false));
 assert("Every run preserves recovery and reconciles actual flows including preparation",groups.every(g=>g.results.every(r=>r.valid))&&adverse.every(r=>r.valid));
 assert("Extraction cadence is exact, with no additional remains grants",groups.every(g=>g.results.every(r=>r.totalFlow.remains.produced===Math.floor(187/g.interval))));
 assert("Constrained independent direct reproduction reaches a genuine throughput bottleneck",groups.filter(g=>g.policy==="independent"&&g.interval>=6).every(g=>g.meanZeroRemainsCycles>100&&g.tailPopulation<6));
 assert("Recycling saves raw inputs at matched ample throughput and population",(()=>{const d=groups.find(g=>g.interval===1&&g.policy==="direct"),r=groups.find(g=>g.interval===1&&g.policy==="recycle");return r.meanTotalSpent.remains<d.meanTotalSpent.remains&&r.tailPopulation>=d.tailPopulation-1;})());
 assert("Recycling raises sustainable-looking late-window workforce under constrained input relative to both direct controls",intervals.slice(2).every(interval=>{const r=groups.find(g=>g.interval===interval&&g.policy==="recycle");return groups.filter(g=>g.interval===interval&&["direct","independent"].includes(g.policy)).every(d=>r.tailPopulation>d.tailPopulation+1);}));
 assert("All forced-failure runs retain recovery without successful evaluation reconstruction or forging",adverse.every(r=>r.valid&&r.reconstructed===0&&r.forged===0&&r.failures>0));
 // Check admission rejects a cadence whose worst-case delay exceeds fresh lifetime.
 let rejected=false;try{y.x.enable(y.x.e.initial("conservation",{remainsInterval:30}),1,y.weights,{productive:true})}catch(e){rejected=String(e).includes("Unsupported productive recovery configuration")}
 assert("Unsafe extraction interval is rejected before protected play",rejected);
 let s=y.x.enable(y.x.e.initial("conservation",{remainsInterval:9,baselineMana:0}),123,y.weights,{productive:true}),valid=true;
 for(let i=0;i<600;i++){const w=s.workers[0];s=y.x.routineBatch(s,[{op:"animate",operator:w.id}],false);valid&&=!!y.x.witness(s)&&s.workers.length>0;}
 assert("Combined delayed remains and zero passive mana recover under adversarial attempts",valid&&s.stats.ambient>0&&s.recovery.conservativeBirths>0);
 return {checks,passed:checks.filter(c=>c.pass).length,total:checks.length,seeds,groups,adverse,stress:{cycles:600,finalPopulation:s.workers.length,births:s.recovery.conservativeBirths,ambient:s.stats.ambient,failures:s.reliability.failures},runs:seeds*groups.length+adverse.length+1,evaluationCycles:seeds*intervals.length*(180*3+187)+adverse.length*180+600,notes:["Only extraction cadence varies; recipes, probabilities, and Conservation predicate unchanged. Binding-focused reliability; forced-success legal preparation for three matched branches, independent direct control starts from original fixture.","All matched branches end at tick 187; direct independent runs 187 cycles. Costs are gross paid input units including preparation; material and remains not interchangeable units. Successful completion cost conditional on completion, not expected cost per success including failed runs.","Finite late-window averages, not proof of indefinite specialized workforce sustainability."]}
}
const report=scarcityExperiment(createEngine,createRecoveryEngine,createScarcityExperiment);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;

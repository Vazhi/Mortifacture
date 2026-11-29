import { createEngine } from './engine.mjs';
import { createRecoveryEngine } from './recovery.mjs';
import { lifecycleRequests } from './lifecycle.mjs';
import { createObjectiveExperiment } from './objectives.mjs';
export function constraintExperiment(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment){
 const y=createObjectiveExperiment(createEngine,createRecoveryEngine,lifecycleRequests),groups=[],checks=[],seeds=16;
 const profiles={expansion:{thermal:.8,binding:.1,runic:.1},continuity:{thermal:.1,binding:.15,runic:.75}};
 const variants={expansion:[{name:"baseline",config:{manaInterval:1,ambient:2}},{name:"slowPassive",config:{manaInterval:6,ambient:2}},{name:"scarceEnergy",config:{manaInterval:6,ambient:1}}],continuity:[1,4,8,12].map(interval=>({name:"raw"+interval,config:{remainsRate:1,remainsInterval:interval}}))};
 const policies={expansion:{basic:{},thermal:{thermal:true}},continuity:Object.fromEntries([["early",23],["middle",15],["late",7]].map(([k,renewAt])=>[k,{renew:true,renewAt,materialReserve:4,reclaimMinimum:1}]))};
 for(const [scenario,conditions] of Object.entries(variants))for(const cond of conditions)for(const [policy,p] of Object.entries(policies[scenario])){
   const results=[];for(let i=0;i<seeds;i++)results.push(y.run(scenario,p,Math.imul(i+901,2654435761)>>>0,profiles[scenario],undefined,{config:cond.config}));
   const mean=f=>results.reduce((n,r)=>n+f(r),0)/seeds,completed=results.filter(r=>r.met);
   groups.push({scenario,condition:cond.name,config:cond.config,policy,completed:completed.length,retained:results.filter(r=>r.originalRetained).length,meanPopulation:mean(r=>r.meanPopulation),meanFinal:mean(r=>r.finalPopulation),meanWork:mean(r=>r.stats.work),meanConverted:mean(r=>r.stats.converted),meanAmbient:mean(r=>r.stats.ambient),meanFailures:mean(r=>r.failures),meanZeroMaterial:mean(r=>r.zeroMaterial),meanZeroMana:mean(r=>r.zeroMana),meanZeroRemains:mean(r=>r.zeroRemains),meanSpent:Object.fromEntries(["remains","material","mana"].map(k=>[k,mean(r=>r.totalFlow[k].spent)])),costToCompletion:completed.length?Object.fromEntries(["remains","material","mana"].map(k=>[k,completed.reduce((n,r)=>n+r.firstCost[k],0)/completed.length])):null,results});
 }
 const assert=(name,pass)=>checks.push({name,pass:!!pass});
 const ref=[y.run("expansion",policies.expansion.thermal,123456789,profiles.expansion,true,{config:variants.expansion[2].config}),y.run("continuity",policies.continuity.early,123456789,profiles.continuity,true,{config:variants.continuity[2].config})];
 const adverse=[y.run("expansion",policies.expansion.thermal,123456789,profiles.expansion,false,{config:variants.expansion[2].config}),y.run("continuity",policies.continuity.early,123456789,profiles.continuity,false,{config:variants.continuity[2].config})];
 assert("All evaluations retain recovery and reconcile preparation-inclusive flows",groups.every(g=>g.results.every(r=>r.valid))&&[...ref,...adverse].every(r=>r.valid));
 assert("Both constrained scenarios have legal forced-success reference paths",ref.every(r=>r.met));
 const get=(scenario,condition,policy)=>groups.find(g=>g.scenario===scenario&&g.condition===condition&&g.policy===policy);
 const b=get("expansion","scarceEnergy","basic"),t=get("expansion","scarceEnergy","thermal");
 assert("Thermal conversion trades raw remains for fewer work cycles and greater endpoint workforce under energy constraint",t.meanWork<b.meanWork&&t.meanFinal>b.meanFinal&&t.meanSpent.remains>b.meanSpent.remains&&t.meanConverted>0);
 const e=get("continuity","raw8","early"),l=get("continuity","raw8","late");
 assert("Early renewal faces actual material depletion under constrained supply and spends more than late renewal",e.meanZeroMaterial>0&&e.meanSpent.material>l.meanSpent.material&&e.meanPopulation<l.meanPopulation);
 assert("Constrained Continuity has seeded objective completion and genuine outcome differences",e.completed>0&&e.completed!==l.completed);
 assert("Forced risky failures cannot count as successful conversion or continuity",adverse[0].stats.converted===0&&!adverse[1].met);
 return {checks,passed:checks.filter(c=>c.pass).length,total:checks.length,groups,ref,adverse,seeds,runs:groups.length*seeds+4,cycles:seeds*(6*24+12*90)+2*(24+90),notes:["All parameter overrides provisional. Constrained Expansion varies ambient yield as well as passive energy cadence; this is a deliberate stress contract, not a final global recipe change. It is a 24-cycle opening comparison, not indefinite thermal succession.","Continuity varies raw extraction (1 per interval) and hence structural material generation; same recipes/selected objective. Early/middle/late use identical material reserve requests. Costs include setup and failed attempts; completion cost conditional on success.","Deterministic references here force successful valid outcomes as controls; public deterministic session mode has separate evidence. No universal focused-profile dominance implied."]};
}
const report=constraintExperiment(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;

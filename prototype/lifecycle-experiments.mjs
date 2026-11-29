import { createEngine } from './engine.mjs';
import { createRecoveryEngine } from './recovery.mjs';
import { prepareLifecycle, lifecycleRequests } from './lifecycle.mjs';
export function lifecycleExperiment(createEngine,createRecoveryEngine,prepareLifecycle,lifecycleRequests){
 const x=createRecoveryEngine(createEngine),checks=[],kinds=["runic","thermal","binding"],profiles={equal:{thermal:1/3,binding:1/3,runic:1/3},bindingRunic:{thermal:.1,binding:.45,runic:.45},runic:{thermal:.1,binding:.15,runic:.75}},policies={renewal:{renew:true,renewAt:13,target:9},horizontal:{horizontal:true,specialists:1,harvestAt:20,target:9},mixed:{renew:true,renewAt:13,horizontal:true,specialists:1,harvestAt:20,target:9}},seeds=12,cycles=240;
 const assert=(name,pass)=>checks.push({name,pass:!!pass});
 const weights=profiles.bindingRunic;
 const start=prepareLifecycle(x,123456789,weights);
 assert("Legal zero-passive-mana demonstration sequence establishes all three properties and six lifecycle mastery families",start.tick===21&&start.stats.blocked===0&&start.stats.forged===3&&start.stats.retired===3&&start.stats.renewed===3&&kinds.every(k=>start.mastery.includes("retire:"+k)&&start.mastery.includes("forge:"+k)&&start.mastery.includes("renew:"+k+":"+k+":both"))&&!!x.witness(start));
 let unknown=x.enable(x.e.initial("continuity",{baselineMana:0}),123456789,weights,{productive:true});
 const bad=x.routineBatch(unknown,[{op:"retire",id:1,property:"none",replacement:2},{op:"forge",operator:2,property:"runic",demonstration:true}]);
 assert("Unknown retirement and injected demonstration flag cannot grant mastery or draw RNG",bad.mastery.length===0&&bad.stats.retired===0&&bad.stats.forged===0&&bad.reliability.rng===unknown.reliability.rng);
 // Reproduce the legal prefix just before first forge demonstration by using
 // the same operations, then force a valid forging failure.
 let s=unknown;
 for(let i=0;i<3;i++)s=x.routineBatch(s,[{op:"ambient",operator:1},{op:"ambient",operator:2},{op:"reclaim"}]);
 for(let i=0;i<2;i++)s=x.routineBatch(s,[{op:"animate",operator:2,mode:"conservative"},{op:"ambient",operator:1}]);
 for(let i=0;i<2;i++)s=x.routineBatch(s,[{op:"animate",operator:1,mode:"conservative"},{op:"ambient",operator:3},{op:"ambient",operator:4}]);
 s=x.demonstrate(s,{op:"retire",id:2,property:"runic",replacement:3});
 const failed=x.demonstrate(s,{op:"forge",operator:1,property:"runic"},false);
 assert("Failed forging demonstration pays imprint and inputs, gains no mastery, and preserves recovery",failed.inventory.runic===s.inventory.runic-1&&failed.inventory.mana===s.inventory.mana-s.config.forgeMana&&failed.inventory.material===s.inventory.material-s.config.forgeMaterial&&!failed.mastery.includes("forge:runic")&&failed.stats.forged===s.stats.forged&&failed.workers.find(w=>w.id===1).binding===s.workers.find(w=>w.id===1).binding&&!!x.witness(failed));
 function run(z,p,forced){
   const initial=z,original=Object.fromEntries(kinds.map(k=>[k,z.workers.filter(w=>w.property===k).sort((a,b)=>b.integrity-a.integrity)[0].lineage]));
   const present=Object.fromEntries(kinds.map(k=>[k,0])),tail=Object.fromEntries(kinds.map(k=>[k,0])),retained=Object.fromEntries(kinds.map(k=>[k,0]));
   let valid=true,min=z.workers.length,qualified=0,all=0,restorations=0,had=z.workers.some(w=>w.property==="runic");
   for(let i=0;i<cycles;i++){
     z=x.routineBatch(z,lifecycleRequests(z,x.e,p),forced);
     const flags=kinds.map(k=>z.workers.some(w=>w.property===k));
     for(let j=0;j<kinds.length;j++){const k=kinds[j];present[k]+=flags[j];if(i>=cycles-100)tail[k]+=flags[j];retained[k]+=z.workers.some(w=>w.lineage===original[k]);}
     all+=flags.every(Boolean);qualified+=z.workers.some(w=>w.binding>=z.config.bindingNeed);
     if(!had&&flags[0])restorations++;had=flags[0];
     min=Math.min(min,z.workers.length);
     valid&&=!!x.witness(z)&&Object.values(z.inventory).every(v=>v>=0)&&z.workers.length===initial.workers.length+z.stats.births-initial.stats.births-(z.stats.retired-initial.stats.retired)-(z.stats.expired-initial.stats.expired)&&new Set(z.workers.map(w=>w.id)).size===z.workers.length&&z.stats.manual===initial.stats.manual&&z.recovery.authorizations===initial.recovery.authorizations&&JSON.stringify(z.mastery)===JSON.stringify(initial.mastery);
   }
   const delta=Object.fromEntries(["births","retired","expired","renewed","forged","converted","ambient","reclaimed"].map(k=>[k,z.stats[k]-initial.stats[k]]));
   return {valid,min,finalPopulation:z.workers.length,present,tail,all,qualified,retained,originalAtEnd:Object.fromEntries(kinds.map(k=>[k,z.workers.some(w=>w.lineage===original[k])])),endProperties:Object.fromEntries(kinds.map(k=>[k,z.workers.some(w=>w.property===k)])),restorations,delta,harvested:Object.fromEntries(kinds.map(k=>[k,z.stats.harvested[k]-initial.stats.harvested[k]])),failures:Object.values(z.reliability.failures).reduce((a,b)=>a+b,0)-Object.values(initial.reliability.failures).reduce((a,b)=>a+b,0),stock:z.inventory};
 }
 const groups=[];
 for(const [profile,w] of Object.entries(profiles))for(const [policy,p] of Object.entries(policies)){
   const results=[];
   for(let i=0;i<seeds;i++){const seed=Math.imul(i+1,2654435761)>>>0;results.push(run(prepareLifecycle(x,seed,w),p));}
   groups.push({profile,policy,results,continuousAll:results.filter(r=>r.all===cycles).length,endAll:results.filter(r=>kinds.every(k=>r.endProperties[k])).length,originalAll:results.filter(r=>kinds.every(k=>r.originalAtEnd[k])).length,meanPresence:Object.fromEntries(kinds.map(k=>[k,results.reduce((sum,r)=>sum+r.present[k],0)/(seeds*cycles)])),meanForged:results.reduce((sum,r)=>sum+r.delta.forged,0)/seeds,meanRenewed:results.reduce((sum,r)=>sum+r.delta.renewed,0)/seeds,meanHarvested:results.reduce((sum,r)=>sum+Object.values(r.harvested).reduce((a,b)=>a+b,0),0)/seeds,meanQualified:results.reduce((sum,r)=>sum+r.qualified,0)/(seeds*cycles)});
 }
 const adversarial=Object.entries(policies).map(([policy,p])=>({policy,...run(start,p,false)}));
 assert("All seeded and adversarial runs preserve recovery, resource/ID/population accounting and mastery without player interventions",groups.every(g=>g.results.every(r=>r.valid))&&adversarial.every(r=>r.valid));
 assert("Forced failure really exercises failed risky operations and no successful forge or renewal",adversarial.every(r=>r.failures>0&&r.delta.forged===0&&r.delta.renewed===0));
 assert("Horizontal lifecycle executes repeated productive retirement and forging without renewal",groups.filter(g=>g.policy==="horizontal").every(g=>g.results.every(r=>r.delta.renewed===0)&&g.meanForged>2&&g.meanHarvested>2));
 assert("Renewal policy can preserve all original specialist lineages for the test horizon",groups.filter(g=>g.policy==="renewal").some(g=>g.originalAll>0));
 assert("Mixed policy can restore lost runic capacity through mastered forging",groups.filter(g=>g.policy==="mixed").some(g=>g.results.some(r=>r.restorations>0&&r.delta.forged>0)));
 return {checks,passed:checks.filter(c=>c.pass).length,total:checks.length,seeds,cycles,runs:groups.length*seeds+adversarial.length,start:{tick:start.tick,stats:start.stats,inventory:start.inventory,mastery:start.mastery,workers:start.workers,authorizations:start.recovery.authorizations},groups,adversarial,notes:["Common demonstration sequence uses forced success to isolate post-mastery policies; it is legal but not evidence of reliable discovery under random outcomes.","Only Continuity, zero passive mana, target 9; positive remains supply; fixed reliability weights; at most one stochastic action and population birth per tick.","Actual presence is property possession, not proof of objective completion or sustained use. Original lineage survival is distinct from replacement with new lineage.","Policy is an experimental request generator, not an accepted UI or final balancing scheme."]};
}
const report=lifecycleExperiment(createEngine,createRecoveryEngine,prepareLifecycle,lifecycleRequests);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;

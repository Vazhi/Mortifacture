import { createEngine } from './engine.mjs';
import { createRecoveryEngine } from './recovery.mjs';
import { prepareLifecycle, lifecycleRequests } from './lifecycle.mjs';
import { createObjectiveExperiment } from './objectives.mjs';
export function architectureExperiment(createEngine,createRecoveryEngine,prepareLifecycle,lifecycleRequests,createObjectiveExperiment){
 const archFactory=ce=>{const x=createRecoveryEngine(ce),enable=x.enable;return {...x,enable:(s,seed,w,o={})=>enable(s,seed,w,{...o,architecture:true})};};
 const x=archFactory(createEngine),e=x.e,checks=[],groups=[],weights={thermal:1/3,binding:1/3,runic:1/3};
 const assert=(name,pass)=>checks.push({name,pass:!!pass});
 let s=x.enable(e.initial("continuity"),123,weights,{productive:true});const initial=e.architectureWeights(s),p=e.reliability(s,"reincarnate",s.workers[0]);
 for(let i=0;i<3;i++)s=x.routineBatch(s,[{op:"ambient",operator:2}]);
 const cultivated=e.architectureWeights(s),q=e.reliability(s,"reincarnate",s.workers[0]);
 assert("Legal cultivation changes domain support and competing probabilities without changing operator history",initial.runic===1&&cultivated.runic===.5&&cultivated.thermal===.5&&q<p&&s.workers[0].thermal===0&&s.workers[0].binding===0);
 const policies={renewal:{renew:true,renewAt:13,target:9},horizontal:{horizontal:true,specialists:1,harvestAt:20,target:9},mixed:{renew:true,renewAt:13,horizontal:true,specialists:1,harvestAt:20,target:9}};
 function run(p,seed,force){
   let s=prepareLifecycle(x,seed,weights),initial=s,all=0,support={thermal:0,binding:0,runic:0},valid=true;
   for(let i=0;i<240;i++){s=x.routineBatch(s,lifecycleRequests(s,e,p),force);const w=e.architectureWeights(s);for(const k of Object.keys(w))support[k]+=w[k]/240;all+=Object.keys(support).every(k=>s.workers.some(v=>v.property===k));valid&&=!!x.witness(s)&&s.stats.manual===initial.stats.manual&&s.recovery.authorizations===initial.recovery.authorizations&&s.workers.length===initial.workers.length+s.stats.births-initial.stats.births-(s.stats.expired-initial.stats.expired)-(s.stats.retired-initial.stats.retired)&&Object.values(s.inventory).every(v=>v>=0);}
   return {valid,all,complete:Object.keys(support).every(k=>s.workers.some(v=>v.property===k)),support,forged:s.stats.forged-initial.stats.forged,renewed:s.stats.renewed-initial.stats.renewed,failures:Object.values(s.reliability.failures).reduce((a,b)=>a+b,0),finalPopulation:s.workers.length};
 }
 for(const [name,p] of Object.entries(policies)){const results=[];for(let i=0;i<16;i++)results.push(run(p,Math.imul(i+1101,2654435761)>>>0));groups.push({name,complete:results.filter(r=>r.complete).length,continuous:results.filter(r=>r.all===240).length,meanSupport:Object.fromEntries(Object.keys(weights).map(k=>[k,results.reduce((n,r)=>n+r.support[k],0)/16])),meanForged:results.reduce((n,r)=>n+r.forged,0)/16,meanRenewed:results.reduce((n,r)=>n+r.renewed,0)/16,results});}
 const obj=createObjectiveExperiment(createEngine,archFactory,lifecycleRequests),objectives=[];
 for(const [scenario,policy] of [["expansion","thermal"],["conservation","reconstruction"],["continuity","renew"]]){const results=[];for(let i=0;i<16;i++)results.push(obj.run(scenario,obj.policies[scenario][policy],Math.imul(i+1201,2654435761)>>>0,weights));objectives.push({scenario,policy,completed:results.filter(r=>r.met).length,results});}
 const adverse=run(policies.mixed,123456789,false);
 assert("Architecture-based policy runs preserve ordinary protected invariants",groups.every(g=>g.results.every(r=>r.valid))&&objectives.every(g=>g.results.every(r=>r.valid))&&adverse.valid);
 assert("Deliberate mixed succession can maintain or restore all specialist properties under architecture-dependent risk",groups.find(g=>g.name==="mixed").complete>0);
 assert("All three focused objectives are reachable in architecture-dependent risk mode on at least one seed",objectives.every(g=>g.completed>0));
 assert("Forced failure preserves basic recovery but cannot create successful new specialist or renewal",adverse.valid&&adverse.forged===0&&adverse.renewed===0);
 return {checks,passed:checks.filter(c=>c.pass).length,total:checks.length,change:{initial,cultivated,p,q},groups,objectives,adverse,notes:["Architecture support is a provisional readout from eligible live capacity: one unit per specialist property; qualified blank contributes one unit split among qualifying thermal/binding services. Unqualified blanks and stressed/terminal forms do not contribute. No new currency or direct composition penalty. Probability snapshot at start of tick avoids speculative branch drift. This is not a validated final model of labor assignment or system compatibility.","Preparatory stochastic outcomes forced successful to isolate post-mastery policies. Fixed weights retained as historical control; actual architecture mode is optional. No universal dominance or proof of statistical unviability of equal commitment."]};
}
const report=architectureExperiment(createEngine,createRecoveryEngine,prepareLifecycle,lifecycleRequests,createObjectiveExperiment);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;

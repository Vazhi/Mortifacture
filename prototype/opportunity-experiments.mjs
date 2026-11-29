import { createEngine } from './engine.mjs';
import { createRecoveryEngine } from './recovery.mjs';
export function opportunityExperiment(createEngine,createRecoveryEngine){
 const x=createRecoveryEngine(createEngine),checks=[],weights={thermal:.1,binding:.15,runic:.75},cmd={op:"reincarnate",operator:1,target:2,property:"none",retain:"both"};
 const assert=(name,pass)=>checks.push({name,pass:!!pass});
 const init=(name="continuity",seed=123456789)=>x.enable(x.e.initial(name,{baselineMana:0}),seed,weights,{productive:true});
 const idleTo=(s,t)=>{while(s.tick<t)s=x.routineBatch(s);return s};
 const base=seed=>{let s=init("continuity",seed);for(let i=0;i<2;i++)s=x.routineBatch(s,[{op:"ambient",operator:1},{op:"ambient",operator:2}]);return s};
 function prepare(seed,choice){
   let s=base(seed);
   if(choice==="earlyReserve"){
     s=idleTo(s,20);s=x.routineBatch(s,[{op:"animate",operator:1,mode:"conservative"}]);s=idleTo(s,23);
     return x.routineBatch(s,[{op:"ambient",operator:2}]);
   }
   s=idleTo(s,23);
   return x.routineBatch(s,[{op:"ambient",operator:1},choice==="lateReserve"?{op:"animate",operator:2,mode:"conservative"}:{op:"ambient",operator:2}]);
 }
 function finish(s,forced,expose){
   s=x.authorize(s,cmd,expose);
   for(let i=0;i<60&&s.recovery.transition;i++)s=x.transitionStep(s,forced);
   if(s.recovery.transition)throw Error("Unresolved");
   const w=s.workers.find(w=>w.lineage===2);
   return {outcome:s.recovery.history.at(-1).outcome,qualified:!!w&&x.e.eligibility(s,w,"thermal"),remainingMana:s.inventory.mana,population:s.workers.length,mastery:s.mastery,work:s.stats.work};
 }
 const policies={
   cautious:{target:4,ambitious:false},
   ambitious:{target:4,ambitious:true},
   expansion:{target:8,ambitious:true}
 };
 function requests(s,p){
   const ordered=[...s.workers].sort((a,b)=>b.integrity-a.integrity||a.id-b.id),out=[];
   const ready=ordered.filter(w=>w.integrity>2&&!(w.stress??0));
   const cost=p.ambitious?s.config.bindMana:s.recovery.conservativeMana;
   const actor=ready[0];
   if(actor&&s.workers.length<p.target&&s.inventory.mana>=cost&&s.inventory.remains>=1)
     out.push({op:"animate",operator:actor.id,mode:p.ambitious?"ambitious":"conservative"});
   for(const w of ordered){
     if(out.some(c=>c.operator===w.id)||w.integrity<=1)continue;
     if(p.ambitious&&w.property==="thermal"&&w.integrity>2&&!(w.stress??0)&&!out.some(c=>c.mode==="ambitious"||c.op==="convert")&&s.inventory.remains>=1)out.push({op:"convert",operator:w.id});
     else if(s.inventory.mana<p.target*2)out.push({op:"ambient",operator:w.id});
   }
   return out;
 }
 const runs=[];
 for(const name of Object.keys(x.e.fixtures))for(const [policy,p] of Object.entries(policies))for(const forced of [false,undefined]){
   let s=init(name),min=s.workers.length,max=min,sum=0,zero=0,valid=true;
   for(let i=0;i<360;i++){
     s=x.routineBatch(s,requests(s,p),forced);
     valid&&=!!x.witness(s)&&s.workers.length>0&&Object.values(s.inventory).every(v=>v>=0)&&s.workers.length===2+s.stats.births-s.stats.retired-s.stats.expired;
     min=Math.min(min,s.workers.length);max=Math.max(max,s.workers.length);sum+=s.workers.length;zero+=s.inventory.mana===0;
   }
   runs.push({name,policy,mode:forced===false?"all-fail":"seeded",cycles:s.tick,min,max,meanPopulation:sum/360,finalPopulation:s.workers.length,zeroManaCycles:zero,mana:s.inventory.mana,ambient:s.stats.ambient,births:s.stats.births,conservative:s.recovery.conservativeBirths,failed:Object.values(s.reliability.failures).reduce((a,b)=>a+b,0),guarded:s.recovery.guarded,manual:s.stats.manual,valid});
 }
 assert("All productive batch runs preserve recovery and accounting without passive mana",runs.every(r=>r.valid&&r.manual===0&&r.ambient>0&&r.births>0));
 assert("Adversarial ambitious runs actually encounter failures",runs.filter(r=>r.mode==="all-fail"&&r.policy!=="cautious").every(r=>r.failed>0));
 let s=init(); // Spend initial energy on real risky failures, then let the guard recover.
 for(let i=0;i<2;i++)s=x.routineBatch(s,[{op:"animate",operator:1}],false);
 let depleted=false,recovered=false;
 for(let i=0;i<180;i++){
   s=x.routineBatch(s);
   if(s.inventory.mana<x.recovery?.conservativeMana||s.inventory.mana<4)depleted=true;
   if(depleted&&s.recovery.conservativeBirths>0&&s.stats.ambient>0)recovered=true;
 }
 assert("Recovery really manufactures missing mana after initial stock is insufficient",depleted&&recovered);
 const portfolios=[];
 for(const choice of ["lateReserve","qualification","earlyReserve"]){
   const p=prepare(123456789,choice),preview=x.preview(p,cmd);
   const counts={advancement:0,stagnation:0,collapse:0,unverified:0,qualified:0},N=96;
   for(let i=0;i<N;i++){
     const seed=Math.imul(i+1,2654435761)>>>0;
     const r=finish(prepare(seed,choice),undefined,choice==="qualification");
     counts[r.outcome]++;counts.qualified+=r.qualified;
   }
   portfolios.push({choice,tick:p.tick,stock:p.inventory,workers:p.workers,probability:preview.probability,independentRecovery:!!preview.recovery,forcedSuccess:finish(p,true,choice==="qualification"),forcedFailure:finish(p,false,choice==="qualification"),counts,N});
 }
 const [late,risk,early]=portfolios;
 assert("Matched late choice trades reserve for transferable qualification",late.tick===risk.tick&&late.probability===risk.probability&&!late.forcedSuccess.qualified&&risk.forcedSuccess.qualified&&late.forcedFailure.outcome==="stagnation"&&risk.forcedFailure.outcome==="collapse");
 assert("Earlier preparation removes the late binary tradeoff without new mechanics",early.tick===risk.tick&&early.forcedSuccess.qualified&&early.forcedFailure.outcome==="stagnation"&&early.independentRecovery&&early.stock.mana===late.stock.mana);
 assert("Paired trials preserve protected routes",late.counts.collapse===0&&early.counts.collapse===0&&risk.counts.collapse>0&&risk.counts.qualified===risk.counts.advancement);
 assert("Zero passive supply has real operating energy dependence",runs.some(r=>r.zeroManaCycles>0)&&runs.every(r=>r.ambient>0));
 return {checks,passed:checks.filter(c=>c.pass).length,total:checks.length,runs,portfolios,notes:["Zero passive mana is a stress-test override, not an accepted replacement for baseline protagonist recovery.","One stochastic attempt and one population birth per routine tick; multiple deterministic actions are admitted greedily.","The persistent request generator is a test policy, not a general autonomous lifecycle or objective scheduler.","All portfolio branches reach tick 24 legally from one fixture, but energy stocks differ because preparation is the intervention. Early reserve alters operator experience and first-attempt probability.","Thermal qualification is measured by actual retirement eligibility; it is not a harvested imprint or completed civilization objective."]};
}
const report=opportunityExperiment(createEngine,createRecoveryEngine);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;

import { createEngine } from './engine.mjs';
import { createRecoveryEngine } from './recovery.mjs';
import { prepareLifecycle, lifecycleRequests } from './lifecycle.mjs';
export function portfolioExperiment(createEngine,createRecoveryEngine,prepareLifecycle,lifecycleRequests){
 const x=createRecoveryEngine(createEngine),e=x.e,weights={thermal:1/3,binding:1/3,runic:1/3},keys=["remains","material","mana","thermal","binding","runic"],checks=[],groups=[],seeds=8,cycles=900,tail=300;
 const conditions=[{interval:3,integrity:50,warm:24},{interval:5,integrity:70,warm:45}];
 const policies={focused:{kinds:["runic"]},complementary:{kinds:["runic","binding"]},indiscriminate:{kinds:["runic","binding","thermal"]},lateAll:{kinds:["runic","binding","thermal"],late:true}};
 const check=(name,pass)=>checks.push({name,pass:!!pass});
 function prepare(cond,seed){
   const {interval,integrity,warm}=cond,flow=Object.fromEntries(keys.map(k=>[k,{spent:0,produced:0}]));let initial=null;
   const capture=n=>{for(const k of keys)for(const d of ["spent","produced"])flow[k][d]+=n.recovery.flow[d][k];return n;};
   const adapter={...x,e:{...e,initial:(name,config)=>e.initial(name,{...config,remainsRate:1,remainsInterval:interval,integrity,baselineMana:1})},enable:(s,seed,w,options)=>{
     initial=s;let v=x.enable(s,seed,w,{...options,architecture:true});
     for(let i=0;i<warm;i++)v=capture(x.routineBatch(v,[]));return v;
   },routineBatch:(...args)=>capture(x.routineBatch(...args)),demonstrate:(...args)=>capture(x.demonstrate(...args)),transitionStep:(...args)=>capture(x.transitionStep(...args))};
   return {state:prepareLifecycle(adapter,seed,weights),initial,flow};
 }
 function run(cond,policy,seed,forced){
   const prep=prepare(cond,seed),start=prep.state;let s=start,valid=true,all=0,retained=0,pop=0,zero=0,work=0,block=null,base=null,lateUses={reincarnation:0,reconstructed:0,forged:0,conversion:0},support={thermal:0,binding:0,runic:0},flow=prep.flow;
   const p={renew:true,renewAt:policy.late?9:cond.integrity-15,horizontal:true,kinds:policy.kinds,renewKinds:policy.kinds,specialists:1,harvestAt:cond.integrity-10,target:9,preferRebuild:true,materialReserve:6,reclaimMinimum:1};
   for(let i=0;i<cycles;i++){
     const before=s;if(i===cycles-tail)base=before;
     s=x.routineBatch(s,lifecycleRequests(s,e,p),forced);
     for(const k of keys)for(const d of ["spent","produced"])flow[k][d]+=s.recovery.flow[d][k];
     valid&&=!!x.witness(s)&&s.stats.manual===start.stats.manual&&s.recovery.authorizations===start.recovery.authorizations&&s.workers.length===2+s.stats.births-s.stats.retired-s.stats.expired&&keys.every(k=>s.inventory[k]===prep.initial.inventory[k]+flow[k].produced-flow[k].spent);
     if(i>=cycles-tail){
       all+=policy.kinds.every(k=>s.workers.some(v=>v.property===k));retained+=s.workers.some(v=>v.lineage===7&&v.binding>=2);pop+=s.workers.length;zero+=s.inventory.material===0;work+=s.stats.work-before.stats.work;
       lateUses.reincarnation+=s.stats.renewed-before.stats.renewed;lateUses.reconstructed+=s.stats.reconstructed-before.stats.reconstructed;lateUses.forged+=s.stats.forged-before.stats.forged;lateUses.conversion+=s.stats.converted-before.stats.converted;
       const weights=e.architectureWeights(s);for(const k of Object.keys(support))support[k]+=weights[k]/tail;
     }
   }
   return {valid,all:all/tail,retained:retained/tail,population:pop/tail,zeroMaterial:zero,lateUses,work,support,spent:Object.fromEntries(keys.map(k=>[k,flow[k].spent])),tailDrift:Object.fromEntries(keys.map(k=>[k,s.inventory[k]-base.inventory[k]])),failures:Object.values(s.reliability.failures).reduce((n,v)=>n+v,0),guarded:s.recovery.guarded-start.recovery.guarded,prepTick:start.tick};
 }
 for(const cond of conditions)for(const [policy,p] of Object.entries(policies)){
   const results=[];for(let i=0;i<seeds;i++)results.push(run(cond,p,Math.imul(i+1701,2654435761)>>>0));
   const mean=f=>results.reduce((n,v)=>n+f(v),0)/seeds;
   groups.push({interval:cond.interval,policy,meanAvailability:mean(r=>r.all),meanLineage:mean(r=>r.retained),meanPopulation:mean(r=>r.population),meanZeroMaterial:mean(r=>r.zeroMaterial),meanUse:Object.fromEntries(Object.keys(results[0].lateUses).map(k=>[k,mean(r=>r.lateUses[k])])),meanSpent:Object.fromEntries(["remains","material","mana"].map(k=>[k,mean(r=>r.spent[k])])),meanTailDrift:Object.fromEntries(["remains","material","mana"].map(k=>[k,mean(r=>r.tailDrift[k])])),results});
 }
 const adverse=run(conditions[1],policies.indiscriminate,123456789,false);
 check("All long-horizon architecture portfolios preserve accounting and protected recovery",groups.every(g=>g.results.every(r=>r.valid))&&adverse.valid);
 const get=(i,n)=>groups.find(g=>g.interval===i&&g.policy===n),a=get(5,"indiscriminate"),b=get(5,"complementary"),f=get(5,"focused");
 check("Under matched scarce throughput unselective early maintenance fails sustained requested availability relative to deliberate alternatives",a.meanAvailability<.75&&b.meanAvailability>a.meanAvailability+.2&&f.meanAvailability>.9&&a.meanPopulation<b.meanPopulation&&a.meanPopulation<f.meanPopulation);
 check("Complementarity performs actual late reconstruction and renewal while preserving qualified continuity",b.meanUse.reconstructed>0&&b.meanUse.reincarnation>0&&b.meanLineage>.5);
 check("All-failure portfolio cannot create successful advanced late work",adverse.lateUses.reincarnation===0&&adverse.lateUses.forged===0&&adverse.lateUses.reconstructed===0);
 return {checks,passed:checks.filter(c=>c.pass).length,total:checks.length,groups,adverse,conditions,cycles,tail,seeds,runs:groups.length*seeds+1,notes:["All policies branch from same legal preparation within condition; source rate and longer form lifespan are set at foundation. All choose target nine and one specialist of each requested kind; no new composition penalty. Differences in desired portfolio breadth and renewal timing are intentional policy choices.","Indiscriminate denotes unselective early maintenance of all domains even when some have no productive demand, not every equal-composition strategy. Late-all control tests whether improved timing can mitigate failure. Availability fraction is measured, not a universal impossibility proof.","Strong scarcity is an experimental configuration, not an advertised start. Initial legal mastery uses forced successful stochastic outcomes to isolate subsequent policy behavior. Costs include warmup and setup."]};
}
const report=portfolioExperiment(createEngine,createRecoveryEngine,prepareLifecycle,lifecycleRequests);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;

import { createEngine } from './engine.mjs';
import { createRecoveryEngine } from './recovery.mjs';
import { lifecycleRequests } from './lifecycle.mjs';
import { createObjectiveExperiment } from './objectives.mjs';
import { createScarcityExperiment } from './scarcity.mjs';
export function sensitivityExperiment(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment,createScarcityExperiment){
 const x=createRecoveryEngine(createEngine),e=x.e,o=createObjectiveExperiment(createEngine,createRecoveryEngine,lifecycleRequests),sc=createScarcityExperiment(createEngine,createRecoveryEngine),keys=["remains","material","mana","thermal","binding","runic"],checks=[],groups=[],long=[];
 const names=["expansion","conservation","continuity"],weights={expansion:{thermal:.8,binding:.1,runic:.1},conservation:{thermal:.1,binding:.8,runic:.1},continuity:{thermal:.1,binding:.15,runic:.75}};
 const base={expansion:{manaInterval:6,ambient:1},conservation:{remainsInterval:6},continuity:{remainsRate:1,remainsInterval:4}};
 const conditions={
  expansion:{candidate:{},fasterSource:{manaInterval:4},slowerSource:{manaInterval:8},lowerCost:{bindMana:2},higherCost:{bindMana:4},fasterDecay:{decay:2},lowWear:{wear:0},highWear:{wear:2},combinedMild:{manaInterval:8,bindMana:4,wear:2},combinedHarsh:{manaInterval:8,bindMana:4,decay:2,wear:2}},
  conservation:{candidate:{},fasterSource:{remainsInterval:4},slowerSource:{remainsInterval:8},lowerCost:{rebuildMaterial:1},higherCost:{rebuildMaterial:3},fasterDecay:{decay:2},lowWear:{wear:0},highWear:{wear:2},combinedMild:{remainsInterval:4,rebuildMaterial:3,wear:2},combinedHarsh:{remainsInterval:8,rebuildMaterial:3,decay:2,wear:2}},
  continuity:{candidate:{},fasterSource:{remainsInterval:3},slowerSource:{remainsInterval:6},lowerCost:{renewMaterial:1},higherCost:{renewMaterial:3},fasterDecay:{decay:2},lowWear:{wear:0},highWear:{wear:2},combinedMild:{remainsInterval:3,renewMaterial:3,wear:2},combinedHarsh:{remainsInterval:6,renewMaterial:3,decay:2,wear:2}}
 };
 const policies={expansion:["basic","thermal"],conservation:["direct","materialFirst"],continuity:["middle","middleSupport","late"]};
 const empty=()=>Object.fromEntries(keys.map(k=>[k,{spent:0,produced:0}]));
 function prepareExpansion(config,seed,w){
   let s=x.enable(e.initial("expansion",config),seed,w,{productive:true}),initial=s,flow=empty();
   const capture=n=>{s=n;for(const k of keys)for(const d of ["spent","produced"])flow[k][d]+=s.recovery.flow[d][k];};
   const batch=cmd=>capture(x.routineBatch(s,cmd,true)),demo=cmd=>capture(x.demonstrate(s,cmd,true));
   const amb=operator=>({op:"ambient",operator}),birth=operator=>({op:"animate",operator,mode:"conservative"});
   function ensure(cost){
     for(let n=0;Object.entries(cost).some(([k,v])=>s.inventory[k]<v);n++){
       if(n>=30)throw Error("Preparation inputs unavailable");
       const actors=s.workers.filter(w=>w.integrity>3).sort((a,b)=>b.integrity-a.integrity);
       if(s.inventory.material<(cost.material??0)&&s.inventory.remains>0)batch([{op:"reclaim"}]);
       else if(s.inventory.mana<(cost.mana??0)&&actors.length)batch(actors.map(w=>amb(w.id)));
       else batch([]);
     }
   }
   for(let i=0;i<2;i++){ensure({remains:1,mana:s.recovery.conservativeMana});batch([birth(1),amb(2)]);}
   batch([amb(2)]);
   demo({op:"retire",id:2,property:"thermal",replacement:3});
   ensure({material:s.config.forgeMaterial,mana:s.config.forgeMana,thermal:1});demo({op:"forge",operator:1,property:"thermal"});
   if(!s.mastery.includes("forge:thermal"))throw Error("Thermal preparation did not complete");
   return {state:s,initial,flow};
 }
 function prepare(name,config,seed){
   const w=weights[name];
   if(name==="expansion")return prepareExpansion(config,seed,w);
   if(name==="conservation"){const r=sc.prepare(config.remainsInterval??1,seed,w,config);return {state:r.s,initial:r.initial,flow:r.flow};}
   const r=o.prepare(name,seed,w,config,true);return {state:r.state,initial:r.start,flow:r.flow};
 }
 function requests(s,name,p){
   if(name==="expansion"){
     const r=lifecycleRequests(s,e,{target:20,horizontal:p==="thermal",kinds:["thermal"],specialists:1,harvestAt:20,materialReserve:p==="thermal"?6:0});
     return p==="basic"?r.map(v=>v.op==="convert"?{op:"ambient",operator:v.operator}:v):r;
   }
   if(name==="conservation")return sc.requests(s,p==="materialFirst"?{recycle:true,reclaim:true,preferMaterial:true,target:10,binders:2}:{target:10});
   return o.requests(s,{renew:true,renewAt:p==="late"?7:15,materialReserve:4,reclaimMinimum:1,allowSelfSupport:p==="middleSupport"});
 }
 const snap=s=>({pop:s.workers.length,births:s.stats.births,reconstructed:s.stats.reconstructed,retired:s.stats.retired,material:s.inventory.material});
 function run(name,config,p,seed,cycles,forced){
   let prep;try{prep=prepare(name,config,seed);}catch(err){return {setupFailed:String(err)};}
   let s=prep.state,initial=s,flow=prep.flow,valid=true,trace=[snap(s)],renewals=0,uses=0,first=null,late=null,tailCount=Math.min(300,Math.floor(cycles/2)),sumPop=0,minPop=Infinity,zero={remains:0,mana:0,material:0},presence={thermal:0,binding:0,runic:0},qualifiedLineage=0,windowCompletions=0,tailLineageRenewals=0,tailLineageUses=0;
   const riskCount=s=>Object.values(s.reliability.failures).reduce((n,v)=>n+v,0);
   for(let i=0;i<cycles;i++){
     if(i===cycles-tailCount)late=s;
     const before=s;s=x.routineBatch(s,requests(s,name,p),forced);
     for(const k of keys)for(const d of ["spent","produced"])flow[k][d]+=s.recovery.flow[d][k];
     valid&&=!!x.witness(s)&&s.stats.manual===initial.stats.manual&&s.recovery.authorizations===initial.recovery.authorizations&&s.workers.length===2+s.stats.births-s.stats.retired-s.stats.expired&&keys.every(k=>s.inventory[k]===prep.initial.inventory[k]+flow[k].produced-flow[k].spent&&s.inventory[k]>=0);
     for(const ev of s.events){
       if(ev.type==="reincarnation"){const old=before.workers.find(w=>w.id===ev.old),n=s.workers.find(w=>w.id===ev.new);if(old?.lineage===1&&old.binding>=s.config.bindingNeed&&n?.binding===old.binding){renewals++;if(i>=cycles-tailCount)tailLineageRenewals++;}}
       if(ev.type==="forged"){const old=before.workers.find(w=>w.id===ev.operator);if(old?.lineage===1&&old.binding>=s.config.bindingNeed&&old.predecessor!==null&&renewals>=2){uses++;if(i>=cycles-tailCount)tailLineageUses++;}}
     }
     trace.push(snap(s));if(trace.length>31)trace.shift();const z=trace.at(-1);let met=false;
     if(name==="expansion"&&trace.length>=13){const b=trace.at(-13);met=z.pop-b.pop>=3&&z.births-b.births>=3;}
     if(name==="conservation"&&trace.length>=31){const b=trace[0],births=z.births-b.births,r=z.reconstructed-b.reconstructed;met=Math.min(...trace.slice(1).map(t=>t.pop))>=3&&z.pop>=b.pop&&r>=4&&r*2>=births&&z.retired>b.retired&&z.material>=b.material;}
     if(name==="continuity")met=renewals>=2&&uses>=1&&s.workers.some(w=>w.lineage===1&&w.binding>=s.config.bindingNeed);
     if(met&&first===null)first=s.tick;
     if(i>=cycles-tailCount){sumPop+=z.pop;minPop=Math.min(minPop,z.pop);for(const k of Object.keys(zero))zero[k]+=s.inventory[k]===0;for(const k of Object.keys(presence))presence[k]+=s.workers.some(w=>w.property===k);qualifiedLineage+=s.workers.some(w=>w.lineage===1&&w.binding>=s.config.bindingNeed);windowCompletions+=met;}
   }
   const stats=["births","expired","retired","renewed","converted","reconstructed","forged","work","ambient","reclaimed"];
   return {valid,first,met:first!==null,prepTick:initial.tick,tailPopulation:sumPop/tailCount,tailMin:minPop,tailPresence:Object.fromEntries(Object.keys(presence).map(k=>[k,presence[k]/tailCount])),tailQualifiedLineage:qualifiedLineage/tailCount,tailObjectiveWindows:name==="continuity"?null:windowCompletions,tailLineageRenewals,tailLineageUses,tailZero:zero,tailStats:Object.fromEntries(stats.map(k=>[k,s.stats[k]-late.stats[k]])),tailDrift:Object.fromEntries(["remains","material","mana"].map(k=>[k,s.inventory[k]-late.inventory[k]])),tailFailures:riskCount(s)-riskCount(late),tailGuards:s.recovery.guarded-late.recovery.guarded,spent:Object.fromEntries(["remains","material","mana"].map(k=>[k,flow[k].spent])),endPopulation:s.workers.length,renewals,uses};
 }
 function summary(name,condition,config,policy,results){
   const ok=results.filter(r=>!r.setupFailed),mean=f=>ok.length?ok.reduce((n,r)=>n+f(r),0)/ok.length:null;
   return {name,condition,config,policy,completed:ok.filter(r=>r.met).length,setupFailed:results.length-ok.length,meanPopulation:mean(r=>r.tailPopulation),meanTailFailures:mean(r=>r.tailFailures),meanTailGuards:mean(r=>r.tailGuards),meanTailZero:Object.fromEntries(["remains","material","mana"].map(k=>[k,mean(r=>r.tailZero[k])])),meanTailWindows:name==="continuity"?null:mean(r=>r.tailObjectiveWindows),meanTailLineageRenewals:mean(r=>r.tailLineageRenewals),meanTailLineageUses:mean(r=>r.tailLineageUses),meanLineage:mean(r=>r.tailQualifiedLineage),meanPresence:Object.fromEntries(["thermal","binding","runic"].map(k=>[k,mean(r=>r.tailPresence[k])])),meanTailWork:Object.fromEntries(["converted","reconstructed","renewed","forged","work"].map(k=>[k,mean(r=>r.tailStats[k])])),meanTailDrift:Object.fromEntries(["remains","material","mana"].map(k=>[k,mean(r=>r.tailDrift[k])])),meanSpent:Object.fromEntries(["remains","material","mana"].map(k=>[k,mean(r=>r.spent[k])])),results};
 }
 for(const name of names)for(const [condition,override] of Object.entries(conditions[name]))for(const policy of policies[name]){
   const config={...base[name],...override},results=[];
   for(let i=0;i<4;i++)results.push(run(name,config,policy,Math.imul(i+1901,2654435761)>>>0,240));
   groups.push(summary(name,condition,config,policy,results));
 }
 for(const name of names)for(const policy of policies[name]){
   const results=[];for(let i=0;i<4;i++)results.push(run(name,base[name],policy,Math.imul(i+2001,2654435761)>>>0,1200));
   long.push(summary(name,"candidate",base[name],policy,results));
 }
 const adverse=names.map(name=>({name,...run(name,base[name],policies[name][1],123456789,1200,false)}));
 const check=(name,pass)=>checks.push({name,pass:!!pass});
 const all=[...groups.flatMap(g=>g.results),...long.flatMap(g=>g.results),...adverse];
 check("All admitted sensitivity and extended runs reconcile actual resources and preserve recovery",all.filter(r=>!r.setupFailed).every(r=>r.valid));
 const focus={expansion:"thermal",conservation:"materialFirst",continuity:"middleSupport"};
 const ranges=Object.fromEntries(names.map(name=>[name,groups.filter(g=>g.name===name&&g.policy===focus[name]&&g.completed>=2&&g.setupFailed===0).map(g=>g.condition)]));
 check("All three candidates and multiple one-factor perturbations retain objective reachability",names.every(n=>ranges[n].includes("candidate")&&ranges[n].length>=3));
 check("Extended runs exercise actual sustained productive work in all three scenarios",long.find(g=>g.name==="expansion"&&g.policy==="thermal").meanTailWork.converted>0&&long.find(g=>g.name==="conservation"&&g.policy==="materialFirst").meanTailWork.reconstructed>0&&long.find(g=>g.name==="continuity"&&g.policy==="middleSupport").meanTailWork.renewed>0);
 const supported=long.find(g=>g.name==="continuity"&&g.policy==="middleSupport"),old=long.find(g=>g.name==="continuity"&&g.policy==="middle");
 check("Guarded self-support restores productive workforce without sacrificing selected lineage in extended trials",supported.meanPopulation>old.meanPopulation+1&&supported.meanLineage>=old.meanLineage&&supported.meanTailLineageUses>0);
 check("Extended forced failures retain basic recovery without successful advanced operations",adverse.every(r=>r.valid&&!r.setupFailed&&r.tailStats.converted===0&&r.tailStats.reconstructed===0&&r.tailStats.renewed===0&&r.tailStats.forged===0));
 return {checks,passed:checks.filter(c=>c.pass).length,total:checks.length,groups,long,adverse,ranges,runs:all.length,admitted:all.filter(r=>!r.setupFailed).length,cycles:groups.flatMap(g=>g.results).filter(r=>!r.setupFailed).length*240+(long.flatMap(g=>g.results).filter(r=>!r.setupFailed).length+adverse.filter(r=>!r.setupFailed).length)*1200,notes:["One-factor perturbations and two interaction stress cases per scenario from constrained candidates; four held-out seeds per group. Fixed legal preparation schedule may fail under changed parameters: reported as preparation failure, not proof of global impossibility. Setup outcomes forced successful to isolate evaluation policies. Candidate range is sampled, not a continuous multidimensional feasible region.","Matched branches share legal preparation; Expansion target twenty, Conservation ten and Continuity seven are policy targets not global caps. Expansion compares maintained thermal against basic production with no specialist conversion. All evaluation costs include preparation; tail statistics distinguish first-passage objectives from recurring use.","Long runs use 1200 evaluation cycles, final 300 measured; sensitivity runs 240, final 120 measured. Nonnegative drift and finite availability are evidence, not an infinite stochastic survival guarantee."]};
}
const report=sensitivityExperiment(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment,createScarcityExperiment);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;

import { createEngine } from './engine.mjs';
import { createRecoveryEngine } from './recovery.mjs';
export function comparisonExperiment(createEngine,createRecoveryEngine){
 const x=createRecoveryEngine(createEngine),e=x.e,checks=[],rows=[],keys=["remains","material","mana","thermal","binding","runic"],weights={thermal:1/3,binding:1/3,runic:1/3};
 const assert=(name,pass)=>checks.push({name,pass:!!pass});
 function run(scenario,property,variant){
   let s=x.enable(e.initial(scenario,{},variant,{matchedStart:true}),1,weights,{productive:true,deterministic:true});
   const start=s,flow=Object.fromEntries(keys.map(k=>[k,{spent:0,produced:0}])),commands=[],legal=[];
   function step(cmd,allowBlocked=false){
     const before=s;s=e.step(s,cmd,null,{explicitOnly:true});commands.push({tick:s.tick,commands:cmd,events:s.events});
     for(const k of keys)for(const d of ["spent","produced"])flow[k][d]+=s.recovery.flow[d][k];
     if(!allowBlocked&&s.events.some(v=>v.type==="blocked"))throw Error("Illegal comparison step "+JSON.stringify(s.events));
     legal.push(!!x.witness(s)&&keys.every(k=>s.inventory[k]===start.inventory[k]+flow[k].produced-flow[k].spent&&s.inventory[k]>=0)&&s.workers.length===2+s.stats.births-s.stats.retired-s.stats.expired);
     return before;
   }
   function ensure(cost){
     let n=0;while(Object.entries(cost).some(([k,v])=>s.inventory[k]<v)){
       if(n++>20)throw Error("Inputs unavailable");
       if(s.inventory.material<(cost.material??0)&&s.inventory.remains>0)step([{op:"reclaim"}]);
       else if(s.inventory.mana<(cost.mana??0)){const w=s.workers.find(w=>w.integrity>3&&w.id===1)??s.workers.find(w=>w.integrity>3);step([{op:"ambient",operator:w.id}]);}
       else step([]);
     }
   }
   function birth(id,extra=[]){ensure({remains:1,mana:s.recovery.conservativeMana});step([{op:"animate",operator:id,mode:"conservative"},...extra]);}
   // Common binder training; A has no requirement to cultivate a donor.
   for(let i=0;i<2;i++)birth(1,variant!=="A"&&property!=="binding"?[{op:"ambient",operator:2}]:[]);
   if(variant==="A"){ensure({material:2,mana:4});step([{op:"craft",property}]);}
   else{
     if(property==="thermal"||property==="runic")while(s.workers.find(w=>w.id===2).thermal<s.config.thermalNeed)step([{op:"ambient",operator:2}]);
     if(property==="binding"||property==="runic")while(s.workers.find(w=>w.id===2).binding<s.config.bindingNeed)birth(2);
     step([{op:"retire",id:2,property}]);
   }
   const imprint={tick:s.tick,history:s.stats.harvested[property],inventory:{...s.inventory},donorSurvives:s.workers.some(w=>w.id===2)};
   ensure({material:s.config.forgeMaterial,mana:s.config.forgeMana,[property]:1});step([{op:"forge",operator:1,property}]);
   const event=s.events.find(v=>v.type==="forged"),id=event.id,formed=s.workers.find(w=>w.id===id);
   const forge={tick:s.tick,property:formed.property,id,inventory:{...s.inventory},spent:Object.fromEntries(keys.map(k=>[k,flow[k].spent])),work:s.stats.work,manual:s.stats.manual,mastery:s.mastery.slice(),population:s.workers.length};
   let op,cost;
   if(property==="thermal"){op={op:"convert",operator:id};cost={remains:1};}
   if(property==="binding"){op={op:"reconstruct",operator:id};cost={material:s.config.rebuildMaterial,mana:s.config.bindMana};}
   if(property==="runic"){op={op:"reincarnate",operator:id,target:1,property:"none",retain:"both"};cost={material:s.config.renewMaterial,mana:s.config.renewMana};}
   ensure(cost);const before=step([op],variant!=="C"),blocked=s.events.some(ev=>ev.type==="blocked"),used=property==="thermal"?s.stats.converted>before.stats.converted:property==="binding"?s.stats.reconstructed>before.stats.reconstructed:s.stats.renewed>before.stats.renewed;
   const capability={used,blocked,manaOutput:flow.mana.produced,retainedQualification:property==="runic"&&s.workers.some(w=>w.lineage===1&&w.id!==1&&w.binding===before.workers.find(v=>v.id===1).binding)};
   return {scenario,property,variant,start:{inventory:start.inventory,workers:start.workers,config:start.config},imprint,forge,capability,valid:legal.every(Boolean),commands};
 }
 for(const scenario of ["expansion","conservation","continuity"])for(const property of ["thermal","binding","runic"])for(const variant of ["A","B","C"])rows.push(run(scenario,property,variant));
 const cases=rows.filter(r=>r.variant==="A").map(a=>({a,b:rows.find(r=>r.scenario===a.scenario&&r.property===a.property&&r.variant==="B"),c:rows.find(r=>r.scenario===a.scenario&&r.property===a.property&&r.variant==="C")}));
 assert("All matched cases start with identical resources, blank forms and configuration",cases.every(({a,b,c})=>JSON.stringify(a.start)===JSON.stringify(b.start)&&JSON.stringify(b.start)===JSON.stringify(c.start)));
 assert("All paths pay actual costs and preserve accounting and basic recovery",rows.every(r=>r.valid));
 assert("Fixed recipe yields imprint without consuming a qualified donor; lifecycle extraction consumes donor",cases.every(({a,b,c})=>a.imprint.history===1&&a.imprint.donorSurvives&&b.imprint.history===1&&!b.imprint.donorSurvives&&c.imprint.history===1&&!c.imprint.donorSurvives));
 assert("B and C have identical imprint/forge schedules, spending and time; inherited property alone differs",cases.every(({b,c})=>JSON.stringify(b.imprint)===JSON.stringify(c.imprint)&&JSON.stringify(b.forge.spent)===JSON.stringify(c.forge.spent)&&b.forge.tick===c.forge.tick&&b.forge.work===c.forge.work&&b.forge.property==="none"&&c.forge.property===c.property));
 assert("Only C realizes the corresponding qualitative successor operation",cases.every(({a,b,c})=>!a.capability.used&&a.capability.blocked&&!b.capability.used&&b.capability.blocked&&c.capability.used&&!c.capability.blocked));
 assert("Runic successor preserves actual binding qualification through external reincarnation",rows.filter(r=>r.variant==="C"&&r.property==="runic").every(r=>r.capability.retainedQualification));
 return {checks,passed:checks.filter(c=>c.pass).length,total:checks.length,rows,notes:["Internal deterministic comparison control uses raw explicit commands, checked legal with a recovery witness each cycle; A and B are not public campaign configurations. Shared blank starts intentionally exclude inherited scenario property.","A skips unnecessary donor cultivation, so time and input demands differ by design. B and C are matched exactly until functional use. Cost of additional C function is recorded in actual command log, not a free bonus.","One successful path per scenario/property/variant; not human preference, balanced equivalent difficulty, long-run strategic diversity, or proof of superior fun."]};
}
const report=comparisonExperiment(createEngine,createRecoveryEngine);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;

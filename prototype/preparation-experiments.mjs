import { createEngine } from './engine.mjs';
import { createRecoveryEngine } from './recovery.mjs';
import { lifecycleRequests } from './lifecycle.mjs';
import { createObjectiveExperiment } from './objectives.mjs';
import { createScarcityExperiment } from './scarcity.mjs';
import { createSessionAPI } from './session.mjs';
export function preparationExperiment(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment,createScarcityExperiment,createSessionAPI){
 const a=createSessionAPI(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment,createScarcityExperiment),w={thermal:1/3,binding:1/3,runic:1/3},checks=[],keys=["remains","material","mana","thermal","binding","runic"];
 const amb=operator=>({op:"ambient",operator}),birth=operator=>({op:"animate",operator,mode:"conservative"});
 let s=a.start("continuity",123,w,{lineage:2});
 const tick=(s,commands)=>a.dispatch(s,{type:"tick",commands}),demo=(s,command)=>a.dispatch(s,{type:"demonstrate",command}),renew=(s,operator,target,property)=>a.dispatch(a.dispatch(s,{type:"authorize",command:{op:"reincarnate",operator,target,property,retain:"both"},expose:false}),{type:"resolve"});
 for(let i=0;i<3;i++)s=tick(s,[amb(1),amb(2)]);for(let i=0;i<2;i++)s=tick(s,[birth(2)]);
 for(let i=0;i<2;i++)s=tick(s,[birth(1),amb(3)]);s=tick(s,[amb(3),{op:"reclaim"}]);s=demo(s,{op:"retire",id:3,property:"thermal",replacement:4});
 const checkpoint=s;
 function branch(name){
   let v=checkpoint,flow=Object.fromEntries(keys.map(k=>[k,{spent:0,produced:0}])),log=[];
   const take=(n,action)=>{v=n;for(const k of keys)for(const d of ["spent","produced"])flow[k][d]+=v.state.recovery.flow[d][k];log.push({tick:v.state.tick,action,events:v.state.events});};
   const t=c=>take(tick(v,c),c),d=c=>take(demo(v,c),c),r=(operator,target,property)=>take(renew(v,operator,target,property),{op:"reincarnate",operator,target,property});
   let thermal=null,runic=null,qualified=null;
   if(name==="both"){
     for(let i=0;i<3;i++)t([amb(4),...(i===0?[{op:"reclaim"}]:[])]);for(let i=0;i<2;i++)t([birth(4)]);
   }
   if(name!=="retirement"){r(1,2,"none");qualified=v.state.events.find(e=>e.type==="reincarnation").new;d({op:"forge",operator:qualified,property:"thermal"});thermal=v.state.events.find(e=>e.type==="forged").id;}
   if(name!=="renewal"){d({op:"retire",id:name==="both"?4:2,property:"runic",replacement:5});d({op:"forge",operator:1,property:"runic"});runic=v.state.events.find(e=>e.type==="forged").id;r(runic,1,"runic");}
   if(thermal)t([{op:"convert",operator:thermal}]);
   const st=v.state,b=checkpoint.state;
   const actual={newRunicUsed:!!runic&&log.some(l=>l.events.some(e=>e.type==="reincarnation"&&e.lineage===1)),preservedQualificationUsed:!!qualified&&st.workers.some(q=>q.lineage===2&&q.binding>=2&&q.thermal>=3)&&log.some(l=>l.events.some(e=>e.type==="forged"&&e.operator===qualified)),thermalConversion:st.stats.converted>b.stats.converted};
   return {name,tick:st.tick,elapsed:st.tick-b.tick,paid:Object.fromEntries(keys.map(k=>[k,flow[k].spent])),work:st.stats.work-b.stats.work,retired:st.stats.retired-b.stats.retired,actual,population:st.workers.length,retainedOriginal:st.workers.some(q=>q.lineage===2),valid:a.inspect(v).recoveryStatus==="protected"&&keys.every(k=>st.inventory[k]===b.inventory[k]+flow[k].produced-flow[k].spent),log};
 }
 const retirement=branch("retirement"),renewal=branch("renewal"),both=branch("both");
 let idle=checkpoint;for(let i=0;i<5;i++)idle=tick(idle,[]);
 const donor=idle.state.workers.find(q=>q.id===4);let rejected=false;try{demo(idle,{op:"retire",id:4,property:"runic",replacement:5});}catch{rejected=true;}
 const check=(name,pass)=>checks.push({name,pass:!!pass});
 check("Matched exclusive donor choices realize distinct downstream operations with real costs",retirement.elapsed===renewal.elapsed&&retirement.actual.newRunicUsed&&!retirement.retainedOriginal&&renewal.actual.preservedQualificationUsed&&renewal.actual.thermalConversion&&renewal.retainedOriginal&&retirement.valid&&renewal.valid);
 check("Additional donor preparation achieves both outcomes by paying extra time, work and material",both.valid&&both.actual.newRunicUsed&&both.actual.preservedQualificationUsed&&both.actual.thermalConversion&&both.elapsed>retirement.elapsed&&both.work>retirement.work+renewal.work&&both.paid.material>=retirement.paid.material+renewal.paid.material&&both.paid.remains>renewal.paid.remains);
 check("Equivalent elapsed idle time does not cultivate a substitute donor or unlock the combined plan",idle.state.tick===checkpoint.state.tick+5&&donor.thermal===0&&donor.binding===0&&rejected);
 return {checks,passed:checks.filter(q=>q.pass).length,total:checks.length,checkpoint:{tick:checkpoint.state.tick,inventory:checkpoint.state.inventory,workers:checkpoint.state.workers},branches:[retirement,renewal,both],idle:{tick:idle.state.tick,inventory:idle.state.inventory,donor},notes:["Real legal deterministic public-session paths; the initial horizon is three cycles, chosen for comparison rather than an in-game deadline. Combined preparation is allowed to take longer. No claim of unavoidable existential risk or permanent scarcity. Costs are gross paid inputs from matched checkpoint; successful service count measures work wear."]};
}
const report=preparationExperiment(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment,createScarcityExperiment,createSessionAPI);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;

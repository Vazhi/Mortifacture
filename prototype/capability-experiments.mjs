import { createEngine } from './engine.mjs';
import { createRecoveryEngine } from './recovery.mjs';
import { lifecycleRequests } from './lifecycle.mjs';
import { createObjectiveExperiment } from './objectives.mjs';
import { createScarcityExperiment } from './scarcity.mjs';
import { createSessionAPI } from './session.mjs';
export function capabilityExperiment(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment,createScarcityExperiment,createSessionAPI){
 const a=createSessionAPI(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment,createScarcityExperiment),e=createEngine(),checks=[],rows=[],w={thermal:1/3,binding:1/3,runic:1/3};
 const assert=(name,pass)=>checks.push({name,pass:!!pass});
 const tick=(s,commands)=>a.dispatch(s,commands===undefined?{type:"tick"}:{type:"tick",commands}),amb=operator=>({op:"ambient",operator}),birth=operator=>({op:"animate",operator,mode:"conservative"}),demo=(s,command)=>a.dispatch(s,{type:"demonstrate",command}),renew=(s,operator,target,property,retain="both")=>a.dispatch(a.dispatch(s,{type:"authorize",command:{op:"reincarnate",operator,target,property,retain},expose:false}),{type:"resolve"});
 function access(scenario,fixture,property){
   let s=a.start(scenario,123,w,{fixture,...(scenario==="continuity"?{lineage:1}:{})}),log=[];
   const step=cmd=>{s=tick(s,cmd);log.push({tick:s.state.tick,commands:cmd,events:s.state.events});};
   function ensure(cost){let n=0;while(Object.entries(cost).some(([k,v])=>s.state.inventory[k]<v)){
     if(n++>30)throw Error("Unavailable "+JSON.stringify({scenario,fixture,property,cost,state:s.state.inventory}));
     const st=s.state;
     if(st.inventory.material<(cost.material??0)&&st.inventory.remains>0)step([{op:"reclaim"}]);
     else if(st.inventory.mana<(cost.mana??0)){const op=st.workers.slice().sort((a,b)=>b.integrity-a.integrity)[0];step([amb(op.id)]);}
     else step([]);
   }}
   const train=op=>{ensure({remains:1,mana:s.state.recovery.conservativeMana});step([birth(op)]);};
   for(let i=0;i<2;i++)train(1);
   if(property==="thermal"||property==="runic")while(s.state.workers.find(v=>v.id===2).thermal<s.state.config.thermalNeed)step([amb(2)]);
   if(property==="binding"||property==="runic")while(s.state.workers.find(v=>v.id===2).binding<s.state.config.bindingNeed)train(2);
   const spare=s.state.workers.find(v=>v.id>2&&v.integrity>4);
   s=demo(s,{op:"retire",id:2,property,replacement:spare.id});
   ensure({material:s.state.config.forgeMaterial,mana:s.state.config.forgeMana,[property]:1});
   s=demo(s,{op:"forge",operator:1,property});
   const forged=s.state.events.find(v=>v.type==="forged")?.id;
   const before=s;
   if(property==="thermal"){ensure({remains:1});step([{op:"convert",operator:forged}]);}
   if(property==="binding"){ensure({material:s.state.config.rebuildMaterial,mana:s.state.config.bindMana});step([{op:"reconstruct",operator:forged}]);}
   if(property==="runic"){ensure({material:s.state.config.renewMaterial,mana:s.state.config.renewMana});s=renew(s,forged,1,s.state.workers.find(v=>v.id===1).property);}
   const st=s.state,used=property==="thermal"?st.stats.converted>before.state.stats.converted:property==="binding"?st.stats.reconstructed>before.state.stats.reconstructed:st.stats.renewed>before.state.stats.renewed;
   return {scenario,fixture,property,tick:st.tick,used,mastery:st.mastery,valid:!!a.inspect(s).recovery&&a.save(a.load(a.save(s)))===a.save(s),log};
 }
 for(const scenario of ["expansion","conservation","continuity"])for(const fixture of ["baseline","constrained"])for(const property of ["thermal","binding","runic"])rows.push(access(scenario,fixture,property));
 assert("All authored and constrained fixtures legally demonstrate all three successor capabilities without debug grants",rows.every(r=>r.used&&r.valid));
 let s=a.start("continuity",123,w,{lineage:2});
 for(let i=0;i<3;i++)s=tick(s,[amb(1),amb(2)]);
 for(let i=0;i<2;i++)s=tick(s,[birth(2)]);
 for(let i=0;i<2;i++)s=tick(s,[birth(1),amb(3)]);
 s=tick(s,[amb(3),{op:"reclaim"}]);
 s=demo(s,{op:"retire",id:3,property:"thermal",replacement:4});
 const checkpoint=s;
 // Same qualified donor, same three-cycle horizon. Retirement and renewal are exclusive.
 let r=demo(s,{op:"retire",id:2,property:"runic",replacement:5});
 r=demo(r,{op:"forge",operator:1,property:"runic"});const rId=r.state.events.find(v=>v.type==="forged").id;r=renew(r,rId,1,"runic");
 let q=renew(s,1,2,"none");const qId=q.state.events.find(v=>v.type==="reincarnation").new;
 q=demo(q,{op:"forge",operator:qId,property:"thermal"});const tId=q.state.events.find(v=>v.type==="forged").id;q=tick(q,[{op:"convert",operator:tId}]);
 const rActual=r.state.stats.renewed>checkpoint.state.stats.renewed&&r.state.workers.some(v=>v.id===rId&&v.property==="runic");
 const qActual=q.state.stats.converted>checkpoint.state.stats.converted&&q.state.workers.some(v=>v.lineage===2&&v.binding>=2&&v.thermal>=3);
 assert("Matched donor retirement versus renewal realizes distinct productive capabilities over the same horizon",r.state.tick===q.state.tick&&rActual&&qActual&&!r.state.workers.some(v=>v.lineage===2)&&r.state.inventory.thermal===1&&q.state.inventory.thermal===0&&!!a.inspect(r).recovery&&!!a.inspect(q).recovery);
 // Transform the qualified donor using the legitimately earned thermal imprint.
 const changed=renew(checkpoint,1,2,"thermal","binding");
 const form=changed.state.workers.find(v=>v.lineage===2),old=checkpoint.state.workers.find(v=>v.lineage===2);
 assert("Specialization-changing renewal consumes legitimate imprint, retains only selected history, and does not retire",form.property==="thermal"&&form.predecessor===old.id&&form.binding===old.binding&&form.thermal===0&&changed.state.inventory.thermal===checkpoint.state.inventory.thermal-1&&changed.state.inventory.material===checkpoint.state.inventory.material-checkpoint.state.config.renewMaterial&&changed.state.stats.retired===checkpoint.state.stats.retired&&changed.state.workers.length===checkpoint.state.workers.length);
 // Same-tick conflicts: second use is guarded and cannot earn service or consume input.
 const c=tick(checkpoint,[amb(2),birth(2)]);
 assert("A worker cannot execute two conflicting service commands in one cycle",c.state.workers.find(v=>v.id===2).thermal===old.thermal+1&&c.state.workers.find(v=>v.id===2).binding===old.binding&&c.state.stats.births===checkpoint.state.stats.births);
 // Depleted founder across advertised source schedules: boundary fixture, not a legal collapse trace.
 const founder=[];
 for(const scenario of ["expansion","conservation","continuity"])for(const fixture of ["baseline","constrained"]){
   let v=a.start(scenario,123,w,{fixture,...(scenario==="continuity"?{lineage:1}:{})});
   const z=v.state;z.workers=[];z.stats.expired=2;for(const k of Object.keys(z.inventory))z.inventory[k]=0;
   v.objective.trace=[{tick:0,pop:0,births:0,reconstructed:0,retired:0,material:0}];
   // Constructed boundary representing the endpoint of an explicitly exposed collapse, not proof of reachability.
   z.recovery.history=[{path:"renew:none:none:both",started:0,ended:0,outcome:"collapse",reason:"constructed depletion boundary",attempts:0,expose:true}];z.recovery.authorizations=1;v.exposure={authorization:1};
   a.validateSession(v);
   let n=0;while(!v.state.workers.length&&n++<50)v=a.dispatch(v,{type:"founder"});
   founder.push({scenario,fixture,cycles:n,pop:v.state.workers.length,valid:!!a.inspect(v).recovery,paid:v.state.stats.animated===1&&v.state.stats.manual===1});
 }
 assert("Depleted-workforce boundary recovers using actual source income and normal-cost lich animation in all advertised fixtures",founder.every(r=>r.pop===1&&r.valid&&r.paid));
 return {checks,passed:checks.filter(c=>c.pass).length,total:checks.length,rows,founder,portfolio:{checkpoint:{tick:s.state.tick,workers:s.state.workers,inventory:s.state.inventory},retirement:{tick:r.state.tick,workers:r.state.workers,inventory:r.state.inventory,mastery:r.state.mastery},renewal:{tick:q.state.tick,workers:q.state.workers,inventory:q.state.inventory,mastery:q.state.mastery}},notes:["All access and portfolio paths use validated deterministic session commands; founder depletion is a labeled constructed boundary test. A legal exposed collapse and foundation is tested separately.","Portfolio branches differ in real outcomes and costs, not unavoidable lifetime trade-offs: later preparation may attain both. No artificial deadline or mandatory sacrifice."]};
}
const report=capabilityExperiment(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment,createScarcityExperiment,createSessionAPI);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;

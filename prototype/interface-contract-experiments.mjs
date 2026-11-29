import {session,comparison} from './workshop-api.mjs';
export function interfaceContractExperiment(session,comparison){
 const checks=[],assert=(name,pass)=>checks.push({name,pass:!!pass}),reject=f=>{try{f();return false}catch{return true}},weights={thermal:.1,binding:.15,runic:.75},seed=123456789,amb=operator=>({op:"ambient",operator}),birth=operator=>({op:"animate",operator,mode:"conservative"}),tick=(s,commands)=>session.dispatch(s,commands===undefined?{type:"tick"}:{type:"tick",commands}),demo=(s,command)=>session.dispatch(s,{type:"demonstrate",command});
 let s=session.start("expansion",seed,weights),serialized=session.save(s),bad={op:"convert",operator:2},p=session.describe(s,bad);
 assert("Read-only previews expose actual rejection and consume no input, time, RNG or mastery",!p.accepted&&p.reason==="conversion inputs/operator"&&session.save(s)===serialized);
 const good=session.describe(s,amb(2),"routine",[bad]),plan=session.plan(s,[bad,amb(2)]);
 assert("Batch preview admits legal later requests despite an earlier rejected request",good.accepted&&!plan.decisions[0].accepted&&plan.decisions[1].accepted&&session.save(s)===serialized);
 const incompatible={op:"assign",id:2,role:"convert"},q=session.plan(s,[incompatible]);
 assert("Incompatible service route is rejected before assignment",!q.decisions[0].accepted&&session.catalog(s).qualification.find(w=>w.id===2).roles.every(r=>r!=="convert"));
 s=tick(s,[{op:"assign",id:1,role:"animate"},{op:"assign",id:2,role:"ambient"}]);
 s=session.dispatch(s,{type:"policy",name:"routes",overrides:session.catalog(s).routeDefaults});
 const n=tick(s),r=session.load(session.save(s));
 assert("Persistent route policy actually schedules assigned work through guarded controller",session.plannedPolicy(s).some(c=>c.op==="ambient"&&c.operator===2)&&session.plannedPolicy(s).some(c=>c.op==="animate"&&c.operator===1)&&n.state.stats.ambient>s.state.stats.ambient&&n.state.stats.births>s.state.stats.births);
 assert("Route policies and assignments survive schema-2 persistence and deterministic replay",session.save(n)===session.save(tick(r))&&reject(()=>session.dispatch(s,{type:"policy",name:"routes",overrides:{...s.policy.overrides,target:-1}})));
 const stopped=session.dispatch(s,{type:"policy",name:null});assert("Stopping policy stops its explicit route requests",session.plannedPolicy(stopped).length===0);
 let c=session.start("conservation",seed,weights);c=tick(c,[birth(2),amb(1)]);c=tick(c,[birth(2),amb(1)]);c=demo(c,{op:"retire",id:2,property:"binding",replacement:3});c=tick(c,[birth(1),{op:"reclaim"},amb(3)]);c=tick(c,[birth(1),amb(3)]);c=demo(c,{op:"forge",operator:1,property:"binding"});
 c=session.dispatch(c,{type:"policy",name:"routes",overrides:{...session.catalog(c).routeDefaults,property:"binding",retire:true,forge:true,cultivate:true,reclaim:true,target:10,specialists:2}});
 c=tick(c,[{op:"assign",id:1,role:"reconstruct"},{op:"assign",id:4,role:"animate"},{op:"assign",id:5,role:"ambient"}]);const start=c.state.stats;for(let i=0;i<180;i++)c=tick(c);
 assert("Custom retirement and forge routes execute mastered pathways repeatedly with actual lineage work",c.state.stats.forged-start.forged>=2&&c.state.stats.retired-start.retired>=2&&c.state.stats.manual===start.manual&&session.inspect(c).recoveryStatus==="protected");
 const matched=[];
 for(const variant of ["A","B","C"]){
   let z=comparison.start("expansion",variant,seed,"thermal"),initial=JSON.stringify(z.state.inventory),step=commands=>{z=comparison.dispatch(z,{type:"tick",commands});};
   const unlearned=comparison.dispatch(z,{type:"policy",name:"repeat",overrides:comparison.catalog(z).policies.repeat});let u=unlearned;for(let i=0;i<40;i++)u=comparison.dispatch(u,{type:"tick"});
   assert("Comparison "+variant+" cannot automatically discover unmastered construction",u.state.stats.forged===0&&u.learned.length===0);
   function ensure(cost){for(let i=0;Object.entries(cost).some(([k,v])=>z.state.inventory[k]<v);i++){if(i>=20)throw Error("Unavailable comparison input");step(z.state.inventory.material<(cost.material??0)?[{op:"reclaim"}]:[amb(1)]);}}
   for(let i=0;i<2;i++){ensure({remains:1,mana:4});step([birth(1),...(variant==="A"?[]:[amb(2)])]);}
   if(variant==="A"){ensure({material:2,mana:4});step([{op:"craft",property:"thermal"}]);}
   else{step([amb(2)]);step([{op:"retire",id:2,property:"thermal",replacement:3}]);}
   ensure({material:2,mana:4,thermal:1});step([{op:"forge",operator:1,property:"thermal"}]);
   const before=z.state.tick,forged=z.state.workers.find(w=>w.id===z.completed?.form),raw=comparison.save(z),back=comparison.load(raw);
   const tampered=JSON.parse(raw);tampered.journal.push({type:"tick",commands:[{op:"animate",operator:1,mode:"conservative",outcome:true}]});
   assert("Comparison "+variant+" common task and replay use actual mechanics without outcome overrides",!!forged&&forged.property===(variant==="C"?"thermal":"none")&&JSON.stringify(z)===JSON.stringify(back)&&reject(()=>comparison.load(JSON.stringify(tampered))));
   const fake=JSON.parse(JSON.stringify(z));fake.state.inventory.remains=999999;const honest=comparison.dispatch(z,{type:"tick",commands:[]}),result=comparison.dispatch(fake,{type:"tick",commands:[]});
   assert("Comparison "+variant+" dispatch reconstructs authoritative state from journal",JSON.stringify(honest)===JSON.stringify(result)&&result.state.tick===before+1);
   z=comparison.dispatch(z,{type:"policy",name:"repeat",overrides:comparison.catalog(z).policies.repeat});const st=z.state.stats;
   for(let i=0;i<90;i++)z=comparison.dispatch(z,{type:"tick"});
   assert("Comparison "+variant+" repeats learned construction autonomously without manual count or new mastery",z.state.stats.forged-st.forged>=2&&z.state.stats.manual===st.manual&&JSON.stringify(z)===JSON.stringify(comparison.load(comparison.save(z)))&&JSON.stringify(z.learned)===JSON.stringify(back.learned));
   matched.push({variant,initial,task:z.completed,form:forged.property,repeatForges:z.state.stats.forged-st.forged,repeatRetirements:z.state.stats.retired-st.retired});
 }
 assert("Comparison modes use matched blank foundations and actual functional distinction",matched.every(m=>m.initial===matched[0].initial)&&matched[0].form==="none"&&matched[1].form==="none"&&matched[2].form==="thermal");
 return {checks,passed:checks.filter(c=>c.pass).length,total:checks.length,matched,custom:{retired:c.state.stats.retired-start.retired,forged:c.state.stats.forged-start.forged}};
}
const report=interfaceContractExperiment(session,comparison);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;

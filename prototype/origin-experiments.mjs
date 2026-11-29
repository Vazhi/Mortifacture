import {origin} from './origin.mjs';
import {session} from './workshop-api.mjs';
export function originExperiment(origin,session){
 const checks=[],check=(name,pass)=>checks.push({name,pass:!!pass}),reject=f=>{try{f();return false}catch{return true;}};
 let v=origin.start(),allTicks=true,trace=[];
 const step=intent=>{const before=origin.view(v).tick;v=origin.advance(v,intent);allTicks&&=origin.view(v).tick===before+1;if(intent!==null)trace.push({intent,last:v.last});return v.last;};
 check("Fresh phylactery exposes only mana gathering and owns no stock, body, workers or mastery",origin.view(v).actions.length===1&&origin.view(v).actions[0].id==="draw"&&v.opening.mana===0&&v.opening.remains===0&&!v.opening.embodied&&!v.workshop);
 for(let i=0;i<30;i++)step(null);
 check("Unembodied time never grants resources or causes civilization collapse",v.opening.tick===30&&v.opening.mana===0&&v.opening.remains===0&&!v.workshop);
 step("animate");check("Premature animation cannot create a body or worker and still spends a cycle",!v.last.accepted&&v.opening.tick===31&&!v.workshop);
 v=origin.start();trace=[];
 for(const a of ["draw","recover","draw","embody"]){step(a);}
 check("Embodiment consumes actual gathered remains and mana without making another worker",v.opening.embodied&&v.opening.mana===0&&v.opening.remains===0&&!v.workshop&&v.opening.tick===4);
 const embodied=origin.save(v);check("Opening save replays paid history exactly",origin.save(origin.load(embodied))===embodied);
 const fake=JSON.parse(embodied);fake.journal=["embody"];check("Invalid opening journal cannot grant embodiment",reject(()=>origin.load(JSON.stringify(fake))));
 for(const a of ["recover","draw","draw","animate"])step(a);
 const s=v.workshop.state;
 check("First worker handoff keeps actual cycle, net stocks, IDs and zero mastery",s.tick===8&&s.workers.length===1&&s.workers[0].id===1&&s.workers[0].property==="none"&&s.nextId===2&&s.stats.births===1&&s.stats.manual===8&&s.inventory.mana===1&&s.inventory.remains===0&&s.mastery.length===0&&session.inspect(v.workshop).recoveryStatus==="protected");
 const first=origin.save(v);
 check("Origin session and its opening linkage round-trip",origin.save(origin.load(first))===first);
 const bad=JSON.parse(first);bad.journal=bad.journal.slice(0,-1);check("Cannot attach a founded session to an unfounded origin",reject(()=>origin.load(JSON.stringify(bad))));
 check("Delegation and retirement unavailable before actual discovery",!origin.preview(v,{kind:"delegate"}).accepted&&!origin.preview(v,{kind:"retire",id:1,property:"none",replacement:2}).accepted);
 step({kind:"gather",operator:1});for(let i=0;i<3;i++)step(null);
 check("Actual worker work reveals history and physical wear before delegation",v.discovered.includes("gather")&&!v.discovered.includes("birth")&&v.workshop.state.workers[0].thermal===1&&v.workshop.state.workers[0].integrity===25);
 step({kind:"birth",operator:1});step({kind:"delegate"});for(let i=0;i<4;i++)step(null);
 check("Successful worker reproduction enables delegation, followed by actual repeated births",["gather","birth","delegate","repeated"].every(k=>v.discovered.includes(k))&&v.workshop.state.stats.births>=3);
 check("Material and retirement disclosure follows real work not elapsed time",!v.discovered.includes("material")&&!origin.preview(v,{kind:"retire",id:1,property:"thermal",replacement:2}).accepted);
 const repeated=origin.save(v);
 // Independently stress unattended foundation and all-failure-free basic work.
 let idle=origin.load(first),valid=true;for(let i=0;i<1200;i++){idle=origin.advance(idle);valid&&=session.inspect(idle.workshop).recoveryStatus==="protected"&&idle.workshop.state.workers.length>0;}
 check("Unattended founded world preserves protected recovery across 1200 real cycles",valid&&!idle.discovered.length&&idle.workshop.state.mastery.length===0);
 let active=origin.load(repeated);valid=true;for(let i=0;i<1200;i++){active=origin.advance(active);valid&&=session.inspect(active.workshop).recoveryStatus==="protected"&&active.workshop.state.workers.length>0;}
 check("Delegated production keeps running without manual ticks or discovery grants",valid&&active.workshop.state.stats.births>100&&active.workshop.state.mastery.length===0&&!active.discovered.includes("material"));
 const go=i=>{if(origin.preview(v,i).accepted){step(i);return true;}return false;};
 for(let attempt=0;attempt<10&&!v.workshop.state.workers.some(w=>w.property==="runic");attempt++){
   step({kind:"policy",name:null,overrides:{}});for(let i=0;i<3;i++)go({kind:"reclaim"});
   for(let i=0;i<3;i++)go({kind:"lich"});
   const get=()=>v.workshop.state.workers;
   const donor=get().filter(w=>w.property==="none"&&w.integrity>22).sort((a,b)=>b.thermal+b.binding-a.thermal-a.binding)[0];
   if(!donor){step(null);continue;}
   for(let i=0;i<3;i++)go({kind:"gather",operator:donor.id});
   for(let i=0;i<2;i++){for(let n=0;n<10&&v.workshop.state.inventory.mana<4;n++)step(null);go({kind:"birth",operator:donor.id});}
   const spare=get().find(w=>w.id!==donor.id&&w.role==="idle");
   if(!go({kind:"retire",id:donor.id,property:"runic",replacement:spare?.id}))continue;
   for(let i=0;i<2;i++)go({kind:"lich"});
   const binder=get().filter(w=>w.integrity>12).sort((a,b)=>b.binding-a.binding)[0];
   if(!binder)continue;
   for(let i=binder.binding;i<2;i++){for(let n=0;n<10&&v.workshop.state.inventory.mana<4;n++)step(null);go({kind:"birth",operator:binder.id});}
   for(let n=0;n<10&&v.workshop.state.inventory.mana<4;n++)step(null);
   go({kind:"forge",operator:binder.id,property:"runic"});
 }
 check("Paid origin reaches actual hybrid cultivation, retirement and runic forging with architecture risk",["material","retirement","forging"].every(k=>v.discovered.includes(k))&&v.workshop.state.mastery.includes("forge:runic")&&v.workshop.state.workers.some(w=>w.property==="runic")&&Object.keys(v.workshop.state.reliability.attempts).length>0);
 let renew=false;
 for(let i=0;i<20&&!renew;i++){
   const w=v.workshop.state.workers.find(w=>w.property==="runic"&&w.integrity>3);
   if(!w)break;
   const intent={kind:"renew",operator:w.id,target:w.id,property:"runic",retain:"both",expose:false};
   if(go(intent)){for(let j=0;j<20&&v.workshop.state.recovery.transition;j++)step(null);renew=v.workshop.state.stats.renewed>0;}else step(null);
 }
 check("Legal origin can authorize and resolve an actual runic transition without forced outcomes",v.workshop.state.recovery.history.length>0&&v.workshop.state.recovery.authorizations>0&&session.inspect(v.workshop).recoveryStatus==="protected");
 check("Continuous origin advances precisely one cycle per accepted, blocked, idle or zero-time intent",allTicks);
 check("Late discovered game remains replayable from validated export",origin.save(origin.load(origin.save(v)))===origin.save(v));
 return {checks,passed:checks.filter(c=>c.pass).length,total:checks.length,trace,final:{tick:v.workshop.state.tick,discovered:v.discovered,mastery:v.workshop.state.mastery,renew,history:v.workshop.state.recovery.history},notes:["Default origin uses architecture-derived seeded probabilities. No outcome overrides. Unattended and delegated runs exercise 1200 cycles each. Visual discoveries are not economic mastery."]};
}
const report=originExperiment(origin,session);
console.log(JSON.stringify(report,null,2));if(report.passed!==report.total)process.exitCode=1;

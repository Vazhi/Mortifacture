import { createEngine } from './engine.mjs';
import { createRecoveryEngine } from './recovery.mjs';
import { lifecycleRequests, prepareLifecycle } from './lifecycle.mjs';
import { createObjectiveExperiment } from './objectives.mjs';
import { createScarcityExperiment } from './scarcity.mjs';
import { createSessionAPI } from './session.mjs';
export function contractExperiment(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment,createScarcityExperiment,createSessionAPI,prepareLifecycle){
 const x=createRecoveryEngine(createEngine),e=x.e,a=createSessionAPI(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment,createScarcityExperiment),checks=[],w={thermal:1/3,binding:1/3,runic:1/3};
 const assert=(name,pass)=>checks.push({name,pass:!!pass});
 const init=name=>x.enable(e.initial(name),123,w,{productive:true,deterministic:true}),copy=s=>JSON.parse(JSON.stringify(s));
 let s=init("expansion");s=x.routineBatch(s,[{op:"ambient",operator:2}]);s=x.routineBatch(s,[{op:"assign",id:2,role:"animate"}]);s=x.routineBatch(s,[{op:"animate",operator:2,mode:"conservative"}]);
 assert("Reassignment preserves previous thermal history and only actual binding work adds binding history",s.workers.find(v=>v.id===2).thermal===1&&s.workers.find(v=>v.id===2).binding===1);
 // Controlled invalid-command probes use explicit boundary fixtures, not legal-history evidence.
 const b=init("continuity");b.workers[1].thermal=3;b.workers[1].binding=2;b.mastery=["retire:runic"];
 const invalid={op:"retire",id:2,property:"runic",replacement:2};
 const n=x.routineBatch(b,[invalid,{op:"ambient",operator:2}]);
 assert("Failed replacement reservation rolls back completely and leaves donor available for legal work",n.stats.retired===0&&n.inventory.runic===b.inventory.runic&&n.workers.find(v=>v.id===2).thermal===4&&n.stats.ambient===1&&n.recovery.guarded===1);
 const term=init("continuity");term.workers[1].integrity=0;term.workers[1].thermal=3;const z=e.step(term,[{op:"retire",id:2,property:"thermal"},{op:"ambient",operator:2},{op:"reincarnate",operator:1,target:2,property:"none",retain:"both"}],null,{explicitOnly:true});
 assert("Already terminal forms cannot be harvested, assigned work or renewed",z.stats.retired===0&&z.stats.ambient===0&&z.stats.renewed===0&&z.stats.expired===1&&z.inventory.thermal===0);
 const role=init("expansion");role.workers[0].thermal=3;role.workers[0].role="convert";role.mastery=["retire:thermal"];const bad=x.routineBatch(role,[{op:"retire",id:1,property:"thermal",replacement:2}]);
 assert("Automatic replacement cannot inherit a role it is unable to execute",bad.stats.retired===0&&bad.inventory.thermal===0&&bad.recovery.guarded===1);
 const common=prepareLifecycle(x,123456789,w);const once=copy(common);const key="retire:thermal";let refused=false;try{x.demonstrate(once,{op:"retire",id:5,property:"thermal",replacement:8})}catch(err){refused=String(err).includes("Already mastered")}
 assert("An explicitly demonstrated pathway cannot award mastery a second time",refused&&once.mastery.filter(k=>k===key).length===1);
 // Use same mastered renewal operation through manual and automatic deterministic kernel paths.
 const d=copy(common);d.recovery.deterministic=true;d.reliability.attempts={};d.reliability.failures={};
 const worker=d.workers.find(v=>v.property==="runic"&&v.integrity>5),cmd={op:"reincarnate",operator:worker.id,target:worker.id,property:"runic",retain:"both"};
 const manual=e.step(d,[cmd],null,{explicitOnly:true}),automatic=x.routineBatch(d,[cmd]);
 assert("Equivalent legal manual and automatic mastered renewal produce identical forms, resources, experience and mastery",JSON.stringify(manual.workers)===JSON.stringify(automatic.workers)&&JSON.stringify(manual.inventory)===JSON.stringify(automatic.inventory)&&JSON.stringify(manual.mastery)===JSON.stringify(automatic.mastery)&&manual.stats.renewed===automatic.stats.renewed&&manual.stats.renewed===d.stats.renewed+1);
 let h=common,harvest=0,forge=0,valid=true;const start=h;
 for(let i=0;i<360;i++){const before=h;h=x.routineBatch(h,lifecycleRequests(h,e,{horizontal:true,kinds:["runic"],specialists:1,harvestAt:20,target:9}),true);for(const ev of h.events){if(ev.type==="retirement"&&ev.property==="runic"){const donor=before.workers.find(v=>v.id===ev.id);valid&&=donor.thermal>=h.config.thermalNeed&&donor.binding>=h.config.bindingNeed;harvest++;}if(ev.type==="forged"&&ev.property==="runic")forge++;}}
 assert("Hybrid automation completes both service histories and repeated retirement/forging without manual repetition",valid&&harvest>=2&&forge>=2&&h.stats.manual===start.stats.manual&&h.recovery.authorizations===start.recovery.authorizations&&!!x.witness(h));
 // Separate growth, regression and near-equilibrium outcomes; no debug grants.
 let dep=init("conservation");for(let i=0;i<90;i++)dep=x.routineBatch(dep,[]);
 let eq=a.start("conservation",123,w,{policy:"basic"}),tail=[];for(let i=0;i<180;i++){eq=a.dispatch(eq,{type:"tick"});if(i>=90)tail.push(eq.state.workers.length);}
 let growth=a.start("expansion",123,w,{policy:"conservative"});for(let i=0;i<12;i++)growth=a.dispatch(growth,{type:"tick"});
 assert("Regression, maintained workforce and autonomous growth are distinct measured outcomes",dep.workers.length<2&&dep.stats.births>0&&dep.stats.expired>dep.stats.births&&Math.min(...tail)>=7&&Math.max(...tail)<=10&&growth.state.workers.length>2&&growth.objective.completed!==null);
 let waiting=a.start("continuity",123,w,{lineage:1,policy:"horizontal"});for(let i=0;i<180;i++)waiting=a.dispatch(waiting,{type:"tick"});
 assert("Waiting under a basic persistent policy accumulates resources without discovering novel pathways",waiting.state.inventory.mana>8&&waiting.state.mastery.length===0&&waiting.objective.completed===null&&waiting.state.workers.length>=1);
 // Architecture mode snapshot persists through public save and replay.
 let arch=a.start("continuity",123,w,{lineage:1,mode:"architecture"});arch=a.dispatch(arch,{type:"tick",commands:[{op:"ambient",operator:2}]});const restored=a.load(a.save(arch));
 assert("Architecture mode and derived support replay across validated persistence",a.inspect(arch).reliability.mode==="architecture"&&JSON.stringify(a.inspect(arch).reliability)===JSON.stringify(a.inspect(restored).reliability)&&a.save(a.dispatch(arch,{type:"tick"}))===a.save(a.dispatch(restored,{type:"tick"})));
 return {checks,passed:checks.filter(c=>c.pass).length,total:checks.length,hybrid:{harvest,forge},growth:{regressionPopulation:dep.workers.length,regressionBirths:dep.stats.births,regressionLosses:dep.stats.expired,equilibriumMin:Math.min(...tail),equilibriumMax:Math.max(...tail),growthPopulation:growth.state.workers.length},notes:["Synthetic malformed-state probes are limited to boundary unit tests. Legal scenario, capability and objective paths are tested independently.","Finite equilibrium window is not indefinite sustainability. Architecture weights are provisional."]};
}
const report=contractExperiment(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment,createScarcityExperiment,createSessionAPI,prepareLifecycle);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;

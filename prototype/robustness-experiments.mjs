import { createEngine } from './engine.mjs';
import { createRecoveryEngine } from './recovery.mjs';
import { lifecycleRequests } from './lifecycle.mjs';
import { createObjectiveExperiment } from './objectives.mjs';
import { createScarcityExperiment } from './scarcity.mjs';
import { createSessionAPI } from './session.mjs';
export function robustnessExperiment(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment,createScarcityExperiment,createSessionAPI){
 const x=createRecoveryEngine(createEngine),e=x.e,a=createSessionAPI(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment,createScarcityExperiment),checks=[],w={thermal:.1,binding:.15,runic:.75};
 const check=(name,pass)=>checks.push({name,pass:!!pass}),copy=v=>JSON.parse(JSON.stringify(v)),reject=f=>{try{f();return false}catch{return true}},amb=operator=>({op:"ambient",operator});
 function oracle(s,exclude){
   const c=s.config,C=s.recovery.conservativeMana,excluded=new Set(exclude),memo=new Map();
   function visit(t,raw,mana,forms){
     const active=forms.filter(f=>f.i>0&&!excluded.has(f.id));if(!active.length)return false;
     if(raw>=1&&mana>=C)return true;
     const key=JSON.stringify([t,Math.min(raw,1),Math.min(mana,C),forms]);if(memo.has(key))return memo.get(key);
     for(let m=0;m<(1<<active.length);m++){
       const chosen=new Set(active.filter((_,i)=>m&(1<<i)).map(f=>f.id));
       const next=forms.map(f=>({id:f.id,z:Math.max(0,f.z-1),i:f.i-c.decay-Math.max(0,f.z-1)-(chosen.has(f.id)?c.wear:0)})).filter(f=>f.i>0);
       if(visit(t+1,raw+((t+1)%(c.remainsInterval??1)===0?c.remainsRate:0),mana+chosen.size*c.ambient+((t+1)%(c.manaInterval??1)===0?c.baselineMana:0),next)){memo.set(key,true);return true;}
     }memo.set(key,false);return false;
   }return visit(s.tick,s.inventory.remains,s.inventory.mana,s.workers.map(f=>({id:f.id,i:f.integrity,z:f.stress??0})));
 }
 function replay(s,p,exclude){
   const schedule=p.schedule??[...Array.from({length:p.wait},(_,i)=>i<(p.gather??0)?[amb(p.operator)]:[]),[p.command]];
   let n=s;for(const commands of schedule){if(commands.some(c=>exclude.includes(c.operator)))return false;n=e.step(n,commands,null,{automatic:true,explicitOnly:true,outcome:false});if(n.events.some(v=>v.type==="blocked"))return false;}
   return n.recovery.conservativeBirths===s.recovery.conservativeBirths+1&&!!x.witness(n,exclude);
 }
 let cases=0,certified=0,cooperative=0,mismatches=0,replayFailures=0;const examples=[];
 for(const ambient of [1,2])for(const wear of [0,1,2])for(const baselineMana of [0,1])for(const phase of [0,2])for(const remains of [0,1])for(const mana of [0,2,4])for(const i of [1,3,5])for(const j of [1,3,5])for(const stress of [0,2])for(const exclude of [[],[2]]){
   let s=x.enable(e.initial("continuity",{baselineMana,ambient,wear,remainsRate:1,remainsInterval:3,manaInterval:3}),123,w,{productive:true});
   s.tick=phase;s.inventory.remains=remains;s.inventory.mana=mana;s.workers[0].integrity=i;s.workers[1].integrity=j;s.workers[1].stress=stress;
   const p=x.witness(s,exclude),expected=oracle(s,exclude);cases++;certified+=!!p;cooperative+=!!p?.cooperative;
   if(!!p!==expected){mismatches++;if(examples.length<3)examples.push({ambient,wear,baselineMana,phase,remains,mana,i,j,stress,exclude,certificate:!!p,expected});}
   if(p&&!replay(s,p,exclude))replayFailures++;
 }
 check("Constructive certificates match independent exhaustive basic recovery oracle on bounded states",mismatches===0&&certified>0&&cooperative>0);
 check("Every oracle-certified schedule replays through real kernel with actual costs",replayFailures===0);
 const init=(name="continuity",opts={})=>a.start(name,123456789,w,{...(name==="continuity"?{lineage:1}:{}),...opts});
 const tick=(v,commands)=>a.dispatch(v,commands===undefined?{type:"tick"}:{type:"tick",commands});
 const cmd={op:"reincarnate",operator:1,target:1,property:"runic",retain:"both"};
 let v=init(),invalid=copy(v);invalid.state.workers=[];invalid.state.stats.expired=2;invalid.objective.trace[0].pop=0;
 check("Uncertified and collapsed imports without current exposure provenance are rejected",reject(()=>a.load(JSON.stringify(invalid)))&&reject(()=>a.dispatch(invalid,{type:"founder"})));
 let old=copy(v);old.schema=1;delete old.exposure;check("Certified legacy save migrates but uncertified legacy save does not",a.load(JSON.stringify(old)).schema===2&&reject(()=>a.load(JSON.stringify({...invalid,schema:1,exposure:undefined}))));
 const actions=[{type:"investigate",path:"retire:thermal"},{type:"policy",name:"renew"},{type:"selectLineage",lineage:2},{type:"manualAnimate"},{type:"tick",commands:[amb(1),amb(2)]},{type:"demonstrate",command:{op:"retire",id:3,property:"none",replacement:2}},{type:"authorize",command:cmd,expose:false},{type:"abort"},{type:"authorize",command:cmd,expose:false},{type:"resolve"}];
 let protectedCount=0,valid=true;for(const action of actions){v=a.dispatch(v,action);const saved=a.load(a.save(v));valid&&=a.inspect(v).recoveryStatus==="protected"&&a.save(saved)===a.save(v);protectedCount++;}
 check("Every protected public action in legal sequence preserves certification through import",valid&&protectedCount===actions.length);
 let z=a.start("continuity",123456789,{thermal:.8,binding:.1,runic:.1},{lineage:1,mode:"seeded"});
 z=a.dispatch(z,{type:"manualAnimate"});z=a.dispatch(z,{type:"demonstrate",command:{op:"retire",id:2,property:"none",replacement:3}});z=tick(z,[amb(3)]);while(z.state.tick<27)z=tick(z);
 const exposed={...cmd,target:3,property:"none"};z=a.dispatch(z,{type:"authorize",command:exposed,expose:true});
 let states=[a.inspect(z).recoveryStatus],traceOK=true;while(z.state.recovery.transition){z=a.dispatch(z,{type:"resolve"});states.push(a.inspect(z).recoveryStatus);traceOK&&=a.save(a.load(a.save(z)))===a.save(z);}
 const collapsed=a.inspect(z).recoveryStatus==="collapsed";z=a.dispatch(z,{type:"founder"});states.push(a.inspect(z).recoveryStatus);
 check("Legal exposed failure and refoundation have distinct states and clear exposure after recovery",traceOK&&collapsed&&states[0]==="exposed"&&states.at(-1)==="protected"&&z.exposure===null);
 const tampered=copy(z);tampered.state.workers=[];tampered.state.stats.expired+=1;tampered.objective.trace.at(-1).pop=0;check("Old exposure history cannot authorize a new uncertified import after recovery",reject(()=>a.load(JSON.stringify(tampered))));
 let u=copy(v);u.state.workers.forEach(q=>{q.integrity=1;q.stress=0;});u.state.inventory.remains=0;u.state.inventory.mana=0;
 u.state.recovery.history.push({path:"renew:none:none:both",started:u.state.tick,ended:u.state.tick,outcome:"unverified",reason:"constructed boundary",attempts:0,expose:true});u.state.recovery.authorizations++;u.exposure={authorization:u.state.recovery.authorizations};
 check("Uncertified surviving forms are not reported as collapsed; ordinary automation and new exposure are rejected",a.inspect(u).recoveryStatus==="uncertified"&&reject(()=>tick(u))&&reject(()=>a.dispatch(u,{type:"authorize",command:cmd,expose:true})));
 let n=0;while(a.inspect(u).recoveryStatus!=="protected"&&n++<40)u=a.dispatch(u,{type:"recover"});
 check("Explicit recovery from uncertified state uses actual supplies and clears episode",a.inspect(u).recoveryStatus==="protected"&&u.exposure===null);
 // Imported cooperative boundary: actual advertised source schedule; no exposure.
 let coop=init("expansion",{fixture:"constrained"});coop.state.inventory.remains=1;coop.state.inventory.mana=0;coop.state.workers.forEach(w=>w.integrity=5);
 coop=a.load(JSON.stringify(coop));const initialCoop=a.inspect(coop).recovery;
 const cBirth=coop.state.stats.births;for(let i=0;i<3;i++)coop=a.load(a.save(tick(coop,[])));
 check("Imported certified cooperative boundary remains protected through autonomous guarded recovery",initialCoop?.cooperative===true&&coop.state.stats.births>cBirth&&a.inspect(coop).recoveryStatus==="protected");
 // A real risky route exists although dependable basic recovery is unavailable.
 function conditional(seed){
   let v=a.start("conservation",seed,{thermal:.9,binding:0,runic:.1},{fixture:"constrained",mode:"seeded"});
   const s=v.state;s.inventory.remains=0;s.inventory.mana=3;s.inventory.material=2;s.workers.forEach(w=>w.integrity=3);
   v.objective.trace[0].material=2;s.recovery.authorizations=1;s.recovery.history=[{path:"renew:none:none:both",started:0,ended:0,outcome:"unverified",reason:"constructed post-exposure boundary",attempts:0,expose:true}];v.exposure={authorization:1};
   return a.load(JSON.stringify(v));
 }
 const yes=conditional(1),no=conditional(123456789),route={op:"reconstruct",operator:1},before=a.save(yes),assessment=a.inspect(yes).recoveryAssessment;
 check("Uncertified is not impossible: read-only assessment identifies conditional reconstruction",assessment.status==="uncertified"&&assessment.alternatives.some(r=>r.command.op==="reconstruct"&&!r.failureCertified&&r.cost.material===2)&&a.save(yes)===before&&reject(()=>a.dispatch(v,{type:"attemptRecovery",command:route})));
 const success=a.dispatch(yes,{type:"attemptRecovery",command:route}),failure=a.dispatch(no,{type:"attemptRecovery",command:route});
 check("Explicit conditional recovery resolves actual seeded success and failure without automatic exposure",a.inspect(success).recoveryStatus==="protected"&&success.exposure===null&&success.state.stats.reconstructed===1&&a.inspect(failure).recoveryStatus==="uncertified"&&failure.state.stats.reconstructed===0&&failure.state.inventory.material===0&&failure.state.reliability.failures.reconstruct===1&&failure.exposure.authorization===1);
 // Long mixed command/import audit over every public fixture and risk mode.
 let audited=0,publicValid=true;
 for(const name of ["expansion","conservation","continuity"])for(const fixture of ["baseline","constrained"])for(const mode of ["deterministic","seeded","architecture"]){
   let s=init(name,{fixture,mode});for(let i=0;i<120;i++){
     const ws=s.state.workers.slice().sort((a,b)=>b.integrity-a.integrity||a.id-b.id),operator=ws[0].id;
     const commands=i%4===0?[{op:"animate",operator,mode:"ambitious"},amb(operator)]:i%4===1?ws.map(w=>amb(w.id)):i%4===2?[{op:"reclaim"},{op:"animate",operator,mode:"conservative"}]:[{op:"convert",operator}];
     s=tick(s,commands);if(i%10===0)s=a.load(a.save(s));
     publicValid&&=a.inspect(s).recoveryStatus==="protected"&&s.exposure===null&&s.state.workers.length>0;audited++;
   }
 }
 check("All public fixtures and risk modes preserve certification through mixed requests and imports",publicValid&&audited===2160);
 return {checks,passed:checks.filter(c=>c.pass).length,total:checks.length,audited,conditional:{success:a.inspect(success).recoveryStatus,failure:a.inspect(failure).recoveryStatus,assessment},oracle:{cases,certified,cooperative,mismatches,replayFailures,examples},protectedCount,states,notes:["Oracle enumerates all dependable idle/gather/birth schedules in bounded two-worker abstraction, not every risky advanced path. Constructed boundary states are distinct from legal exposure traces.","Schema 2 tracks exposure episode; only certified schema-1 saves migrate. Import validates structural provenance, not cryptographic authenticity."]};
}
const report=robustnessExperiment(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment,createScarcityExperiment,createSessionAPI);
console.log(JSON.stringify(report,null,2));
if(report.passed!==report.total)process.exitCode=1;

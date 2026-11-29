import { createEngine } from './engine.mjs';
export function createRecoveryEngine(createEngine){
  const e=createEngine(),copy=x=>JSON.parse(JSON.stringify(x));
  const ops=new Set(["assign","ambient","convert","animate","reconstruct","forge","reincarnate","reclaim","retire"]);
  const risky=new Set(["convert","animate","reconstruct","forge","reincarnate"]);
  function enable(original,seed,weights,options={}){
    const s=e.enableReliability(original,seed,weights,{architecture:options.architecture===true}),c=s.config;
    const productive=options.productive===true,interval=c.remainsInterval??1,manaInterval=c.manaInterval??1;
    if(!Number.isInteger(interval)||interval<1||!Number.isInteger(manaInterval)||manaInterval<1||(!productive&&(interval!==1||manaInterval!==1)))throw Error("Unsupported remains extraction interval");
    // Proof is deliberately restricted to positive baseline inflows and these integer contracts.
    if(![c.integrity,c.decay,c.wear,c.technicalCap,c.baselineMana,c.remainsRate,c.bindMana].every(Number.isInteger)||c.decay<1||c.wear<0||c.baselineMana<(productive?0:1)||c.remainsRate<1||c.bindMana<1||c.technicalCap<2)throw Error("Unsupported recovery configuration");
    const cost=c.bindMana+1;
    if(productive){
      // Sufficient conservative cycle: gather all mana with a single form,
      // then reproduce at its last usable cycle. Restrict the proof to a
      // large technical-cap margin, not a new economic limit.
      if(!Number.isInteger(c.ambient)||c.ambient<1||c.integrity<=Math.max(interval,Math.ceil(cost/c.ambient))*c.decay+Math.ceil(cost/c.ambient)*c.wear+c.decay||c.technicalCap<3*c.integrity+3||s.workers.length>c.integrity+1||s.workers.some(w=>w.integrity>c.integrity))throw Error("Unsupported productive recovery configuration");
    }else{
      const wait=Math.max(Math.ceil(cost/c.baselineMana),Math.ceil(1/c.remainsRate));
      if(c.integrity<=wait*c.decay)throw Error("Fresh form cannot guarantee conservative reproduction");
    }
    s.recovery={productive,conservativeMana:cost,conservativeBirths:0,failureStress:2,maxStress:3,transition:null,history:[],authorizations:0,guarded:0};
    if(options.deterministic===true)s.recovery.deterministic=true;
    if(!witness(s))throw Error("No initial recovery witness");
    return s;
  }
  function witness(s,exclude=[]){
    const c=s.config,r=s.recovery;if(!r)return null;
    if(r.productive)return productiveWitness(s,exclude);
    const excluded=new Set(exclude);
    // Waiting is a real idle cycle: source outputs become available next cycle;
    // decay and temporary stress continue on every existing form.
    const age=(w,t)=>w.integrity-c.decay*t-Array.from({length:Math.min(t,w.stress??0)},(_,i)=>Math.max(0,(w.stress??0)-i-1)).reduce((a,b)=>a+b,0);
    const limit=Math.ceil(Math.max(0,...s.workers.map(w=>w.integrity))/c.decay);
    for(let wait=0;wait<limit;wait++){
      const living=s.workers.filter(w=>age(w,wait)>0);
      if(living.length>=c.technicalCap||s.inventory.mana+wait*c.baselineMana<r.conservativeMana||s.inventory.remains+wait*c.remainsRate<1)continue;
      const actor=living.filter(w=>!excluded.has(w.id)).sort((a,b)=>age(b,wait)-age(a,wait)||a.id-b.id)[0];
      if(actor)return {wait,operator:actor.id,remainingIntegrity:age(actor,wait),cost:{remains:1,mana:r.conservativeMana},command:{op:"animate",operator:actor.id,mode:"conservative"}};
    }
    return null;
  }
  function productiveWitness(s,exclude=[]){
    const c=s.config,r=s.recovery,excluded=new Set(exclude);
    // Sufficient certificate: one actor can gather and animate before expiry.
    // Productive controller admits at most one population birth and one renewal
    // per tick (including transitions). Every physical ID expires within integrity
    // ticks unless consumed sooner. Initial population <= integrity+1;
    // natural decay >=1, technical cap >=3*integrity+3.
    const age=(w,t)=>w.integrity-c.decay*t-Array.from({length:Math.min(t,w.stress??0)},(_,i)=>Math.max(0,(w.stress??0)-i-1)).reduce((a,b)=>a+b,0);
    for(let t=0;t<c.integrity;t++){
      const g=Math.max(0,Math.ceil((r.conservativeMana-s.inventory.mana-(Math.floor((s.tick+t)/(c.manaInterval??1))-Math.floor(s.tick/(c.manaInterval??1)))*c.baselineMana)/c.ambient));
      if(g>t||s.inventory.remains+(Math.floor((s.tick+t)/(c.remainsInterval??1))-Math.floor(s.tick/(c.remainsInterval??1)))*c.remainsRate<1)continue;
      const alive=s.workers.filter(w=>age(w,t)>0);
      if(alive.length>=c.technicalCap)continue;
      for(const w of alive.filter(w=>!excluded.has(w.id)).sort((a,b)=>age(b,t)-age(a,t)||a.id-b.id)){
        if(age(w,t)-g*c.wear<=0)continue;
        return {wait:t,operator:w.id,remainingIntegrity:age(w,t)-g*c.wear,cost:{remains:1,mana:r.conservativeMana},gather:g,command:{op:"animate",operator:w.id,mode:"conservative"},first:t===0?{op:"animate",operator:w.id,mode:"conservative"}:g>0?{op:"ambient",operator:w.id}:null};
      }
    }
    // If one actor cannot gather enough before expiry, certify a cooperative
    // dependable schedule. The birth actor must survive; other actors may
    // contribute their final usable cycle. Greedy early gathering maximizes
    // each helper's total services because every cycle has nonnegative decay.
    for(let t=1;t<c.integrity;t++){
      const need=Math.max(0,Math.ceil((r.conservativeMana-s.inventory.mana-(Math.floor((s.tick+t)/(c.manaInterval??1))-Math.floor(s.tick/(c.manaInterval??1)))*c.baselineMana)/c.ambient));
      if(!need||s.inventory.remains+(Math.floor((s.tick+t)/(c.remainsInterval??1))-Math.floor(s.tick/(c.remainsInterval??1)))*c.remainsRate<1)continue;
      const alive=s.workers.filter(w=>age(w,t)>0);
      if(alive.length>=c.technicalCap)continue;
      for(const actor of alive.filter(w=>!excluded.has(w.id)).sort((a,b)=>age(b,t)-age(a,t)||a.id-b.id)){
        let left=need;const schedule=Array.from({length:t},()=>[]);let own=0;
        for(const w of s.workers.filter(w=>!excluded.has(w.id)).sort((a,b)=>(a.id===actor.id)-(b.id===actor.id)||a.id-b.id)){
          let g=0;const limit=w.id===actor.id?(c.wear?Math.max(0,Math.floor((age(w,t)-1)/c.wear)):t):t;
          for(let j=0;j<t&&left>0&&g<limit;j++){
            if(age(w,j)-g*c.wear<=0)break;
            schedule[j].push({op:"ambient",operator:w.id});g++;left--;
          }
          if(w.id===actor.id)own=g;
        }
        if(left===0){
          const command={op:"animate",operator:actor.id,mode:"conservative"};
          return {wait:t,operator:actor.id,remainingIntegrity:age(actor,t)-own*c.wear,cost:{remains:1,mana:r.conservativeMana},gather:need,command,first:schedule[0][0]??null,firstBatch:schedule[0],schedule:[...schedule,[command]],cooperative:true};
        }
      }
    }
    return null;
  }
  function raw(s,commands=[],outcome){
    return e.step(s,commands,null,{explicitOnly:true,automatic:true,outcome});
  }
  function branches(s,commands,exclude=[]){
    // At most one stochastic operation per wrapper tick. Success and failure exhaust its outcomes.
    const a=raw(s,commands,true),b=raw(s,commands,false);
    return {safe:!!witness(a,exclude)&&!!witness(b,exclude),success:a,failure:b};
  }
  function validRoutine(s,cmd){
    if(!cmd||!ops.has(cmd.op)||cmd.demonstration||cmd.op==="animate"&&cmd.operator===undefined)return false;
    if(cmd.op==="forge"&&!s.mastery.includes("forge:"+cmd.property))return false;
    if(cmd.op==="reincarnate"){
      const t=s.workers.find(w=>w.id===(cmd.target??cmd.id));
      if(!t||!s.mastery.includes("renew:"+t.property+":"+(cmd.property??"none")+":"+(cmd.retain??"both")))return false;
    }
    return true;
  }
  function fallback(s,exclude=[]){
    if(witness(raw(s,[],false),exclude))return [];
    const w=witness(s,exclude);
    if(s.recovery.productive&&w?.firstBatch)return w.firstBatch;
    if(s.recovery.productive&&w?.first)return [w.first];
    if(w?.wait===0)return [w.command];
    return []; // if no witness, this is explicitly unverified, not a protected state
  }
  function routine(s,cmd=null,forcedOutcome){
    if(s.recovery.transition)throw Error("Active transition");
    if(!witness(s))throw Error("Unverified recovery: routine operation not admitted");
    let chosen=cmd&&validRoutine(s,cmd)?[cmd]:[];
    const test=branches(s,chosen);
    const rejected=!!cmd&&(!chosen.length||!test.safe||test.success.events.some(x=>x.type==="blocked"));
    if(!test.safe||rejected)chosen=fallback(s);
    const n=raw(s,chosen,forcedOutcome);
    if(rejected){n.recovery.guarded++;n.events.push({type:"recovery-guard",requested:cmd.op});}
    if(!witness(n))throw Error("Recovery invariant violated");
    return n;
  }
  function planBatch(s,requests=[]){
    if(s.recovery.transition)throw Error("Active transition");
    if(!witness(s))throw Error("Unverified recovery: routine operation not admitted");
    let chosen=[],decisions=[],riskCount=0,birthCount=0;
    for(const cmd of requests){
      const risk=risky.has(cmd.op)&&!(cmd.op==="animate"&&cmd.mode==="conservative");
      const birth=["animate","reconstruct","forge"].includes(cmd.op);
      let reason=null;
      if(!validRoutine(s,cmd))reason="Unavailable operation or missing pathway mastery";
      else if(risk&&riskCount)reason="Only one risky operation per cycle";
      else if(s.recovery.productive&&birth&&birthCount)reason="Only one population birth per cycle";
      else{
        const q=branches(s,[...chosen,cmd]);
        const blocked=[...q.success.events,...q.failure.events].find(x=>x.type==="blocked");
        if(blocked)reason=blocked.reason;
        else if(!q.safe)reason="Recovery certificate would be lost";
      }
      decisions.push({command:copy(cmd),accepted:reason===null,reason});
      if(reason!==null)continue;
      chosen.push(cmd);if(risk)riskCount++;if(birth)birthCount++;
    }
    if(!chosen.length&&!branches(s,[]).safe)chosen=fallback(s);
    return {chosen,decisions,rejected:decisions.filter(d=>!d.accepted).length};
  }
  function routineBatch(s,requests=[],forcedOutcome){
    const {chosen,decisions,rejected}=planBatch(s,requests);
    const n=raw(s,chosen,forcedOutcome);
    n.recovery.guarded+=rejected;
    if(rejected)n.events.push({type:"batch-guard",rejected,accepted:chosen.length});
    if(!witness(n))throw Error("Recovery invariant violated");
    return n;
  }
  function describe(s,cmd,kind="routine",prefix=[]){
    if(kind==="routine"){
      const p=planBatch(s,[...prefix,cmd]),decision=p.decisions.at(-1);
      if(!decision.accepted)return decision;
    }else if(kind==="demonstrate"){
      if(s.recovery.transition||!witness(s))return {accepted:false,reason:"Protected demonstration unavailable"};
      if(!["retire","forge"].includes(cmd.op))return {accepted:false,reason:"Not a demonstration operation"};
      if(s.mastery.includes(cmd.op+":"+cmd.property))return {accepted:false,reason:"Already mastered"};
      if(cmd.op==="forge"&&!s.mastery.includes("retire:"+cmd.property))return {accepted:false,reason:"Demonstrate corresponding retirement first"};
    }else throw Error("Unknown preview kind");
    const request=kind==="demonstrate"?{...cmd,demonstration:true}:cmd;
    const admitted=kind==="routine"?planBatch(s,[...prefix,cmd]).chosen:[request];
    const q=branches(s,admitted),blocked=[...q.success.events,...q.failure.events].find(v=>v.type==="blocked");
    if(blocked||!q.safe)return {accepted:false,reason:blocked?.reason??"Recovery certificate would be lost"};
    const paid=q.success.recovery.flow.spent,produced=q.success.recovery.flow.produced;
    const actor=s.workers.find(w=>w.id===cmd.operator);
    return {accepted:true,reason:null,probability:risky.has(cmd.op)&&!(cmd.op==="animate"&&cmd.mode==="conservative")?e.reliability(s,cmd.op,actor):1,paid,produced,successEvents:q.success.events,failureEvents:q.failure.events};
  }
  // Explicit one-operation lifecycle demonstrations under the protected guard.
  // Retirement is deterministic; forging still uses the same reliability trial.
  // Unlike routine requests, these are direct player interventions.
  function demonstrate(s,cmd,forcedOutcome){
    if(s.recovery.transition||!witness(s))throw Error("Protected demonstration unavailable");
    if(!["retire","forge"].includes(cmd.op)||!["thermal","binding","runic",...(cmd.op==="retire"?["none"]:[])].includes(cmd.property))throw Error("Unsupported demonstration");
    const key=cmd.op+":"+cmd.property;
    if(s.mastery.includes(key))throw Error("Already mastered");
    if(cmd.op==="forge"&&!s.mastery.includes("retire:"+cmd.property))throw Error("Demonstrate corresponding retirement first");
    const request={...cmd,demonstration:true},q=branches(s,[request]);
    if(!q.safe||q.success.events.some(e=>e.type==="blocked")||q.failure.events.some(e=>e.type==="blocked"))throw Error("Invalid or unsafe demonstration");
    const n=raw(s,[request],forcedOutcome);
    n.stats.manual++;
    if(!witness(n))throw Error("Demonstration lost witness");
    return n;
  }
  function preview(s,cmd){
    if(s.recovery.transition)throw Error("Active transition");
    // One minimal developmental transition: demonstrate a new runic renewal path.
    if(cmd.op!=="reincarnate")throw Error("Unsupported transition");
    const actor=s.workers.find(w=>w.id===cmd.operator),target=s.workers.find(w=>w.id===cmd.target);
    if(!actor||!target||actor.property!=="runic"||!["none","thermal","binding","runic"].includes(cmd.property)||!["none","thermal","binding","both"].includes(cmd.retain))throw Error("Invalid participants or path");
    const ready=w=>(w.stress??0)===0&&w.integrity>s.config.decay+Math.max(0,s.recovery.failureStress-1);
    if(!ready(actor)||!ready(target))throw Error("Unstable or insufficient participant integrity");
    const path="renew:"+target.property+":"+cmd.property+":"+cmd.retain;
    if(s.mastery.includes(path))throw Error("Already mastered; use routine execution");
    const ids=[...new Set([actor.id,target.id])];
    const cost={material:s.config.renewMaterial,mana:s.config.renewMana};
    if(cmd.property!=="none"&&cmd.property!==target.property)cost[cmd.property]=1;
    if(!Object.entries(cost).every(([k,v])=>s.inventory[k]>=v))throw Error("Insufficient transition inputs");
    const first=branches(s,[{...cmd,demonstration:true}],ids);
    return {ids,path,cost,probability:e.reliability(s,"reincarnate",actor),protectedFirstAttempt:first.safe,displaced:s.workers.filter(w=>ids.includes(w.id)).map(w=>({id:w.id,role:w.role,property:w.property,integrity:w.integrity})),recovery:witness(s,ids)};
  }
  function authorize(s,cmd,expose=false){
    const p=preview(s,cmd);
    if(!p.recovery&&!expose)throw Error("Last recovery route exposed; explicit authorization required");
    const n=copy(s);
    n.recovery.authorizations++;
    n.recovery.transition={command:{...cmd,demonstration:true},ids:p.ids,path:p.path,expose,started:s.tick,attempts:0};
    return n;
  }
  function resolve(s,outcome,reason){
    const t=s.recovery.transition;
    s.recovery.history.push({path:t.path,started:t.started,ended:s.tick,outcome,reason,attempts:t.attempts,expose:t.expose});
    s.recovery.transition=null;
    s.events.push({type:"transition-resolved",outcome,reason});
    return s;
  }
  function transitionStep(s,forcedOutcome,production=null){
    const t=s.recovery.transition;if(!t)throw Error("No active transition");
    const remaining=t.ids.filter(id=>s.workers.some(w=>w.id===id));
    if(remaining.length!==t.ids.length)return resolve(copy(s),s.workers.length?(witness(s)?"stagnation":"unverified"):"collapse","participant lost");
    const guard=!t.expose;
    let background=fallback(s,t.ids);
    // Uncommitted workers can keep producing while the experiment is active.
    if(production){
      const actor=production.operator??production.id;
      const valid=(production.op==="ambient"||production.op==="animate"&&production.mode==="conservative")&&!t.ids.includes(actor)&&s.workers.some(w=>w.id===actor);
      if(!valid)throw Error("Background work must be dependable and uncommitted");
      const candidate=raw(s,[production],false);
      if(!candidate.events.some(x=>x.type==="blocked")&&(!guard||witness(candidate,t.ids)))background=[production];
    }
    const participants=s.workers.filter(w=>t.ids.includes(w.id));
    // A failed transformation must stabilize before another attempt. This is
    // the actual transient stress state, not an independent challenge timer.
    if(participants.some(w=>(w.stress??0)>0)){
      const n=raw(s,background,forcedOutcome);
      if(guard&&!witness(n,t.ids))throw Error("Protected cooldown lost witness");
      if(!n.workers.length)return resolve(n,"collapse","no autonomous operators remain after stabilization");
      if(!t.ids.every(id=>n.workers.some(w=>w.id===id)))return resolve(n,witness(n)?"stagnation":"unverified","participant expired during stabilization");
      if(n.workers.filter(w=>t.ids.includes(w.id)).every(w=>(w.stress??0)===0)&&n.workers.some(w=>t.ids.includes(w.id)&&w.integrity<=n.config.decay+Math.max(0,n.recovery.failureStress-1)))return resolve(n,witness(n)?"stagnation":"unverified","insufficient integrity for another attempt");
      return n;
    }
    // Recovery and experiment use different operators; inputs compete in actual command order.
    const cmd=t.command,commands=[...background,cmd];
    const test=branches(s,commands,t.ids);
    // For a protected transition, keep an uncommitted witness through either outcome.
    if(guard&&!test.safe){
      const n=raw(s,background,forcedOutcome);
      n.recovery.guarded++;
      if(!witness(n,t.ids))throw Error("Protected transition lost witness");
      return resolve(n,"stagnation","commitment would consume protected recovery");
    }
    const n=raw(s,commands,forcedOutcome);
    const success=n.events.some(x=>x.type==="reincarnation"&&x.old===cmd.target);
    const failed=n.events.some(x=>x.type==="operation-failed"&&x.op==="reincarnate");
    if(success||failed)n.recovery.transition.attempts++;
    if(!n.workers.length)return resolve(n,"collapse","no autonomous operators remain");
    if(success)return resolve(n,witness(n)?"advancement":"unverified","renewal demonstrated");
    if(!t.ids.every(id=>n.workers.some(w=>w.id===id)))return resolve(n,witness(n)?"stagnation":"unverified","participant lost");
    if(n.events.some(x=>x.type==="blocked"&&x.action==="reincarnate"))return resolve(n,witness(n)?"stagnation":"unverified","inputs or participant unavailable");
    return n;
  }
  // Read-only one-step recovery probe, not an exhaustive advanced-strategy solver.
  function assess(s,exclude=[]){
    const certificate=witness(s,exclude);
    if(certificate)return {status:"certified",certificate,alternatives:[]};
    if(!s.workers.length)return {status:"collapsed",certificate:null,alternatives:[]};
    const blocked=new Set(exclude),actors=s.workers.filter(w=>!blocked.has(w.id)),requests=[];
    for(const w of actors){
      requests.push({op:"animate",operator:w.id,mode:"ambitious"});
      if(w.property==="thermal")requests.push({op:"convert",operator:w.id});
      if(w.property==="binding")requests.push({op:"reconstruct",operator:w.id});
      if(w.binding>=s.config.bindingNeed)for(const property of ["thermal","binding","runic"])requests.push({op:"forge",operator:w.id,property});
      if(w.property==="runic")for(const t of actors)for(const property of ["none","thermal","binding","runic"])requests.push({op:"reincarnate",operator:w.id,target:t.id,property,retain:"both"});
    }
    const alternatives=[];
    for(const command of requests){
      if(!validRoutine(s,command))continue;
      const q=branches(s,[command],exclude);
      if(q.success.events.some(v=>v.type==="blocked")||q.failure.events.some(v=>v.type==="blocked"))continue;
      if(!witness(q.success,exclude))continue;
      const operator=s.workers.find(w=>w.id===command.operator);
      alternatives.push({command,probability:e.reliability(s,command.op,operator),failureCertified:!!witness(q.failure,exclude),cost:q.success.recovery.flow.spent});
    }
    return {status:"uncertified",certificate:null,alternatives};
  }
  function attemptRecovery(s,command){
    if(s.recovery.transition||witness(s)||!s.workers.length)throw Error("Explicit conditional recovery unavailable");
    const route=assess(s).alternatives.find(r=>Object.keys(r.command).length===Object.keys(command).length&&Object.entries(r.command).every(([k,v])=>command[k]===v));
    if(!route)throw Error("No verified conditional recovery route for request");
    const n=raw(s,[command]);n.stats.manual++;
    n.events.push({type:"explicit-recovery-attempt",command,certified:!!witness(n)});
    return n;
  }
  function abort(s){
    if(!s.recovery.transition)throw Error("No active transition");
    const n=copy(s);n.events=[];
    return resolve(n,n.workers.length?(witness(n)?"stagnation":"unverified"):"collapse","player aborted");
  }
  return {e,enable,witness,routine,routineBatch,demonstrate,preview,authorize,transitionStep,abort,assess,attemptRecovery,planBatch,describe};
}

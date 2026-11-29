import { createEngine } from './engine.mjs';
export function createRecoveryEngine(createEngine){
  const e=createEngine(),copy=x=>JSON.parse(JSON.stringify(x));
  const ops=new Set(["assign","ambient","convert","animate","reconstruct","forge","reincarnate","reclaim"]);
  const risky=new Set(["convert","animate","reconstruct","forge","reincarnate"]);
  function enable(original,seed,weights){
    const s=e.enableReliability(original,seed,weights),c=s.config;
    // Proof is deliberately restricted to positive baseline inflows and these integer contracts.
    if(![c.integrity,c.decay,c.wear,c.technicalCap,c.baselineMana,c.remainsRate,c.bindMana].every(Number.isInteger)||c.decay<1||c.wear<0||c.baselineMana<1||c.remainsRate<1||c.bindMana<1||c.technicalCap<2)throw Error("Unsupported recovery configuration");
    const cost=c.bindMana+1,wait=Math.max(Math.ceil(cost/c.baselineMana),Math.ceil(1/c.remainsRate));
    if(c.integrity<=wait*c.decay)throw Error("Fresh form cannot guarantee conservative reproduction");
    s.recovery={conservativeMana:cost,conservativeBirths:0,failureStress:2,maxStress:3,transition:null,history:[],authorizations:0,guarded:0};
    if(!witness(s))throw Error("No initial recovery witness");
    return s;
  }
  function witness(s,exclude=[]){
    const c=s.config,r=s.recovery;if(!r)return null;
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
  function abort(s){
    if(!s.recovery.transition)throw Error("No active transition");
    const n=copy(s);n.events=[];
    return resolve(n,n.workers.length?(witness(n)?"stagnation":"unverified"):"collapse","player aborted");
  }
  return {e,enable,witness,routine,preview,authorize,transitionStep,abort};
}

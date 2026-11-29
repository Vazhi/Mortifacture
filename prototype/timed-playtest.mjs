import {createTimedKernel} from './timed-core.mjs';
export function createTimedPlaytest(createTimedKernel,{mode="architecture",seed=123456789,technicalCap=256}={}){
  // Scoped D-R opening: robust branch certificate over current deterministic
  // and seeded jobs; no authorized exposure or campaign transition controller.
  const k=createTimedKernel({mode,seed,technicalCap}),cfg=k.config,copy=x=>JSON.parse(JSON.stringify(x));
  const demand=(v,m)=>{if(!v)throw Error(m)},nat=n=>Number.isSafeInteger(n)&&n>=0;
  const exact=(v,ks)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===ks.length&&ks.every(x=>Object.hasOwn(v,x));
  const tasks=["ambient","animate","reclaim","convert","reconstruct"],props=["none","thermal","binding","runic"];
  const taskCapable=(w,t)=>tasks.includes(t)&&(t!=="convert"||w.property==="thermal")&&(t!=="reconstruct"||w.property==="binding");
  const busy=(s,id)=>s.jobs.some(j=>j.participants.includes(id));
  const cmd=(op,actor)=>({op,actor});
  // One-actor sufficient witness after all committed jobs settle. It may
  // gather twice, wait for actual source output/space, and pay for a birth.
  // Branch enumeration makes the certificate contingent on observed outcomes,
  // not on the hidden PRNG. No lich assistance or speculative output.
  function witnessIdle(s){
    if(s.stage!=="founded")return {preFoundation:true};
    if(!s.workers.length||s.workers.length>=cfg.technicalCap)return null;
    const sourceTime=n=>n<=0?s.nowMs:s.nextSourceMs+(n-1)*cfg.sourcePeriod;
    let best=null;
    for(const w of s.workers)for(let g=0;g<=Math.ceil(cfg.conservativeMana/cfg.ambient);g++){
      const periods=Math.max(0,Math.ceil((1-s.inventory.remains)/cfg.remainsRate),Math.ceil((cfg.conservativeMana-s.inventory.mana-g*cfg.ambient)/cfg.manaRate));
      const space=s.workers.length>=cfg.technicalCap-1?Math.min(...s.workers.filter(x=>x.id!==w.id).map(x=>k.expiry(s,x))):s.nowMs;
      const birthAt=Math.max(s.nowMs+g*k.durations.ambient,sourceTime(periods),space),due=birthAt+k.durations.animate;
      if(!Number.isFinite(due)||w.integrity<=k.loss(s,w,due)+g*cfg.wear)continue;
      const schedule=Array.from({length:g},(_,i)=>({at:s.nowMs+i*k.durations.ambient,command:cmd("ambient",w.id)}));
      schedule.push({at:birthAt,command:cmd("animate",w.id)});
      const candidate={actor:w.id,due,schedule};
      if(!best||due<best.due||due===best.due&&g<best.schedule.length-1||due===best.due&&g===best.schedule.length-1&&w.id<best.actor)best=candidate;
    }
    return best;
  }
  function certificate(s){
    if(s.stage!=="founded"&&!s.jobs.some(j=>j.birthSlots))return {branches:1,witnesses:[{preFoundation:true}]};
    const branches=k.forecast(s),witnesses=branches.map(witnessIdle);
    return witnesses.every(Boolean)?{branches:branches.length,witnesses}:null;
  }
  function base(){return {core:k.start(),roles:{},learned:[],discovered:["draw"],target:6,journal:[],provenance:{},cursor:0,guardStarts:0,manualStarts:0,autoStarts:0,notice:null};}
  const add=(a,x)=>{if(!a.includes(x))a.push(x);};
  function discover(v){
    const s=v.core;if(s.drawn)add(v.discovered,"recover");
    if(s.stage!=="phylactery"||s.inventory.remains>0)add(v.discovered,"embody");
    if(s.stage!=="phylactery")add(v.discovered,"animate");
    if(s.stage==="founded"){
      add(v.discovered,"ambient");add(v.discovered,"worker-animate");
      if(s.workers.some(w=>w.thermal>=cfg.thermalNeed||w.binding>=cfg.bindingNeed)){add(v.discovered,"reclaim");add(v.discovered,"retire");}
      if(props.slice(1).some(p=>s.mastery.includes("retire:"+p)))add(v.discovered,"forge");
      if(s.workers.some(w=>w.property==="thermal"))add(v.discovered,"convert");
      if(s.workers.some(w=>w.property==="binding"))add(v.discovered,"reconstruct");
      if(s.workers.some(w=>w.property==="runic"))add(v.discovered,"renew");
    }
  }
  function observe(v){
    const s=v.core;
    for(const e of s.events.slice(v.cursor)){
      if(e.type==="completed"||e.type==="failed"||e.type==="interrupted"){
        const p=v.provenance[e.jobId];
        if(e.type==="completed"&&p?.kind==="manual"&&typeof p.command.actor==="number"&&tasks.includes(p.command.op))add(v.learned,p.command.op);
        if(p?.kind==="manual")v.notice={at:e.at,text:e.type==="completed"?"Completed "+p.command.op:e.type==="failed"?"Trial failed; paid inputs lost, temporary deterioration applied.":"Operation interrupted."};
        delete v.provenance[e.jobId];
      }
      if(e.type==="renewed"){const t=v.roles[e.old];delete v.roles[e.old];const w=s.workers.find(x=>x.id===e.id);if(t&&w&&taskCapable(w,t))v.roles[e.id]=t;}
    }
    v.cursor=s.events.length;
    for(const id of Object.keys(v.roles))if(!s.workers.some(w=>w.id===Number(id)))delete v.roles[id];
    discover(v);
  }
  function canStart(v,c){
    const p=k.preview(v.core,c);if(!p.accepted)return p;
    const next=k.submit(v.core,c);
    if(!certificate(next))return {accepted:false,reason:"Protected recovery would be lost. Preserve another viable worker or allow recovery."};
    return {accepted:true,job:p.job,next};
  }
  function begin(v,c,kind){
    const p=canStart(v,c);if(!p.accepted)return p;
    v.core=p.next;v.core.events.at(-1).origin=kind;v.provenance[p.job.id]={kind,command:copy(c)};
    if(kind==="manual"){v.manualStarts++;v.notice={at:v.core.nowMs,text:"Started "+c.op};}
    else if(kind==="guard"){v.guardStarts++;v.notice={at:v.core.nowMs,text:"Recovery safeguard: "+c.op+" preserves the workforce."};}
    else v.autoStarts++;
    observe(v);return {accepted:true,job:p.job};
  }
  // When no operation is pending, preserve the certificate across the next
  // real event. If waiting would lose it, wake at the witness's first start.
  // Committed jobs already have a certificate for every outcome at settlement.
  function guardWake(v){
    const s=v.core;if(s.stage!=="founded"||s.jobs.length)return Infinity;
    const w=witnessIdle(s);demand(w,"Protected state has no recovery witness");
    const next=k.nextEvent(s);
    if(Number.isFinite(next)&&witnessIdle(k.advanceTo(s,next)))return Infinity;
    return w.schedule[0].at;
  }
  function settle(v){
    observe(v);
    if(v.core.stage==="founded"){
      const wake=guardWake(v);
      if(wake<=v.core.nowMs){
        const w=witnessIdle(v.core),p=begin(v,w.schedule[0].command,"guard");
        demand(p.accepted,"Guard could not execute certificate: "+p.reason);
      }
      for(const id of Object.keys(v.roles).map(Number).sort((a,b)=>a-b)){
        const s=v.core,w=s.workers.find(x=>x.id===id),task=v.roles[id];
        if(!w||busy(s,id)||!v.learned.includes(task)||!taskCapable(w,task))continue;
        if(["animate","reconstruct"].includes(task)&&s.workers.length+s.jobs.reduce((n,j)=>n+j.birthSlots,0)>=v.target)continue;
        begin(v,cmd(task,id),"auto");
      }
      demand(certificate(v.core),"Recovery certificate lost after settlement");
    }
    return v;
  }
  function advanceMutable(v,target){
    demand(nat(target)&&target>=v.core.nowMs&&target<=1e12,"Invalid time");
    let steps=0;
    while(v.core.nowMs<target){
      demand(++steps<=100000,"Event advancement limit");
      const wake=guardWake(v),event=k.nextEvent(v.core),next=Math.min(target,wake,event);
      if(next===v.core.nowMs){settle(v);demand(guardWake(v)>v.core.nowMs,"Nonadvancing guard");continue;}
      v.core=k.advanceTo(v.core,next);observe(v);
      if(next===wake||next===event)settle(v);
    }
    demand(certificate(v.core),"Recovery certificate lost during advance");
    return v;
  }
  function select(v,property,task,delta){
    const s=v.core,group=s.workers.filter(w=>w.property===property&&taskCapable(w,task));
    if(delta===-1)return group.filter(w=>v.roles[w.id]===task).sort((a,b)=>Number(busy(s,b.id))-Number(busy(s,a.id))||b.id-a.id)[0];
    const hist=task==="ambient"||task==="convert"?"thermal":task==="animate"||task==="reconstruct"?"binding":null;
    return group.filter(w=>!v.roles[w.id]).sort((a,b)=>Number(busy(s,a.id))-Number(busy(s,b.id))||(hist?b[hist]-a[hist]:0)||b.integrity-a.integrity||a.id-b.id)[0];
  }
  function dispatchMutable(v,r){
    demand(r&&typeof r.type==="string","Invalid request");
    if(r.type==="work"){
      demand(exact(r,["type","command"]),"Malformed work");
      const c=r.command;
      // Future explicit exposure and transition retry/abort controller are not
      // exposed in this five-minute candidate. Renewal is a protected trial.
      demand(typeof c?.actor==="number"||c?.actor==="lich","Invalid actor");
      if(typeof c.actor==="number")demand(!v.roles[c.actor],"Release worker from repeat assignment first");
      if(c.op==="retire")demand(!v.roles[c.target]&&(c.replacement===null||!v.roles[c.replacement]),"Release donor/replacement assignment first");
      if(c.op==="renew")demand(!v.roles[c.target],"Release target assignment first");
      const p=begin(v,c,"manual");demand(p.accepted,p.reason);
    }else if(r.type==="allocate"){
      demand(exact(r,["type","property","task","delta"])&&props.includes(r.property)&&tasks.includes(r.task)&&[-1,1].includes(r.delta),"Malformed allocation");
      demand(v.learned.includes(r.task),"Demonstrate this worker task manually first");
      const w=select(v,r.property,r.task,r.delta);demand(w,"No suitable worker");
      if(r.delta===1)v.roles[w.id]=r.task;else delete v.roles[w.id];
    }else if(r.type==="target"){
      demand(exact(r,["type","count"])&&nat(r.count)&&r.count>=1&&r.count<technicalCap,"Invalid population target");v.target=r.count;
    }else throw Error("Unknown request");
    settle(v);return v;
  }
  function start(){return settle(base());}
  function advanceTo(v,target){return advanceMutable(copy(v),target);}
  function submit(original,r){
    const v=copy(original);dispatchMutable(v,r);
    demand(v.journal.length<20000,"Journal limit");v.journal.push({at:v.core.nowMs,request:copy(r)});return v;
  }
  function preview(v,c){
    if(typeof c.actor==="number"&&v.roles[c.actor])return {accepted:false,reason:"Release repeat assignment first"};
    if(c.op==="retire"&&(v.roles[c.target]||c.replacement!==null&&v.roles[c.replacement]))return {accepted:false,reason:"Release donor/replacement assignment first"};
    if(c.op==="renew"&&v.roles[c.target])return {accepted:false,reason:"Release target assignment first"};
    const p=canStart(v,c);if(!p.accepted)return p;
    const {next,...visible}=p;return visible;
  }
  function save(v){return JSON.stringify({schema:"awakening-timed-playtest-1",mode,seed,technicalCap,at:v.core.nowMs,journal:v.journal});}
  function load(text){
    demand(typeof text==="string"&&text.length<=5000000,"Invalid save size");
    const d=JSON.parse(text);
    demand(exact(d,["schema","mode","seed","technicalCap","at","journal"])&&d.schema==="awakening-timed-playtest-1"&&d.mode===mode&&d.seed===seed&&d.technicalCap===technicalCap&&nat(d.at)&&Array.isArray(d.journal)&&d.journal.length<=20000,"Invalid or legacy save; start a timed session");
    let v=start();
    for(const e of d.journal){
      demand(exact(e,["at","request"])&&nat(e.at)&&e.at>=v.core.nowMs&&e.at<=d.at,"Invalid journal timestamp");
      advanceMutable(v,e.at);dispatchMutable(v,e.request);v.journal.push(copy(e));
    }
    return advanceMutable(v,d.at);
  }
  return Object.freeze({start,advanceTo,submit,preview,save,load,certificate,config:cfg,durations:k.durations,busy,taskCapable,select,nextEvent:v=>Math.min(k.nextEvent(v.core),guardWake(v))});
}
export const timedPlaytest=createTimedPlaytest(createTimedKernel);

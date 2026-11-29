import {createTimedKernel} from './timed-core.mjs';
export function createDependentOpening(createTimedKernel,{technicalCap=256}={}){
  // D2-04: dependent civilization. The immortal lich is the recovery root.
  const k=createTimedKernel({dependentOpening:true,technicalCap}),cfg=k.config,copy=x=>JSON.parse(JSON.stringify(x)),demand=(x,m)=>{if(!x)throw Error(m)},nat=x=>Number.isSafeInteger(x)&&x>=0;
  const exact=(v,ks)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===ks.length&&ks.every(k=>Object.hasOwn(v,k));
  const weights={draw:[70,2],recover:[40,2],embody:[40,5],animate:[30,3],collect:[40,2],reclaim:[50,2],reinforce:[30,5]};
  const profile=()=>({thermalBasis:5000,effort:0,thermalEffort:0,bindingEffort:0,counts:{},attempts:0});
  const cmd=(op,actor="lich")=>({op,actor}),busy=(s,id)=>s.jobs.some(j=>j.participants.includes(id));
  function start(){return {core:k.start(),assigned:{},discovered:["draw"],collectDiscovered:false,developmentOffered:false,developmentAccepted:false,history:{lich:profile()},journal:[],cursor:0,provenance:{},disclosures:[{at:0,mechanic:"draw",reason:"awakening"}],manualStarts:0,autoStarts:0,completedCollections:0,notice:null};}
  function reveal(v,op,reason){if(!v.discovered.includes(op)){v.discovered.push(op);v.disclosures.push({at:v.core.nowMs,mechanic:op,reason});}}
  function credit(v,actor,op){const h=v.history[actor]??(v.history[actor]=profile()),[thermal,effort]=weights[op];h.effort+=effort;h.thermalEffort+=thermal*effort;h.bindingEffort+=(100-thermal)*effort;h.counts[op]=(h.counts[op]??0)+1; // fixed-point affine convergence; weights are calibration candidates
    for(let i=0;i<effort;i++)h.thermalBasis=Math.round((9*h.thermalBasis+thermal*100)/10);
  }
  function observe(v){const s=v.core;
    for(const e of s.events.slice(v.cursor)){
      if(e.type==="birth")v.history[e.id]=profile();
      if(e.type==="completed"||e.type==="interrupted"||e.type==="failed"){const p=v.provenance[e.jobId];demand(p,"Missing operation provenance");if(e.type==="completed"){
        credit(v,p.command.actor,p.command.op);
        if(p.command.op==="draw")reveal(v,"recover","first successful mana draw");
        if(p.command.op==="recover"&&s.stage==="phylactery")reveal(v,"embody","remains acquired");
        if(p.command.op==="embody")reveal(v,"animate","physical form");
        if(p.command.op==="animate"&&!v.collectDiscovered){v.collectDiscovered=true;v.disclosures.push({at:e.at,mechanic:"collect",reason:"first servant and successful lich remains recovery"});}
        if(p.command.op==="collect"){v.completedCollections++;if(v.completedCollections===1)v.notice={at:e.at,text:"Your servant brought back remains. You can draw mana while it works."};}
        if(p.command.op==="reclaim")reveal(v,"reinforce","first material produced");
        if(p.kind==="manual")v.notice={at:e.at,text:({draw:"Mana gathered.",recover:"Remains recovered.",embody:"Your physical form is restored.",animate:"A servant awakens.",reclaim:"Material refined.",reinforce:"A reinforced servant awakens."})[p.command.op]};
      }else if(p.kind==="manual")v.notice={at:e.at,text:"Operation interrupted."};
      delete v.provenance[e.jobId];
      }
      if(e.type==="expired"){delete v.assigned[e.id];v.notice={at:e.at,text:"A servant wore out. The lich endures; animate a replacement when ready."};}
    }
    v.cursor=s.events.length;
    // Do not disclose a new action automatically on satisfying the predicate.
    // Offer a single optional investigation after actual wear and useful work.
    if(!v.developmentOffered&&v.completedCollections>=5&&s.stats.births>=2&&s.workers.some(w=>(v.history[w.id]?.counts.collect??0)>=4&&w.integrity<=cfg.integrity*0.8)){
      v.developmentOffered=true;v.disclosures.push({at:s.nowMs,mechanic:"investigate",reason:"experienced collection, expansion, and visible physical wear"});
    }
  }
  function begin(v,c,kind){
    const p=k.preview(v.core,c);if(!p.accepted)return p;
    v.core=k.submit(v.core,c);v.core.events.at(-1).origin=kind;v.provenance[p.job.id]={kind,command:copy(c)};
    const h=v.history[c.actor]??(v.history[c.actor]=profile());h.attempts++;
    if(kind==="manual")v.manualStarts++;else v.autoStarts++;
    observe(v);return {accepted:true,job:p.job};
  }
  function settle(v){observe(v);for(const id of Object.keys(v.assigned).map(Number).sort((a,b)=>a-b)){if(!v.core.workers.some(w=>w.id===id)||busy(v.core,id))continue;begin(v,cmd("collect",id),"auto");}return v;}
  function advanceMutable(v,target){demand(nat(target)&&target>=v.core.nowMs&&target<=1e12,"Invalid time");let steps=0;
    while(v.core.nowMs<target){demand(++steps<=100000,"Event advancement limit");const event=k.nextEvent(v.core),next=Math.min(target,event);v.core=k.advanceTo(v.core,next);observe(v);if(next===event)settle(v);}
    return v;
  }
  function select(v,property,delta){
    const group=v.core.workers.filter(w=>(w.maxIntegrity?"reinforced":"none")===property);
    if(delta===-1)return group.filter(w=>v.assigned[w.id]).sort((a,b)=>a.integrity-b.integrity||a.id-b.id)[0];
    return group.filter(w=>!v.assigned[w.id]&&!busy(v.core,w.id)&&w.integrity>k.durations.collect).sort((a,b)=>b.integrity-a.integrity||a.id-b.id)[0];
  }
  function dispatch(v,r){demand(r&&typeof r.type==="string","Invalid request");
    if(r.type==="work"){demand(exact(r,["type","op"])&&v.discovered.includes(r.op),"Operation not discovered");const p=begin(v,cmd(r.op),"manual");demand(p.accepted,p.reason);}
    else if(r.type==="allocate"){demand(exact(r,["type","property","delta"])&&v.collectDiscovered&&["none","reinforced"].includes(r.property)&&[-1,1].includes(r.delta),"Invalid collection allocation");const w=select(v,r.property,r.delta);demand(w,"No available servant");if(r.delta===1)v.assigned[w.id]=true;else delete v.assigned[w.id];}
    else if(r.type==="investigate"){demand(exact(r,["type"])&&v.developmentOffered&&!v.developmentAccepted,"Investigation unavailable");v.developmentAccepted=true;reveal(v,"reclaim","player chose to investigate stronger forms");}
    else throw Error("Unknown request");
    return settle(v);
  }
  function submit(original,r){const v=copy(original);dispatch(v,r);demand(v.journal.length<20000,"Journal limit");v.journal.push({at:v.core.nowMs,request:copy(r)});return v;}
  function preview(v,op){return v.discovered.includes(op)?k.preview(v.core,cmd(op)):{accepted:false,reason:"Not discovered"};}
  function save(v){return JSON.stringify({schema:"awakening-dependent-1",technicalCap,at:v.core.nowMs,journal:v.journal});}
  function load(t){demand(typeof t==="string"&&t.length<=5000000,"Invalid save");const d=JSON.parse(t);demand(exact(d,["schema","technicalCap","at","journal"])&&d.schema==="awakening-dependent-1"&&d.technicalCap===technicalCap&&nat(d.at)&&Array.isArray(d.journal)&&d.journal.length<=20000,"Incompatible save; start a fresh Awakening");let v=start();for(const e of d.journal){demand(exact(e,["at","request"])&&nat(e.at)&&e.at>=v.core.nowMs&&e.at<=d.at,"Invalid journal timestamp");advanceMutable(v,e.at);dispatch(v,e.request);v.journal.push(copy(e));}return advanceMutable(v,d.at);}
  // Certificate for dependent stage only: wait for the lich's existing
  // commitment and, at cap, a real expiry. Collectors cannot consume stocks.
  // From empty stock after embodiment the lich can recover once, draw twice
  // and animate: 8.5 s total, all guaranteed and normally paid.
  function recovery(v){const s=v.core;if(s.stage==="phylactery")return {stage:"origin",dependent:true};const lich=s.jobs.find(j=>j.participants.includes("lich"));let t=lich?.dueMs??s.nowMs;let b=k.advanceTo(s,t);
    if(b.workers.length>=technicalCap){t=Math.min(...b.workers.map(w=>k.expiry(b,w)));b=k.advanceTo(b,t);}
    const schedule=[];if(b.inventory.remains<1)schedule.push("recover");for(let n=b.inventory.mana;n<3;n+=2)schedule.push("draw");schedule.push("animate");
    for(const op of schedule){b=k.submit(b,cmd(op));b=k.advanceTo(b,b.jobs.find(j=>j.command.actor==="lich").dueMs);}
    return {stage:"dependent",dependent:true,startsAt:t,completion:b.nowMs,schedule};
  }
  return Object.freeze({start,advanceTo:(v,t)=>advanceMutable(copy(v),t),submit,preview,select,save,load,recovery,busy,config:cfg,durations:k.durations,nextEvent:v=>k.nextEvent(v.core)});
}
export const dependentOpening=createDependentOpening(createTimedKernel);

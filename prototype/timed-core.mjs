// DR1 experimental event-time transaction core. Not a public protected session.
export function createTimedKernel({technicalCap=256,seed=123456789,mode="deterministic",dependentOpening=false}={}){
  // Internal experimental kernel, NOT a protected public session. DR2 must
  // wrap admission and time advancement in an executable recovery certificate.
  const copy=x=>JSON.parse(JSON.stringify(x)), demand=(v,m)=>{if(!v)throw Error(m);};
  const nat=x=>Number.isSafeInteger(x)&&x>=0;
  const keys=["remains","material","mana","thermal","binding","runic"];
  const durations=Object.freeze({draw:2000,recover:1500,embody:5000,animate:3000,ambient:2000,reclaim:2000,retire:3000,convert:2000,reconstruct:3000,forge:6000,renew:8000,...(dependentOpening?{collect:6000,reinforce:5000}:{})});
  const cfg=Object.freeze({integrity:300000,decay:1,wear:10000,thermalNeed:3,bindingNeed:2,ambient:2,bindMana:3,conservativeMana:4,reclaimYield:2,retireYield:1,sourcePeriod:10000,remainsRate:3,manaRate:1,technicalCap,conversion:6,rebuildMaterial:2,forgeMaterial:2,forgeMana:4,renewMaterial:2,renewMana:3,stressDuration:10000,...(dependentOpening?{reinforcedIntegrity:450000}:{})});
  demand(nat(technicalCap)&&technicalCap>=1&&technicalCap<=256,"Invalid internal cap");demand(nat(seed)&&seed>0&&seed<=4294967295&&["deterministic","architecture"].includes(mode),"Invalid seed or mode");
  const exact=(o,ks)=>o!==null&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length===ks.length&&ks.every(k=>Object.hasOwn(o,k));
  const blank=()=>Object.fromEntries(keys.map(k=>[k,0]));
  const worker=(s,id)=>s.workers.find(w=>w.id===id);
  const active=(s,actor)=>s.jobs.some(j=>j.participants.includes(actor));
  const reserved=s=>s.jobs.reduce((n,j)=>n+j.birthSlots,0);
  const riskOps=new Set(["convert","reconstruct","forge","renew"]);
  const loss=(s,w,t)=>t-s.nowMs+Math.max(0,Math.min(t,w.stressUntil??0)-s.nowMs);
  const expiry=(s,w)=>{const stress=Math.max(0,(w.stressUntil??0)-s.nowMs);return s.nowMs+(w.integrity<=2*stress?Math.ceil(w.integrity/2):w.integrity-stress);};
  const event=(s,type,details={})=>s.events.push({at:s.nowMs,type,...details});
  function start(){return {schema:"timed-core-experimental-1",nowMs:0,stage:"phylactery",drawn:false,inventory:blank(),workers:[],jobs:[],nextJobId:1,nextFormId:1,nextSourceMs:null,rng:seed,mode,mastery:[],stats:{births:0,expired:0,retired:0,renewed:0,failed:0,work:0,starts:0,completed:0,interrupted:0,spent:blank(),produced:blank()},events:[]};}
  function addStock(s,k,n){demand(nat(s.inventory[k]+n)&&nat(s.stats.produced[k]+n),"Stock overflow");s.inventory[k]+=n;s.stats.produced[k]+=n;}
  function pay(s,cost){for(const [k,n] of Object.entries(cost)){s.inventory[k]-=n;demand(nat(s.stats.spent[k]+n),"Flow overflow");s.stats.spent[k]+=n;}}
  function form(s,property="none",history=null){const id=s.nextFormId++;return {id,lineage:history?.lineage??id,predecessor:history?.id??null,property,thermal:history?.thermal??0,binding:history?.binding??0,integrity:cfg.integrity,stressUntil:0,role:"idle",bornMs:s.nowMs};}
  function probability(s,c){const w=worker(s,c.actor),domain=c.op==="convert"?"thermal":c.op==="renew"?"runic":"binding";const support={thermal:0,binding:0,runic:0};for(const a of s.workers){if(active(s,a.id)||(a.stressUntil??0)>s.nowMs||a.integrity<=durations[c.op])continue;if(a.property!=="none"){support[a.property]++;continue;}const p=["thermal","binding"].filter(k=>eligible(a,k));for(const k of p)support[k]+=1/p.length;}const sum=Object.values(support).reduce((a,b)=>a+b,0),share=sum?support[domain]/sum:1/3,experience=domain==="runic"?Math.min(w.thermal,w.binding):w[domain];return Math.min(.98,.18+.70*share+.06*(w.property===domain)+.08*Math.min(1,experience/5));}
  function eligible(w,p){return p==="none"||p==="thermal"&&w.thermal>=cfg.thermalNeed||p==="binding"&&w.binding>=cfg.bindingNeed||p==="runic"&&w.thermal>=cfg.thermalNeed&&w.binding>=cfg.bindingNeed;}
  function plan(s,c){
    demand(c&&typeof c.op==="string"&&Object.hasOwn(durations,c.op),"Unknown or unsupported operation");
    const op=c.op;
    if(dependentOpening)demand(["draw","recover","embody","animate","collect","reclaim","reinforce"].includes(op),"Capability not developed in this opening");
    const participants=[],cost={},outputs={};let birthSlots=0,facility=null,service=null,retire=null,renew=null,property="none";
    const add=a=>{demand(a==="lich"||nat(a)&&a>0&&worker(s,a),"Unknown actor");demand(!active(s,a),"Actor already committed");demand(!participants.includes(a),"Duplicate participant");participants.push(a);};
    const requireLich=()=>{demand(c.actor==="lich","Lich required");add("lich");};
    const requireWorker=()=>{demand(s.stage==="founded"&&c.actor!=="lich","Worker required");add(c.actor);};
    const ordinary=()=>demand(exact(c,["op","actor"]),"Malformed operation");
    switch(op){
      case "draw":ordinary();requireLich();outputs.mana=cfg.ambient;break;
      case "recover":ordinary();requireLich();demand(s.drawn,"First draw ambient mana");if(s.stage==="phylactery")cost.mana=1;outputs.remains=1;break;
      case "embody":ordinary();requireLich();demand(s.stage==="phylactery","Already embodied");cost.remains=1;cost.mana=cfg.bindMana;break;
      case "collect":ordinary();demand(dependentOpening,"Collection unavailable");requireWorker();outputs.remains=1;service="binding";break;
      case "reinforce":ordinary();demand(dependentOpening&&s.stage==="founded","Reinforced construction unavailable");requireLich();cost.material=2;cost.mana=3;birthSlots=1;break;
      case "animate":ordinary();demand(s.stage!=="phylactery","Create your body first");if(dependentOpening)demand(c.actor==="lich","Only the lich can animate in this opening");
        if(c.actor==="lich"){requireLich();cost.mana=cfg.bindMana;}else{requireWorker();cost.mana=cfg.conservativeMana;service="binding";}
        cost.remains=1;birthSlots=1;break;
      case "ambient":ordinary();requireWorker();outputs.mana=cfg.ambient;service="thermal";break;
      case "reclaim":ordinary();demand(s.stage==="founded","Reclamation requires foundation");
        if(dependentOpening)requireLich();else if(c.actor==="lich")requireLich();else requireWorker();
        facility="reclamation";demand(!s.jobs.some(j=>j.facility===facility),"Reclamation facility occupied");cost.remains=1;outputs.material=cfg.reclaimYield;break;
      case "convert":ordinary();requireWorker();demand(worker(s,c.actor).property==="thermal","Thermal specialist required");cost.remains=1;outputs.mana=cfg.conversion;service="thermal";break;
      case "reconstruct":ordinary();requireWorker();demand(worker(s,c.actor).property==="binding","Binding specialist required");cost.material=cfg.rebuildMaterial;cost.mana=cfg.bindMana;birthSlots=1;service="binding";break;
      case "forge":demand(exact(c,["op","actor","property"]),"Malformed forge");requireWorker();demand(["thermal","binding","runic"].includes(c.property),"Invalid property");demand(worker(s,c.actor).binding>=cfg.bindingNeed,"Qualified binder required");demand(s.mastery.includes("retire:"+c.property),"Demonstrate retirement first");property=c.property;cost.material=cfg.forgeMaterial;cost.mana=cfg.forgeMana;cost[property]=1;birthSlots=1;service="binding";break;
      case "renew":{
        demand(exact(c,["op","actor","target","property","retain"]),"Malformed renewal");requireWorker();demand(worker(s,c.actor).property==="runic","Runic specialist required");demand(nat(c.target)&&c.target>0&&worker(s,c.target),"Unknown target");if(c.target!==c.actor)add(c.target);const t=worker(s,c.target);demand(["none","thermal","binding","runic"].includes(c.property)&&["none","thermal","binding","both"].includes(c.retain),"Invalid renewal");cost.material=cfg.renewMaterial;cost.mana=cfg.renewMana;if(c.property!=="none"&&c.property!==t.property)cost[c.property]=1;renew={target:t.id,from:t.property,property:c.property,retain:c.retain};if(c.target!==c.actor)service="binding";break;
      }
      case "retire":{
        demand(exact(c,["op","actor","target","property","replacement"]),"Malformed retirement");
        demand(s.stage==="founded","Retirement requires foundation");requireLich();
        demand(nat(c.target)&&c.target>0&&worker(s,c.target),"Unknown donor");add(c.target);
        const donor=worker(s,c.target);
        demand(["none","thermal","binding","runic"].includes(c.property)&&eligible(donor,c.property),"Ineligible retirement property");
        if(c.replacement!==null){demand(nat(c.replacement)&&c.replacement>0&&worker(s,c.replacement)?.role==="idle","Invalid replacement");add(c.replacement);}
        retire={target:c.target,property:c.property,replacement:c.replacement,role:donor.role};
        outputs.material=cfg.retireYield;if(c.property!=="none")outputs[c.property]=1;break;
      }
    }
    const dueMs=s.nowMs+durations[op];demand(nat(dueMs)&&dueMs<=1e12,"Time limit");
    for(const a of participants){if(a!=="lich")demand(worker(s,a).integrity>loss(s,worker(s,a),dueMs),"Participant expires before completion");}
    demand(s.workers.length+reserved(s)+birthSlots<=cfg.technicalCap,"Birth capacity reserved or full");
    const risky=s.mode==="architecture"&&riskOps.has(op);if(risky){demand(s.jobs.filter(j=>j.risky).length<4,"Four concurrent risky trials is the experimental search limit");for(const a of participants)if(a!=="lich"){const w=worker(s,a);demand(w.stressUntil<=s.nowMs&&w.integrity>loss(s,w,dueMs)+cfg.stressDuration,"Participant unstable or too fragile for risk");}}
    for(const [k,n] of Object.entries(cost))demand(s.inventory[k]>=n,"Insufficient "+k);
    return {id:s.nextJobId,command:copy(c),participants,cost,outputs,birthSlots,facility,service,retire,renew,property,risky,probability:risky?probability(s,c):1,startMs:s.nowMs,dueMs};
  }
  function preview(s,c){try{return {accepted:true,job:plan(s,c)}}catch(e){return {accepted:false,reason:e.message}}}
  function submit(original,c){
    const j=plan(original,c),s=copy(original);
    pay(s,j.cost);s.nextJobId++;s.stats.starts++;s.jobs.push(j);
    event(s,"started",{jobId:j.id,op:j.command.op,participants:j.participants,cost:j.cost,dueMs:j.dueMs});
    return s;
  }
  function expire(s){
    const dead=s.workers.filter(w=>w.integrity<=0).map(w=>w.id).sort((a,b)=>a-b);
    if(!dead.length)return;
    const ds=new Set(dead);
    for(const j of s.jobs.filter(j=>j.participants.some(a=>ds.has(a))).sort((a,b)=>a.id-b.id)){
      s.stats.interrupted++;event(s,"interrupted",{jobId:j.id,op:j.command.op,reason:"participant expired"});
    }
    s.jobs=s.jobs.filter(j=>!j.participants.some(a=>ds.has(a)));
    s.workers=s.workers.filter(w=>!ds.has(w.id));
    for(const id of dead){s.stats.expired++;event(s,"expired",{id});}
  }
  function resolve(s,j,forced){
    // Participants survive natural decay before completion; success wear may
    // exhaust the acting form after its useful output has been earned.
    demand(s.jobs.some(x=>x.id===j.id),"Missing active job");
    s.jobs=s.jobs.filter(x=>x.id!==j.id);
    if(j.risky){let x=s.rng;x^=x<<13;x^=x>>>17;x^=x<<5;s.rng=x>>>0;const success=forced??(s.rng/4294967296<j.probability);if(!success){for(const a of j.participants){const w=worker(s,a);if(w)w.stressUntil=s.nowMs+cfg.stressDuration;}s.stats.failed++;event(s,"failed",{jobId:j.id,op:j.command.op,probability:j.probability});return;}}
    for(const [k,n] of Object.entries(j.outputs))addStock(s,k,n);
    if(j.command.op==="draw")s.drawn=true;
    if(j.command.op==="embody")s.stage="embodied";
    if(j.birthSlots){
      const w=form(s,j.property);if(dependentOpening&&j.command.op==="reinforce"){w.integrity=cfg.reinforcedIntegrity;w.maxIntegrity=cfg.reinforcedIntegrity;}s.workers.push(w);s.stats.births++;if(j.command.op==="forge"){const path="forge:"+j.property;if(!s.mastery.includes(path))s.mastery.push(path);}
      if(s.stage!=="founded"){s.stage="founded";s.nextSourceMs=dependentOpening?null:s.nowMs+cfg.sourcePeriod;}
      event(s,"birth",{id:w.id,operator:j.command.actor,jobId:j.id});
    }
    if(j.renew){const r=j.renew,t=worker(s,r.target);const h={id:t.id,lineage:t.lineage,thermal:["thermal","both"].includes(r.retain)?t.thermal:0,binding:["binding","both"].includes(r.retain)?t.binding:0};const w=form(s,r.property,h);s.workers=s.workers.filter(x=>x.id!==t.id);s.workers.push(w);s.stats.renewed++;const path="renew:"+r.from+":"+r.property+":"+r.retain;if(!s.mastery.includes(path))s.mastery.push(path);event(s,"renewed",{old:t.id,id:w.id,lineage:w.lineage,jobId:j.id});}
    if(j.service){const w=worker(s,j.command.actor);demand(w,"Missing service actor");w[j.service]++;w.integrity-=cfg.wear;s.stats.work++;}
    if(j.retire){
      const r=j.retire;demand(worker(s,r.target),"Missing donor");s.workers=s.workers.filter(w=>w.id!==r.target);s.stats.retired++;
      if(r.replacement!==null)worker(s,r.replacement).role=r.role;
      const path="retire:"+r.property;if(!s.mastery.includes(path))s.mastery.push(path);
      event(s,"retirement",{id:r.target,property:r.property,replacement:r.replacement,jobId:j.id});
    }
    s.stats.completed++;event(s,"completed",{jobId:j.id,op:j.command.op,outputs:j.outputs,service:j.service});
    expire(s);
  }
  function advanceTo(original,target,forcedOutcomes=null){
    demand(nat(target)&&target>=original.nowMs&&target<=1e12,"Invalid time target");
    const s=copy(original);let count=0;
    while(s.nowMs<target){
      demand(++count<=100000,"Advance event limit; use smaller chunks");
      const next=Math.min(target,s.nextSourceMs??Infinity,...s.jobs.map(j=>j.dueMs),...s.workers.map(w=>expiry(s,w)),...s.workers.filter(w=>w.stressUntil>s.nowMs).map(w=>w.stressUntil));
      demand(next>s.nowMs,"Nonadvancing event");
      for(const w of s.workers)w.integrity-=loss(s,w,next);s.nowMs=next;
      expire(s);
      if(s.nextSourceMs===next){
        addStock(s,"remains",cfg.remainsRate);addStock(s,"mana",cfg.manaRate);s.nextSourceMs+=cfg.sourcePeriod;
        event(s,"source",{remains:cfg.remainsRate,mana:cfg.manaRate});
      }
      for(const j of s.jobs.filter(j=>j.dueMs===next).sort((a,b)=>a.id-b.id))resolve(s,j,forcedOutcomes?.[j.id]);
    }
    return s;
  }
  function nextEvent(s){return Math.min(s.nextSourceMs??Infinity,...s.jobs.map(j=>j.dueMs),...s.workers.map(w=>expiry(s,w)),...s.workers.filter(w=>w.stressUntil>s.nowMs).map(w=>w.stressUntil));}
  function forecast(s){const ids=s.jobs.filter(j=>j.risky).map(j=>j.id),end=Math.max(s.nowMs,...s.jobs.map(j=>j.dueMs));return Array.from({length:2**ids.length},(_,i)=>advanceTo(s,end,Object.fromEntries(ids.map((id,j)=>[id,Boolean(i&(1<<j))]))));}
  return Object.freeze({start,preview,submit,advanceTo,nextEvent,forecast,expiry,loss,config:cfg,durations});
}

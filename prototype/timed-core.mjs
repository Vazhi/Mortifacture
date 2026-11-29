// DR1 experimental event-time transaction core. Not a public protected session.
export function createTimedKernel({technicalCap=256}={}){
  // Internal experimental kernel, NOT a protected public session. DR2 must
  // wrap admission and time advancement in an executable recovery certificate.
  const copy=x=>JSON.parse(JSON.stringify(x)), demand=(v,m)=>{if(!v)throw Error(m);};
  const nat=x=>Number.isSafeInteger(x)&&x>=0;
  const keys=["remains","material","mana","thermal","binding","runic"];
  const durations=Object.freeze({draw:2000,recover:1500,embody:5000,animate:3000,ambient:2000,reclaim:2000,retire:3000});
  const cfg=Object.freeze({integrity:300000,decay:1,wear:10000,thermalNeed:3,bindingNeed:2,ambient:2,bindMana:3,conservativeMana:4,reclaimYield:2,retireYield:1,sourcePeriod:10000,remainsRate:3,manaRate:1,technicalCap});
  demand(nat(technicalCap)&&technicalCap>=1&&technicalCap<=256,"Invalid internal cap");
  const exact=(o,ks)=>o!==null&&typeof o==="object"&&!Array.isArray(o)&&Object.keys(o).length===ks.length&&ks.every(k=>Object.hasOwn(o,k));
  const blank=()=>Object.fromEntries(keys.map(k=>[k,0]));
  const worker=(s,id)=>s.workers.find(w=>w.id===id);
  const active=(s,actor)=>s.jobs.some(j=>j.participants.includes(actor));
  const reserved=s=>s.jobs.reduce((n,j)=>n+j.birthSlots,0);
  const event=(s,type,details={})=>s.events.push({at:s.nowMs,type,...details});
  function start(){return {schema:"timed-core-experimental-1",nowMs:0,stage:"phylactery",drawn:false,inventory:blank(),workers:[],jobs:[],nextJobId:1,nextFormId:1,nextSourceMs:null,mastery:[],stats:{births:0,expired:0,retired:0,work:0,starts:0,completed:0,interrupted:0,spent:blank(),produced:blank()},events:[]};}
  function addStock(s,k,n){demand(nat(s.inventory[k]+n)&&nat(s.stats.produced[k]+n),"Stock overflow");s.inventory[k]+=n;s.stats.produced[k]+=n;}
  function pay(s,cost){for(const [k,n] of Object.entries(cost)){s.inventory[k]-=n;demand(nat(s.stats.spent[k]+n),"Flow overflow");s.stats.spent[k]+=n;}}
  function form(s){const id=s.nextFormId++;return {id,lineage:id,predecessor:null,property:"none",thermal:0,binding:0,integrity:cfg.integrity,role:"idle",bornMs:s.nowMs};}
  function eligible(w,p){return p==="none"||p==="thermal"&&w.thermal>=cfg.thermalNeed||p==="binding"&&w.binding>=cfg.bindingNeed||p==="runic"&&w.thermal>=cfg.thermalNeed&&w.binding>=cfg.bindingNeed;}
  function plan(s,c){
    demand(c&&typeof c.op==="string"&&Object.hasOwn(durations,c.op),"Unknown or unsupported operation");
    const op=c.op;
    const participants=[],cost={},outputs={};let birthSlots=0,facility=null,service=null,retire=null;
    const add=a=>{demand(a==="lich"||nat(a)&&a>0&&worker(s,a),"Unknown actor");demand(!active(s,a),"Actor already committed");demand(!participants.includes(a),"Duplicate participant");participants.push(a);};
    const requireLich=()=>{demand(c.actor==="lich","Lich required");add("lich");};
    const requireWorker=()=>{demand(s.stage==="founded"&&c.actor!=="lich","Worker required");add(c.actor);};
    const ordinary=()=>demand(exact(c,["op","actor"]),"Malformed operation");
    switch(op){
      case "draw":ordinary();requireLich();outputs.mana=cfg.ambient;break;
      case "recover":ordinary();requireLich();demand(s.drawn,"First draw ambient mana");if(s.stage==="phylactery")cost.mana=1;outputs.remains=1;break;
      case "embody":ordinary();requireLich();demand(s.stage==="phylactery","Already embodied");cost.remains=1;cost.mana=cfg.bindMana;break;
      case "animate":ordinary();demand(s.stage!=="phylactery","Create your body first");
        if(c.actor==="lich"){requireLich();cost.mana=cfg.bindMana;}else{requireWorker();cost.mana=cfg.conservativeMana;service="binding";}
        cost.remains=1;birthSlots=1;break;
      case "ambient":ordinary();requireWorker();outputs.mana=cfg.ambient;service="thermal";break;
      case "reclaim":ordinary();demand(s.stage==="founded","Reclamation requires foundation");
        if(c.actor==="lich")requireLich();else requireWorker();
        facility="reclamation";demand(!s.jobs.some(j=>j.facility===facility),"Reclamation facility occupied");cost.remains=1;outputs.material=cfg.reclaimYield;break;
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
    for(const a of participants){if(a!=="lich")demand(worker(s,a).integrity>(dueMs-s.nowMs)*cfg.decay,"Participant expires before completion");}
    demand(s.workers.length+reserved(s)+birthSlots<=cfg.technicalCap,"Birth capacity reserved or full");
    for(const [k,n] of Object.entries(cost))demand(s.inventory[k]>=n,"Insufficient "+k);
    return {id:s.nextJobId,command:copy(c),participants,cost,outputs,birthSlots,facility,service,retire,startMs:s.nowMs,dueMs};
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
  function resolve(s,j){
    // Participants survive natural decay before completion; success wear may
    // exhaust the acting form after its useful output has been earned.
    demand(s.jobs.some(x=>x.id===j.id),"Missing active job");
    s.jobs=s.jobs.filter(x=>x.id!==j.id);
    for(const [k,n] of Object.entries(j.outputs))addStock(s,k,n);
    if(j.command.op==="draw")s.drawn=true;
    if(j.command.op==="embody")s.stage="embodied";
    if(j.birthSlots){
      const w=form(s);s.workers.push(w);s.stats.births++;
      if(s.stage!=="founded"){s.stage="founded";s.nextSourceMs=s.nowMs+cfg.sourcePeriod;}
      event(s,"birth",{id:w.id,operator:j.command.actor,jobId:j.id});
    }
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
  function advanceTo(original,target){
    demand(nat(target)&&target>=original.nowMs&&target<=1e12,"Invalid time target");
    const s=copy(original);let count=0;
    while(s.nowMs<target){
      demand(++count<=100000,"Advance event limit; use smaller chunks");
      const next=Math.min(target,s.nextSourceMs??Infinity,...s.jobs.map(j=>j.dueMs),...s.workers.map(w=>s.nowMs+Math.ceil(w.integrity/cfg.decay)));
      demand(next>s.nowMs,"Nonadvancing event");
      const dt=next-s.nowMs;for(const w of s.workers)w.integrity-=dt*cfg.decay;s.nowMs=next;
      expire(s);
      if(s.nextSourceMs===next){
        addStock(s,"remains",cfg.remainsRate);addStock(s,"mana",cfg.manaRate);s.nextSourceMs+=cfg.sourcePeriod;
        event(s,"source",{remains:cfg.remainsRate,mana:cfg.manaRate});
      }
      for(const j of s.jobs.filter(j=>j.dueMs===next).sort((a,b)=>a.id-b.id))resolve(s,j);
    }
    return s;
  }
  return Object.freeze({start,preview,submit,advanceTo,config:cfg,durations});
}

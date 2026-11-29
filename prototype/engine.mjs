/* Mortifacture — provisional headless experimental kernel. */
export function createEngine(){
  const clone=x=>JSON.parse(JSON.stringify(x));
  const keys=["remains","material","mana","thermal","binding","runic"];
  const properties=["none","thermal","binding","runic"];
  const roles=["idle","ambient","convert","animate","reconstruct"];
  const defaults={integrity:30,decay:1,wear:1,thermalNeed:3,bindingNeed:2,ambient:2,conversion:6,bindMana:3,rebuildMaterial:2,forgeMaterial:2,forgeMana:4,renewMaterial:2,renewMana:3,reclaimYield:2,retireYield:1,technicalCap:256,remainsRate:2,baselineMana:1};
  const fixtures={
    expansion:{remainsRate:3,baselineMana:1,initial:{remains:4,mana:4,material:2},start:["thermal","none"],objective:"expansion"},
    conservation:{remainsRate:1,baselineMana:3,initial:{remains:3,mana:8,material:6},start:["binding","none"],objective:"conservation"},
    continuity:{remainsRate:2,baselineMana:2,initial:{remains:4,mana:8,material:6},start:["runic","none"],objective:"continuity"}
  };
  function form(s,property="none",history=null){
    const id=s.nextId++;
    return {id,lineage:history?.lineage??id,predecessor:history?.id??null,property,thermal:history?.thermal??0,binding:history?.binding??0,integrity:s.config.integrity,role:"idle"};
  }
  function initial(name="expansion",overrides={},variant="C",{matchedStart=false,emptyStart=false}={}){
    if(!fixtures[name]||!["A","B","C"].includes(variant))throw Error("Unknown scenario/variant");
    const f=fixtures[name],config={...defaults,remainsRate:f.remainsRate,baselineMana:f.baselineMana,...overrides};
    const s={version:1,name,variant,config,tick:0,nextId:1,inventory:Object.fromEntries(keys.map(k=>[k,emptyStart?0:f.initial[k]??0])),workers:[],mastery:[],stats:{manual:0,births:0,retired:0,expired:0,renewed:0,work:0,blocked:0,harvested:{thermal:0,binding:0,runic:0},ambient:0,converted:0,animated:0,reconstructed:0,forged:0,reclaimed:0},events:[]};
    for(const p of emptyStart?[]:f.start)s.workers.push(form(s,variant==="C"&&!matchedStart?p:"none"));
    return s;
  }
  function eligibility(s,w,p){
    if(p==="none")return true;
    if(s.variant==="A")return false;
    return p==="thermal"?w.thermal>=s.config.thermalNeed:p==="binding"?w.binding>=s.config.bindingNeed:p==="runic"?w.thermal>=s.config.thermalNeed&&w.binding>=s.config.bindingNeed:false;
  }
  // Experimental fixed commitment budget; no new currency. Weights sum to one.
  // Reliability is visible, capped, and shaped by working history and operator fit.
  function architectureWeights(s){
    const support={thermal:0,binding:0,runic:0};
    for(const w of s.workers){
      if(w.integrity<=s.config.decay||(w.stress??0)>0)continue;
      if(w.property!=="none"){support[w.property]++;continue;}
      const qualified=[...(w.thermal>=s.config.thermalNeed?["thermal"]:[]),...(w.binding>=s.config.bindingNeed?["binding"]:[])];
      for(const p of qualified)support[p]+=1/qualified.length;
    }
    const total=Object.values(support).reduce((a,b)=>a+b,0);
    return total?Object.fromEntries(Object.entries(support).map(([k,v])=>[k,v/total])):{thermal:1/3,binding:1/3,runic:1/3};
  }
  function reliability(s,op,w,weightsOverride){
    if(!s.reliability||s.recovery?.deterministic)return 1;
    const domain=op==="convert"?"thermal":op==="reincarnate"?"runic":"binding";
    const weights=weightsOverride??(s.reliability.architecture?architectureWeights(s):s.reliability.weights);
    const fit=domain==="thermal"?w?.property==="thermal":domain==="runic"?w?.property==="runic":w?.property==="binding";
    const experience=domain==="thermal"?w?.thermal??0:domain==="runic"?Math.min(w?.thermal??0,w?.binding??0):w?.binding??0;
    return Math.min(.98,.18+.70*weights[domain]+(fit?.06:0)+.08*Math.min(1,experience/5));
  }
  function enableReliability(original,seed,weights,{architecture=false}={}){
    if(!Number.isInteger(seed)||seed<1||seed>4294967295||!["thermal","binding","runic"].every(k=>Number.isFinite(weights[k])&&weights[k]>=0)||Math.abs(weights.thermal+weights.binding+weights.runic-1)>1e-9)throw Error("Invalid reliability parameters");
    if(original.reliability)throw Error("Commitment already configured");
    const s=clone(original);s.reliability={rng:seed>>>0,weights:{...weights},attempts:{},failures:{}};if(architecture)s.reliability.architecture=true;return s;
  }
  function step(original,commands=[],policy=null,experimental={}){
    const s=clone(original),c=s.config,riskWeights=original.reliability?.architecture?architectureWeights(original):undefined; s.events=[];s.tick++;
    const pending=Object.fromEntries(keys.map(k=>[k,0])), births=[],spent=new Set(),removed=new Set();
    if(s.recovery)s.recovery.flow={spent:Object.fromEntries(keys.map(k=>[k,0])),produced:Object.fromEntries(keys.map(k=>[k,0]))};
    let manualAnimation=false,manualReclaim=false;
    const event=(type,detail={})=>s.events.push({type,...detail});
    const get=id=>s.workers.find(w=>w.id===id&&!removed.has(id));
    const size=()=>s.workers.length-removed.size+births.length;
    const available=cost=>Object.entries(cost).every(([k,v])=>s.inventory[k]>=v);
    const pay=cost=>{for(const [k,v] of Object.entries(cost)){s.inventory[k]-=v;if(s.recovery)s.recovery.flow.spent[k]+=v;}};
    const give=(k,v)=>{pending[k]+=v;if(s.recovery)s.recovery.flow.produced[k]+=v;};
    const actor=(id)=>{const w=get(id);return w&&!spent.has(id)&&w.integrity>0?w:null;};
    const roleCapable=(w,role)=>role==="convert"?s.variant==="C"&&w.property==="thermal":role==="reconstruct"?s.variant==="C"&&w.property==="binding":roles.includes(role);
    const work=(w,kind)=>{spent.add(w.id);w[kind]++;w.integrity-=c.wear;s.stats.work++;};
    // A valid automated attempt pays inputs first. Failure consumes the turn and wear,
    // but earns no service experience. Blocked commands do not advance the PRNG.
    const trial=(op,w,automatic,conservative=false)=>{
      if(!s.reliability||s.recovery?.deterministic||conservative||(!automatic&&!s.recovery)||(!w&&s.recovery))return true;
      const q=s.reliability,p=reliability(s,op,w,riskWeights);
      let x=q.rng;x^=x<<13;x^=x>>>17;x^=x<<5;q.rng=x>>>0;
      q.attempts[op]=(q.attempts[op]??0)+1;
      if(s.recovery&&experimental.outcome!==undefined?experimental.outcome:q.rng/4294967296<p)return true;
      q.failures[op]=(q.failures[op]??0)+1;
      if(w){spent.add(w.id);if(s.recovery)w.stress=Math.min(s.recovery.maxStress,(w.stress??0)+s.recovery.failureStress);else w.integrity-=c.wear;}
      event("operation-failed",{op,operator:w?.id??null,probability:p});return false;
    };
    const riskReady=(w)=>!s.recovery||!w||((w.stress??0)===0&&w.integrity>c.decay+Math.max(0,s.recovery.failureStress-1));
    const birth=(property="none",history=null,renewal=false)=>{const w=form(s,s.variant==="C"?property:"none",history);births.push(w);if(!renewal)s.stats.births++;return w;};
    const reject=(action,reason)=>{s.stats.blocked++;event("blocked",{action,reason});return false;};
    function process(cmd,automatic=false){
      const {op,id,role,property="none",target,operator,retain="both",replacement,mode}=cmd;
      const w=get(id),act=actor(operator??id);
      const fail=reason=>reject(op,reason);
      if(op==="assign"){
        if(!w||w.integrity<=0||!roles.includes(role)||spent.has(id)||s.recovery&&!roleCapable(w,role))return fail("invalid or incompatible assignment");
        w.role=role;event("assigned",{id,role});return true;
      }
      if(s.recovery&&op==="ambient"){
        if(!act)return fail("ambient operator unavailable");
        give("mana",c.ambient);work(act,"thermal");s.stats.ambient++;return true;
      }
      if(s.recovery&&op==="convert"){
        if(!act||act.property!=="thermal"||!available({remains:1}))return fail("conversion inputs/operator");
        if(!riskReady(act))return fail("unstable or insufficient integrity");
        pay({remains:1});if(!trial("convert",act,automatic))return false;give("mana",c.conversion);work(act,"thermal");s.stats.converted++;return true;
      }
      if(op==="reclaim"){
        if(manualReclaim||!available({remains:1}))return fail("reclamation input/throughput");
        manualReclaim=true;pay({remains:1});give("material",c.reclaimYield);s.stats.reclaimed++;return true;
      }
      if(op==="animate"){
        const manual=operator===undefined;
        if((manual&&(automatic||manualAnimation))||(!manual&&!act))return fail("animator unavailable");
        const conservative=!!s.recovery&&mode==="conservative"&&!manual;
        if(!conservative&&!riskReady(act))return fail("unstable or insufficient integrity");
        const cost={remains:1,mana:conservative?s.recovery.conservativeMana:c.bindMana};
        if(size()>=c.technicalCap||!available(cost))return fail("animation inputs/capacity");
        pay(cost);if(!trial("animate",act,automatic,conservative))return false;birth();s.stats.animated++;
        if(conservative)s.recovery.conservativeBirths++;
        if(manual)manualAnimation=true;else work(act,"binding");
        event("birth",{operator:operator??"lich"});return true;
      }
      if(op==="reconstruct"){
        if(!act||act.property!=="binding"||s.variant!=="C")return fail("binding property required");
        if(size()>=c.technicalCap||!available({material:c.rebuildMaterial,mana:c.bindMana}))return fail("reconstruction inputs/capacity");
        if(!riskReady(act))return fail("unstable or insufficient integrity");
        pay({material:c.rebuildMaterial,mana:c.bindMana});if(!trial("reconstruct",act,automatic))return false;birth();work(act,"binding");s.stats.reconstructed++;if(s.recovery)event("reconstructed",{operator:act.id});return true;
      }
      if(op==="forge"){
        if(!act||!properties.slice(1).includes(property)||act.binding<c.bindingNeed)return fail("qualified binder required");
        if(automatic&&!(s.recovery&&cmd.demonstration)&&!s.mastery.includes("forge:"+property))return fail("forge demonstration required");
        if(size()>=c.technicalCap||!available({material:c.forgeMaterial,mana:c.forgeMana,[property]:1}))return fail("forge inputs/capacity");
        if(!riskReady(act))return fail("unstable or insufficient integrity");
        pay({material:c.forgeMaterial,mana:c.forgeMana,[property]:1});if(!trial("forge",act,automatic))return false;birth(property);work(act,"binding");s.stats.forged++;
        if((!automatic||(s.recovery&&cmd.demonstration))&&s.mastery.includes("retire:"+property)&&!s.mastery.includes("forge:"+property))s.mastery.push("forge:"+property);
        event("forged",{id:births[births.length-1].id,operator:act.id,property,automatic});return true;
      }
      if(op==="retire"){
        if(!w||w.integrity<=0||spent.has(id)||!properties.includes(property)||!eligibility(s,w,property))return fail("ineligible retirement");
        if(automatic&&(!(s.recovery&&cmd.demonstration)&&!s.mastery.includes("retire:"+property)||!replacement))return fail("mastery/replacement required");
        const r=replacement?actor(replacement):null;
        if(replacement&&(!r||r.id===id||r.role!=="idle"||!roleCapable(r,w.role)))return fail("replacement unavailable");
        removed.add(id);spent.add(id);give("material",c.retireYield);s.stats.retired++;
        if(property!=="none"){give(property,1);s.stats.harvested[property]++;}
        if((!automatic||(s.recovery&&cmd.demonstration))&&!s.mastery.includes("retire:"+property))s.mastery.push("retire:"+property);
        if(r){r.role=w.role;spent.add(r.id);}
        event("retirement",{id,property,replacement:replacement??null,automatic});return true;
      }
      if(op==="reincarnate"){
        const t=get(target??id);
        if(s.variant!=="C"||!act||act.property!=="runic"||!t||t.integrity<=0||spent.has(t.id)||!properties.includes(property)||!["thermal","binding","both","none"].includes(retain))return fail("runic operator/target required");
        const path="renew:"+t.property+":"+property+":"+retain;
        if(automatic&&!(s.recovery&&cmd.demonstration)&&!s.mastery.includes(path))return fail("renewal demonstration required");
        const cost={material:c.renewMaterial,mana:c.renewMana};
        if(property!=="none"&&property!==t.property)cost[property]=1;
        if(!available(cost))return fail("renewal inputs");
        if(!riskReady(act)||!riskReady(t))return fail("unstable or insufficient integrity");
        pay(cost);
        if(!trial("reincarnate",act,automatic)){
          spent.add(t.id);
          if(s.recovery){if(t.id!==act.id)t.stress=Math.min(s.recovery.maxStress,(t.stress??0)+s.recovery.failureStress);}
          else{removed.add(t.id);s.stats.expired++;event("lineage-lost",{id:t.id,lineage:t.lineage});}
          return false;
        }
        const h={id:t.id,lineage:t.lineage,thermal:retain==="thermal"||retain==="both"?t.thermal:0,binding:retain==="binding"||retain==="both"?t.binding:0};
        removed.add(t.id);spent.add(t.id);
        const n=birth(property,h,true);n.role=roleCapable(n,t.role)?t.role:"idle";s.stats.renewed++;
        // External operator earns binding service. Self-renewal preserves existing history only.
        if(act.id!==t.id)work(act,"binding");
        if((!automatic||(s.recovery&&cmd.demonstration))&&!s.mastery.includes("reincarnate"))s.mastery.push("reincarnate");
        if((!automatic||(s.recovery&&cmd.demonstration))&&!s.mastery.includes(path))s.mastery.push(path);
        event("reincarnation",{old:t.id,new:n.id,lineage:n.lineage,automatic});return true;
      }
      if(op==="craft"){
        if(s.variant!=="A"||!properties.slice(1).includes(property))return fail("fixed recipe variant only");
        const cost={material:2,mana:4};
        if(!available(cost))return fail("craft inputs");
        pay(cost);give(property,1);s.stats.harvested[property]++;return true;
      }
      return fail("unknown command");
    }
    // Phase 1: source output, manual actions in listed order. Output is next-tick usable.
    if(!experimental.noSource){give("remains",s.tick%(c.remainsInterval??1)===0?c.remainsRate:0);give("mana",s.tick%(c.manaInterval??1)===0?c.baselineMana:0);}
    for(const cmd of commands){
      const automatic=!!s.recovery&&!!experimental.automatic;
      if(!automatic)s.stats.manual++;
      process(cmd,automatic);
    }
    // Phase 2: bounded policy. A simple guard uses a pre-existing idle reserve; no hidden grants.
    if(policy){
      if(policy.reclaimBelow!==undefined&&s.inventory.material<policy.reclaimBelow)process({op:"reclaim"},true);
      if(policy.renewAt!==undefined&&s.mastery.includes("reincarnate")){
        const candidates=s.workers.filter(w=>!removed.has(w.id)&&!spent.has(w.id)&&w.integrity<=policy.renewAt).sort((a,b)=>a.integrity-b.integrity||a.id-b.id);
        for(const t of candidates){
          const runic=s.workers.find(w=>actor(w.id)&&w.property==="runic"&&w.id!==t.id)??(t.property==="runic"?actor(t.id):null);
          if(runic&&s.mastery.includes("renew:"+t.property+":"+t.property+":both"))process({op:"reincarnate",operator:runic.id,target:t.id,property:t.property,retain:"both"},true);
        }
      }
      if(policy.retireAt!==undefined){
        for(const w of s.workers){
          if(!actor(w.id)||w.role==="idle"||w.integrity>policy.retireAt)continue;
          const p=policy.harvest??"none";
          const reserve=s.workers.find(x=>x.id!==w.id&&actor(x.id)&&x.role==="idle"&&x.property===w.property);
          if(reserve&&eligibility(s,w,p)&&s.mastery.includes("retire:"+p))process({op:"retire",id:w.id,property:p,replacement:reserve.id},true);
        }
      }
      // Explicit, mastered succession paths, not an autonomous research planner.
      for(const rule of policy.succession??[]){
        const p=rule.property;
        if(!s.mastery.includes("forge:"+p)||s.variant!=="C")continue;
        const living=()=>s.workers.filter(w=>!removed.has(w.id)&&w.property===p).length+births.filter(w=>w.property===p).length;
        const forgeCost={material:c.forgeMaterial,mana:c.forgeMana,[p]:1};
        if(living()<rule.count&&size()<c.technicalCap&&available(forgeCost)){
          const binder=s.workers.find(w=>actor(w.id)&&w.binding>=c.bindingNeed);
          if(binder)process({op:"forge",operator:binder.id,property:p},true);
        }
        // Harvest from a cultivated blank only when one spare blank exists.
        // An idle replacement is reserved atomically by the existing retirement contract.
        if(living()<rule.count&&s.inventory[p]===0&&pending[p]===0){
          const donor=s.workers.find(w=>actor(w.id)&&w.property==="none"&&w.integrity<=rule.harvestAt&&eligibility(s,w,p));
          const spare=s.workers.find(w=>actor(w.id)&&w.property==="none"&&w.role==="idle"&&w.id!==donor?.id);
          if(donor&&spare)process({op:"retire",id:donor.id,property:p,replacement:spare.id},true);
        }
      }
      // Deliberately simple declarative staffing ratio; no per-scenario hidden strategy.
      if(policy.bindingShare!==undefined){
        const active=s.workers.filter(w=>actor(w.id));
        const goal=Math.max(0,Math.min(c.technicalCap,policy.target??c.technicalCap));
        const reserveCount=Math.min(policy.idleReserve??0,Math.max(0,active.length-2));
        const reserves=new Set(active.filter(w=>w.property==="none").slice().sort((a,b)=>b.integrity-a.integrity||b.id-a.id).slice(0,reserveCount).map(w=>w.id));
        const staffed=active.filter(w=>!reserves.has(w.id));
        const bindCount=Math.min(staffed.length,Math.max(0,(policy.bindingShare>0&&active.length>0?Math.max(1,Math.floor(active.length*policy.bindingShare)):0)));
        const ordered=[...staffed].sort((a,b)=>(b.property==="binding")-(a.property==="binding")||a.id-b.id);
        const bindIds=new Set(ordered.slice(0,bindCount).map(w=>w.id));
        for(const w of active){
          if(reserves.has(w.id)){w.role="idle";continue;}
          if(policy.reserve&&w.role==="idle"&&active.length>goal)continue;
          w.role=bindIds.has(w.id)?(policy.preferRebuild&&w.property==="binding"&&s.inventory.material>=c.rebuildMaterial?"reconstruct":"animate"):(policy.convert&&w.property==="thermal"?"convert":"ambient");
        }
      }
    }
    // Phase 3: assigned work, stable ID order. Outputs cannot fund same-tick work.
    for(const w of s.workers){
      if(s.recovery&&experimental.explicitOnly)break;
      if(!actor(w.id)||w.role==="idle")continue;
      if(w.role==="ambient"){give("mana",c.ambient);work(w,"thermal");s.stats.ambient++;}
      else if(w.role==="convert"){
        if(s.variant!=="C"||w.property!=="thermal"||!available({remains:1})){reject("convert","thermal property/remains");continue;}
        pay({remains:1});if(!trial("convert",w,true))continue;give("mana",c.conversion);work(w,"thermal");s.stats.converted++;
      }else if(w.role==="animate"||w.role==="reconstruct"){
        if(policy?.target!==undefined&&size()>=policy.target)continue;
        process({op:w.role,operator:w.id},true);
      }
    }
    // Phase 4: predictable natural decay. Exhausted forms are removed without harvest.
    // Births are not aged until their first full tick.
    for(const w of s.workers){if(removed.has(w.id))continue;if(s.recovery)w.stress=Math.max(0,(w.stress??0)-1);
      w.integrity-=c.decay+(s.recovery?(w.stress??0):0);
      if(w.integrity<=0){removed.add(w.id);s.stats.expired++;event("expired",{id:w.id});}}
    s.workers=s.workers.filter(w=>!removed.has(w.id)).concat(births);
    for(const k of keys)s.inventory[k]+=pending[k];
    return s;
  }
  // Pre-civilization: the immortal essence is the sole actor. No passive
  // source output, mortal forms, decay or inherited capabilities before founding.
  function awakeningStart(){return {tick:0,mana:0,remains:0,embodied:false,ready:false,manual:0,drawn:false,events:[]};}
  function awakeningStep(original,action=null){
    if(original.ready)throw Error("Already founded");
    if(![null,"draw","recover","embody","animate"].includes(action))throw Error("Unknown awakening action");
    const s=clone(original),cost=defaults.bindMana;s.tick++;s.events=[];
    const pay=(r,m)=>{if(s.remains<r||s.mana<m)throw Error("Insufficient remains or mana");s.remains-=r;s.mana-=m;};
    if(action==="draw"){s.mana+=defaults.ambient;s.drawn=true;s.events.push({type:"essence-draw",mana:defaults.ambient});}
    if(action==="recover"){if(!s.drawn)throw Error("First draw ambient mana");if(!s.embodied)pay(0,1);s.remains++;s.events.push({type:"personal-recovery",remains:1,mana:s.embodied?0:1});}
    if(action==="embody"){if(s.embodied)throw Error("Already embodied");pay(1,cost);s.embodied=true;s.events.push({type:"embodiment",remains:1,mana:cost});}
    if(action==="animate"){if(!s.embodied)throw Error("Create your own vessel first");pay(1,cost);s.ready=true;s.events.push({type:"first-animation",remains:1,mana:cost});}
    if(action!==null)s.manual++;
    return s;
  }
  function replayAwakening(journal){
    if(!Array.isArray(journal)||journal.length>100000)throw Error("Invalid awakening journal");
    let s=awakeningStart();for(const action of journal)s=awakeningStep(s,action);return s;
  }
  function originFoundation(journal){
    const end=replayAwakening(journal);if(!end.ready||journal.at(-1)!=="animate")throw Error("First worker has not been paid for");
    const prior=replayAwakening(journal.slice(0,-1));
    let s=initial("expansion",{}, "C",{emptyStart:true});s.tick=prior.tick;s.stats.manual=prior.manual;s.inventory.mana=prior.mana;s.inventory.remains=prior.remains;
    s=step(s,[{op:"animate"}],null,{explicitOnly:true,noSource:true});
    if(s.tick!==end.tick||s.inventory.mana!==end.mana||s.inventory.remains!==end.remains||s.workers.length!==1||s.stats.births!==1)throw Error("Origin accounting mismatch");
    return s;
  }
  function run(s,n,policy=null,commandsAt={}){
    const trace=[];
    for(let i=0;i<n;i++){s=step(s,commandsAt[i]??[],policy);trace.push({tick:s.tick,population:s.workers.length,...s.inventory,births:s.stats.births,losses:s.stats.expired+s.stats.retired,renewed:s.stats.renewed,manual:s.stats.manual});}
    return {state:s,trace};
  }
  return {initial,step,run,eligibility,fixtures,defaults,enableReliability,reliability,architectureWeights,awakeningStart,awakeningStep,replayAwakening,originFoundation};
}

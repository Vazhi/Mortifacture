import { createEngine } from './engine.mjs';
import { createRecoveryEngine } from './recovery.mjs';
import { lifecycleRequests } from './lifecycle.mjs';
import { createObjectiveExperiment } from './objectives.mjs';

// Supported public headless sessions are protected productive-mode variant C.
// The historical raw kernel and experimental forced outcomes are not public commands.
export function createSessionAPI(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment){
 const x=createRecoveryEngine(createEngine),e=x.e,o=createObjectiveExperiment(createEngine,createRecoveryEngine,lifecycleRequests);
 const keys=["remains","material","mana","thermal","binding","runic"],props=["none","thermal","binding","runic"],roles=["idle","ambient","convert","animate","reconstruct"],names=["expansion","conservation","continuity"],retain=["none","thermal","binding","both"],clone=v=>JSON.parse(JSON.stringify(v));
 const demand=(v,msg)=>{if(!v)throw Error(msg);},obj=v=>v!==null&&typeof v==="object"&&!Array.isArray(v),nat=v=>Number.isSafeInteger(v)&&v>=0,id=v=>nat(v)&&v>0;
 const exact=(v,fields)=>obj(v)&&Object.keys(v).length===fields.length&&fields.every(k=>Object.hasOwn(v,k));
 const subset=(v,fields)=>obj(v)&&Object.keys(v).every(k=>fields.includes(k));
 const stocks=v=>exact(v,keys)&&keys.every(k=>nat(v[k]));
 const masteryKey=k=>typeof k==="string"&&(/^(retire:(none|thermal|binding|runic)|forge:(thermal|binding|runic)|reincarnate|renew:(none|thermal|binding|runic):(none|thermal|binding|runic):(none|thermal|binding|both))$/.test(k));
 const weights=v=>exact(v,props.slice(1))&&props.slice(1).every(k=>Number.isFinite(v[k])&&v[k]>=0)&&Math.abs(Object.values(v).reduce((a,b)=>a+b,0)-1)<1e-9;
 const countMap=v=>subset(v,["convert","animate","reconstruct","forge","reincarnate"])&&Object.values(v).every(nat);
 const fields={assign:["id","role"],ambient:["operator"],convert:["operator"],animate:["operator","mode"],reconstruct:["operator"],forge:["operator","property"],retire:["id","property","replacement"],reincarnate:["operator","target","property","retain"],reclaim:[]};
 function command(c){
   demand(obj(c)&&Object.hasOwn(fields,c.op)&&exact(c,["op",...fields[c.op]]),"Malformed command");
   for(const k of ["id","operator","target","replacement"])if(Object.hasOwn(c,k))demand(id(c[k]),"Invalid entity ID");
   if(Object.hasOwn(c,"property"))demand(props.includes(c.property)&&(c.op!=="forge"||c.property!=="none"),"Invalid property");
   if(c.op==="assign")demand(roles.includes(c.role),"Invalid role");
   if(c.op==="animate")demand(["conservative","ambitious"].includes(c.mode),"Invalid animation mode");
   if(c.op==="reincarnate")demand(retain.includes(c.retain),"Invalid retained history");
   return c;
 }
 const statKeys=["manual","births","retired","expired","renewed","work","blocked","harvested","ambient","converted","animated","reconstructed","forged","reclaimed"];
 function validateState(s){
   demand(exact(s,["version","name","variant","config","tick","nextId","inventory","workers","mastery","stats","events","reliability","recovery"])&&s.version===1&&names.includes(s.name)&&s.variant==="C"&&nat(s.tick)&&id(s.nextId),"Invalid engine state");
   const c=s.config,base=Object.keys(e.defaults);demand(subset(c,[...base,"remainsInterval"])&&base.every(k=>nat(c[k]))&&(!Object.hasOwn(c,"remainsInterval")||id(c.remainsInterval)),"Invalid configuration");
   demand(c.baselineMana>=1&&c.integrity>=1&&c.integrity<=1000&&c.decay>=1&&c.ambient>=1&&c.bindMana>=1&&c.remainsRate>=1&&c.technicalCap>=3*c.integrity+3&&c.technicalCap<=10000&&c.integrity>Math.max(c.remainsInterval??1,Math.ceil((c.bindMana+1)/c.ambient))*c.decay+Math.ceil((c.bindMana+1)/c.ambient)*c.wear+c.decay&&["thermalNeed","bindingNeed","conversion","rebuildMaterial","forgeMaterial","forgeMana","renewMaterial","renewMana","reclaimYield","retireYield"].every(k=>id(c[k])),"Unsupported protected configuration");
   demand(stocks(s.inventory)&&Array.isArray(s.workers)&&s.workers.length<=Math.min(c.technicalCap,3*c.integrity+1),"Invalid inventory or workforce");
   const ids=new Set(),lineages=new Set();
   for(const w of s.workers){
     demand(subset(w,["id","lineage","predecessor","property","thermal","binding","integrity","role","stress"])&&id(w.id)&&w.id<s.nextId&&id(w.lineage)&&w.lineage<=w.id&&!ids.has(w.id)&&!lineages.has(w.lineage)&&props.includes(w.property)&&roles.includes(w.role)&&nat(w.thermal)&&nat(w.binding)&&id(w.integrity)&&w.integrity<=c.integrity&&nat(w.stress??0)&&(w.stress??0)<=3,"Invalid or duplicate form");
     demand(w.predecessor===null?w.lineage===w.id:id(w.predecessor)&&w.lineage<=w.predecessor&&w.predecessor<w.id,"Invalid lineage predecessor");
     ids.add(w.id);lineages.add(w.lineage);
   }
   demand(Array.isArray(s.mastery)&&s.mastery.every(masteryKey)&&new Set(s.mastery).size===s.mastery.length&&s.mastery.filter(k=>k.startsWith("forge:")).every(k=>s.mastery.includes(k.replace("forge:","retire:")))&&(!s.mastery.some(k=>k.startsWith("renew:"))||s.mastery.includes("reincarnate")),"Invalid mastery");
   const st=s.stats;demand(exact(st,statKeys)&&statKeys.filter(k=>k!=="harvested").every(k=>nat(st[k]))&&exact(st.harvested,props.slice(1))&&Object.values(st.harvested).every(nat)&&st.births===st.animated+st.reconstructed+st.forged&&s.nextId===3+st.births+st.renewed&&s.workers.length===2+st.births-st.retired-st.expired,"Invalid accounting");
   const q=s.reliability;demand(exact(q,["rng","weights","attempts","failures"])&&id(q.rng)&&q.rng<=4294967295&&weights(q.weights)&&countMap(q.attempts)&&countMap(q.failures)&&Object.entries(q.failures).every(([k,v])=>v<=(q.attempts[k]??0)),"Invalid random state");
   const r=s.recovery;demand(subset(r,["productive","conservativeMana","conservativeBirths","failureStress","maxStress","transition","history","authorizations","guarded","flow","deterministic"])&&r.productive===true&&r.conservativeMana===c.bindMana+1&&r.failureStress===2&&r.maxStress===3&&nat(r.conservativeBirths)&&r.conservativeBirths<=st.animated&&nat(r.authorizations)&&nat(r.guarded)&&Array.isArray(r.history)&&Array.isArray(s.events)&&s.events.every(ev=>obj(ev)&&typeof ev.type==="string"),"Invalid recovery state");
   demand(r.deterministic===undefined||r.deterministic===true&&Object.keys(q.attempts).length===0&&Object.keys(q.failures).length===0,"Invalid deterministic mode");
   if(r.flow!==undefined)demand(exact(r.flow,["spent","produced"])&&stocks(r.flow.spent)&&stocks(r.flow.produced),"Invalid resource flow");
   for(const h of r.history)demand(exact(h,["path","started","ended","outcome","reason","attempts","expose"])&&masteryKey(h.path)&&h.path.startsWith("renew:")&&nat(h.started)&&nat(h.ended)&&h.started<=h.ended&&h.ended<=s.tick&&["advancement","stagnation","collapse","unverified"].includes(h.outcome)&&typeof h.reason==="string"&&nat(h.attempts)&&typeof h.expose==="boolean","Invalid transition history");
   demand(r.authorizations===r.history.length+(r.transition===null?0:1),"Invalid authorization count");
   if(r.transition!==null){
     const t=r.transition;demand(exact(t,["command","ids","path","expose","started","attempts"])&&obj(t.command)&&t.command.demonstration===true&&Array.isArray(t.ids)&&typeof t.expose==="boolean"&&nat(t.started)&&t.started<=s.tick&&nat(t.attempts),"Invalid active transition");
     const {demonstration,...cmd}=t.command;command(cmd);demand(cmd.op==="reincarnate","Invalid transition operation");
     const a=s.workers.find(w=>w.id===cmd.operator),b=s.workers.find(w=>w.id===cmd.target);
     demand(a?.property==="runic"&&!!b&&JSON.stringify(t.ids)===JSON.stringify([...new Set([cmd.operator,cmd.target])])&&t.path==="renew:"+b.property+":"+cmd.property+":"+cmd.retain&&!s.mastery.includes(t.path),"Invalid transition participants/path");
     if(!t.expose)demand(!!x.witness(s,t.ids),"Missing committed recovery witness");
   }
   return s;
 }
 function policy(s,p){
   demand(p===null||typeof p==="string"&&Object.hasOwn(o.policies[s.name],p),"Unknown policy");return p;
 }
 const sample=s=>({tick:s.tick,pop:s.workers.length,births:s.stats.births,reconstructed:s.stats.reconstructed,retired:s.stats.retired,material:s.inventory.material});
 function objective(s,lineage){
   demand(s.name!=="continuity"?lineage===null:id(lineage)&&s.workers.some(w=>w.lineage===lineage),"Select an existing lineage for Continuity");
   return {name:s.name,lineage,trace:[sample(s)],renewals:0,qualifiedUses:0,completed:null};
 }
 function validateSession(v){
   demand(exact(v,["schema","state","policy","objective","artifact"])&&v.schema===1,"Unknown session schema");
   const s=validateState(v.state),j=v.objective;policy(s,v.policy);
   demand(exact(v.artifact,["target","investigated"])&&v.artifact.target===artifactTarget(s.name)&&Array.isArray(v.artifact.investigated)&&v.artifact.investigated.every(k=>masteryKey(k)&&k!=="reincarnate")&&new Set(v.artifact.investigated).size===v.artifact.investigated.length,"Invalid artifact knowledge");
   demand(exact(j,["name","lineage","trace","renewals","qualifiedUses","completed"])&&j.name===s.name&&(s.name==="continuity"?id(j.lineage)&&j.lineage<s.nextId:j.lineage===null)&&Array.isArray(j.trace)&&j.trace.length>=1&&j.trace.length<=31&&nat(j.renewals)&&nat(j.qualifiedUses),"Invalid selected objective");
   for(let i=0;i<j.trace.length;i++){const t=j.trace[i];demand(exact(t,["tick","pop","births","reconstructed","retired","material"])&&Object.values(t).every(nat)&&t.tick<=s.tick&&(!i||t.tick===j.trace[i-1].tick+1),"Invalid objective history");}
   demand(Object.entries(sample(s)).every(([k,val])=>j.trace.at(-1)[k]===val),"Objective history does not match current state");
   if(j.completed!==null)demand(exact(j.completed,["tick","evidence"])&&nat(j.completed.tick)&&j.completed.tick<=s.tick&&obj(j.completed.evidence),"Invalid completion record");
   return v;
 }
 function record(j,before,s,routine){
   if(!routine){j.trace=[sample(s)];return;}
   j.trace.push(sample(s));if(j.trace.length>31)j.trace.shift();
   for(const ev of s.events){
     if(ev.type==="reincarnation"){const old=before.workers.find(w=>w.id===ev.old),next=s.workers.find(w=>w.id===ev.new);if(old?.lineage===j.lineage&&old.binding>=s.config.bindingNeed&&next?.binding===old.binding)j.renewals++;}
     if(ev.type==="forged"){const w=before.workers.find(w=>w.id===ev.operator);if(w?.lineage===j.lineage&&w.predecessor!==null&&w.binding>=s.config.bindingNeed&&j.renewals>=2)j.qualifiedUses++;}
   }
   if(j.completed)return;
   const end=j.trace.at(-1);let evidence=null;
   if(j.name==="expansion"&&j.trace.length>=13){const b=j.trace.at(-13);if(end.pop-b.pop>=3&&end.births-b.births>=3)evidence={startPopulation:b.pop,endPopulation:end.pop,births:end.births-b.births};}
   if(j.name==="conservation"&&j.trace.length>=31){const b=j.trace[0],births=end.births-b.births,reconstructed=end.reconstructed-b.reconstructed,minPopulation=Math.min(...j.trace.slice(1).map(t=>t.pop));if(minPopulation>=3&&end.pop>=b.pop&&reconstructed>=4&&reconstructed*2>=births&&end.retired>b.retired&&end.material>=b.material)evidence={startPopulation:b.pop,endPopulation:end.pop,minPopulation,births,reconstructed,retired:end.retired-b.retired,materialChange:end.material-b.material};}
   if(j.name==="continuity"&&j.renewals>=2&&j.qualifiedUses>=1&&s.workers.some(w=>w.lineage===j.lineage&&w.binding>=s.config.bindingNeed))evidence={lineage:j.lineage,renewals:j.renewals,qualifiedUses:j.qualifiedUses};
   if(evidence)j.completed={tick:s.tick,evidence};
 }
 const artifactTarget=name=>({expansion:"thermal",conservation:"binding",continuity:"runic"}[name]);
 function requirements(s,path){
   demand(masteryKey(path)&&path!=="reincarnate","Unknown investigation");const [op,p,to,keep]=path.split(":"),c=s.config;
   if(op==="retire")return {operation:op,property:p,thermal:p==="thermal"||p==="runic"?c.thermalNeed:0,binding:p==="binding"||p==="runic"?c.bindingNeed:0,consumesForm:true,output:{material:c.retireYield,...(p==="none"?{}:{[p]:1})},automaticReplacement:true};
   if(op==="forge")return {operation:op,property:p,binding:c.bindingNeed,cost:{material:c.forgeMaterial,mana:c.forgeMana,[p]:1},prerequisite:"retire:"+p};
   return {operation:"reincarnate",from:p,to,retain:keep,operator:"runic",cost:{material:c.renewMaterial,mana:c.renewMana,...(to!=="none"&&to!==p?{[to]:1}:{})},consumesForm:true};
 }
 function inspect(v){validateSession(v);const s=v.state;return {artifact:{target:v.artifact.target,clue:{thermal:"Gather mana through successful thermal service.",binding:"Create forms through successful binding service.",runic:"Cultivate both service histories on the same form."}[v.artifact.target],known:Object.fromEntries(v.artifact.investigated.map(k=>[k,requirements(s,k)]))},objective:clone(v.objective),policy:v.policy,recovery:x.witness(s,s.recovery.transition?.ids??[]),activeTransition:clone(s.recovery.transition)};}
 function start(name,seed,w,{lineage=null,policy:p=null,config={},mode="deterministic"}={}){
   // Baseline mana zero is a stress fixture, not an advertised depleted-founder start.
   demand(names.includes(name)&&["deterministic","seeded"].includes(mode)&&weights(w)&&subset(config,["remainsInterval","baselineMana"])&&(config.baselineMana===undefined||id(config.baselineMana)),"Unsupported public foundation");
   const s=x.enable(e.initial(name,config),seed,w,{productive:true,deterministic:mode==="deterministic"});
   return validateSession({schema:1,state:s,policy:policy(s,p),objective:objective(s,lineage),artifact:{target:artifactTarget(name),investigated:[]}});
 }
 function dispatch(original,action){
   validateSession(original);demand(obj(action)&&typeof action.type==="string","Invalid action");
   const v=clone(original),s=v.state;let next=s,routine=false;
   switch(action.type){
     case "investigate":demand(exact(action,["type","path"]),"Malformed investigation");requirements(s,action.path);if(!v.artifact.investigated.includes(action.path))v.artifact.investigated.push(action.path);break;
     case "policy":demand(exact(action,["type","name"]),"Malformed policy");v.policy=policy(s,action.name);break;
     case "tick":{
       demand(exact(action,["type"])||exact(action,["type","commands"]),"Malformed tick");
       const cmds=Object.hasOwn(action,"commands")?action.commands:v.policy===null?[]:o.requests(s,{...o.policies[s.name][v.policy],lineage:v.objective.lineage});
       demand(Array.isArray(cmds)&&cmds.length<=s.config.technicalCap*2,"Invalid command batch");cmds.forEach(command);
       next=x.routineBatch(s,cmds);routine=!Object.hasOwn(action,"commands");if(!routine)next.stats.manual++;break;
     }
     case "demonstrate":demand(exact(action,["type","command"]),"Malformed demonstration");command(action.command);next=x.demonstrate(s,action.command);break;
     case "authorize":demand(exact(action,["type","command","expose"])&&typeof action.expose==="boolean","Malformed authorization");command(action.command);next=x.authorize(s,action.command,action.expose);break;
     case "resolve":demand(exact(action,["type"])||exact(action,["type","production"]),"Malformed resolution");if(action.production!==undefined)command(action.production);next=x.transitionStep(s,undefined,action.production??null);break;
     case "abort":demand(exact(action,["type"]),"Malformed abort");next=x.abort(s);break;
     case "selectLineage":demand(exact(action,["type","lineage"])&&s.name==="continuity"&&!s.recovery.transition&&!v.objective.completed,"Cannot change completed or active objective");v.objective=objective(s,action.lineage);break;
     case "manualAnimate":{
       demand(exact(action,["type"])&&!s.recovery.transition&&s.inventory.remains>=1&&s.inventory.mana>=s.config.bindMana&&s.workers.length<s.config.technicalCap,"Manual animation unavailable");
       next=e.step(s,[{op:"animate"}],null,{explicitOnly:true});demand(next.stats.animated===s.stats.animated+1&&(!x.witness(s)||!!x.witness(next)),"Manual animation would violate protection");break;
     }
     case "founder":{
       demand(exact(action,["type"])&&!s.recovery.transition&&!s.workers.length&&s.config.baselineMana>0,"Founder action requires an empty workforce and supported source supply");
       // The lich waits for actual source income, or pays normal animation cost.
       const can=s.inventory.remains>=1&&s.inventory.mana>=s.config.bindMana;
       next=e.step(s,can?[{op:"animate"}]:[],null,{explicitOnly:true});
       break;
     }
     default:throw Error("Unknown action");
   }
   v.state=next;if(next!==s)record(v.objective,s,next,routine);
   return validateSession(v);
 }
 function save(v){validateSession(v);return JSON.stringify(v);}
 function load(serialized){demand(typeof serialized==="string"&&serialized.length<=10_000_000,"Invalid save payload");return validateSession(JSON.parse(serialized));}
 return {start,dispatch,save,load,inspect,validateSession,validateState};
}

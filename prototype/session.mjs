import { createEngine } from './engine.mjs';
import { createRecoveryEngine } from './recovery.mjs';
import { lifecycleRequests } from './lifecycle.mjs';
import { createObjectiveExperiment } from './objectives.mjs';
import { createScarcityExperiment } from './scarcity.mjs';

// Supported public headless sessions are protected productive-mode variant C.
// The historical raw kernel and experimental forced outcomes are not public commands.
export function createSessionAPI(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment,scarcityFactory=createScarcityExperiment){
 const x=createRecoveryEngine(createEngine),e=x.e,o=createObjectiveExperiment(createEngine,createRecoveryEngine,lifecycleRequests),scarcity=scarcityFactory(createEngine,createRecoveryEngine);
 o.policies.conservation.materialFirst={recycle:true,reclaim:true,preferMaterial:true,target:10,binders:2};
 o.policies.continuity.renew.allowSelfSupport=true;o.policies.continuity.late.allowSelfSupport=true;
 for(const p of [o.policies.continuity.renew,o.policies.continuity.late]){p.materialReserve=6;p.reclaimMinimum=2;}
 const candidate={expansion:{manaInterval:6,ambient:1},conservation:{remainsInterval:6},continuity:{remainsRate:1,remainsInterval:4}};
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
 function validateState(s,initialPopulation=2){
   demand(exact(s,["version","name","variant","config","tick","nextId","inventory","workers","mastery","stats","events","reliability","recovery"])&&s.version===1&&names.includes(s.name)&&s.variant==="C"&&nat(s.tick)&&id(s.nextId),"Invalid engine state");
   const c=s.config,base=Object.keys(e.defaults);demand(subset(c,[...base,"remainsInterval","manaInterval"])&&base.every(k=>nat(c[k]))&&(!Object.hasOwn(c,"remainsInterval")||id(c.remainsInterval))&&(!Object.hasOwn(c,"manaInterval")||id(c.manaInterval)),"Invalid configuration");
   demand(c.baselineMana>=1&&c.integrity>=1&&c.integrity<=1000&&c.decay>=1&&c.ambient>=1&&c.bindMana>=1&&c.remainsRate>=1&&c.technicalCap>=3*c.integrity+3&&c.technicalCap<=10000&&c.integrity>Math.max(c.remainsInterval??1,Math.ceil((c.bindMana+1)/c.ambient))*c.decay+Math.ceil((c.bindMana+1)/c.ambient)*c.wear+c.decay&&["thermalNeed","bindingNeed","conversion","rebuildMaterial","forgeMaterial","forgeMana","renewMaterial","renewMana","reclaimYield","retireYield"].every(k=>id(c[k])),"Unsupported protected configuration");
   demand(stocks(s.inventory)&&Array.isArray(s.workers)&&s.workers.length<=Math.min(c.technicalCap,3*c.integrity+1),"Invalid inventory or workforce");
   const ids=new Set(),lineages=new Set();
   for(const w of s.workers){
     demand(subset(w,["id","lineage","predecessor","property","thermal","binding","integrity","role","stress"])&&id(w.id)&&w.id<s.nextId&&id(w.lineage)&&w.lineage<=w.id&&!ids.has(w.id)&&!lineages.has(w.lineage)&&props.includes(w.property)&&roles.includes(w.role)&&(w.role!=="convert"||w.property==="thermal")&&(w.role!=="reconstruct"||w.property==="binding")&&nat(w.thermal)&&nat(w.binding)&&id(w.integrity)&&w.integrity<=c.integrity&&nat(w.stress??0)&&(w.stress??0)<=3,"Invalid or duplicate form");
     demand(w.predecessor===null?w.lineage===w.id:id(w.predecessor)&&w.lineage<=w.predecessor&&w.predecessor<w.id,"Invalid lineage predecessor");
     ids.add(w.id);lineages.add(w.lineage);
   }
   demand(Array.isArray(s.mastery)&&s.mastery.every(masteryKey)&&new Set(s.mastery).size===s.mastery.length&&s.mastery.filter(k=>k.startsWith("forge:")).every(k=>s.mastery.includes(k.replace("forge:","retire:")))&&(!s.mastery.some(k=>k.startsWith("renew:"))||s.mastery.includes("reincarnate")),"Invalid mastery");
   const st=s.stats;demand(exact(st,statKeys)&&statKeys.filter(k=>k!=="harvested").every(k=>nat(st[k]))&&exact(st.harvested,props.slice(1))&&Object.values(st.harvested).every(nat)&&st.births===st.animated+st.reconstructed+st.forged&&s.nextId===initialPopulation+1+st.births+st.renewed&&s.workers.length===initialPopulation+st.births-st.retired-st.expired,"Invalid accounting");
   const q=s.reliability;demand(subset(q,["rng","weights","attempts","failures","architecture"])&&(q.architecture===undefined||q.architecture===true)&&id(q.rng)&&q.rng<=4294967295&&weights(q.weights)&&countMap(q.attempts)&&countMap(q.failures)&&Object.entries(q.failures).every(([k,v])=>v<=(q.attempts[k]??0)),"Invalid random state");
   const r=s.recovery;demand(subset(r,["productive","conservativeMana","conservativeBirths","failureStress","maxStress","transition","history","authorizations","guarded","flow","deterministic"])&&r.productive===true&&r.conservativeMana===c.bindMana+1&&r.failureStress===2&&r.maxStress===3&&nat(r.conservativeBirths)&&r.conservativeBirths<=st.animated&&nat(r.authorizations)&&nat(r.guarded)&&Array.isArray(r.history)&&Array.isArray(s.events)&&s.events.every(ev=>obj(ev)&&typeof ev.type==="string"),"Invalid recovery state");
   demand(r.deterministic===undefined||r.deterministic===true&&!q.architecture&&Object.keys(q.attempts).length===0&&Object.keys(q.failures).length===0,"Invalid deterministic mode");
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
   if(p===null)return p;
   if(p?.name==="routes"){
     const z=p.overrides;
     demand(exact(p,["name","overrides"])&&exact(z,["target","property","harvestAt","renewAt","retire","forge","renew","cultivate","reclaim","specialists"])&&id(z.target)&&z.target<=s.config.technicalCap&&props.slice(1).includes(z.property)&&id(z.harvestAt)&&z.harvestAt<=s.config.integrity&&id(z.renewAt)&&z.renewAt<=s.config.integrity&&id(z.specialists)&&z.specialists<=s.config.technicalCap&&["retire","forge","renew","cultivate","reclaim"].every(k=>typeof z[k]==="boolean"),"Invalid route policy");
     return clone(p);
   }
   if(typeof p==="string"){demand(Object.hasOwn(o.policies[s.name],p),"Unknown policy");return p;}
   demand(exact(p,["name","overrides"])&&Object.hasOwn(o.policies[s.name],p.name),"Unknown policy");
   const permitted={expansion:["risky","thermal"],conservation:p.name==="materialFirst"?["target","binders","preferMaterial","reclaim"]:["target","specialists","harvestAt","preferRebuild","horizontal"],continuity:["renew","renewAt","materialReserve","reclaimMinimum","allowSelfSupport"]}[s.name];
   demand(subset(p.overrides,permitted),"Unknown policy option");
   for(const [k,v] of Object.entries(p.overrides)){
     if(["target","specialists","binders","harvestAt","renewAt","materialReserve","reclaimMinimum"].includes(k))demand(id(v)&&v<=(k==="target"?s.config.technicalCap:["specialists","binders","materialReserve","reclaimMinimum"].includes(k)?s.config.technicalCap:s.config.integrity),"Invalid policy threshold");
     else demand(typeof v==="boolean","Invalid policy flag");
   }
   return clone(p);
 }
 function routeRequests(s,p){
   const c=s.config,inv=s.inventory,ws=s.workers.slice().sort((a,b)=>b.integrity-a.integrity||a.id-b.id),out=[],used=new Set();
   const free=w=>!used.has(w.id),stable=w=>free(w)&&w.integrity>c.decay+1&&!w.stress;
   const add=(cmd,...ids)=>{out.push(cmd);ids.forEach(i=>used.add(i));};
   let risky=false,born=false;const k=p.property,eligible=w=>e.eligibility(s,w,k);
   if(p.reclaim&&inv.remains>1&&inv.material<Math.max(c.forgeMaterial,c.renewMaterial)*2)add({op:"reclaim"});
   if(p.renew&&inv.material>=c.renewMaterial&&inv.mana>=c.renewMana){
     for(const t of ws.filter(w=>stable(w)&&w.integrity<=p.renewAt&&s.mastery.includes("renew:"+w.property+":"+w.property+":both")).sort((a,b)=>a.integrity-b.integrity)){
       const r=ws.find(w=>stable(w)&&w.property==="runic"&&w.id!==t.id)??(t.property==="runic"?t:null);
       if(r){add({op:"reincarnate",operator:r.id,target:t.id,property:t.property,retain:"both"},r.id,t.id);risky=true;break;}
     }
   }
   if(p.retire&&s.mastery.includes("retire:"+k)&&inv[k]===0){
     const donor=ws.filter(w=>free(w)&&w.property==="none"&&eligible(w)&&w.integrity<=p.harvestAt).sort((a,b)=>a.integrity-b.integrity)[0];
     const spare=ws.find(w=>free(w)&&w.role==="idle"&&w.id!==donor?.id&&w.integrity>c.decay+1);
     if(donor&&spare&&ws.length>2)add({op:"retire",id:donor.id,property:k,replacement:spare.id},donor.id,spare.id);
   }
   if(p.forge&&!risky&&s.mastery.includes("forge:"+k)&&inv[k]>0&&inv.material>=c.forgeMaterial&&inv.mana>=c.forgeMana&&ws.filter(w=>w.property===k).length<p.specialists){
     const r=ws.find(w=>stable(w)&&w.binding>=c.bindingNeed);
     if(r){add({op:"forge",operator:r.id,property:k},r.id);risky=true;born=true;}
   }
   if(p.cultivate&&!inv[k]&&!ws.some(w=>w.property==="none"&&eligible(w))){
     const donor=ws.filter(w=>free(w)&&w.property==="none"&&w.integrity>2*(Math.max(0,(k==="binding"?0:c.thermalNeed)-w.thermal)+Math.max(0,(k==="thermal"?0:c.bindingNeed)-w.binding))+2).sort((a,b)=>b.thermal+b.binding-a.thermal-a.binding||b.integrity-a.integrity)[0];
     if(donor){
       if(k!=="thermal"&&donor.binding<c.bindingNeed&&!born&&ws.length<p.target&&inv.remains&&inv.mana>=s.recovery.conservativeMana){add({op:"animate",operator:donor.id,mode:"conservative"},donor.id);born=true;}
       else if(k!=="binding"&&donor.thermal<c.thermalNeed)add({op:"ambient",operator:donor.id},donor.id);
     }
   }
   for(const w of ws){
     if(!free(w)||w.role==="idle")continue;
     if(w.role==="ambient")add({op:"ambient",operator:w.id},w.id);
     else if(w.role==="convert"&&!risky&&stable(w)&&w.property==="thermal"&&inv.remains){add({op:"convert",operator:w.id},w.id);risky=true;}
     else if(w.role==="animate"&&!born&&ws.length<p.target&&inv.remains&&inv.mana>=s.recovery.conservativeMana){add({op:"animate",operator:w.id,mode:"conservative"},w.id);born=true;}
     else if(w.role==="reconstruct"&&!born&&!risky&&ws.length<p.target&&stable(w)&&w.property==="binding"&&inv.material>=c.rebuildMaterial&&inv.mana>=c.bindMana){add({op:"reconstruct",operator:w.id},w.id);born=true;risky=true;}
   }
   return out;
 }
 function policyRequests(v){const p=v.policy;if(p===null)return [];if(p?.name==="routes")return routeRequests(v.state,p.overrides);const name=typeof p==="string"?p:p.name;const opts={...o.policies[v.state.name][name],...(typeof p==="object"?p.overrides:{}),lineage:v.objective.lineage};return name==="materialFirst"&&v.state.name==="conservation"?scarcity.requests(v.state,opts):o.requests(v.state,opts);}
 const sample=s=>({tick:s.tick,pop:s.workers.length,births:s.stats.births,reconstructed:s.stats.reconstructed,retired:s.stats.retired,material:s.inventory.material});
 function objective(s,lineage){
   demand(s.name!=="continuity"?lineage===null:id(lineage)&&s.workers.some(w=>w.lineage===lineage),"Select an existing lineage for Continuity");
   return {name:s.name,lineage,trace:[sample(s)],renewals:0,qualifiedUses:0,completed:null};
 }
 function recoveryStatus(v){
   const s=v.state,t=s.recovery.transition;
   if(t?.expose)return "exposed";
   if(x.witness(s,t?.ids??[]))return "protected";
   return s.workers.length?"uncertified":"collapsed";
 }
 function validateSession(v){
   demand(exact(v,["schema","fixture","state","policy","objective","artifact","exposure"])&&v.schema===2,"Unknown session schema");
   const s=validateState(v.state,v.fixture==="origin"?0:2),j=v.objective;policy(s,v.policy);
   const status=recoveryStatus(v),r=s.recovery;
   if(status==="protected")demand(v.exposure===null,"Stale exposure marker");
   else{
     demand(exact(v.exposure,["authorization"])&&id(v.exposure.authorization)&&v.exposure.authorization===r.authorizations,"Missing current explicit exposure");
     if(status==="exposed")demand(r.transition?.expose===true,"Invalid active exposure");
     else demand(!r.transition&&r.history.at(-1)?.expose===true&&["unverified","collapse"].includes(r.history.at(-1).outcome),"Uncertified import lacks exposure outcome");
   }
   demand(["baseline","constrained","origin"].includes(v.fixture)&&(v.fixture!=="origin"||s.name==="expansion"&&s.stats.animated>=1),"Unknown fixture");const expected=e.initial(s.name,v.fixture==="constrained"?candidate[s.name]:{}).config;demand(exact(s.config,Object.keys(expected))&&Object.keys(expected).every(k=>s.config[k]===expected[k]),"Unadvertised fixture configuration");
   demand(exact(v.artifact,["target","investigated"])&&v.artifact.target===artifactTarget(s.name)&&Array.isArray(v.artifact.investigated)&&v.artifact.investigated.every(k=>masteryKey(k)&&k!=="reincarnate")&&new Set(v.artifact.investigated).size===v.artifact.investigated.length,"Invalid artifact knowledge");
   demand(exact(j,["name","lineage","trace","renewals","qualifiedUses","completed"])&&j.name===s.name&&(s.name==="continuity"?id(j.lineage)&&j.lineage<s.nextId:j.lineage===null)&&Array.isArray(j.trace)&&j.trace.length>=1&&j.trace.length<=31&&nat(j.renewals)&&j.renewals<=s.stats.renewed&&nat(j.qualifiedUses)&&j.qualifiedUses<=s.stats.forged,"Invalid selected objective");
   for(let i=0;i<j.trace.length;i++){const t=j.trace[i];demand(exact(t,["tick","pop","births","reconstructed","retired","material"])&&Object.values(t).every(nat)&&t.tick<=s.tick&&t.births<=s.stats.births&&t.reconstructed<=s.stats.reconstructed&&t.retired<=s.stats.retired&&(!i||t.tick===j.trace[i-1].tick+1&&["births","reconstructed","retired"].every(k=>t[k]>=j.trace[i-1][k])),"Invalid objective history");}
   demand(Object.entries(sample(s)).every(([k,val])=>j.trace.at(-1)[k]===val),"Objective history does not match current state");
   if(j.completed!==null){
     demand(exact(j.completed,["tick","evidence"])&&nat(j.completed.tick)&&j.completed.tick<=s.tick,"Invalid completion record");const z=j.completed.evidence;
     if(j.name==="expansion")demand(exact(z,["startPopulation","endPopulation","births"])&&Object.values(z).every(nat)&&z.endPopulation-z.startPopulation>=3&&z.births>=3,"Invalid growth evidence");
     if(j.name==="conservation")demand(exact(z,["startPopulation","endPopulation","minPopulation","births","reconstructed","retired","materialChange"])&&Object.values(z).every(nat)&&z.minPopulation>=3&&z.endPopulation>=z.startPopulation&&z.reconstructed>=4&&z.reconstructed*2>=z.births&&z.retired>=1,"Invalid reconstruction evidence");
     if(j.name==="continuity")demand(exact(z,["lineage","renewals","qualifiedUses"])&&z.lineage===j.lineage&&nat(z.renewals)&&z.renewals>=2&&z.renewals<=j.renewals&&nat(z.qualifiedUses)&&z.qualifiedUses>=1&&z.qualifiedUses<=j.qualifiedUses,"Invalid continuity evidence");
   }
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
 function inspect(v){validateSession(v);const s=v.state;return {recoveryStatus:recoveryStatus(v),recoveryAssessment:x.assess(s,s.recovery.transition?.ids??[]),artifact:{target:v.artifact.target,clue:{thermal:"Gather mana through successful thermal service.",binding:"Create forms through successful binding service.",runic:"Cultivate both service histories on the same form."}[v.artifact.target],known:Object.fromEntries(v.artifact.investigated.map(k=>[k,requirements(s,k)]))},objective:clone(v.objective),policy:v.policy,recovery:x.witness(s,s.recovery.transition?.ids??[]),activeTransition:clone(s.recovery.transition),reliability:s.recovery.deterministic?{mode:"deterministic"}:{mode:s.reliability.architecture?"architecture":"seeded",weights:s.reliability.architecture?e.architectureWeights(s):clone(s.reliability.weights)}};}
 function start(name,seed,w,{lineage=null,policy:p=null,config={},mode="deterministic",fixture="baseline"}={}){
   // Baseline mana zero is a stress fixture, not an advertised depleted-founder start.
   demand(names.includes(name)&&["deterministic","seeded","architecture"].includes(mode)&&weights(w)&&exact(config,[])&&["baseline","constrained"].includes(fixture),"Unsupported public foundation");
   const s=x.enable(e.initial(name,fixture==="constrained"?candidate[name]:{}),seed,w,{productive:true,deterministic:mode==="deterministic",architecture:mode==="architecture"});
   return validateSession({schema:2,fixture,state:s,exposure:null,policy:policy(s,p),objective:objective(s,lineage),artifact:{target:artifactTarget(name),investigated:[]}});
 }
 function foundOrigin(journal,seed=123456789,mode="architecture"){
   demand(["deterministic","architecture"].includes(mode),"Invalid origin mode");
   const w={thermal:1/3,binding:1/3,runic:1/3};
   const s=x.enable(e.originFoundation(journal),seed,w,{productive:true,deterministic:mode==="deterministic",architecture:mode==="architecture"});
   return validateSession({schema:2,fixture:"origin",state:s,exposure:null,policy:null,objective:objective(s,null),artifact:{target:artifactTarget(s.name),investigated:[]}});
 }
 function dispatch(original,action){
   validateSession(original);demand(obj(action)&&typeof action.type==="string","Invalid action");
   const v=clone(original),s=v.state,prior=recoveryStatus(v);let next=s,routine=false;
   switch(action.type){
     case "investigate":demand(exact(action,["type","path"]),"Malformed investigation");requirements(s,action.path);if(!v.artifact.investigated.includes(action.path))v.artifact.investigated.push(action.path);break;
     case "policy":demand(exact(action,["type","name"])||exact(action,["type","name","overrides"]),"Malformed policy");v.policy=policy(s,Object.hasOwn(action,"overrides")?{name:action.name,overrides:action.overrides}:action.name);break;
     case "tick":{
       demand(exact(action,["type"])||exact(action,["type","commands"]),"Malformed tick");
       const cmds=Object.hasOwn(action,"commands")?action.commands:policyRequests(v);
       demand(Array.isArray(cmds)&&cmds.length<=s.config.technicalCap*2,"Invalid command batch");cmds.forEach(command);
       next=x.routineBatch(s,cmds);routine=!Object.hasOwn(action,"commands");if(!routine)next.stats.manual++;break;
     }
     case "demonstrate":demand(exact(action,["type","command"]),"Malformed demonstration");command(action.command);next=x.demonstrate(s,action.command);break;
     case "authorize":demand(exact(action,["type","command","expose"])&&typeof action.expose==="boolean","Malformed authorization");command(action.command);demand(prior==="protected","New transition requires certified recovery");next=x.authorize(s,action.command,action.expose);if(action.expose)v.exposure={authorization:next.recovery.authorizations};break;
     case "resolve":demand(exact(action,["type"])||exact(action,["type","production"]),"Malformed resolution");if(action.production!==undefined)command(action.production);next=x.transitionStep(s,undefined,action.production??null);break;
     case "abort":demand(exact(action,["type"]),"Malformed abort");next=x.abort(s);break;
     case "selectLineage":demand(exact(action,["type","lineage"])&&s.name==="continuity"&&!s.recovery.transition&&!v.objective.completed,"Cannot change completed or active objective");v.objective=objective(s,action.lineage);break;
     case "manualAnimate":{
       demand(exact(action,["type"])&&!s.recovery.transition&&s.inventory.remains>=1&&s.inventory.mana>=s.config.bindMana&&s.workers.length<s.config.technicalCap,"Manual animation unavailable");
       next=e.step(s,[{op:"animate"}],null,{explicitOnly:true});demand(next.stats.animated===s.stats.animated+1&&!!x.witness(next),"Manual animation would violate protection");if(!s.workers.length)v.objective=objective(next,next.name==="continuity"?next.workers[0].lineage:null);break;
     }
     case "exposureWait":demand(exact(action,["type"])&&!s.recovery.transition&&["uncertified","collapsed"].includes(prior),"Exposed waiting unavailable");next=e.step(s,[],null,{explicitOnly:true});break;
     case "attemptRecovery":demand(exact(action,["type","command"])&&prior==="uncertified","Conditional recovery requires current uncertified exposure");command(action.command);next=x.attemptRecovery(s,action.command);break;
     case "recover":
     case "founder":{
       demand(exact(action,["type"])&&!s.recovery.transition&&(action.type==="founder"?!s.workers.length:!x.witness(s))&&s.config.baselineMana>0,"Explicit recovery requires lost recovery witness or empty workforce and supported source supply");
       // The lich waits for actual source income, or pays normal animation cost.
       const can=s.inventory.remains>=1&&s.inventory.mana>=s.config.bindMana;
       next=e.step(s,can?[{op:"animate"}]:[],null,{explicitOnly:true});
       if(!s.workers.length&&next.workers.length)v.objective=objective(next,next.name==="continuity"?next.workers[0].lineage:null);
       break;
     }
     default:throw Error("Unknown action");
   }
   v.state=next;if(next!==s)record(v.objective,s,next,routine);
   const after=recoveryStatus(v);if(after==="protected")v.exposure=null;
   demand(prior!=="protected"||after==="protected"||action.type==="authorize"&&action.expose===true&&after==="exposed","Public action lost mandatory protection");
   return validateSession(v);
 }
 function save(v){validateSession(v);return JSON.stringify(v);}
 function load(serialized){demand(typeof serialized==="string"&&serialized.length<=10_000_000,"Invalid save payload");const v=JSON.parse(serialized);if(v.schema===1){v.schema=2;v.exposure=null;}return validateSession(v);}
 function preview(v,cmd){validateSession(v);command(cmd);return x.preview(v.state,cmd);}
 function describe(v,cmd,kind="routine",prefix=[]){validateSession(v);command(cmd);prefix.forEach(command);return x.describe(v.state,cmd,kind,prefix);}
 function plan(v,commands){validateSession(v);commands.forEach(command);return x.planBatch(v.state,commands);}
 function plannedPolicy(v){validateSession(v);return policyRequests(v);}
 function catalog(v){
   validateSession(v);const s=v.state,c=s.config;
   return {policies:clone(o.policies[s.name]),routeDefaults:{target:9,property:"thermal",harvestAt:20,renewAt:13,retire:false,forge:false,renew:false,cultivate:false,reclaim:false,specialists:1},roles,qualification:s.workers.map(w=>({id:w.id,eligible:props.filter(p=>e.eligibility(s,w,p)),roles:roles.filter(r=>r!=="convert"||w.property==="thermal").filter(r=>r!=="reconstruct"||w.property==="binding")})),source:{remains:{amount:c.remainsRate,period:c.remainsInterval??1},mana:{amount:c.baselineMana,period:c.manaInterval??1}},recipes:{ambient:{output:{mana:c.ambient}},convert:{input:{remains:1},output:{mana:c.conversion},property:"thermal"},animate:{input:{remains:1,mana:c.bindMana}},conservative:{input:{remains:1,mana:s.recovery.conservativeMana}},lich:{input:{remains:1,mana:c.bindMana}},reclaim:{input:{remains:1},output:{material:c.reclaimYield}},reconstruct:{input:{material:c.rebuildMaterial,mana:c.bindMana},property:"binding"}},investigations:[...props.map(p=>"retire:"+p),...props.slice(1).map(p=>"forge:"+p),...props.flatMap(p=>props.flatMap(q=>retain.map(k=>"renew:"+p+":"+q+":"+k)))]};
 }
 return {start,foundOrigin,dispatch,save,load,inspect,preview,describe,plan,plannedPolicy,catalog,validateSession,validateState};
}

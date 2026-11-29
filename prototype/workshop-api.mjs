import {createEngine} from './engine.mjs';
import {createRecoveryEngine} from './recovery.mjs';
import {lifecycleRequests} from './lifecycle.mjs';
import {createObjectiveExperiment} from './objectives.mjs';
import {createScarcityExperiment} from './scarcity.mjs';
import {createSessionAPI} from './session.mjs';

export const session=createSessionAPI(createEngine,createRecoveryEngine,lifecycleRequests,createObjectiveExperiment,createScarcityExperiment);
const x=createRecoveryEngine(createEngine),e=x.e,keys=["remains","material","mana","thermal","binding","runic"],properties=keys.slice(3),clone=v=>JSON.parse(JSON.stringify(v));
const demand=(v,m)=>{if(!v)throw Error(m)},exact=(v,ks)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===ks.length&&ks.every(k=>Object.hasOwn(v,k));
const validId=v=>Number.isSafeInteger(v)&&v>0;
// Matched experimental sessions are intentionally deterministic, bounded,
// and replay validated. No live state supplied by an imported journal is trusted.
// Common task is one successful forge of each variant's selected imprint.
const weights={thermal:1/3,binding:1/3,runic:1/3};
function foundation(scenario,variant,seed,property){
 demand(["A","B","C"].includes(variant)&&Object.hasOwn(e.fixtures,scenario)&&properties.includes(property)&&Number.isInteger(seed)&&seed>0&&seed<=4294967295,"Invalid comparison foundation");
 return {schema:"comparison-1",scenario,variant,seed,property,journal:[],policy:null,learned:[],state:x.enable(e.initial(scenario,{},variant,{matchedStart:true}),seed,weights,{productive:true,deterministic:true}),completed:null};
}
function validateCommand(c,variant){
 const fields={assign:["id","role"],ambient:["operator"],animate:["operator","mode"],reclaim:[],retire:["id","property","replacement"],forge:["operator","property"],craft:["property"],convert:["operator"],reconstruct:["operator"],reincarnate:["operator","target","property","retain"]};
 demand(c&&Object.hasOwn(fields,c.op)&&exact(c,["op",...fields[c.op]]),"Malformed comparison request");
 for(const k of ["id","operator","target","replacement"])if(Object.hasOwn(c,k))demand(validId(c[k]),"Invalid form ID");
 if(Object.hasOwn(c,"property"))demand((c.op==="retire"||c.op==="reincarnate"?["none",...properties]:properties).includes(c.property),"Invalid property");
 if(c.op==="assign")demand(["idle","ambient","animate",...(variant==="C"?["convert","reconstruct"]:[])].includes(c.role),"Invalid comparison route");
 if(c.op==="animate")demand(c.mode==="conservative","Comparison uses dependable animation");
 if(c.op==="craft")demand(variant==="A","Fixed recipe is A only");
 if(c.op==="retire")demand(c.property==="none"||variant!=="A","A uses fixed recipes");
 if(["convert","reconstruct","reincarnate"].includes(c.op))demand(variant==="C","Only C has inherited functional properties");
 if(c.op==="reincarnate")demand(["none","thermal","binding","both"].includes(c.retain),"Invalid retained service");
}
function comparisonDefaults(v){return {target:8,harvestAt:20,craft:v.variant==="A",retire:v.variant!=="A",forge:true,cultivate:v.variant!=="A",reclaim:true};}
function validatePolicy(v,p){
 if(p===null)return null;
 demand(exact(p,["name","overrides"])&&p.name==="repeat"&&exact(p.overrides,Object.keys(comparisonDefaults(v))),"Invalid comparison policy");
 const o=p.overrides;demand(validId(o.target)&&o.target<=v.state.config.technicalCap&&validId(o.harvestAt)&&o.harvestAt<=v.state.config.integrity&&["craft","retire","forge","cultivate","reclaim"].every(k=>typeof o[k]==="boolean")&&(!o.craft||v.variant==="A")&&(!o.retire||v.variant!=="A"),"Invalid comparison policy options");return clone(p);
}
function requests(v){
 if(!v.policy)return [];
 const p=v.policy.overrides,s=v.state,c=s.config,inv=s.inventory,k=v.property,ws=s.workers.slice().sort((a,b)=>b.integrity-a.integrity||a.id-b.id),used=new Set(),out=[];
 const free=w=>!used.has(w.id),add=(cmd,...ids)=>{out.push(cmd);ids.forEach(i=>used.add(i))};
 let made=false,advanced=false;
 if(p.reclaim&&inv.material<4&&inv.remains>1)add({op:"reclaim"});
 if(p.craft&&v.learned.includes("craft:"+k)&&!inv[k]&&inv.material>=2&&inv.mana>=4&&ws.length<p.target)add({op:"craft",property:k});
 if(p.retire&&v.learned.includes("retire:"+k)&&!inv[k]&&ws.length>=3){
   const donor=ws.filter(w=>free(w)&&w.property==="none"&&e.eligibility(s,w,k)&&w.integrity<=p.harvestAt).sort((a,b)=>a.integrity-b.integrity)[0],spare=ws.find(w=>free(w)&&w.id!==donor?.id&&w.role==="idle"&&w.integrity>4&&(!donor||!["convert","reconstruct"].includes(donor.role)||w.property===donor.property));
   if(donor&&spare)add({op:"retire",id:donor.id,property:k,replacement:spare.id},donor.id,spare.id);
 }
 if(p.forge&&v.learned.includes("forge:"+k)&&inv[k]>0&&inv.material>=c.forgeMaterial&&inv.mana>=c.forgeMana&&ws.length<p.target){
   const op=ws.find(w=>free(w)&&w.binding>=c.bindingNeed&&w.integrity>3);
   if(op){add({op:"forge",operator:op.id,property:k},op.id);made=true;advanced=true;}
 }
 if(p.cultivate&&v.variant!=="A"&&!inv[k]&&!ws.some(w=>w.property==="none"&&e.eligibility(s,w,k))){
   const donor=ws.filter(w=>w.property==="none"&&free(w)&&w.integrity>2*(Math.max(0,(k==="binding"?0:c.thermalNeed)-w.thermal)+Math.max(0,(k==="thermal"?0:c.bindingNeed)-w.binding))+2).sort((a,b)=>b.thermal+b.binding-a.thermal-a.binding||b.integrity-a.integrity)[0];
   if(donor){
     if(k!=="thermal"&&donor.thermal<c.thermalNeed)add({op:"ambient",operator:donor.id},donor.id);
     else if(k!=="thermal"&&donor.binding<c.bindingNeed&&!made&&ws.length<p.target&&inv.remains&&inv.mana>=s.recovery.conservativeMana){add({op:"animate",operator:donor.id,mode:"conservative"},donor.id);made=true;}
   }
 }
 for(const w of ws){
   if(!free(w)||w.integrity<=2)continue;
   if(w.role==="ambient"){add({op:"ambient",operator:w.id},w.id);continue;}
   if(w.role==="convert"&&w.property==="thermal"&&!advanced&&inv.remains){add({op:"convert",operator:w.id},w.id);advanced=true;continue;}
   if(w.role==="reconstruct"&&w.property==="binding"&&!advanced&&!made&&ws.length<p.target&&inv.material>=c.rebuildMaterial&&inv.mana>=c.bindMana){add({op:"reconstruct",operator:w.id},w.id);advanced=true;made=true;continue;}
 }
 if(!made&&ws.length<p.target&&inv.remains>0&&inv.mana>=s.recovery.conservativeMana+1){
   const op=ws.filter(w=>free(w)&&w.integrity>3).sort((a,b)=>(b.role==="animate")-(a.role==="animate")||(b.binding===1)-(a.binding===1)||b.integrity-a.integrity)[0];
   if(op){add({op:"animate",operator:op.id,mode:"conservative"},op.id);made=true;}
 }
 if(inv.mana<p.target*3)for(const w of ws)if(free(w)&&w.integrity>3)add({op:"ambient",operator:w.id},w.id);
 return out;
}
function execute(v,action){
 if(action?.type==="policy"){
   demand(exact(action,["type","name"])||exact(action,["type","name","overrides"]),"Malformed comparison policy");
   v.policy=validatePolicy(v,action.name===null?null:{name:action.name,overrides:action.overrides??comparisonDefaults(v)});v.journal.push(clone(action));return v;
 }
 demand(action?.type==="tick"&&(exact(action,["type"])||exact(action,["type","commands"])&&Array.isArray(action.commands)&&action.commands.length<=32),"Comparison requires cycle commands or a validated policy");
 const s=v.state,automatic=!Object.hasOwn(action,"commands"),commands=automatic?requests(v):action.commands,chosen=[],decisions=[];let births=0,risk=0;
 function raw(cmds,auto=automatic){return e.step(s,cmds,null,{explicitOnly:true,automatic:auto});}
 for(const cmd of commands){
   validateCommand(cmd,v.variant);
   if(cmd.op==="assign"){
     const w=s.workers.find(w=>w.id===cmd.id);
     if(!w||cmd.role==="convert"&&w.property!=="thermal"||cmd.role==="reconstruct"&&w.property!=="binding"){decisions.push({command:cmd,reason:"Role unavailable to selected form"});continue;}
   }
   const birth=["animate","forge","reconstruct"].includes(cmd.op),risky=["forge","convert","reconstruct","reincarnate"].includes(cmd.op);
   if(birth&&births||risky&&risk){decisions.push({command:cmd,reason:"One birth and one advanced operation per cycle"});continue;}
   if(automatic&&["craft","forge","retire"].includes(cmd.op)&&!v.learned.includes(cmd.op+":"+cmd.property)){decisions.push({command:cmd,reason:"Demonstration required"});continue;}
   // A has no retirement mastery. Its replay-proven manual forge grants
   // only adapter-local permission to repeat that same recipe.
   const internal=automatic&&v.variant==="A"&&cmd.op==="forge"?{...cmd,demonstration:true}:cmd;
   const q=raw([...chosen,internal]),blocked=q.events.find(ev=>ev.type==="blocked");
   if(blocked||!x.witness(q)){decisions.push({command:cmd,reason:blocked?.reason??"Recovery certificate would be lost"});continue;}
   chosen.push(internal);births+=birth?1:0;risk+=risky?1:0;
 }
 const plan=x.planBatch(s,[]),next=raw(chosen.length?chosen:plan.chosen,chosen.length?automatic:true);
 demand(!!x.witness(next),"Comparison recovery invariant failed");
 next.events.push(...decisions.map(d=>({type:"comparison-rejected",...d})));
 if(!automatic){
   for(const ev of next.events){
     const k=ev.type==="forged"?"forge:"+ev.property:ev.type==="retirement"?"retire:"+ev.property:null;
     if(k&&!v.learned.includes(k))v.learned.push(k);
   }
   for(const p of properties)if(chosen.some(c=>c.op==="craft"&&c.property===p)&&next.stats.harvested[p]>s.stats.harvested[p]&&!v.learned.includes("craft:"+p))v.learned.push("craft:"+p);
 }
 if(!v.completed&&next.events.some(ev=>ev.type==="forged"&&ev.property===v.property))v.completed={tick:next.tick,property:v.property,form:next.events.find(ev=>ev.type==="forged"&&ev.property===v.property).id};
 v.state=next;v.journal.push(clone(action));return v;
}
export const comparison={
 start:foundation,
 dispatch(v,action){demand(v.schema==="comparison-1"&&v.journal.length<10000,"Comparison log limit");return execute(comparison.load(comparison.save(v)),action);},
 save(v){return JSON.stringify({schema:v.schema,scenario:v.scenario,variant:v.variant,seed:v.seed,property:v.property,journal:v.journal});},
 load(input){demand(typeof input==="string"&&input.length<=10000000,"Invalid comparison payload");const v=JSON.parse(input);demand(exact(v,["schema","scenario","variant","seed","property","journal"])&&v.schema==="comparison-1"&&Array.isArray(v.journal)&&v.journal.length<=10000,"Invalid comparison journal");let n=foundation(v.scenario,v.variant,v.seed,v.property);for(const a of v.journal)n=execute(n,a);return n;},
 inspect(v){return {recoveryStatus:"protected",recovery:x.witness(v.state),reliability:{mode:"deterministic"},objective:{name:"comparison",completed:v.completed},policy:v.policy,learned:v.learned,artifact:{target:v.property,clue:v.variant==="A"?"Craft the selected imprint from materials and mana.":"Cultivate service histories, then retire a qualified donor.",known:{}}};},
 catalog(v){const s=v.state,c=s.config;return {policies:{repeat:comparisonDefaults(v)},roles:["idle","ambient","animate"],qualification:s.workers.map(w=>({id:w.id,eligible:["none",...properties.filter(p=>e.eligibility(s,w,p))],roles:["idle","ambient","animate",...(v.variant==="C"&&w.property==="thermal"?["convert"]:[]),...(v.variant==="C"&&w.property==="binding"?["reconstruct"]:[])]})),source:{remains:{amount:c.remainsRate,period:1},mana:{amount:c.baselineMana,period:1}},recipes:{ambient:{output:{mana:c.ambient}},animate:{input:{remains:1,mana:s.recovery.conservativeMana}},reclaim:{input:{remains:1},output:{material:c.reclaimYield}},craft:{input:{material:2,mana:4}},forge:{input:{material:c.forgeMaterial,mana:c.forgeMana,[v.property]:1},binding:c.bindingNeed}},investigations:[]};},
 plannedPolicy(v){return requests(v);},
 describe(v,cmd,kind,prefix=[]){validateCommand(cmd,v.variant);const n=execute(clone(v),{type:"tick",commands:[...prefix,cmd]});const rejected=n.state.events.find(ev=>ev.type==="comparison-rejected"&&JSON.stringify(ev.command)===JSON.stringify(cmd));return {accepted:!rejected,reason:rejected?.reason??null,probability:1,paid:n.state.recovery.flow.spent,produced:n.state.recovery.flow.produced,successEvents:n.state.events};}
};
export function apiFor(v){return v.schema==="comparison-1"?comparison:session;}
export function importWorkshop(text){const raw=JSON.parse(text);return raw.schema==="comparison-1"?comparison.load(text):session.load(text);}

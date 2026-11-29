import {createEngine} from './engine.mjs';
import {session} from './workshop-api.mjs';

// Normal game adapter: UI submits a single intent per continuous cycle.
// The old workshop remains a distinct laboratory. No direct core mutation.
export function createOriginGame(session,createEngine){
 const e=createEngine(),copy=v=>JSON.parse(JSON.stringify(v)),demand=(ok,m)=>{if(!ok)throw Error(m);};
 const exact=(v,ks)=>v&&typeof v==="object"&&!Array.isArray(v)&&Object.keys(v).length===ks.length&&ks.every(k=>Object.hasOwn(v,k));
 const seed=123456789,flags=["gather","birth","delegate","repeated","material","retirement","forging","renewal"];
 function start(){return {schema:"awakening-1",journal:[],opening:e.awakeningStart(),workshop:null,discovered:[],last:null};}
 function view(v){
   if(!v.workshop){const s=v.opening;const actions=[];
     actions.push({id:"draw",label:"Draw ambient mana",detail:"Gather "+e.defaults.ambient+" mana."});
     if(s.drawn)actions.push({id:"recover",label:s.embodied?"Recover remains":"Draw nearby remains",detail:s.embodied?"Recover 1 remains.":"Spend 1 mana to move 1 remains."});
     if(s.drawn&&s.remains>0&&!s.embodied)actions.push({id:"embody",label:"Create your body",detail:"1 remains · "+e.defaults.bindMana+" mana",enabled:s.mana>=e.defaults.bindMana});
     if(s.embodied&&s.remains>0)actions.push({id:"animate",label:"Animate a worker",detail:"1 remains · "+e.defaults.bindMana+" mana",enabled:s.mana>=e.defaults.bindMana});
     // First contact exposes only the action that is actually possible.
     return {stage:s.embodied?"embodied":"phylactery",tick:s.tick,inventory:{mana:s.mana,remains:s.remains},actions,discovered:[],workers:[],last:v.last};
   }
   const w=v.workshop,s=w.state,c=session.catalog(w),info=session.inspect(w),has=k=>v.discovered.includes(k);
   return {stage:"workshop",tick:s.tick,inventory:copy(s.inventory),workers:copy(s.workers),discovered:v.discovered.slice(),last:v.last,config:s.config,mastery:s.mastery.slice(),recovery:info.recoveryStatus,transition:info.activeTransition,alternatives:info.recoveryAssessment?.alternatives??[],policy:copy(w.policy),objective:info.objective,qualification:c.qualification,recipes:c.recipes,source:c.source,events:copy(s.events),guarded:s.recovery.guarded,canForge:has("retirement"),advanced:has("repeated"),canRenew:has("forging")&&s.workers.some(w=>w.property==="runic")};
 }
 const add=(v,k)=>{if(!v.discovered.includes(k))v.discovered.push(k);};
 function coreAction(v,intent){
   const w=v.workshop,has=k=>v.discovered.includes(k),s=w.state;
   if(intent===null){if(s.recovery.transition)return {type:"resolve"};const status=session.inspect(w).recoveryStatus;return {type:["collapsed","uncertified"].includes(status)?"exposureWait":"tick"};}
   demand(intent&&typeof intent.kind==="string","Invalid intent");
   switch(intent.kind){
     case "gather":demand(exact(intent,["kind","operator"]),"Invalid gathering");return {type:"tick",commands:[{op:"ambient",operator:intent.operator}]};
     case "lich":demand(exact(intent,["kind"]),"Invalid animation");return {type:"manualAnimate"};
     case "birth":demand(has("gather")&&exact(intent,["kind","operator"]),"Demonstrate gathering first");return {type:"tick",commands:[{op:"animate",operator:intent.operator,mode:"conservative"}]};
     case "delegate":demand(has("birth")&&exact(intent,["kind"]),"Demonstrate worker animation first");return {type:"policy",name:"conservative"};
     case "route":demand(has("repeated")&&exact(intent,["kind","id","role"]),"Routes not discovered");return {type:"tick",commands:[{op:"assign",id:intent.id,role:intent.role}]};
     case "policy":demand(has("repeated")&&exact(intent,["kind","name","overrides"]),"Policy unavailable");return intent.name===null?{type:"policy",name:null}:{type:"policy",name:intent.name,overrides:intent.overrides};
     case "reclaim":demand(has("repeated")&&exact(intent,["kind"]),"Discover recurring production first");return {type:"tick",commands:[{op:"reclaim"}]};
     case "retire":demand(has("material")&&exact(intent,["kind","id","property","replacement"]),"Retirement unavailable");{
       const cmd={op:"retire",id:intent.id,property:intent.property,replacement:intent.replacement};
       return s.mastery.includes("retire:"+intent.property)?{type:"tick",commands:[cmd]}:{type:"demonstrate",command:cmd};
     }
     case "forge":demand(has("retirement")&&exact(intent,["kind","operator","property"]),"Retire a qualified form first");{
       const cmd={op:"forge",operator:intent.operator,property:intent.property};return s.mastery.includes("forge:"+intent.property)?{type:"tick",commands:[cmd]}:{type:"demonstrate",command:cmd};
     }
     case "service":demand(has("forging")&&exact(intent,["kind","operator","op"])&&["convert","reconstruct"].includes(intent.op),"Specialist operation unavailable");return {type:"tick",commands:[{op:intent.op,operator:intent.operator}]};
     case "renew":demand(has("forging")&&exact(intent,["kind","operator","target","property","retain","expose"])&&typeof intent.expose==="boolean","Renewal unavailable");{
       const cmd={op:"reincarnate",operator:intent.operator,target:intent.target,property:intent.property,retain:intent.retain};
       const target=s.workers.find(w=>w.id===intent.target);
       return target&&s.mastery.includes("renew:"+target.property+":"+intent.property+":"+intent.retain)?{type:"tick",commands:[cmd]}:{type:"authorize",command:cmd,expose:intent.expose};
     }
     case "recover":demand(exact(intent,["kind"]),"Invalid lich recovery");return {type:s.workers.length?"recover":"founder"};
     case "abort":demand(exact(intent,["kind"]),"Invalid abort");return {type:"abort"};
     case "conditional":demand(exact(intent,["kind","command"]),"Invalid recovery");return {type:"attemptRecovery",command:intent.command};
     default:throw Error("Unknown intent");
   }
 }
 function preview(v,intent){
   if(!v.workshop){try{e.awakeningStep(v.opening,intent);return {accepted:true};}catch(e){return {accepted:false,reason:e.message};}}
   try{const a=coreAction(v,intent);if(a.type==="authorize")return {accepted:true,...session.preview(v.workshop,a.command)};
     if(a.type==="demonstrate")return session.describe(v.workshop,a.command,"demonstrate");
     if(a.type==="tick"&&a.commands?.length)return session.describe(v.workshop,a.commands[0]);
     session.dispatch(v.workshop,a);return {accepted:true};
   }catch(e){return {accepted:false,reason:e.message};}
 }
 function advance(original,intent=null){
   const v=copy(original);
   if(!v.workshop){
     let actual=intent;try{v.opening=e.awakeningStep(v.opening,intent);}catch(err){actual=null;v.opening=e.awakeningStep(v.opening,null);v.last={intent,accepted:false,message:err.message,tick:v.opening.tick};}
     v.journal.push(actual);
     if(actual==="animate")v.workshop=session.foundOrigin(v.journal,seed,"architecture");
     if(intent!==null&&intent===actual)v.last={intent,accepted:true,message:actual==="animate"?"Your first worker awakens.":actual==="embody"?"Your essence inhabits a body.":null,tick:v.opening.tick};
     return v;
   }
   const before=v.workshop.state;let action=null,success=false,message=null;
   try{
     action=coreAction(v,intent);
     // A policy/authorization/abort may be a zero-time transaction. Apply
     // the next ordinary/committed cycle immediately, never a second tick.
     const next=session.dispatch(v.workshop,action);
     v.workshop=next;
     if(next.state.tick===before.tick)v.workshop=session.dispatch(next,coreAction(v,null));
     const s=v.workshop.state;
     const blocked=s.events.some(ev=>["blocked","batch-guard","operation-failed"].includes(ev.type));
     success=!blocked;
     if(intent?.kind==="gather"&&s.stats.ambient>before.stats.ambient&&success)add(v,"gather");
     if(intent?.kind==="birth"&&s.stats.animated>before.stats.animated&&success)add(v,"birth");
     if(intent?.kind==="delegate"&&v.workshop.policy==="conservative")add(v,"delegate");
     if(v.discovered.includes("delegate")&&intent===null&&s.stats.births>before.stats.births)add(v,"repeated");
     if(intent?.kind==="reclaim"&&s.stats.reclaimed>before.stats.reclaimed&&success)add(v,"material");
     if(intent?.kind==="retire"&&s.stats.retired>before.stats.retired&&success)add(v,"retirement");
     if(intent?.kind==="forge"&&s.stats.forged>before.stats.forged&&success)add(v,"forging");
     if(s.stats.renewed>before.stats.renewed)add(v,"renewal");
     if(!success)message="The request was blocked or failed. The cycle still ran.";
   }catch(err){
     // Do not roll back time or commit partially applied actions.
     v.workshop=original.workshop;v.workshop=session.dispatch(v.workshop,coreAction(v,null));message=err.message;
   }
   demand(v.workshop.state.tick===before.tick+1,"Origin cycle must advance exactly once");
   if(intent!==null||message)v.last={intent,accepted:success,message,tick:v.workshop.state.tick};return v;
 }
 function save(v){return JSON.stringify({schema:v.schema,journal:v.journal,workshop:v.workshop?session.save(v.workshop):null,discovered:v.discovered,last:v.last});}
 function load(text){
   demand(typeof text==="string"&&text.length<=10000000,"Invalid save length");const v=JSON.parse(text);
   demand(exact(v,["schema","journal","workshop","discovered","last"])&&v.schema==="awakening-1"&&Array.isArray(v.discovered)&&v.discovered.every(k=>flags.includes(k))&&new Set(v.discovered).size===v.discovered.length,"Invalid awakening save");
   const opening=e.replayAwakening(v.journal),w=v.workshop===null?null:session.load(v.workshop);
   demand(opening.ready===!!w&&(!w||w.fixture==="origin"&&w.state.tick>=opening.tick),"Invalid foundation linkage");
   demand(w||!v.discovered.length,"Discovery requires a founded workshop");
   if(w){const s=w.state,d=v.discovered;
     demand(!d.includes("gather")||s.stats.ambient>0,"Missing gathering evidence");
     demand(!d.includes("birth")||d.includes("gather")&&s.stats.animated>=2,"Missing reproduction evidence");
     demand(!d.includes("delegate")||d.includes("birth"),"Missing delegation evidence");
     demand(!d.includes("repeated")||d.includes("delegate")&&s.stats.births>=3,"Missing repeated work evidence");
     demand(!d.includes("material")||d.includes("repeated")&&s.stats.reclaimed>0,"Missing reclamation evidence");
     demand(!d.includes("retirement")||d.includes("material")&&s.stats.retired>0,"Missing retirement evidence");
     demand(!d.includes("forging")||d.includes("retirement")&&s.stats.forged>0,"Missing forging evidence");
     demand(!d.includes("renewal")||s.stats.renewed>0,"Missing renewal evidence");
   }
   return {schema:v.schema,journal:v.journal,opening,workshop:w,discovered:v.discovered,last:v.last};
 }
 return {start,view,advance,preview,save,load};
}
export const origin=createOriginGame(session,createEngine);

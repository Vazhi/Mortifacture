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
 return {schema:"comparison-1",scenario,variant,seed,property,journal:[],state:x.enable(e.initial(scenario,{},variant,{matchedStart:true}),seed,weights,{productive:true,deterministic:true}),completed:null};
}
function validateCommand(c,variant){
 const fields={ambient:["operator"],animate:["operator","mode"],reclaim:[],retire:["id","property","replacement"],forge:["operator","property"],craft:["property"],convert:["operator"],reconstruct:["operator"],reincarnate:["operator","target","property","retain"]};
 demand(c&&Object.hasOwn(fields,c.op)&&exact(c,["op",...fields[c.op]]),"Malformed comparison request");
 for(const k of ["id","operator","target","replacement"])if(Object.hasOwn(c,k))demand(validId(c[k]),"Invalid form ID");
 if(Object.hasOwn(c,"property"))demand((c.op==="retire"||c.op==="reincarnate"?["none",...properties]:properties).includes(c.property),"Invalid property");
 if(c.op==="animate")demand(c.mode==="conservative","Comparison uses dependable animation");
 if(c.op==="craft")demand(variant==="A","Fixed recipe is A only");
 if(c.op==="retire")demand(c.property==="none"||variant!=="A","A uses fixed recipes");
 if(["convert","reconstruct","reincarnate"].includes(c.op))demand(variant==="C","Only C has inherited functional properties");
 if(c.op==="reincarnate")demand(["none","thermal","binding","both"].includes(c.retain),"Invalid retained service");
}
function execute(v,action){
 demand(exact(action,["type","commands"])&&action.type==="tick"&&Array.isArray(action.commands)&&action.commands.length<=32,"Comparison requires ordered cycle commands");
 const s=v.state,chosen=[],decisions=[];let births=0,risk=0;
 for(const cmd of action.commands){
   validateCommand(cmd,v.variant);
   const birth=["animate","forge","reconstruct"].includes(cmd.op),risky=["forge","convert","reconstruct","reincarnate"].includes(cmd.op);
   if(birth&&births||risky&&risk){decisions.push({command:cmd,reason:"One birth and one advanced operation per cycle"});continue;}
   // Explicit comparisons have no auto mastery gate; commands still pay real
   // costs and are admitted only when a dependable recovery witness survives.
   const q=e.step(s,[...chosen,cmd],null,{explicitOnly:true});
   const blocked=q.events.find(ev=>ev.type==="blocked");
   if(blocked||!x.witness(q)){decisions.push({command:cmd,reason:blocked?.reason??"Recovery certificate would be lost"});continue;}
   chosen.push(cmd);births+=birth?1:0;risk+=risky?1:0;
 }
 const plan=x.planBatch(s,[]);
 const next=e.step(s,chosen.length?chosen:plan.chosen,null,{explicitOnly:true,automatic:!chosen.length});
 demand(!!x.witness(next),"Comparison recovery invariant failed");
 next.events.push(...decisions.map(d=>({type:"comparison-rejected",...d})));
 if(!v.completed&&next.events.some(ev=>ev.type==="forged"&&ev.property===v.property))v.completed={tick:next.tick,property:v.property,form:next.events.find(ev=>ev.type==="forged"&&ev.property===v.property).id};
 v.state=next;v.journal.push(clone(action));return v;
}
export const comparison={
 start:foundation,
 dispatch(v,action){demand(v.schema==="comparison-1"&&v.journal.length<10000,"Comparison log limit");return execute(comparison.load(comparison.save(v)),action);},
 save(v){return JSON.stringify({schema:v.schema,scenario:v.scenario,variant:v.variant,seed:v.seed,property:v.property,journal:v.journal});},
 load(input){demand(typeof input==="string"&&input.length<=10000000,"Invalid comparison payload");const v=JSON.parse(input);demand(exact(v,["schema","scenario","variant","seed","property","journal"])&&v.schema==="comparison-1"&&Array.isArray(v.journal)&&v.journal.length<=10000,"Invalid comparison journal");let n=foundation(v.scenario,v.variant,v.seed,v.property);for(const a of v.journal)n=execute(n,a);return n;},
 inspect(v){return {recoveryStatus:"protected",recovery:x.witness(v.state),reliability:{mode:"deterministic"},objective:{name:"comparison",completed:v.completed},artifact:{target:v.property,clue:v.variant==="A"?"Craft the selected imprint from materials and mana.":"Cultivate service histories, then retire a qualified donor.",known:{}}};},
 catalog(v){const s=v.state,c=s.config;return {policies:{},roles:[],qualification:s.workers.map(w=>({id:w.id,eligible:["none",...properties.filter(p=>e.eligibility(s,w,p))],roles:[]})),source:{remains:{amount:c.remainsRate,period:1},mana:{amount:c.baselineMana,period:1}},recipes:{ambient:{output:{mana:c.ambient}},animate:{input:{remains:1,mana:s.recovery.conservativeMana}},reclaim:{input:{remains:1},output:{material:c.reclaimYield}},craft:{input:{material:2,mana:4}},forge:{input:{material:c.forgeMaterial,mana:c.forgeMana,[v.property]:1},binding:c.bindingNeed}},investigations:[]};},
 describe(v,cmd,kind,prefix=[]){validateCommand(cmd,v.variant);const n=execute(clone(v),{type:"tick",commands:[...prefix,cmd]});const rejected=n.state.events.find(ev=>ev.type==="comparison-rejected"&&JSON.stringify(ev.command)===JSON.stringify(cmd));return {accepted:!rejected,reason:rejected?.reason??null,probability:1,paid:n.state.recovery.flow.spent,produced:n.state.recovery.flow.produced,successEvents:n.state.events};}
};
export function apiFor(v){return v.schema==="comparison-1"?comparison:session;}
export function importWorkshop(text){const raw=JSON.parse(text);return raw.schema==="comparison-1"?comparison.load(text):session.load(text);}

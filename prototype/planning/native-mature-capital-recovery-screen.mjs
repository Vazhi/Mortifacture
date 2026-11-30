import {capitalOpening as api} from "../capital-opening.mjs";
import {assemblyRoute} from "../assembly-fixtures.mjs";
// Fork only real, journal-replayed states. Compare fixed worker mix, credit trial collector births.
function controller(initial){
 let v=api.load(api.save(initial));
 const req=r=>v=api.submit(v,r),wait=t=>v=api.advanceTo(v,v.now+t);
 function run(op,budget=180000){
 const deadline=v.now+budget;
 while(v.now<deadline){
 while(v.now<deadline&&!api.status(v,op).ready)wait(Math.min(4000,deadline-v.now));
 if(v.now>=deadline||!api.status(v,op).ready)return false;
 const n=v.civilization.counts[op]??0;req({type:"invoke",op});const j=api.lichJob(v);if(j?.op!==op)return false;
 v=api.advanceTo(v,j.due);if((v.civilization.counts[op]??0)>n)return true;
 }return false}
 function round(credit=0){
 const start=v.now,deadline=start+300000,p=api.population(v);
 for(const [kind,op] of [["assembler","expandWorkshop"],["channeler","expandConduit"]])while(api.workerStatus(v,kind).total>=api.limit(v,kind)){if(!run(op,Math.max(0,deadline-v.now)))return {complete:false,reason:op};}
 for(const [kind,count] of [["assembler",1],["channeler",1],["collector",Math.max(0,8-credit)],["refiner",4]])if(count)req({type:"demand",kind,count});
 while(v.now<deadline&&(api.queued(v)||api.delegated(v)))wait(Math.min(4000,deadline-v.now));
 if(api.queued(v)||api.delegated(v))return {complete:false,reason:"demand"};
 const caps=api.storageCaps(v),ok=()=>["mana","remains","material"].every(k=>v.stock[k]>=Math.floor(caps[k]*.75));
 while(v.now<deadline&&!ok())wait(Math.min(4000,deadline-v.now));
 return {complete:ok(),reason:ok()?null:"reserve",seconds:(v.now-start)/1000,births:api.population(v)-p,stock:{...v.stock}};
 }
 return {get v(){return v},req,wait,run,round};
}
export function mature(sequence){
 const c=controller(assemblyRoute(api,{sequence}));c.req({type:"default",op:null});c.req({type:"stop"});
 for(let i=0;i<2;i++)if(!c.run("developAssembly"))throw Error("maturity installation failed");
 for(let i=0;i<3;i++){const r=c.round();if(!r.complete)throw Error("maturity expansion "+r.reason)}
 return c.v;
}
export function strategy(initial,policy,target,rounds=6){
 const c=controller(initial),start=initial.now,old=initial.activeTraits.imprintAssembly,history=JSON.stringify(initial.discoveries.imprintAssembly),p0=api.population(initial),stock0={...initial.stock},e0=initial.events.length;
 let lost=null,blocked=null,credit=0;const costs=[],transitions=[];
 const perform=(op)=>{const ok=c.run(op);if(ok){const j=c.v.events.filter(e=>e.type==="completed"&&e.op===op&&e.actor==="lich").at(-1);costs.push({op,cost:j?.cost??null,at:c.v.now-start})}return ok};
 if(policy==="develop"){if(!perform("developAssembly"))blocked="development";}
 if(policy.startsWith("switch")){
 const preview=api.abandonPreview(c.v,"imprintAssembly");lost={principal:preview.principalLost,stations:preview.bonusStationsLost,levels:preview.developmentLost};
 c.req({type:"abandonArchitecture",stage:preview.stage,assetId:preview.assetId});
 const op="trialAssembly"+target;
 if(target==="Runic"&&api.status(c.v,op).trial.gen===0){c.req({type:"modifyTarget",op:"advance",kind:"channeler"});if(!perform("advance"))blocked="lineage";c.wait(24000)}
 if(target==="Thermal"&&!blocked){c.req({type:"modifyTarget",op:"empower",kind:"channeler"});for(let i=0;i<3&&!api.status(c.v,op).trial.qualified;i++)if(!perform("empower")){blocked="power";break}}
 if(!blocked){for(let i=0;i<2&&!c.v.activeTraits.imprintAssembly;i++){const q=api.status(c.v,op).trial;if(!q.qualified&&target!=="Runic"){blocked=q.metric;break}if(!perform(op)){blocked="experiment payment";break}}}
 if(!blocked&&c.v.activeTraits.imprintAssembly!==target)blocked="unqualified";
 credit=api.population(c.v)-p0;
 if(!blocked&&policy==="switch-rebuild")for(let i=0;i<2;i++)if(!perform("developAssembly")){blocked="rebuild";break}
 }
 const transitionSeconds=(c.v.now-start)/1000,transitionBirths=credit,rr=[];
 if(!blocked)for(let i=0;i<rounds;i++){const use=Math.min(credit,8),r=c.round(use);credit-=use;rr.push(r);if(!r.complete){blocked=r.reason;break}}
 const v=c.v,manual=v.events.slice(e0).filter(e=>e.type==="completed"&&e.actor==="lich"&&["draw","recover","refine"].includes(e.op)).reduce((n,e)=>n+e.count,0);
 return {policy,target,old,complete:!blocked&&rr.length===rounds&&rr.every(r=>r.complete),blocked,seconds:(v.now-start)/1000,transitionSeconds,transitionBirths,lost,costs,rounds:rr,births:api.population(v)-p0,initialStock:stock0,finalStock:v.stock,history:JSON.stringify(v.discoveries.imprintAssembly)===history,finalMethod:v.activeTraits.imprintAssembly??null,development:api.developmentLevel(v,"imprintAssembly"),manual,replay:JSON.stringify(v)===JSON.stringify(api.load(api.save(v))),failedLich:v.events.slice(e0).filter(e=>e.type==="failed"&&e.actor==="lich").map(e=>({op:e.op,at:e.at,cost:e.cost}))};
}
export const cases=[{sequence:["Thermal","Thermal","Thermal"],target:"Binding"},{sequence:["Binding","Binding","Binding"],target:"Runic"},{sequence:["Runic","Runic","Runic"],target:"Thermal"},{sequence:["Runic","Thermal","Binding"],target:"Thermal"},{sequence:["Thermal","Binding","Runic"],target:"Binding"}];
export function screen(filter){return cases.filter(x=>!filter||x.sequence.map(m=>m[0]).join("")===filter).flatMap(({sequence,target})=>{const v=mature(sequence);return ["keep","develop","switch","switch-rebuild"].map(policy=>{try{return {sequence,...strategy(v,policy,target)}}catch(e){return {sequence,policy,target,error:e.message}}})})}
if(typeof process!=="undefined"&&process.argv[1]?.endsWith("native-mature-capital-recovery-screen.mjs"))console.log(JSON.stringify(screen(process.argv[2]),null,2));

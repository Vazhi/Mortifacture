export function createHistoryOpening({technicalCap=256}={}){
 const demand=(x,m)=>{if(!x)throw Error(m)},nat=x=>Number.isSafeInteger(x)&&x>=0,copy=x=>JSON.parse(JSON.stringify(x)),exact=(x,ks)=>x&&typeof x==="object"&&!Array.isArray(x)&&Object.keys(x).length===ks.length&&ks.every(k=>Object.hasOwn(x,k));
 demand(nat(technicalCap)&&technicalCap>=1&&technicalCap<=256,"Invalid cap");
 const cfg=Object.freeze({technicalCap,integrity:100,durableIntegrity:160,collectWear:8,refineWear:8,studyCap:4,donorPractice:4,donorKnowledge:2,donorAffinity:4100});
 const durations=Object.freeze({draw:2000,recover:1500,embody:5000,animate:3000,collect:12000,study:12000,teach:8000,retire:3000,refine:4000,forge:6000,durable:5000,release:2000});
 const resourceKeys=["mana","remains","material","binding"],blank=()=>Object.fromEntries(resourceKeys.map(x=>[x,0])),profile=()=>({affinity:5000,effort:0,thermalEffort:0,bindingEffort:0,practical:{},knowledge:0,attempts:{},canceled:{},instruction:0,lessons:0});
 const weights={draw:[70,2],recover:[40,2],embody:[40,5],animate:[30,3],collect:[40,2],refine:[50,4],forge:[30,6],durable:[30,5],retire:[45,3],release:[45,2],study:[30,2],teach:[30,2]};
 const evt=(v,type,data={})=>v.events.push({at:v.now,type,...data}),worker=(v,id)=>v.workers.find(w=>w.id===id),busy=(v,id)=>v.jobs.some(j=>j.actors.includes(id)),lichJob=v=>v.jobs.find(j=>j.actors.includes("lich")),birthsReserved=v=>v.jobs.filter(j=>j.birth).length;
 const available=v=>Object.fromEntries(resourceKeys.map(k=>[k,v.stock[k]-v.jobs.reduce((n,j)=>n+(j.cost[k]??0),0)]));
 const mastered=(h,op)=>h.practical[op]??0;
 const practice=w=>mastered(w.history,"collect")+mastered(w.history,"refine");
 const donor=w=>practice(w)>=cfg.donorPractice&&w.history.knowledge>=cfg.donorKnowledge&&w.history.affinity<=cfg.donorAffinity;
 const mentor=w=>practice(w)>=cfg.donorPractice;
 // Fixed-yield sacrifice: minimize normalized surplus above the specific recipe requirements. Preserve rarer architecture and remaining capacity on ties.
 const locked=(v,id)=>!!lichJob(v)?.actors.includes(id)||v.selected?.op==="release"&&v.selected.target===id;
 const sacrificeRequirements=Object.freeze({retire:Object.freeze([{minimum:cfg.donorPractice,value:practice},{minimum:cfg.donorKnowledge,value:w=>w.history.knowledge},{minimum:10000-cfg.donorAffinity,value:w=>10000-w.history.affinity}])});
 const surplus=(w,op="retire")=>{const requirements=sacrificeRequirements[op];demand(requirements,"Unknown sacrifice recipe");const common=requirements.reduce((n,r)=>n*r.minimum,1);return requirements.reduce((n,r)=>n+(r.value(w)-r.minimum)*(common/r.minimum),0)};
 const bestDonor=(v,op="retire")=>{const requirements=sacrificeRequirements[op];demand(requirements,"Unknown sacrifice recipe");return v.workers.filter(w=>requirements.every(r=>r.value(w)>=r.minimum)&&!locked(v,w.id)).sort((a,b)=>surplus(a,op)-surplus(b,op)||(a.kind==="refiner")-(b.kind==="refiner")||a.integrity-b.integrity||a.history.effort-b.history.effort||a.id-b.id)[0]};
 function interruptWorker(v,id,reason){const j=v.jobs.find(j=>j.actors.includes(id));if(!j)return;demand(j.actor!=="lich","Form committed to lich operation");v.jobs=v.jobs.filter(x=>x.id!==j.id);increment(history(v,j.actor).canceled,j.op);if(j.op==="teach")increment(history(v,j.target).canceled,"learn");v.stats.workerInterruptions++;evt(v,"interrupted",{jobId:j.id,op:j.op,actors:j.actors,reason,released:j.cost,elapsed:v.now-j.start});}
 const group=w=>w.kind==="refiner"?"refiner":"servant";
 const history=(v,id)=>id==="lich"?v.lich:worker(v,id)?.history;
 const increment=(o,k)=>o[k]=(o[k]??0)+1;
 function start(){return {schema:"awakening-history-2",now:0,stage:"phylactery",stock:blank(),lich:profile(),workers:[],archive:[],jobs:[],nextId:1,nextJob:1,selected:null,discovered:["draw"],studyOffered:false,studyOpen:false,mentorOpen:false,retireOpen:false,forgeOpen:false,durableOpen:false,disclosures:[{at:0,mechanic:"draw",reason:"awakening"}],events:[],journal:[],stats:{produced:blank(),spent:blank(),births:0,expired:0,retired:0,released:0,starts:0,completed:0,stopped:0,collections:0,study:0,lessons:0,manualSelections:0,workerInterruptions:0}};}
 function reveal(v,op,reason){if(!v.discovered.includes(op)){v.discovered.push(op);disclose(v,op,reason)}}
 function disclose(v,mechanic,reason){v.disclosures.push({at:v.now,mechanic,reason});evt(v,"disclosed",{mechanic,reason});}
 function orient(h,op){const [p,e]=weights[op];h.effort+=e;h.thermalEffort+=p*e;h.bindingEffort+=(100-p)*e;for(let i=0;i<e;i++)h.affinity=Math.round((9*h.affinity+p*100)/10);}
 function credit(h,op){increment(h.practical,op);orient(h,op)}
 function plan(v,op,actor="lich",target=null){
   demand(Object.hasOwn(durations,op),"Unknown operation");const w=actor==="lich"?null:worker(v,actor),actors=[actor],cost={},out={};let birth=null,wear=0;
   demand(actor==="lich"||w,"Missing actor");demand(!busy(v,actor),"Actor already working");
   const lich=()=>demand(actor==="lich","Lich required"),servant=()=>demand(w,"Servant required"),targetWorker=()=>{const x=worker(v,target);demand(x&&target!==actor&&!busy(v,target),"Target unavailable");actors.push(target);return x};
   switch(op){
   case "draw":lich();out.mana=2;break;
   case "recover":lich();demand(mastered(v.lich,"draw")>0,"Draw mana first");if(v.stage==="phylactery")cost.mana=1;out.remains=1;break;
   case "embody":lich();demand(v.stage==="phylactery","Already embodied");cost.remains=1;cost.mana=3;break;
   case "animate":lich();demand(v.stage!=="phylactery","Create your body first");cost.remains=2;cost.mana=3;birth="servant";break;
   case "collect":servant();out.remains=1;wear=cfg.collectWear;break;
   case "study":servant();demand(v.studyOpen,"Study not discovered");demand(w.history.knowledge<cfg.studyCap,"Study complete");break;
   case "teach":servant();demand(v.mentorOpen&&mentor(w),"Experienced mentor required");{const a=targetWorker();demand(a.role==="study"&&a.history.knowledge<cfg.studyCap,"No eligible apprentice");}break;
   case "retire":lich();demand(v.retireOpen,"Retirement not discovered");demand(donor(targetWorker()),"Requires practical experience, binding knowledge and orientation");out.binding=1;break;
   case "release":lich();demand(v.workers.length>=technicalCap,"Release only needed at population capacity");targetWorker();out.remains=1;break;
   case "refine":if(actor!=="lich"){servant();demand(w.kind==="refiner","Refining architecture required");wear=cfg.refineWear;}else demand(v.discovered.includes("refine"),"Refining not discovered");cost.remains=2;out.material=1;break;
   case "forge":lich();demand(v.forgeOpen&&mastered(v.lich,"refine")>0,"Demonstrate refinement");cost.remains=3;cost.mana=5;cost.material=1;cost.binding=1;birth="refiner";break;
   case "durable":lich();demand(v.durableOpen,"Durable construction not discovered");cost.remains=2;cost.material=1;cost.mana=3;birth="durable";break;
   }
   if(wear)demand(w.integrity>0,"Physical form destroyed");
   demand(v.workers.length+birthsReserved(v)+(birth?1:0)<=technicalCap,"Workforce capacity full");
   const a=available(v);for(const [k,n] of Object.entries(cost))demand(a[k]>=n,"Need "+(n-a[k])+" more "+(k==="binding"?"binding imprint":k));
   return {id:v.nextJob,op,actor,target,actors,cost,out,birth,wear,start:v.now,due:v.now+durations[op]};
 }
 function preview(v,op,actor="lich",target=null){try{return {accepted:true,job:plan(v,op,actor,target)}}catch(e){return {accepted:false,reason:e.message}}}
 function begin(v,op,actor="lich",target=null){const p=preview(v,op,actor,target);if(!p.accepted)return p;const j=p.job;v.nextJob++;v.jobs.push(j);increment(history(v,actor).attempts,op);if(op==="teach")increment(history(v,target).attempts,"learn");v.stats.starts++;evt(v,"started",{jobId:j.id,op,actors:j.actors,cost:j.cost,due:j.due,origin:actor==="lich"?"selected":"allocation"});return p}
 function add(v,k,n){demand(nat(v.stock[k]+n)&&nat(v.stats.produced[k]+n),"Stock overflow");v.stock[k]+=n;v.stats.produced[k]+=n}
 function remove(v,w,reason){v.archive.push({...copy(w),end:v.now,reason});v.workers=v.workers.filter(x=>x.id!==w.id);evt(v,reason,{id:w.id,kind:w.kind,history:copy(w.history)});}
 function resolve(v,j){
   v.jobs=v.jobs.filter(x=>x.id!==j.id);for(const [k,n] of Object.entries(j.cost)){demand(v.stock[k]>=n,"Reservation violated");v.stock[k]-=n;v.stats.spent[k]+=n}for(const [k,n] of Object.entries(j.out))add(v,k,n);
   const h=history(v,j.actor);demand(h,"Actor missing");
   if(j.op==="study"){h.knowledge=Math.min(cfg.studyCap,h.knowledge+1);orient(h,"study");v.stats.study++;}
   else if(j.op==="teach"){const a=history(v,j.target);a.knowledge=Math.min(cfg.studyCap,a.knowledge+2);orient(a,"study");a.lessons++;h.instruction++;orient(h,"teach");v.stats.lessons++;evt(v,"knowledgeTransferred",{mentor:j.actor,learner:j.target,knowledge:a.knowledge});}
   else credit(h,j.op);
   if(j.op==="draw")reveal(v,"recover","first mana drawn");
   if(j.op==="recover"&&v.stage==="phylactery")reveal(v,"embody","first remains recovered");
   if(j.op==="embody"){v.stage="embodied";reveal(v,"animate","physical form restored");if(v.selected?.op==="embody")v.selected=null;}
   if(j.birth){const id=v.nextId++,kind=j.birth==="refiner"?"refiner":"servant",integrity=j.birth==="durable"?cfg.durableIntegrity:cfg.integrity;v.workers.push({id,kind,integrity,maxIntegrity:integrity,role:kind==="refiner"?"refine":"collect",history:profile()});v.stats.births++;evt(v,"birth",{id,kind,role:kind==="refiner"?"refine":"collect",integrity});if(v.stage!=="founded"){v.stage="founded";disclose(v,"collect","first servant starts collection");}}
   if(j.op==="collect")v.stats.collections++;
   if(j.op==="retire"){const w=worker(v,j.target);v.stats.retired++;remove(v,w,"retired");reveal(v,"refine","extracted binding imprint");}
   if(j.op==="release"){v.stats.released++;remove(v,worker(v,j.target),"released");}
   if(j.op==="refine"&&j.actor==="lich"){if(!v.forgeOpen){v.forgeOpen=true;reveal(v,"forge","demonstrated material refinement");} }
   if(j.op==="forge"&&!v.durableOpen){v.durableOpen=true;reveal(v,"durable","refiner built; refined material enables stronger bodies");}
   if(j.wear){const w=worker(v,j.actor);w.integrity=Math.max(0,w.integrity-j.wear);evt(v,"wear",{id:w.id,amount:j.wear,integrity:w.integrity});if(!w.integrity){v.stats.expired++;remove(v,w,"expired")}}
   if(["retire","release"].includes(j.op)&&v.selected?.op===j.op&&(j.op==="retire"||v.selected.target===j.target))v.selected=null;
   v.stats.completed++;evt(v,"completed",{jobId:j.id,op:j.op,actors:j.actors,consumed:j.cost,outputs:j.out});
 }
 function discover(v){
   if(!v.studyOffered&&v.workers.some(w=>practice(w)>=3)){v.studyOffered=true;disclose(v,"investigate","servant has demonstrated practical experience")}
   if(v.studyOpen&&!v.mentorOpen&&v.workers.some(mentor)&&v.workers.length>=2){v.mentorOpen=true;disclose(v,"mentor","experienced servant and a potential apprentice")}
   if(v.studyOpen&&!v.retireOpen&&v.workers.some(donor)){v.retireOpen=true;reveal(v,"retire","binding history and knowledge qualify a living donor")}
   if(v.workers.length>=technicalCap)reveal(v,"release","technical capacity full");
 }
 function settle(v){
   discover(v);
   if(v.selected?.target!=null&&!worker(v,v.selected.target)){evt(v,"selectionLost",{op:v.selected.op,target:v.selected.target});v.selected=null;}
   // First successful admission reserves inputs; a blocked selection has no claim. Exact ties: lich, then stable worker ID. Existing reservations always win.
   if(!lichJob(v)&&v.selected){if(v.selected.op==="embody"&&v.stage!=="phylactery")v.selected=null;else if(v.selected.op==="retire"){const w=bestDonor(v);if(w){interruptWorker(v,w.id,"sacrifice");const p=begin(v,"retire","lich",w.id);demand(p.accepted,p.reason);evt(v,"donorChosen",{id:w.id,kind:w.kind,integrity:w.integrity,knowledge:w.history.knowledge,practice:practice(w),surplus:surplus(w,"retire")});}else {evt(v,"selectionLost",{op:"retire",reason:"No qualified donor"});v.selected=null;}}else begin(v,v.selected.op,"lich",v.selected.target)}
   // Teaching has priority over independent study. Already committed work is not interrupted.
   for(const w of v.workers.filter(w=>w.role==="mentor").sort((a,b)=>a.id-b.id)){
     if(busy(v,w.id)||!mentor(w))continue;
     const a=v.workers.filter(x=>x.id!==w.id&&x.role==="study"&&!busy(v,x.id)&&x.history.knowledge<cfg.studyCap).sort((a,b)=>a.history.knowledge-b.history.knowledge||a.id-b.id)[0];if(a)begin(v,"teach",w.id,a.id);
   }
   for(const w of v.workers.slice().sort((a,b)=>a.id-b.id)){if(busy(v,w.id))continue;if(["collect","study","refine"].includes(w.role))begin(v,w.role,w.id)}
   return v;
 }
 function nextEvent(v){return Math.min(Infinity,...v.jobs.map(j=>j.due))}
 function advanceMutable(v,t){demand(nat(t)&&t>=v.now&&t<=1e12,"Invalid time");let n=0;while(v.now<t){demand(++n<=100000,"Event limit");const e=nextEvent(v);v.now=Math.min(t,e);if(e===v.now){for(const j of v.jobs.filter(j=>j.due===e).sort((a,b)=>a.id-b.id))resolve(v,j);settle(v)}}return v}
 function canRole(v,w,role){return role==="collect"||role==="refine"&&w.kind==="refiner"||role==="study"&&v.studyOpen&&w.history.knowledge<cfg.studyCap||role==="mentor"&&v.mentorOpen&&mentor(w)}
 function pick(v,kind,role,delta){const ws=v.workers.filter(w=>group(w)===kind&&!locked(v,w.id));if(delta<0)return ws.filter(w=>w.role===role).sort((a,b)=>a.integrity-b.integrity||a.id-b.id)[0];return ws.filter(w=>(w.role==="idle"||role!=="collect"&&w.role==="collect")&&canRole(v,w,role)).sort((a,b)=>(a.role!=="idle")-(b.role!=="idle")||(role==="study"?practice(b)-practice(a)||a.integrity-b.integrity:role==="mentor"?practice(b)-practice(a)||a.integrity-b.integrity:b.integrity-a.integrity)||a.id-b.id)[0]}
 function dispatch(v,r){
   demand(r&&typeof r.type==="string","Invalid request");
   if(r.type==="select"){demand(exact(r,["type","op","target"])&&v.discovered.includes(r.op),"Operation not discovered");if(r.op==="release"){const w=worker(v,r.target);demand(w&&v.workers.length>=technicalCap,"Ineligible target");demand(w.role==="idle","Remove target assignment first");}else{demand(r.target===null,"Unexpected target");if(r.op==="retire")demand(lichJob(v)?.op==="retire"||bestDonor(v),"Requires a living servant with 4 practical cycles, 2 knowledge and 59% binding");}demand(r.op!=="embody"||v.stage==="phylactery","Already embodied");v.selected={op:r.op,target:r.target};v.stats.manualSelections++;evt(v,"selected",{op:r.op,target:r.target,current:lichJob(v)?.op??null});}
   else if(r.type==="stop"){demand(exact(r,["type"]),"Malformed stop");const j=lichJob(v);v.selected=null;if(j){v.jobs=v.jobs.filter(x=>x.id!==j.id);increment(v.lich.canceled,j.op);v.stats.stopped++;evt(v,"stopped",{jobId:j.id,op:j.op,released:j.cost,elapsed:v.now-j.start})}}
   else if(r.type==="allocate"){demand(exact(r,["type","kind","role","delta"])&&["servant","refiner"].includes(r.kind)&&["collect","study","mentor","refine"].includes(r.role)&&[-1,1].includes(r.delta),"Invalid allocation");const w=pick(v,r.kind,r.role,r.delta);demand(w,"No eligible available servant");const previous=w.role;interruptWorker(v,w.id,"reassignment");w.role=r.delta>0?r.role:"idle";evt(v,"assignment",{id:w.id,role:w.role,previous});}
   else if(r.type==="investigate"){demand(exact(r,["type"])&&v.studyOffered&&!v.studyOpen,"Study unavailable");v.studyOpen=true;disclose(v,"study","player chose to investigate accumulated experience");}
   else throw Error("Unknown request");
   return settle(v);
 }
 function submit(original,r){const v=copy(original);dispatch(v,r);demand(v.journal.length<20000,"Journal limit");v.journal.push({at:v.now,request:copy(r)});return v}
 function save(v){return JSON.stringify({schema:"awakening-history-2",technicalCap,at:v.now,journal:v.journal})}
 function load(t){demand(typeof t==="string"&&t.length<=5000000,"Invalid save");const d=JSON.parse(t);demand(exact(d,["schema","technicalCap","at","journal"])&&d.schema==="awakening-history-2"&&d.technicalCap===technicalCap&&nat(d.at)&&Array.isArray(d.journal)&&d.journal.length<=20000,"Incompatible save; start fresh");let v=start();for(const e of d.journal){demand(exact(e,["at","request"])&&nat(e.at)&&e.at>=v.now&&e.at<=d.at,"Invalid journal time");advanceMutable(v,e.at);dispatch(v,e.request);v.journal.push(copy(e))}return advanceMutable(v,d.at)}
 function recovery(v){return {root:"immortal lich",canDraw:true,canRecover:mastered(v.lich,"draw")>0,atCapacity:v.workers.length>=technicalCap,releaseTarget:v.workers.length>=technicalCap?v.workers[0]?.id:null}}
 return Object.freeze({start,submit,advanceTo:(v,t)=>advanceMutable(copy(v),t),save,load,preview,pick,available,busy,donor,bestDonor,locked,mentor,practice,group,lichJob,nextEvent,recovery,config:cfg,durations});
}
export const historyOpening=createHistoryOpening();

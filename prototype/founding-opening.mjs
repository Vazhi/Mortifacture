export function createFoundingOpening({technicalCap=256}={}){
 const demand=(x,m)=>{if(!x)throw Error(m)},nat=x=>Number.isSafeInteger(x)&&x>=0,copy=x=>JSON.parse(JSON.stringify(x)),exact=(x,ks)=>x&&typeof x==="object"&&!Array.isArray(x)&&Object.keys(x).length===ks.length&&ks.every(k=>Object.hasOwn(x,k));
 demand(nat(technicalCap)&&technicalCap>=1&&technicalCap<=256,"Invalid cap");
 const cfg=Object.freeze({technicalCap,integrity:100,durableIntegrity:160,collectWear:8,refineWear:8,studyCap:4,donorPractice:4,donorKnowledge:2,donorAffinity:4100,populationCap:1000000,targetTolerance:300});
 const durations=Object.freeze({draw:2000,recover:1500,embody:5000,animate:3000,collect:12000,study:12000,teach:8000,retire:3000,refine:4000,forge:6000,durable:5000,release:2000,foundry:15000,channel:12000,assemble:12000,conduit:8000,workshop:12000});
 const resourceKeys=["mana","remains","material","binding"],blank=()=>Object.fromEntries(resourceKeys.map(x=>[x,0])),profile=()=>({affinity:5000,effort:0,thermalEffort:0,bindingEffort:0,practical:{},knowledge:0,attempts:{},canceled:{},instruction:0,lessons:0});
 const weights={draw:[70,2],recover:[40,2],embody:[40,5],animate:[30,3],collect:[40,2],refine:[50,4],forge:[30,6],durable:[30,5],retire:[45,3],release:[45,2],study:[30,2],teach:[30,2],foundry:[45,6],channel:[90,3],assemble:[20,3],conduit:[70,5],workshop:[30,6]};
 const evt=(v,type,data={})=>v.events.push({at:v.now,type,...data}),worker=(v,id)=>v.workers.find(w=>w.id===id),busy=(v,id)=>v.jobs.some(j=>j.actors.includes(id)),lichJob=v=>v.jobs.find(j=>j.actors.includes("lich")),birthsReserved=v=>v.jobs.reduce((n,j)=>n+(j.birth?(j.n??1):0),0);
 const count=w=>w.count??1,population=v=>v.workers.reduce((n,w)=>n+count(w),0),macro=v=>v.phase==="expansion";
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
 function interruptWorker(v,id,reason){const j=v.jobs.find(j=>j.actors.includes(id));if(!j)return;demand(j.actor!=="lich","Form committed to lich operation");v.jobs=v.jobs.filter(x=>x.id!==j.id);increment(history(v,j.actor).canceled,j.op);if(j.op==="teach")increment(history(v,j.target).canceled,"learn");v.stats.workerInterruptions+=j.n;evt(v,"interrupted",{jobId:j.id,op:j.op,actors:j.actors,count:j.n,reason,released:j.cost,elapsed:v.now-j.start});}
 const group=w=>w.kind==="refiner"?"refiner":"servant";
 const history=(v,id)=>id==="lich"?v.lich:worker(v,id)?.history;
 const increment=(o,k)=>o[k]=(o[k]??0)+1;
 function start(){return {schema:"awakening-founding-1",now:0,stage:"phylactery",phase:"awakening",civilization:{affinity:5000,effort:0,thermalEffort:0,bindingEffort:0,counts:{},depth:{},samples:[],major:null,minor:[]},policy:{enabled:false,target:5000,shares:{collect:50,channel:25,assemble:25,study:0,mentor:0},refiners:"refine"},migration:false,infrastructure:{conduit:false,workshop:false},demonstration:{refine:0,channel:0,assemble:0,durableWork:0},stock:blank(),lich:profile(),workers:[],archive:[],jobs:[],nextId:1,nextJob:1,selected:null,discovered:["draw"],studyOffered:false,studyOpen:false,mentorOpen:false,retireOpen:false,forgeOpen:false,durableOpen:false,disclosures:[{at:0,mechanic:"draw",reason:"awakening"}],events:[],journal:[],stats:{produced:blank(),spent:blank(),births:0,expired:0,retired:0,released:0,starts:0,completed:0,stopped:0,collections:0,study:0,lessons:0,manualSelections:0,workerInterruptions:0}};}
 function reveal(v,op,reason){if(!v.discovered.includes(op)){v.discovered.push(op);disclose(v,op,reason)}}
 function disclose(v,mechanic,reason){v.disclosures.push({at:v.now,mechanic,reason});evt(v,"disclosed",{mechanic,reason});}
 function orient(h,op){const [p,e]=weights[op];h.effort+=e;h.thermalEffort+=p*e;h.bindingEffort+=(100-p)*e;for(let i=0;i<e;i++)h.affinity=Math.round((9*h.affinity+p*100)/10);}
 function credit(h,op){increment(h.practical,op);orient(h,op)}
 // Orientation uses the most recent 24 distinct productive completion timestamps, not living-worker averages.
 // Combine same-time completions before evaluating disclosures; integer weighted effort is invariant to batch partition.
 function civilizationCredit(v,op,n=1){const c=v.civilization,[p,e]=weights[op],eff=e*n,thermal=p*eff;c.effort+=eff;c.thermalEffort+=thermal;c.bindingEffort+=(100-p)*eff;c.counts[op]=(c.counts[op]??0)+n;c.depth[op]=Math.min(op==="study"||op==="teach"?4:6,c.counts[op]);let last=c.samples.at(-1);if(!last||last.at!==v.now){last={at:v.now,effort:0,thermal:0};c.samples.push(last);if(c.samples.length>24)c.samples.shift()}last.effort+=eff;last.thermal+=thermal;const total=c.samples.reduce((a,b)=>a+b.effort,0);c.affinity=Math.round(100*c.samples.reduce((a,b)=>a+b.thermal,0)/total);}
 function takeDonor(v,w){if(!macro(v)||count(w)===1){interruptWorker(v,w.id,"sacrifice");return w}const j=v.jobs.find(j=>j.actors.includes(w.id));if(!j)return split(v,w,1);demand(j.actor!=="lich"&&j.n===count(w),"Invalid donor commitment");const actor=worker(v,j.actor),learner=j.op==="teach"?worker(v,j.target):null;demand(actor&&(!learner||count(learner)===j.n),"Invalid shared cohort");const oldN=j.n,detach=x=>{const b=copy(x);b.id=v.nextId++;b.count=1;x.count--;v.workers.push(b);return b};const a=detach(actor),l=learner?detach(learner):null;const released={};for(const k of Object.keys(j.cost)){released[k]=j.cost[k]/oldN;demand(nat(released[k]),"Invalid reservation split");j.cost[k]-=released[k]}for(const k of Object.keys(j.out)){const n=j.out[k]/oldN;demand(nat(n),"Invalid output split");j.out[k]-=n}j.n--;increment(a.history.canceled,j.op);if(l)increment(l.history.canceled,"learn");v.stats.workerInterruptions++;evt(v,"interrupted",{jobId:j.id,op:j.op,actors:l?[a.id,l.id]:[a.id],count:1,reason:"sacrifice",released,elapsed:v.now-j.start});return w.id===actor.id?a:l;}
 function split(v,w,n){demand(n>=1&&n<=count(w),"Invalid cohort split");if(n===count(w))return w;demand(!busy(v,w.id),"Cannot split committed cohort");const b=copy(w);b.id=v.nextId++;b.count=n;w.count-=n;v.workers.push(b);return b;}
 function merge(v){if(!macro(v))return;const seen=new Map();v.workers=v.workers.filter(w=>{if(busy(v,w.id))return true;const {id,count,...rest}=w,key=JSON.stringify(rest),prior=seen.get(key);if(prior){prior.count+=count??1;return false}seen.set(key,w);return true})}
 function cohortBirth(v,kind,n,integrity,role){const id=v.nextId++;v.workers.push({id,kind,integrity,maxIntegrity:integrity,role,history:profile(),...(macro(v)?{count:n}:{})});v.stats.births+=n;evt(v,"birth",{id,kind,count:n,role,integrity});if(v.stage!=="founded"){v.stage="founded";v.phase="founding";disclose(v,"collect","first servant starts collection");}}
 function capacity(v){return macro(v)?cfg.populationCap:technicalCap}
 function historyQualified(v){const c=v.civilization;return (c.depth.collect??0)>=4&&(c.depth.study??0)+(c.depth.teach??0)>=2}
 function conduitQualified(v){return historyQualified(v)&&v.demonstration.refine>=3&&(v.civilization.counts.forge??0)>0}
 function workshopQualified(v){return v.infrastructure.conduit&&v.demonstration.channel>=4&&v.demonstration.durableWork>=1}
 function scaleQualified(v){return v.infrastructure.workshop&&v.demonstration.assemble>=8&&v.demonstration.channel>=12&&v.demonstration.refine>=8}
 function pilotLimit(v,role){return macro(v)?cfg.populationCap:role==="channel"?(v.infrastructure.conduit?2:0):role==="assemble"?(v.infrastructure.workshop?1:0):cfg.technicalCap}
 function assignedCount(v,role){return v.workers.filter(w=>w.role===role&&!locked(v,w.id)).reduce((n,w)=>n+count(w),0)}
 function milestoneHelp(v){if(!v.infrastructure.conduit)return "Refiners make material for stronger bodies and a mana conduit. Demonstrate three worker refinements ("+Math.min(3,v.demonstration.refine)+"/3).";if(!v.infrastructure.workshop)return "The conduit supports two servants drawing mana. Demonstrate four channeling cycles ("+Math.min(4,v.demonstration.channel)+"/4) and productive work by a durable body ("+Math.min(1,v.demonstration.durableWork)+"/1) to develop an assembly workshop.";return "The workshop has one assembly station and the conduit two channels. Demonstrate reliable independent construction ("+Math.min(8,v.demonstration.assemble)+"/8 births, "+Math.min(12,v.demonstration.channel)+"/12 channel cycles, "+Math.min(8,v.demonstration.refine)+"/8 worker refinements). A foundry removes these fixed station limits."}

 function migrate(v){demand(!v.jobs.length,"Cannot migrate committed actors");v.phase="expansion";v.migration=false;v.selected=null;v.civilization.major={at:v.now,kind:"Binding foundry"};const refiners=v.workers.filter(w=>w.kind==="refiner");if(refiners.length&&refiners.every(w=>w.role===refiners[0].role)&&["idle","refine","collect"].includes(refiners[0].role))v.policy.refiners=refiners[0].role;for(const w of v.workers)w.count=1;v.discovered=v.discovered.filter(x=>x!=="release");disclose(v,"expansion","paid foundry completed; scalable construction demonstrated by prior refinement");disclose(v,"strategicDirection","first major qualitative civilization breakthrough");evt(v,"phaseChanged",{phase:v.phase,population:population(v),stock:copy(v.stock),effort:v.civilization.effort});merge(v);}
 // All three production roles take 12s. Estimate sustainable ratios from standardized
 // effort and recipe vectors, under a minimum 10% assembly allocation and paid input balance.
 // This is a policy model, not a promise of reachability for the entire mixed economy.
 function targetShares(v){if(!v.policy.enabled)return v.policy.shares;let best=null;for(let assemble=10;assemble<=26;assemble++){for(let channel=Math.ceil(3*assemble/4);channel<=100-3*assemble;channel++){const collect=100-channel-assemble,effort=2*collect+3*channel+3*assemble,ratio=Math.round(100*(80*collect+270*channel+60*assemble)/effort),error=Math.abs(ratio-v.policy.target),candidate={collect,channel,assemble,study:0,mentor:0,ratio,error};if(!best||candidate.error<best.error||candidate.error===best.error&&candidate.assemble>best.assemble)best=candidate;}}
 const {ratio,error,...shares}=best;return shares;}
 function targetForecast(v){if(!v.policy.enabled)return null;const {collect,channel,assemble}=targetShares(v);const ratio=Math.round(100*(80*collect+270*channel+60*assemble)/(2*collect+3*channel+3*assemble));return {estimated:ratio,withinTolerance:Math.abs(ratio-v.policy.target)<=cfg.targetTolerance,atTarget:Math.abs(v.civilization.affinity-v.policy.target)<=cfg.targetTolerance};}

 function assignCohorts(v){if(!macro(v))return;for(const w of v.workers)if(w.kind==="refiner"&&!busy(v,w.id))w.role=v.policy.refiners;const roles=["collect","channel","assemble","study","mentor"],shares=targetShares(v),ws=v.workers.filter(w=>w.kind==="servant"),total=ws.reduce((n,w)=>n+count(w),0),goals=Object.fromEntries(roles.map(r=>[r,Math.floor(total*shares[r]/100)]));let left=total-roles.reduce((n,r)=>n+goals[r],0);for(const r of roles.slice().sort((a,b)=>(total*shares[b]%100)-(total*shares[a]%100)||roles.indexOf(a)-roles.indexOf(b))){if(left>0){goals[r]++;left--}}
 // At low populations integer rounding must not extinguish a necessary
 // production role. A policy with positive assembly demand needs a viable seed.
 if(shares.assemble>0&&shares.collect>0&&shares.channel>0&&total>0){const essentials=["collect","channel","assemble"];if(total>=3){for(const r of essentials){if(goals[r]===0){const from=roles.filter(x=>goals[x]>(essentials.includes(x)?1:0)).sort((a,b)=>goals[b]-goals[a]||roles.indexOf(a)-roles.indexOf(b))[0];if(from){goals[from]--;goals[r]++;}}}}else{const stock=available(v),committed=Object.fromEntries(essentials.map(r=>[r,ws.filter(w=>busy(v,w.id)&&w.role===r).reduce((n,w)=>n+count(w),0)]));for(const r of roles)goals[r]=committed[r]??0;let free=total-essentials.reduce((n,r)=>n+committed[r],0);let remains=stock.remains+committed.collect,mana=stock.mana+4*committed.channel;while(free-->0){let r=remains>=2&&mana>=3?"assemble":remains<2?"collect":"channel";goals[r]++;if(r==="assemble"){remains-=2;mana-=3}else if(r==="collect")remains++;else mana+=4;}}}
 const idle=ws.filter(w=>!busy(v,w.id));for(const w of ws.filter(w=>busy(v,w.id)))if(Object.hasOwn(goals,w.role))goals[w.role]=Math.max(0,goals[w.role]-count(w));
 // Preserve active commitments. At a free boundary, prioritize experienced
 // candidates for developmental roles before filling ordinary production quotas.
 const pool=idle.slice();for(const r of ["study","mentor","collect","channel","assemble"]){for(const w of pool.filter(w=>count(w)>0).sort((a,b)=>{const stay=(a.role===r?0:1)-(b.role===r?0:1);if(r==="study")return stay||practice(b)-practice(a)||b.history.knowledge-a.history.knowledge||a.integrity-b.integrity||a.id-b.id;if(r==="mentor")return stay||practice(b)-practice(a)||a.integrity-b.integrity||a.id-b.id;return stay||b.integrity-a.integrity||a.id-b.id})){if(!goals[r]||!canRole(v,w,r))continue;const n=Math.min(goals[r],count(w)),x=split(v,w,n);x.role=r;goals[r]-=n;if(x===w)pool.splice(pool.indexOf(w),1);}}
 for(const w of pool)w.role="idle";
 // A shortage of eligible study/mentor forms remains explicitly idle rather than silently faking capability.
 }
 function batchBegin(v,op,w,target=null){if(!macro(v))return begin(v,op,w.id,target?.id??null);let n=count(w);if(target)n=Math.min(n,count(target));const a=available(v);if(op==="refine")n=Math.min(n,Math.floor(a.remains/2));if(op==="assemble")n=Math.min(n,Math.floor(a.remains/2),Math.floor(a.mana/3),capacity(v)-population(v)-birthsReserved(v));if(n<1)return;const x=split(v,w,n),y=target?split(v,target,n):null;return begin(v,op,x.id,y?.id??null)}

 function plan(v,op,actor="lich",target=null,selection=false){
   demand(Object.hasOwn(durations,op),"Unknown operation");const w=actor==="lich"?null:worker(v,actor),actors=[actor],cost={},out={};let birth=null,wear=0,n=w?count(w):1;
   demand(actor==="lich"||w,"Missing actor");demand(selection&&actor==="lich"||!busy(v,actor),"Actor already working");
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
   case "conduit":lich();demand(!v.infrastructure.conduit&&conduitQualified(v),"Demonstrate three worker refinements");cost.material=4;cost.mana=6;cost.remains=8;break;
   case "workshop":lich();demand(!v.infrastructure.workshop&&workshopQualified(v),"Demonstrate channeling and work by a durable servant");cost.material=8;cost.mana=8;cost.remains=12;break;
   case "foundry":lich();demand(!macro(v)&&!v.migration&&scaleQualified(v),"Demonstrate limited independent construction first");cost.material=16;cost.mana=12;cost.remains=24;break;
   case "channel":servant();demand(pilotLimit(v,"channel")>0&&w.kind==="servant","Mana conduit required");out.mana=4;wear=cfg.collectWear;break;
   case "assemble":servant();demand(pilotLimit(v,"assemble")>0&&w.kind==="servant","Assembly workshop required");cost.remains=2;cost.mana=3;birth="servant";wear=cfg.collectWear;break;
   case "release":lich();demand(v.workers.length>=technicalCap,"Release only needed at population capacity");targetWorker();out.remains=1;break;
   case "refine":if(actor!=="lich"){servant();demand(w.kind==="refiner","Refining architecture required");wear=cfg.refineWear;}else demand(v.discovered.includes("refine"),"Refining not discovered");cost.remains=2;out.material=1;break;
   case "forge":lich();demand(v.forgeOpen&&mastered(v.lich,"refine")>0,"Demonstrate refinement");cost.remains=3;cost.mana=5;cost.material=1;cost.binding=1;birth="refiner";break;
   case "durable":lich();demand(v.durableOpen,"Durable construction not discovered");cost.remains=2;cost.material=1;cost.mana=3;birth="durable";break;
   }
   if(wear)demand(w.integrity>0,"Physical form destroyed");if(["channel","assemble"].includes(op))demand(v.jobs.filter(j=>j.op===op).reduce((n,j)=>n+j.n,0)+n<=pilotLimit(v,op),"All stations committed");
   demand(population(v)+birthsReserved(v)+(birth?n:0)<=capacity(v),"Workforce capacity full");for(const k of Object.keys(cost))cost[k]*=n;for(const k of Object.keys(out))out[k]*=n;
   const a=available(v);for(const [k,n] of Object.entries(cost))demand(a[k]>=n,"Need "+(n-a[k])+" more "+(k==="binding"?"binding imprint":k));
   const birthIntegrity=birth==="durable"?cfg.durableIntegrity:cfg.integrity+(birth&&v.studyOpen&&v.civilization.affinity<=4500&&historyQualified(v)?20:0);return {id:v.nextJob,op,actor,target,actors,cost,out,birth,birthIntegrity,wear,n,start:v.now,due:v.now+durations[op]};
 }
 function selectionStatus(v,op){if(v.migration)return {accepted:false,reason:"Completing current commitments"};if(!v.discovered.includes(op))return {accepted:false,reason:"Not discovered"};if(op==="retire"){const w=bestDonor(v);return w?{accepted:true}:{accepted:false,reason:"No eligible donor: 4 practical cycles, 2 knowledge, 59% Binding"}}if(op==="release")return {accepted:v.workers.some(w=>w.role==="idle"&&!locked(v,w.id)),reason:"An idle form is required"};try{return {accepted:true,job:plan(v,op,"lich",null,true)}}catch(e){return {accepted:false,reason:e.message}}}
 function preview(v,op,actor="lich",target=null){try{return {accepted:true,job:plan(v,op,actor,target)}}catch(e){return {accepted:false,reason:e.message}}}
 function begin(v,op,actor="lich",target=null){const p=preview(v,op,actor,target);if(!p.accepted)return p;const j=p.job;v.nextJob++;v.jobs.push(j);increment(history(v,actor).attempts,op);if(op==="teach")increment(history(v,target).attempts,"learn");v.stats.starts+=j.n;evt(v,"started",{jobId:j.id,op,actors:j.actors,cost:j.cost,count:j.n,due:j.due,origin:actor==="lich"?"selected":"allocation"});return p}
 function add(v,k,n){demand(nat(v.stock[k]+n)&&nat(v.stats.produced[k]+n),"Stock overflow");v.stock[k]+=n;v.stats.produced[k]+=n}
 function remove(v,w,reason){v.archive.push({...copy(w),end:v.now,reason});v.workers=v.workers.filter(x=>x.id!==w.id);evt(v,reason,{id:w.id,kind:w.kind,count:count(w),history:copy(w.history)});}
 function resolve(v,j){
   v.jobs=v.jobs.filter(x=>x.id!==j.id);for(const [k,n] of Object.entries(j.cost)){demand(v.stock[k]>=n,"Reservation violated");v.stock[k]-=n;v.stats.spent[k]+=n}for(const [k,n] of Object.entries(j.out))add(v,k,n);
   const h=history(v,j.actor);demand(h,"Actor missing");
   civilizationCredit(v,j.op,j.n);
   if(j.op==="study"){h.knowledge=Math.min(cfg.studyCap,h.knowledge+1);orient(h,"study");v.stats.study+=j.n;}
   else if(j.op==="teach"){const a=history(v,j.target);a.knowledge=Math.min(cfg.studyCap,a.knowledge+2);orient(a,"study");a.lessons++;h.instruction++;orient(h,"teach");v.stats.lessons+=j.n;evt(v,"knowledgeTransferred",{mentor:j.actor,learner:j.target,knowledge:a.knowledge});}
   else credit(h,j.op);
   if(j.op==="draw")reveal(v,"recover","first mana drawn");
   if(j.op==="recover"&&v.stage==="phylactery")reveal(v,"embody","first remains recovered");
   if(j.op==="embody"){v.stage="embodied";reveal(v,"animate","physical form restored");if(v.selected?.op==="embody")v.selected=null;}
   if(j.birth){const kind=j.birth==="refiner"?"refiner":"servant",integrity=j.birthIntegrity;cohortBirth(v,kind,j.n,integrity,kind==="refiner"?"refine":"collect");}
   if(j.op==="conduit"){v.infrastructure.conduit=true;disclose(v,"channel","two individual servants can draw mana using the conduit");}
   if(j.op==="workshop"){v.infrastructure.workshop=true;disclose(v,"assemble","one individual servant can assemble new bodies at a time");}
   if(["conduit","workshop"].includes(j.op)&&v.selected?.op===j.op)v.selected=null;
   if(j.actor!=="lich"&&Object.hasOwn(v.demonstration,j.op))v.demonstration[j.op]+=j.n;
   if(j.wear&&j.actor!=="lich"&&worker(v,j.actor).maxIntegrity>=cfg.durableIntegrity)v.demonstration.durableWork+=j.n;
   if(j.op==="foundry"){v.migration=true;v.selected=null;evt(v,"foundryBuilt",{draining:v.jobs.length});}
   if(j.op==="collect")v.stats.collections+=j.n;
   if(j.op==="retire"){const w=worker(v,j.target);v.stats.retired++;remove(v,w,"retired");}
   if(j.op==="release"){v.stats.released++;remove(v,worker(v,j.target),"released");}
   if(j.op==="refine"&&j.actor==="lich"){v.forgeOpen=true;}
   if(j.op==="forge"&&!v.durableOpen){v.durableOpen=true;reveal(v,"durable","refiner built; refined material enables stronger bodies");}
   if(j.wear){const w=worker(v,j.actor);w.integrity=Math.max(0,w.integrity-j.wear);evt(v,"wear",{id:w.id,count:j.n,amount:j.wear,integrity:w.integrity});if(!w.integrity){v.stats.expired+=j.n;remove(v,w,"expired")}}
   if(["retire","release"].includes(j.op)&&v.selected?.op===j.op&&(j.op==="retire"||v.selected.target===j.target))v.selected=null;
   v.stats.completed+=j.n;evt(v,"completed",{jobId:j.id,op:j.op,actors:j.actors,count:j.n,consumed:j.cost,outputs:j.out});
 }
 function discover(v){
   if(!v.studyOffered&&v.workers.some(w=>practice(w)>=3)){v.studyOffered=true;disclose(v,"investigate","servant has demonstrated practical experience")}
   if(v.studyOpen&&!v.mentorOpen&&v.workers.some(mentor)&&v.workers.length>=2){v.mentorOpen=true;disclose(v,"mentor","experienced servant and a potential apprentice")}
   if(v.studyOpen&&!v.retireOpen&&historyQualified(v)&&v.workers.some(donor)){v.retireOpen=true;reveal(v,"retire","extract an imprint to construct a refiner");reveal(v,"refine","refine remains into material for construction");reveal(v,"forge","imprint is required to create a worker that can refine independently")}
   if(!macro(v)&&population(v)>=technicalCap)reveal(v,"release","technical capacity full");if(!macro(v)&&!v.migration){if(!v.infrastructure.conduit&&conduitQualified(v))reveal(v,"conduit","worker refinement supports a two-channel mana conduit");if(!v.infrastructure.workshop&&workshopQualified(v))reveal(v,"workshop","durable forms and demonstrated mana channeling support an individual assembly station");if(scaleQualified(v))reveal(v,"foundry","independent construction demonstrated; remove fixed station bottlenecks");}if(v.studyOpen&&historyQualified(v)&&!v.civilization.minor.includes("Binding insight")){v.civilization.minor.push("Binding insight");disclose(v,"bindingInsight","civilizational knowledge and practical work enable more durable ordinary bodies when Binding-oriented");}
 }
 function settle(v){
   discover(v);
   if(v.migration){if(!v.jobs.length)migrate(v);else return v;}if(macro(v)){merge(v);assignCohorts(v);}
   if(v.selected?.target!=null&&!worker(v,v.selected.target)){evt(v,"selectionLost",{op:v.selected.op,target:v.selected.target});v.selected=null;}
   // First successful admission reserves inputs; a blocked selection has no claim. Exact ties: lich, then stable worker ID. Existing reservations always win.
   if(!lichJob(v)&&v.selected){if(v.selected.op==="embody"&&v.stage!=="phylactery")v.selected=null;else if(v.selected.op==="retire"){const w=bestDonor(v);if(w){const chosen=takeDonor(v,w);const p=begin(v,"retire","lich",chosen.id);demand(p.accepted,p.reason);evt(v,"donorChosen",{id:chosen.id,kind:w.kind,integrity:w.integrity,knowledge:w.history.knowledge,practice:practice(w),surplus:surplus(w,"retire")});}else {evt(v,"selectionLost",{op:"retire",reason:"No qualified donor"});v.selected=null;}}else begin(v,v.selected.op,"lich",v.selected.target)}
   // Teaching has priority over independent study. Already committed work is not interrupted.
   for(const w of v.workers.filter(w=>w.role==="mentor").sort((a,b)=>a.id-b.id)){
     if(busy(v,w.id)||!mentor(w))continue;
     const a=v.workers.filter(x=>x.id!==w.id&&x.role==="study"&&!busy(v,x.id)&&x.history.knowledge<cfg.studyCap).sort((a,b)=>a.history.knowledge-b.history.knowledge||a.id-b.id)[0];if(a)batchBegin(v,"teach",w,a);
   }
   for(const w of v.workers.slice().sort((a,b)=>a.id-b.id)){if(busy(v,w.id))continue;if(["collect","study","refine","channel","assemble"].includes(w.role))batchBegin(v,w.role,w)}
   return v;
 }
 function nextEvent(v){return Math.min(Infinity,...v.jobs.map(j=>j.due))}
 function advanceMutable(v,t){demand(nat(t)&&t>=v.now&&t<=1e12,"Invalid time");let n=0;while(v.now<t){demand(++n<=100000,"Event limit");const e=nextEvent(v);v.now=Math.min(t,e);if(e===v.now){for(const j of v.jobs.filter(j=>j.due===e).sort((a,b)=>a.id-b.id))resolve(v,j);settle(v)}}return v}
 function canRole(v,w,role){return w.kind==="servant"&&["channel","assemble"].includes(role)&&pilotLimit(v,role)>0||role==="collect"||role==="refine"&&w.kind==="refiner"||role==="study"&&v.studyOpen&&w.history.knowledge<cfg.studyCap||role==="mentor"&&v.mentorOpen&&mentor(w)}
 function pick(v,kind,role,delta){const ws=v.workers.filter(w=>group(w)===kind&&!locked(v,w.id));if(delta<0)return ws.filter(w=>w.role===role).sort((a,b)=>a.integrity-b.integrity||a.id-b.id)[0];if(["channel","assemble"].includes(role)&&assignedCount(v,role)>=pilotLimit(v,role))return undefined;return ws.filter(w=>(w.role==="idle"||role!=="collect"&&w.role==="collect")&&canRole(v,w,role)).sort((a,b)=>(a.role!=="idle")-(b.role!=="idle")||(role==="study"?practice(b)-practice(a)||a.integrity-b.integrity:role==="mentor"?practice(b)-practice(a)||a.integrity-b.integrity:b.integrity-a.integrity)||a.id-b.id)[0]}
 function dispatch(v,r){
   demand(r&&typeof r.type==="string","Invalid request");
   if(r.type==="select"){demand(!v.migration,"Foundry transition: completing existing commitments");demand(exact(r,["type","op","target"])&&v.discovered.includes(r.op),"Operation not discovered");if(r.op==="release"){const w=worker(v,r.target);demand(w&&v.workers.length>=technicalCap,"Ineligible target");demand(w.role==="idle","Remove target assignment first");}else{demand(r.target===null,"Unexpected target");if(r.op==="retire")demand(lichJob(v)?.op==="retire"||bestDonor(v),"Requires a living servant with 4 practical cycles, 2 knowledge and 59% binding");}demand(r.op!=="embody"||v.stage==="phylactery","Already embodied");demand(r.op!=="foundry"||!macro(v),"Foundry already established");if(r.op!=="release"&&lichJob(v)?.op!==r.op&&v.selected?.op!==r.op){const check=selectionStatus(v,r.op);demand(check.accepted,check.reason);}v.selected={op:r.op,target:r.target};v.stats.manualSelections++;evt(v,"selected",{op:r.op,target:r.target,current:lichJob(v)?.op??null});}
   else if(r.type==="stop"){demand(exact(r,["type"]),"Malformed stop");const j=lichJob(v);v.selected=null;if(j){v.jobs=v.jobs.filter(x=>x.id!==j.id);increment(v.lich.canceled,j.op);v.stats.stopped++;evt(v,"stopped",{jobId:j.id,op:j.op,released:j.cost,elapsed:v.now-j.start})}}
   else if(r.type==="allocate"){demand(!macro(v)&&!v.migration,"Use population allocation");demand(exact(r,["type","kind","role","delta"])&&["servant","refiner"].includes(r.kind)&&["collect","study","mentor","refine","channel","assemble"].includes(r.role)&&[-1,1].includes(r.delta),"Invalid allocation");const w=pick(v,r.kind,r.role,r.delta);demand(w,"No eligible available servant");const previous=w.role;interruptWorker(v,w.id,"reassignment");w.role=r.delta>0?r.role:"idle";evt(v,"assignment",{id:w.id,role:w.role,previous});}
   else if(r.type==="policy"){demand(macro(v)&&exact(r,["type","enabled","target"])&&typeof r.enabled==="boolean"&&nat(r.target)&&r.target<=10000,"Strategic direction unavailable or invalid");v.policy.enabled=r.enabled;v.policy.target=r.target;evt(v,"policy",{enabled:r.enabled,target:r.target});}
   else if(r.type==="refiners"){demand(macro(v)&&exact(r,["type","role"])&&["refine","collect","idle"].includes(r.role),"Invalid refiner assignment");if(v.policy.refiners!==r.role){for(const w of v.workers.filter(w=>w.kind==="refiner"&&!locked(v,w.id)))interruptWorker(v,w.id,"refiner allocation");v.policy.refiners=r.role;}evt(v,"refinerAllocation",{role:r.role});}
   else if(r.type==="shares"){demand(macro(v)&&exact(r,["type","shares"])&&exact(r.shares,["collect","channel","assemble","study","mentor"])&&Object.values(r.shares).every(n=>nat(n)&&n<=100)&&Object.values(r.shares).reduce((a,b)=>a+b,0)===100,"Allocation must sum to 100%");if(JSON.stringify(v.policy.shares)!==JSON.stringify(r.shares)||v.policy.enabled){for(const w of v.workers.filter(w=>w.kind==="servant"&&!locked(v,w.id)))interruptWorker(v,w.id,"population allocation");}v.policy.shares=copy(r.shares);v.policy.enabled=false;evt(v,"populationAllocation",{shares:copy(r.shares)});}
   else if(r.type==="investigate"){demand(exact(r,["type"])&&v.studyOffered&&!v.studyOpen,"Study unavailable");v.studyOpen=true;disclose(v,"study","player chose to investigate accumulated experience");}
   else throw Error("Unknown request");
   return settle(v);
 }
 function submit(original,r){const v=copy(original);dispatch(v,r);demand(v.journal.length<20000,"Journal limit");v.journal.push({at:v.now,request:copy(r)});return v}
 function save(v){return JSON.stringify({schema:"awakening-founding-1",technicalCap,at:v.now,journal:v.journal})}
 function load(t){demand(typeof t==="string"&&t.length<=5000000,"Invalid save");const d=JSON.parse(t);demand(exact(d,["schema","technicalCap","at","journal"])&&d.schema==="awakening-founding-1"&&d.technicalCap===technicalCap&&nat(d.at)&&Array.isArray(d.journal)&&d.journal.length<=20000,"Incompatible save; start fresh");let v=start();for(const e of d.journal){demand(exact(e,["at","request"])&&nat(e.at)&&e.at>=v.now&&e.at<=d.at,"Invalid journal time");advanceMutable(v,e.at);dispatch(v,e.request);v.journal.push(copy(e))}return advanceMutable(v,d.at)}
 function recovery(v){return {root:"immortal lich",canDraw:true,canRecover:mastered(v.lich,"draw")>0,atCapacity:population(v)>=capacity(v),releaseTarget:v.workers.length>=technicalCap?v.workers[0]?.id:null}}
 return Object.freeze({start,submit,advanceTo:(v,t)=>advanceMutable(copy(v),t),save,load,preview,pick,available,busy,donor,bestDonor,locked,mentor,practice,group,population,count,macro,targetShares,targetForecast,scaleQualified,historyQualified,conduitQualified,workshopQualified,pilotLimit,assignedCount,milestoneHelp,selectionStatus,lichJob,nextEvent,recovery,config:cfg,durations});
}
export const foundingOpening=createFoundingOpening();

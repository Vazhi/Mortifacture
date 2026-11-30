// Planning only: run node prototype/planning/thermal-native-economy-screen.mjs from the repository.
// Loads pinned scheduler via git show and instruments a private in-memory copy.
// The real kernel, UI, save schema and gameplay remain unchanged.
// Adapter supplies burn quotes, ledger/proof bridge and alternative first preservation effect.
// Same donor throughout each burn; real worker admission, settlement, costs, timers, mastery and follow-on construction.
// Limitations: not native dynamic heat/lot integration, native replay or optimal play; pulses individually invoked, donor locks per pulse; legacy later imprint sacrifice.
import {execFileSync} from "node:child_process";
const pinned="deb3c550ed6fb50d192c691768a8a07cafdb1185";
const source=path=>execFileSync("git",["show",pinned+":"+path],{encoding:"utf8",maxBuffer:5e6});
function makePlanningAPI(heapSource,kernelSource){
 const flat=x=>x.replace(/^import[^\n]*\n/gm,"").replace(/^export (function|const) /gm,"$1 ");
 let s=flat(kernelSource);function rep(a,b){if(!s.includes(a))throw Error("pinned kernel marker missing: "+a);s=s.replace(a,b)}
 rep('const permanent=new Set',`ops.planningPulse=["Discover","Planning pulse",""];ops.planningReclaim=["Work","Planning reclaim",""];durations.planningPulse=2000;durations.planningReclaim=2000;durations.imprintRefine=6000;vectors.planningPulse=[90,1];vectors.planningReclaim=[50,1];\n const permanent=new Set`);
 rep('const d=worker(v,p.target);remove(v,d,"imprint");v.stats.sacrificed++;v.discoveries[p.op]',`const d=worker(v,p.target);if(p.op==="imprintRefine"&&p.planningMode==="convert"){d.kind="refiner";d.mastery=0;d.generationWork=0;d.generation=v.architecture.refiner;d.serviceAt=v.now}else if(p.op!=="imprintRefine"||p.planningMode!=="retain"){remove(v,d,"imprint");v.stats.sacrificed++}v.discoveries[p.op]`);
 rep('return Object.freeze({start,submit,',`function planningJob(v,{op,actorId=null,cost={},out={},mode=null}){v=copy(v);need(!lichJob(v),"Planning adapter requires idle lich");let p;if(op==="imprintRefine"||op==="empower"){p=describe(v,op,"lich",actorId);p.planningMode=mode;need(!issues(v,p).length,"Targeted action not affordable");const d=detach(v,worker(v,actorId));need(d.id===actorId,"Donor identity changed")}else{let target=null,actors=["lich"];if(actorId!=null){const w=worker(v,actorId);need(w&&w.count===1&&!locked(v,w.id),"Invalid single participant");target=detach(v,w).id;actors.push(target)}p={op,actor:"lich",target,actors,cost,out,birth:null,n:1,start:v.now,due:v.now+durations[op]}}p.scope="once";p.source="planning";need(!issues(v,p).length,"Planning admission: "+issues(v,p).join(" / "));begin(v,p);return advance(v,p.due)}
 return Object.freeze({planningJob,start,submit,`);
 return new Function(flat(heapSource)+"\n"+s+"\nreturn createSchedulerOpening;")()();
}
function screen(api){
 const rows=[],ok=(x,m)=>{if(!x)throw Error(m)},q=[4,7,10,13],fuel=[1,2,3,4],threshold=14;
 function run({tier,n,mode,policy,competition}){
  let v=api.start(),donor=null,heat=0,last=0,pending=0,streak=0,lot=0,failed=0,burns=0,manualTime=0,feed=0,waste=0,matureMass=0;
  const req=x=>v=api.submit(v,x),wait=t=>v=api.advanceTo(v,v.now+t),count=op=>v.civilization.counts[op]??0,mask=value=>req({type:"suspendMask",id:"fuel",tag:"mana",value}),ruin=()=>{waste+=pending;pending=streak=0};
  const one=op=>{let before=count(op);req({type:"invoke",op});const j=api.lichJob(v);ok(j?.op===op,"not admitted "+op);manualTime+=j.due-v.now;wait(j.due-v.now);return count(op)>before};
  const fill=stock=>{for(let i=0;i<600;i++){const e=Object.entries(stock).find(([k,n])=>v.stock[k]<n);if(!e)return;let op={mana:"draw",remains:"recover",material:"refine"}[e[0]];if(op==="refine"){const m=Object.entries(api.status(v,op).cost).find(([k,n])=>v.stock[k]<n);if(m)op=m[0]==="mana"?"draw":"recover"}if(api.status(v,op).ready)one(op);else if(v.jobs.length)wait(Math.min(...v.jobs.map(j=>j.due))-v.now);else throw Error("supply "+op+" "+api.status(v,op).missing)}throw Error("fill timeout")};
  const buy=op=>{for(let i=0;i<150;i++){let s=api.status(v,op);if(s.ready){if(one(op))return;continue}if(Object.keys(s.cost).length){fill(s.cost);if(api.status(v,op).ready)continue}if(v.jobs.length){wait(Math.min(...v.jobs.map(j=>j.due))-v.now);continue}throw Error(op+" "+s.missing)}throw Error("buy timeout "+op)};
  buy("draw");buy("recover");buy("embody");for(let i=0;i<n;i++)buy("animate");buy("study");if(!v.workers.some(w=>w.mastery))wait(12000);for(let i=0;i<tier;i++)buy("empower");donor=v.workers.find(w=>w.kind==="collector"&&w.power===tier)?.id;ok(donor!=null,"no empowered participant");
  if(competition!=="none"){let other=v.workers.find(w=>w.id!==donor&&w.kind==="collector"&&w.power===0);ok(other,"competition requires extra collector");for(let i=0;i<20&&v.workers.find(w=>w.id===other.id).power===0;i++){fill({mana:8});v=api.planningJob(v,{op:"empower",actorId:other.id});manualTime+=6000}ok(v.workers.find(w=>w.id===other.id).power===1,"competitor empowerment")}
  if(competition!=="active")mask(true);
  fill({mana:Math.min(64,fuel[tier]*13+4),remains:14});const prep=v.now;
  for(let i=0;i<100&&lot<3;i++){
   const h=heat*Math.pow(2,-(v.now+2000-last)/4000),y=h<threshold?0:Math.min(4,1+Math.floor((h-threshold)/5));
   if(v.stock.mana<fuel[tier]||v.stock.remains<y){ruin();fill({mana:Math.min(64,fuel[tier]*13+4),remains:14});continue}
   ok(v.stock.material+pending+y<=api.storageCaps(v).material,"shared material capacity");
   let before=count("planningPulse");v=api.planningJob(v,{op:"planningPulse",actorId:donor,cost:{mana:fuel[tier],remains:y}});burns++;manualTime+=2000;heat=h;last=v.now;
   if(count("planningPulse")===before){failed++;ruin();continue}
   heat+=q[tier];feed+=y;if(y){pending+=y;streak++;if(streak===3){lot=pending;matureMass=lot;pending=streak=0}}else ruin();
  }
  ok(lot>=3,"no mature lot");ok(feed===waste+lot,"transformed mass accounting");const matureAt=v.now;
  // Test-only bridge from the separately tested lot to the existing native imprint effect.
  // Not a native Thermal implementation or save migration.
  v.proofs.imprintRefine=[{at:v.now,method:"Thermal",participants:[donor],participantState:[{id:donor,power:tier,kind:"collector"}],cost:{},out:{material:lot},trait:api.traitText.imprintRefine.Thermal}];v.imprintChoice.imprintRefine="Thermal";v.masteryMilestones.collectionMastery={at:v.now};
  fill({mana:4,remains:2});for(let i=0;i<20&&!v.discoveries.imprintRefine;i++){if(v.stock.mana<4||v.stock.remains<2)fill({mana:4,remains:2});v=api.planningJob(v,{op:"imprintRefine",actorId:donor,mode});manualTime+=6000}ok(v.discoveries.imprintRefine,"no preservation");lot-=3;
  const preservedAt=v.now;
  if(lot){let old=count("planningReclaim");v=api.planningJob(v,{op:"planningReclaim",out:{material:lot}});manualTime+=2000;ok(count("planningReclaim")===old+1,"reclaim payment");lot=0}
  const preservedManual=manualTime;
  if(mode!=="convert")buy("forge");const firstAt=mode==="convert"?preservedAt:v.now;mask(false);
  if(policy==="restore"){while(api.workerStatus(v,"collector").total<n)buy("animate")}
  // Compare the same cumulative independent work threshold across all alternatives.
  for(let i=0;i<300&&(v.demonstration.refine??0)<3;i++){
   const p=api.production(v.workers.find(w=>w.kind==="refiner"),v);
   if(v.stock.material+Math.max(1,p.out.material??1)>api.storageCaps(v).material){buy("crypt");continue}
   fill({mana:Math.max(8,(p.cost.mana??0)*2),remains:Math.max(6,(p.cost.remains??0)*2)});if((v.demonstration.refine??0)<3&&v.jobs.length)wait(Math.min(...v.jobs.map(j=>j.due))-v.now);
  }
  ok((v.demonstration.refine??0)>=3,"three productive refinements not reached");const firstThree=v.events.filter(e=>e.type==="completed"&&e.actor!=="lich"&&e.op==="refine")[2].at;
  // Legacy Runic conduction still sacrifices the first refiner; measure downstream sensitivity,
  // not a proposed future Conduction contract.
  buy("trialConductionRunic");buy("imprintChannel");buy("conduit");buy("createChanneler");
  const channelAt=v.now;for(let i=0;i<80&&!(v.demonstration.channel??0);i++){if(v.stock.mana>api.storageCaps(v).mana-4){if(api.status(v,"vault").ready)buy("vault");else if(api.status(v,"animate").ready)buy("animate");else throw Error("channel room")}else if(v.jobs.length)wait(Math.min(...v.jobs.map(j=>j.due))-v.now);else throw Error("channel idle")}
  ok(v.demonstration.channel>=1,"independent mana not reached");
  for(const k of Object.keys(v.stock))ok(v.stock[k]===v.stats.produced[k]-v.stats.spent[k],"resource conservation "+k);
  return {prep:prep/1000,mature:matureAt/1000,preserve:preservedAt/1000,firstRefiner:firstAt/1000,threeRefinements:firstThree/1000,channel:channelAt/1000,independentMana:v.now/1000,manual:manualTime/1000,postPreserveManual:(manualTime-preservedManual)/1000,burns,failed,allFailed:v.stats.failed,matureMass,feed,waste,collectors:api.workerStatus(v,"collector").total,donorSurvives:!!v.workers.find(w=>w.id===donor),poweredForms:v.workers.reduce((n,w)=>n+w.power*w.count,0)};
 }
 for(const tier of [1,2,3])for(const n of [1,3,6])for(const mode of ["convert","retain","sacrifice"])for(const policy of ["restore","minimal"])for(const competition of n===1?["none"]:["none","active","paused"]){
 const config={tier,n,mode,policy,competition};try{rows.push({...config,...run(config)})}catch(e){rows.push({...config,error:e.message})}}
 return rows;
}
function summarize(rows){
 const median=x=>{x=x.slice().sort((a,b)=>a-b);return x.length?(x[(x.length-1)>>1]+x[x.length>>1])/2:null};
 const summary=[];for(const mode of ["convert","retain","sacrifice"]){let a=rows.filter(x=>x.mode===mode&&!x.error);summary.push({mode,success:a.length,total:rows.filter(x=>x.mode===mode).length,three:median(a.map(x=>x.threeRefinements)),mana:median(a.map(x=>x.independentMana)),manual:median(a.map(x=>x.manual)),failed:median(a.map(x=>x.allFailed)),power:median(a.map(x=>x.poweredForms))})}
 let wins={convert:0,retain:0,sacrifice:0,ties:0},compare={convertFaster:0,retainFaster:0,equal:0};for(const a of rows.filter(x=>x.mode==="convert"&&!x.error)){let b=rows.filter(x=>x.tier===a.tier&&x.n===a.n&&x.policy===a.policy&&x.competition===a.competition&&!x.error);if(b.length!==3)continue;let m=Math.min(...b.map(x=>x.independentMana)),w=b.filter(x=>x.independentMana===m);wins[w.length===1?w[0].mode:"ties"]++;let z=b.find(x=>x.mode==="retain");compare[a.independentMana<z.independentMana?"convertFaster":a.independentMana>z.independentMana?"retainFaster":"equal"]++}
 return {total:rows.length,success:rows.filter(x=>!x.error).length,summary,wins,compare,examples:rows.filter(x=>x.n===3&&x.competition==="none"&&x.policy==="restore"),errors:rows.filter(x=>x.error)};
}
const rows=screen(makePlanningAPI(source("prototype/task-scheduler.mjs"),source("prototype/scheduler-opening.mjs")));
console.log(JSON.stringify({summary:summarize(rows),rows},null,2));
if(rows.some(x=>x.error))process.exitCode=1;

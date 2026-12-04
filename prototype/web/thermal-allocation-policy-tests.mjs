import {conversionOpening as api} from "../conversion-opening.mjs";
import {mountConversionOpening} from "./conversion-ui.mjs";
// Focused paid hysteresis regression. Minimal DOM adapter, NOT browser interaction coverage.
// Run: node prototype/web/thermal-allocation-policy-tests.mjs
const commands=[[0,"protectLichCommitment"],[2732,"select","draw"],[9232,"select","recover"],[11632,"invoke","embody"],[21132,"select","recover"],[27132,"select","draw"],[29232,"select","animate"],[34032,"select","draw"],[38432,"select","animate"],[42932,"select","draw"],[51432,"select","recover"],[55032,"select","animate"],[67372,"select","animate"],[76072,"select","draw"],[81872,"select","animate"],[85272,"empowerPolicy"],[161471,"select","draw"],[172472,"select","empower"],[367672,"select","draw"],[380571,"select","empower"],[388172,"select","draw"],[460372,"project","trialTransmutationThermal"]];
const ok=(x,m)=>{if(!x)throw Error(m)};
const eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m);
const req=(v,r)=>api.submit(v,r),at=(v,t)=>api.advanceTo(v,t);
const policy=v=>api.productionPolicyStatus(v,"refiner"),refining=v=>v.jobs.some(j=>j.op==="refine"&&j.actor!=="lich");
const set=(v,inputs,low,high)=>req(v,{type:"productionPolicy",kind:"refiner",inputs,output:low===null?null:{resource:"material",low,high}});
const once=(v,op)=>{ok(api.status(v,op).ready,"ready "+op);v=req(v,{type:"invoke",op});const j=api.lichJob(v);v=at(v,j.due);ok(v.events.some(e=>e.jobId===j.id&&e.type==="completed"),"settle "+op);return v};
let common=api.start();for(const [t,type,op] of commands){common=at(common,t);common=req(common,{type,...(op?{op}:{}),...(type==="empowerPolicy"?{mode:"highest"}:{})})}common=at(common,482572);
ok(common.activeTraits.imprintRefine==="Thermal","paid Thermal opening");
const initial=set(common,{remains:2,crystal:0},16,20);
ok(policy(initial).output.held&&refining(initial),"pending output held; existing job remains");
eq(initial.jobs,common.jobs,"applying band preserves admitted jobs");
let held=at(initial,Math.max(...initial.jobs.filter(j=>j.op==="refine").map(j=>j.due)));
held=once(held,"developTransmutation");
ok(held.stock.material===17&&policy(held).output.held&&!refining(held),"actual hysteresis interval");
function mount(state,screen="Work",choice="thermal-allocation"){
 const elements=new Map(),handlers={},storage=new Map([["mortifacture-conversion-66",JSON.stringify({save:api.save(state),ui:{screen,choice,sceneContinued:true,tutorial:false}})]]);
 let t=0,tick;
 const el=()=>({innerHTML:"",textContent:"",scrollTop:0,hidden:false,open:false,dataset:{},style:{},classList:{toggle(){}},firstElementChild:{style:{}},contains(){return false},matches(){return false},querySelectorAll(){return []},setAttribute(){},after(){},append(){},addEventListener(type,fn){this[type]=fn},showModal(){this.open=true},close(){this.open=false},focus(){},blur(){}});
 const doc={activeElement:null,getElementById(id){if(!elements.has(id))elements.set(id,el());return elements.get(id)},createElement:el,addEventListener(type,fn){handlers[type]=fn},querySelectorAll(){return []}};
 const ls={getItem:k=>storage.get(k)??null,setItem:(k,x)=>storage.set(k,x)};
 const FD=class{constructor(f){this.f=f}get(k){return this.f.values[k]??null}};
 const globals={document:doc,window:{addEventListener(){}},localStorage:ls,performance:{now:()=>t},setInterval:fn=>{tick=fn},FormData:FD};
 // Supply browser-like globals only while invoking the real module/handlers.
 const run=fn=>{const old=new Map(Object.keys(globals).map(k=>[k,Object.getOwnPropertyDescriptor(globalThis,k)]));try{for(const [k,value] of Object.entries(globals))Object.defineProperty(globalThis,k,{configurable:true,writable:true,value});return fn()}finally{for(const [k,d] of old)d?Object.defineProperty(globalThis,k,d):delete globalThis[k]}};
 run(()=>mountConversionOpening(api));
 const submit=(values,dataset={policyForm:"thermalAllocation"})=>run(()=>handlers.submit({target:{dataset,values,contains(){return false}},preventDefault(){}}));
 const click=dataset=>run(()=>handlers.click({target:{closest:sel=>sel==="button"?{dataset}:null}}));
 return {submit,click,change:target=>run(()=>handlers.change({target})),advance:ms=>run(()=>{t+=ms;tick()}),escape:()=>run(()=>doc.getElementById("allocation-confirm").cancel({preventDefault(){}})),dialog:()=>doc.getElementById("allocation-confirm").open,detail:()=>doc.getElementById("detail").innerHTML,message:()=>doc.getElementById("current").innerHTML,state:()=>api.load(JSON.parse(storage.get("mortifacture-conversion-66")).save)};
}
const values=(floor,band="on",low=16,high=20)=>({"mana floor":String(floor),"material band":band,"resume material":String(low),"hold material":String(high)});
const same=mount(held);same.submit(values(0));eq(same.state(),held,"unchanged Apply has no command, journal or state mutation");ok(!same.dialog(),"no unnecessary confirmation");
same.submit(values(6));ok(!same.dialog(),"floor edit preserves hold without confirmation");const patched=same.state();eq(policy(patched).inputs,{remains:2,crystal:0,mana:6},"including unrelated explicit zero floor");eq(policy(patched).output,policy(held).output,"latch preserved");eq(patched.jobs,held.jobs,"admitted jobs unchanged");eq(patched.journal.length,held.journal.length+1,"one patch");
same.submit(values(6));eq(same.state(),patched,"repeated floor Apply inert");
const zero=mount(patched);zero.submit(values(0));ok(!zero.dialog(),"zero floor removes only targeted key");eq(policy(zero.state()).inputs,{remains:2,crystal:0},"unrelated zero retained");eq(zero.state().jobs,patched.jobs,"zero preserves current commitments");
const cancel=mount(held);cancel.submit(values(6,"on",15,18));ok(cancel.dialog(),"threshold change asks for consent");cancel.click({allocationConfirm:"cancel"});eq(cancel.state(),held,"cancel preserves state");cancel.submit(values(6,"on",15,18));cancel.escape();eq(cancel.state(),held,"Escape preserves policy");cancel.submit(values(6,"on",15,18));cancel.click({allocationConfirm:"reopen"});const reopened=cancel.state();ok(refining(reopened),"deliberate band change admits");ok(held.jobs.every(j=>reopened.jobs.some(k=>JSON.stringify(j)===JSON.stringify(k))),"commitments retained");
cancel.click({allocationConfirm:"reopen"});eq(cancel.state(),reopened,"repeated confirmation inert");
const off=mount(held);off.submit(values(0,"off"));ok(off.dialog(),"removing a held band requires consent");off.click({allocationConfirm:"reopen"});ok(!policy(off.state()).output&&refining(off.state()),"deliberate off admits work");off.submit(values(0,"on",16,20));ok(!off.dialog()&&policy(off.state()).output.held,"deliberate on holds pending output");
const threshold=mount(held);threshold.submit(values(0,"on",15,18));ok(threshold.dialog(),"changed threshold reopening requires consent");threshold.click({allocationConfirm:"reopen"});eq([policy(threshold.state()).output.low,policy(threshold.state()).output.high],[15,18],"deliberate thresholds");ok(refining(threshold.state()),"threshold reopen admits");
const safe=mount(held);safe.submit(values(6,"on",15,17));ok(!safe.dialog(),"replacement that stays held frictionless");ok(policy(safe.state()).output.held&&!refining(safe.state()),"hold remains authoritative");
const invalid=mount(held);for(const input of [values(-1),values(""),values(1.5),values(0,"on",20,16),values(Number.MAX_SAFE_INTEGER+1)]){invalid.submit(input);eq(invalid.state(),held,"invalid input cannot mutate state");ok(!invalid.dialog(),"invalid input not confirmable")}
const wakeStart=req(held,{type:"invoke",op:"forge"}),due=api.lichJob(wakeStart).due;
const wake=at(wakeStart,due);ok(wake.stock.material<=16&&refining(wake),"paid capital spending reaches lower threshold and naturally wakes refining");eq(policy(wake).inputs,policy(held).inputs,"natural wake leaves reserve settings");
const stale=mount(wakeStart);stale.submit(values(6,"on",15,18));ok(stale.dialog(),"confirmation pending during paid forge");stale.advance(due-wakeStart.now);const afterWake=stale.state();ok(refining(afterWake),"natural wake while dialog open");stale.click({allocationConfirm:"reopen"});eq(stale.state(),afterWake,"stale consent not dispatched");ok(!stale.dialog(),"stale dialog closes");
const generic=mount(held);generic.click({policyOpen:"production"});const fields={band:"on",low:"16",high:"20","reserve-remains":"2","reserve-mana":"6"};generic.submit(fields,{policyForm:"productionPolicy",kind:"refiner"});ok(generic.dialog(),"generic refiner policy guarded too");generic.click({allocationConfirm:"cancel"});eq(generic.state(),held,"generic cancel inert");
for(const v of [common,initial,held,patched,reopened,zero.state(),off.state(),threshold.state(),safe.state(),wake,stale.state()]){
 eq(api.load(api.save(v)),v,"exact journal replay");for(const k of Object.keys(v.stock)){const frac=k==="mana"?BigInt(v.manaFraction):0n,df=k==="mana"?BigInt(v.manaProducedFraction)-BigInt(v.manaSpentFraction):0n;ok(BigInt(v.stock[k])*1000000n+frac===BigInt(v.stats.produced[k]-v.stats.spent[k]-v.stats.lost[k])*1000000n+df,"accounting "+k)}ok(api.population(v)===v.stats.births-v.stats.sacrificed,"population");
}
console.log(JSON.stringify({held:{at:held.now,material:held.stock.material,policy:policy(held),jobs:held.jobs.length,journal:held.journal.length},reopened:{at:reopened.now,policy:policy(reopened),newRefinement:reopened.jobs.filter(j=>j.op==="refine").map(j=>({cost:j.cost,out:j.out,due:j.due})),journal:reopened.journal.length},wake:{at:wake.now,material:wake.stock.material,refining:refining(wake)},checks:"no-op, cancel, Escape, confirm, stale, zero, invalid, thresholds/off/on, safe replacement, lower wake, generic refiner, commitments, replay and accounting"}));

const pilotView=mount(common),w=common.workers.find(w=>w.kind==="refiner");
ok(pilotView.detail().includes("Productive Thermal reaction"),"pilot visible in Work allocation");
pilotView.change({dataset:{trialOp:"thermalPilot",trialId:String(w.id)},value:"1"});pilotView.advance(100);
ok(pilotView.detail().includes("React once")&&pilotView.detail().includes("Repeat when funded"),"actual preview controls");
pilotView.click({pilot:"repeat"});let current=pilotView.state();ok(api.lichJob(current)?.op==="thermalPilot"&&current.thermal.pilot.repeat,"actual repeat UI dispatch");
ok(pilotView.detail().includes("Pause repeat")&&pilotView.detail().includes("Committed reaction"),"repeat controls");
pilotView.click({request:JSON.stringify({type:"suspendMask",id:"thermal-pilot-ui",tag:"op",target:"thermalPilot",value:true})});
ok(pilotView.state().selected==="thermalPilot"&&api.lichJob(pilotView.state())?.op!=="thermalPilot","UI pause local");ok(pilotView.detail().includes("Resume reactions"),"resume control");
pilotView.click({request:JSON.stringify({type:"suspendMask",id:"thermal-pilot-ui",value:false})});current=pilotView.state();
ok(api.lichJob(current)?.op==="thermalPilot","UI resume");pilotView.advance(api.lichJob(current).due-current.now);ok(pilotView.state().events.some(e=>e.type==="thermalPilotSettled"),"UI admitted actual paid settlement");
pilotView.click({request:JSON.stringify({type:"stop"})});ok(!pilotView.state().thermal.pilot,"UI stop");
const receiverView=mount(common,"Thermal","trialConductionThermal");receiverView.change({dataset:{trialOp:"trialConductionThermal",trialId:String(w.id)},value:"1"});receiverView.change({dataset:{trialIntensity:"trialConductionThermal"},value:"6"});receiverView.advance(100);
ok(receiverView.detail().includes("Receiver underprepared")&&receiverView.detail().includes("Commission receiver"),"actual receiver blocked preview");
console.log(JSON.stringify({ui:"pilot preview, actual repeat/pause/resume/stop, paid settlement, receiver blocked preview"}));

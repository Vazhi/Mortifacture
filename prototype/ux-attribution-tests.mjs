import assert from "node:assert/strict";
import {pathToFileURL} from "node:url";
import {conversionOpening as api} from "./conversion-opening.mjs";
import {createFlowObservation} from "./flow-observation.mjs";
import {isolatedReceiver,receiverTargets} from "./ux-instruments-tests.mjs";

// Exact previously paid UX-A inquiry journal; no route search, new balancing,
// or reconstruction of prices. Observation begins only after loading it.
export function legalInquirySave(){
 const journal=[],push=(at,request)=>journal.push({at,request}),invoke=(at,op)=>push(at,{type:"invoke",op});
 push(0,{type:"protectLichCommitment"});
 for(const [at,op] of [[0,"draw"],[2000,"recover"],[3500,"draw"],[5500,"embody"],[10500,"draw"],[12500,"draw"],[14500,"recover"],[16000,"recover"],[17500,"animate"],[20500,"draw"],[22500,"recover"],[24000,"recover"],[25500,"animate"],[28500,"draw"],[30500,"draw"],[32500,"recover"],[34000,"animate"],[37000,"draw"],[39000,"recover"],[40500,"animate"]])invoke(at,op);
 push(55500,{type:"modifyTarget",op:"empower",kind:"collector"});push(55500,{type:"empowerPolicy",mode:"highest"});
 for(let at=55500;at<=81500;at+=2000)invoke(at,"draw");
 invoke(83500,"empower");invoke(89500,"empower");
 for(let at=95500;at<=139500;at+=2000)invoke(at,"draw");
 push(141500,{type:"thermalParticipant",id:1});
 return JSON.stringify({schema:"awakening-conversion-69",technicalCap:256,at:141500,journal});
}
const million=1000000n,whole=x=>BigInt(x??0)*million;
const directions=["produced","spent","lost","stock"];
// Independent counter oracle (does not import the observer's snapshot or
// mana-flow arithmetic). Fractional counters are converted separately.
function counters(v){
 const out={};
 for(const k of Object.keys(v.stock))out[k]={
  produced:whole(v.stats.produced[k])+(k==="mana"?BigInt(v.manaProducedFraction):0n),
  spent:whole(v.stats.spent[k])+(k==="mana"?BigInt(v.manaSpentFraction):0n),
  lost:whole(v.stats.lost[k]),stock:whole(v.stock[k])+(k==="mana"?BigInt(v.manaFraction):0n)};
 const c=v.thermal.combustion;
 out.cinder={produced:whole(c.cinderProduced),spent:whole(c.cinderSpent),lost:0n,stock:whole(c.cinderProduced-c.cinderSpent)};
 return out;
}
function audit(report,before,after){
 assert.equal(report.fault,null,report.fault);
 assert(report.bucketCount<=61&&report.boundaryCount<=61&&report.detailCount+report.admissionCount<=32,"Bounded observation");
 assert(report.totals,"Independent baseline required");
 const a=counters(before),b=counters(after);
 for(const [k,t] of Object.entries(report.totals)){
  if(!report.evicted)for(const d of directions)assert.equal(t[d],b[k][d]-a[k][d],k+" independent "+d);
  for(const d of directions)assert.equal(report.residual[k][d],0n,k+" residual "+d);
 }
}
function paired(initial){
 const before=structuredClone(initial);let on=structuredClone(initial),off=structuredClone(initial);
 const observer=createFlowObservation(on,Object.keys(api.ops));
 const check=()=>{assert.deepEqual(on,off,"Observer off/on entire canonical state");assert.equal(api.save(on),api.save(off),"Exact save/journal");audit(observer.read(),before,on)};
 const command=r=>{off=api.submit(off,r);on=api.submit(on,r,observer);check();return on};
 const advance=t=>{off=api.advanceTo(off,t);on=api.advanceTo(on,t,observer);check();return on};
 const paid=(op,request={type:"invoke",op})=>{command(request);const j=api.lichJob(on);assert(j&&j.op===op,"Actual admission "+op);advance(j.due);const event=on.events.find(e=>e.type==="completed"&&e.jobId===j.id);assert(event,"Actual completion "+op);return {job:j,event,state:on}};
 return {command,advance,paid,observer,read:()=>observer.read(),get state(){return on},check};
}
const row=(p,op,role,kind)=>{const r=p.read().rows.find(r=>r.op===op&&r.role===role&&(!kind||r.kind===kind));assert(r,"Missing actual "+role+"/"+op+"/"+kind);return r};
function amount(p,op,role,k,d,expected,kind){assert.equal(row(p,op,role,kind).resources[k]?.[d]??0n,expected,op+" "+role+" "+k+" "+d)}
function receipt(p,op,role,event,kind){
 for(const k of Object.keys(p.state.stock)){
  amount(p,op,role,k,"spent",whole(event.cost[k]),kind);
  amount(p,op,role,k,"produced",whole(event.out[k]),kind);
 }
}
function quiet(v){return api.submit(v,{type:"suspendWorkers",value:true})}
function opening(){
 const p=paired(api.start());
 p.command({type:"invoke",op:"draw"});p.advance(137);
 amount(p,"draw","lich","mana","produced",137000n,"work");
 p.command({type:"stop"});
 p.command({type:"invoke",op:"draw"});p.advance(2137);
 amount(p,"draw","lich","mana","produced",2137000n,"work");
 p.paid("recover");
 amount(p,"recover","lich","mana","spent",million,"work");
 amount(p,"recover","lich","remains","produced",million,"work");
 assert.deepEqual(api.load(api.save(p.state)),p.state);
 const before=p.read();assert.throws(()=>api.submit(p.state,{type:"nonexistent"},p.observer));assert.deepEqual(p.read(),before);
 // Staged data not committed if an operation aborts.
 const stage=p.observer.begin(p.state);stage.point(p.state.now,{op:"draw",role:"lich",kind:"work"}, {},{mana:999});
 assert.deepEqual(p.read(),before);
 console.log("opening: exact 0.137 + 2 mana, recover 1 mana -> 1 remains; interrupted flow retained, failed/staged command excluded; save replay exact");
}
function retention(){
 const a=paired(api.start()),b=paired(api.start());
 for(const p of [a,b])p.command({type:"select",op:"draw"});
 a.advance(62345);for(const t of [137,1000,2345,60000,62345])b.advance(t);
 assert.deepEqual(a.state,b.state);assert.deepEqual(a.read().totals,b.read().totals);assert.deepEqual(a.read().rows,b.read().rows);
 assert.equal(a.read().start,2000);assert.equal(a.read().elapsed,60345);
 const boundary=api.advanceTo(api.submit(api.start(),{type:"select",op:"draw"}),2000);
 const older=counters(boundary),latest=counters(a.state);
 for(const [k,x] of Object.entries(a.read().totals))for(const d of directions)assert.equal(x[d],latest[k][d]-older[k][d],"Independent evicted window "+k+" "+d);
 amount(a,"draw","lich","mana","produced",60345000n,"work");
 assert.equal(row(a,"draw","lich").count,30n);
 a.command({type:"stop"});a.advance(1000000000);
 assert.equal(a.read().start,999940000);assert.equal(a.read().totals.mana.produced,0n);assert.equal(a.read().bucketCount,0);
 a.observer.reset(a.state,"Reset test");assert.equal(a.read().elapsed,0);assert.equal(a.read().rows.length,0);
 const zero=paired(quiet(isolatedReceiver({yielded:7})));
 zero.command({type:"buyFamilyResearch",family:"Thermal"});
 amount(zero,"familyResearch","lich","mana","spent",8n*million,"research");
 amount(zero,"familyResearch","lich","remains","spent",4n*million,"research");
 assert.equal(zero.read().elapsed,0);
 console.log("retention: aligned partition 60.345 mana / 30 completed draws, 1e9ms no-work jump, zero-time paid research and reset");
}
function legalThermal(){
 const initial=api.load(legalInquirySave());assert.equal(initial.now,141500);assert.equal(initial.stock.mana,48);
 const p=paired(initial);p.command({type:"project",op:"trialTransmutationThermal"});
 for(let n=0;n<6&&p.state.project;n++)p.advance(api.lichJob(p.state).due);
 assert.equal(p.state.activeTraits.imprintRefine,"Thermal");
 amount(p,"trialTransmutationThermal","lich","mana","spent",22n*million,"conversion");
 amount(p,"trialTransmutationThermal","lich","remains","spent",6n*million,"conversion");
 amount(p,"collect","collector","remains","produced",6n*million,"work");
 assert.equal(row(p,"trialTransmutationThermal","lich").count,6n);
 assert.equal(row(p,"collect","collector").count,3n);
 assert.deepEqual(api.load(api.save(p.state)),p.state);
 p.command({type:"suspendWorkers",value:true});
 const lot=p.state.thermal.lots[0];assert.equal(lot.remaining,1);
 const reclaimed=p.paid("thermalReclaim",{type:"reclaim",lotId:lot.id,quantity:1});
 receipt(p,"thermalReclaim","lich",reclaimed.event,"recovery");
 amount(p,"thermalReclaim","lich","material","produced",million,"recovery");
 console.log("legal existing UX-A inquiry: six paid pulses 22 mana / 6 remains, three collector units +6 remains, actual matured lot reclaim +1 material");
}
function workAndCapital(){
 const isolated=quiet(isolatedReceiver({yielded:7}));
 const manual=paired(isolated);const r=manual.paid("refine");receipt(manual,"refine","lich",r.event,"work");
 amount(manual,"refine","lich","mana","spent",2n*million);amount(manual,"refine","lich","remains","spent",2n*million);
 const worker=paired(isolated);worker.command({type:"suspendWorkers",value:false});worker.advance(4000);
 amount(worker,"refine","refiner","mana","spent",4n*million);amount(worker,"refine","refiner","remains","spent",2n*million);amount(worker,"refine","refiner","material","produced",7n*million);
 assert.equal(row(worker,"refine","refiner").count,1n);
 const detail=worker.read().details.find(x=>x.op==="refine"&&x.count===1n);assert.equal(detail.frozen.modifiers.power,2);assert.equal(detail.frozen.modifiers.sharedLevel,0);
 // The two independent paid capital witnesses reuse the approved isolated quote.
 const empower=paired(isolated);empower.paid("empower");amount(empower,"empower","lich","mana","spent",16n*million,"capital");
 const development=paired(isolated);development.paid("developTransmutation");for(const [k,n] of Object.entries({mana:80,remains:32,material:120}))amount(development,"developTransmutation","lich",k,"spent",whole(n),"capital");
 const capital=paired(isolated),forge=capital.paid("forge");receipt(capital,"forge","lich",forge.event,"capital");
 assert.deepEqual(forge.event.cost,{mana:44,remains:16,material:41});
 const created=capital.state.workers.find(w=>w.firstMember===2);
 const target={id:created.id,firstMember:created.firstMember,cohortCount:created.count,quantity:1};
 const repurpose=paired(capital.state),rp=repurpose.paid("release",{type:"workforceOrder",...target,mode:"repurpose",to:"collector",technique:"basic"});receipt(repurpose,"repurposeForm","lich",rp.event,"capital");
 const recovery=paired(capital.state),rr=recovery.paid("release",{type:"workforceOrder",...target,mode:"reclaim",technique:"basic"});receipt(recovery,"reclaimForm","lich",rr.event,"recovery");
 console.log("isolated manual and refiner paid work; frozen power 2; empower16M, native development80M/32R/120Mat, forge44M/16R/41Mat; paid repurpose and reclaim receipts");
}
function reactionAndChannel(){
 const pilot=paired(isolatedReceiver({yielded:7}));
 pilot.command({type:"suspendWorkers",value:false});
 pilot.paid("thermalPilot",{type:"thermalPilot",targets:receiverTargets(pilot.state),intensity:1,repeat:false});
 for(const [k,n] of Object.entries({mana:6,remains:2,material:2}))amount(pilot,"thermalPilot","lich",k,"spent",whole(n),"conversion");
 amount(pilot,"thermalPilot","lich","mana","produced",17n*million);amount(pilot,"thermalPilot","lich","cinder","produced",million);
 assert.equal(pilot.read().totals.material.produced,0n,"Internal feed is not general stock");
 const receiver=paired(quiet(isolatedReceiver())),q=api.receiverInstrument(receiver.state,receiverTargets(receiver.state),6);
 receiver.paid("trialConductionThermal",q.request);
 for(const [k,n] of Object.entries({mana:198,remains:2,material:2}))amount(receiver,"trialConductionThermal","lich",k,"spent",whole(n),"conversion");
 amount(receiver,"trialConductionThermal","lich","remains","spent",96n*million,"capital");
 amount(receiver,"trialConductionThermal","lich","material","spent",128n*million,"capital");
 amount(receiver,"trialConductionThermal","lich","mana","produced",0n,"conversion");amount(receiver,"trialConductionThermal","lich","cinder","produced",6n*million,"conversion");
 const channeler=receiver.paid("createChanneler");assert.deepEqual(channeler.event.cost,{mana:96,remains:48,material:64});receipt(receiver,"createChanneler","lich",channeler.event,"capital");
 const steady=paired(receiver.state);steady.command({type:"suspend",kind:"refiner",value:true});steady.command({type:"suspendWorkers",value:false});const start=steady.state.now;
 steady.advance(start+137);amount(steady,"channel","channeler","mana","produced",2192000n,"work");amount(steady,"channel","channeler","remains","spent",million,"work");
 steady.command({type:"suspend",kind:"channeler",value:true});
 const burst=paired(steady.state);burst.command({type:"thermalFiring",mode:"burst"});burst.command({type:"suspend",kind:"channeler",value:false});const b=burst.state.now;
 burst.advance(b+8000);amount(burst,"channel","channeler","mana","produced",0n);amount(burst,"channel","channeler","remains","spent",48n*million);
 burst.advance(b+8137);amount(burst,"channel","channeler","mana","produced",13152000n);amount(burst,"channel","channeler","remains","spent",49n*million);
 burst.command({type:"suspend",kind:"channeler",value:true});
 // Stock-shortage fixtures are detached, explicitly artificial baselines;
 // they exercise actual funded-prefix / unpaid-remainder code, not a route.
 const admitted=api.submit(steady.state,{type:"suspend",kind:"channeler",value:false});admitted.stock.remains=1;
 const partial=paired(admitted);partial.advance(admitted.now+1000);
 amount(partial,"channel","channeler","mana","produced",8n*million,"work");amount(partial,"channel","channeler","remains","spent",million);
 assert(partial.state.events.some(e=>e.type==="channelFuelBlocked"&&e.op===undefined||e.type==="channelFuelBlocked"));
 const paused=paired(quiet(isolatedReceiver({yielded:7})));const failedQuote=api.receiverInstrument(paused.state,receiverTargets(paused.state),6);assert(!failedQuote.ready);
 const prior=paused.read();assert.throws(()=>api.submit(paused.state,failedQuote.request,paused.observer));assert.deepEqual(paused.read(),prior);
 const admittedReceiver=api.submit(quiet(isolatedReceiver()),api.receiverInstrument(quiet(isolatedReceiver()),receiverTargets(quiet(isolatedReceiver())),6).request);
 admittedReceiver.stock.mana=0;
 const failed=paired(admittedReceiver);failed.advance(api.lichJob(admittedReceiver).due);
 assert(failed.state.events.some(e=>e.type==="failed"&&e.op==="trialConductionThermal"));
 assert.equal(failed.read().rows.filter(x=>x.op==="trialConductionThermal").length,0);
 assert.equal(failed.read().totals.mana.spent,0n);
 console.log("isolated paid pilot +17M/-6M/-2R/-2Mat/+1 Cinder; receiver exact load gross -198M/-98R/-130Mat/+6 Cinder, principal split; paid channeler; steady 2.192M, burst delayed 13.152M, funded prefix +8M/1R; no forecast double count");
 return receiver.state;
}
function equipmentAndRelay(){
 const p=paired(quiet(isolatedReceiver({yielded:7})));
 const lattice=p.paid("lattice");receipt(p,"lattice","lich",lattice.event,"capital");
 for(const [op,source,dest] of [["condenseMana","mana","crystal"],["compactRemains","remains","compact"],["densifyMaterial","material","matrix"]]){
  const x=p.paid(op);receipt(p,op,"lich",x.event,"conversion");
  amount(p,op,"lich",source,"spent",4n*million);amount(p,op,"lich",dest,"produced",million);
 }
 for(const op of ["installCompression","installPressureChamber","installCirculation","installRelay"]){const x=p.paid(op);receipt(p,op,"lich",x.event,"capital")}
 const transfer=paired(p.state);transfer.command({type:"circulationRoute",kind:"refiner",resource:"remains",target:2,mode:"manual",direction:"deliver"});
 const local=transfer.paid("circulate");receipt(transfer,"circulate","lich",local.event,"transfer");
 assert.equal(transfer.state.circulation.stored,2);assert.equal(transfer.read().totals.remains.spent,0n);
 const relay=paired(p.state);
 relay.command({type:"suspend",kind:"refiner",value:true});relay.command({type:"suspendWorkers",value:false});
 relay.command({type:"chamberPolicy",mode:"linked",target:1});
 const id=relay.state.relays[0].id;
 relay.command({type:"relayRoute",id,kind:"chamber",resource:"crystal",target:1,direction:"condense",enabled:true});
 const job=relay.state.relays[0].job;assert(job,"Actual chamber conversion relay job");relay.advance(job.due);
 amount(relay,"relay","relay","mana","spent",4n*million,"conversion");amount(relay,"relay","relay","remains","spent",million,"conversion");amount(relay,"relay","relay","crystal","produced",million,"conversion");
 assert.equal(relay.state.compression.chamber.stored,1);
 const deliver=paired(p.state);deliver.command({type:"suspend",kind:"refiner",value:true});deliver.command({type:"suspendWorkers",value:false});
 deliver.command({type:"relayRoute",id,kind:"refiner",resource:"remains",target:2,direction:"deliver",enabled:true});
 deliver.advance(deliver.state.relays[0].job.due);amount(deliver,"relay","relay","remains","spent",million,"transfer");assert.equal(deliver.state.relays[0].stored,2);assert.equal(deliver.read().totals.remains.produced,0n);
 console.log("isolated paid lattice, all three dense conversions, compression/chamber/circulation/relay installations; local delivery no extra stock; chamber relay 4M+1R ->1 crystal; relay movement 1R service only");
}
function combustionAndResume(){
 const receiver=paired(quiet(isolatedReceiver())),q=api.receiverInstrument(receiver.state,receiverTargets(receiver.state),6);
 receiver.paid("trialConductionThermal",q.request);receiver.paid("createChanneler");
 const base=receiver.state;
 // This fixture is the same actual isolated receiver + paid channeler;
 // only a detached starting stock/counter is adjusted to reach starvation.
 const hungry=quiet(base);hungry.civilization.counts.draw=1;hungry.stock.remains=23;
 const resume=paired(hungry);
 resume.command({type:"suspend",kind:"refiner",value:true});
 resume.command({type:"suspendWorkers",value:false});assert.equal(resume.state.jobs.length,0);
 resume.paid("recover");assert(resume.state.jobs.some(j=>j.op==="channel"));
 resume.advance(resume.state.now+137);
 amount(resume,"recover","lich","remains","produced",million,"work");
 amount(resume,"channel","channeler","mana","produced",2192000n,"work");
 amount(resume,"channel","channeler","remains","spent",million,"work");
 const equipment=paired(base);
 for(const op of ["lattice","condenseMana","installCompression","installPressureChamber"])equipment.paid(op);
 const retrofit=paired(equipment.state);retrofit.command({type:"developmentMode",stage:"imprintRefine",mode:"thermal"});
 retrofit.paid("developTransmutation");
 amount(retrofit,"developTransmutation","lich","mana","spent",4n*million,"capital");
 amount(retrofit,"developTransmutation","lich","material","spent",2n*million,"capital");
 amount(retrofit,"developTransmutation","lich","cinder","spent",2n*million,"capital");
 const burn=paired(equipment.state);
 burn.command({type:"chamberPolicy",mode:"combustion",target:0});burn.command({type:"chamberLaneCharge",charge:1});
 burn.command({type:"suspend",kind:"channeler",value:true});burn.command({type:"suspendWorkers",value:false});
 const j=burn.state.jobs.find(j=>j.op==="refine");assert.equal(j.due-j.start,1778);assert(j.chamber.burn);
 burn.advance(j.due);
 amount(burn,"refine","refiner","mana","spent",196n*million,"work");
 amount(burn,"refine","refiner","remains","spent",2n*million,"work");
 amount(burn,"refine","refiner","crystal","spent",million,"work");
 amount(burn,"refine","refiner","material","produced",392n*million,"work");
 amount(burn,"refine","refiner","cinder","produced",million,"work");
 console.log("isolated fuel starvation then actual recover/restart; 2.192 mana accrued; paid Cinder retrofit consumes 2 Cinder; actual chamber fuel 1 crystal + 196M + 2R ->392 material +1 Cinder, 1778ms");
}
function partialBatch(){
 const v=isolatedReceiver({yielded:7});v.phase="expansion";v.workers[0].count=3;v.nextMember=4;
 const a=api.submit(v,{type:"suspendWorkers",value:false});assert.equal(a.jobs.find(j=>j.op==="refine").n,3);
 a.stock.mana=4;const p=paired(a);p.advance(a.now+4000);
 amount(p,"refine","refiner","mana","spent",4n*million);amount(p,"refine","refiner","material","produced",7n*million);assert.equal(row(p,"refine","refiner").count,1n);
 assert(p.state.events.some(e=>e.type==="failed"&&e.op==="refine"&&e.count===2));
 console.log("isolated admitted 3-member cohort with completion shortage: one paid 4M ->7Mat, two unpaid failures contribute nothing");
}
export function runAttribution(){
 const cases=[["opening",opening],["retention",retention],["legal Thermal and reclaim",legalThermal],["work and capital",workAndCapital],["reaction and channels",reactionAndChannel],["equipment and relay",equipmentAndRelay],["partial batch",partialBatch],["combustion and funded restart",combustionAndResume]];
 const failures=[];for(const [name,fn] of cases)try{fn();console.log("PASS "+name)}catch(error){failures.push({name,error:String(error.stack??error)});console.error("FAIL "+name+"\n"+String(error.stack??error))}
 console.log("Attribution: "+(cases.length-failures.length)+"/"+cases.length+" cases passed");
 assert.equal(failures.length,0,JSON.stringify(failures));
}
if(import.meta.url===pathToFileURL(process.argv[1]).href){assert.equal(process.argv.length,2,"Focused entry point takes no selectors");runAttribution()}

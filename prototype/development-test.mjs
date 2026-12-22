import assert from "node:assert/strict";
import {conversionOpening as api} from "./engine.mjs";
import {eventQueue,affordablePrefix,settlePhases} from "./task-scheduler.mjs";
import {channelDelta,fundedThrough,nextPhysicalBoundary,nextManaBoundary,firstManaShortage,manaMicro} from "./mana-flow.mjs";
import {paidEmpowerSeed} from "./paid-fixture.mjs";
import {g2dCurrentFlows} from "./web/workshop-resource-view-g2d-r5-78.mjs";
const replay=v=>assert.deepEqual(api.load(api.save(v)),v);
const count=(v,op)=>v.events.filter(e=>e.type==="completed"&&e.op===op).length;
const work=(v,op,ms)=>api.submit(api.advanceTo(api.submit(v,{type:"select",op}),v.now+ms),{type:"stop"});
let seed=paidEmpowerSeed({stage:'refiners',protectedLich:false});
for(const kind of ["collector","refiner"])seed=api.submit(seed,{type:"suspend",kind,value:true});
function supply(v,op){
 for(let i=0;i<60;i++){
  const q=api.status(v,op),c=q.investmentProgress?.totalCost??q.cost;
  if(v.stock.mana<(c.mana??0)*8+200)v=work(v,"draw",60000);
  else if(v.stock.remains<(c.remains??0)*8+100)v=work(v,"recover",60000);
  else if(v.stock.material<(c.material??0)*8+50){if(v.stock.remains<200)v=work(v,"recover",60000);else v=work(v,"refine",60000)}
  else return v;
 }
 throw Error("Paid supply exhausted");
}
function finishNext(v,op){const goal=count(v,op)+1;for(let i=0;i<100&&count(v,op)<goal;i++){assert.equal(api.lichJob(v)?.op,op,"Expected funded work");v=api.advanceTo(v,api.lichJob(v).due)}assert.equal(count(v,op),goal);return v}
for(const op of ["deepenDraw","developTransmutation"]){
 let v=supply(seed,op),n=count(v,op),initial=v;
 assert(api.status(v,op).ready,api.status(v,op).missing.join(" · "));
 v=api.submit(v,{type:"select",op,repeat:true});const a=api.lichJob(v);assert.equal(a.op,op);assert(g2dCurrentFlows(api,v).mana.input>0);
 v=finishNext(v,op);const b=api.lichJob(v);assert.equal(b.op,op);assert.notDeepEqual(b.cost,a.cost);assert.equal(count(v,op),n+1);
 v=finishNext(v,op);assert.equal(count(v,op),n+2);v=api.submit(v,{type:"stop"});assert.notEqual(v.selected,op);assert.notEqual(api.lichJob(v)?.op,op);replay(v);
 let old=api.submit(initial,{type:"select",op});old=finishNext(old,op);assert.notEqual(api.lichJob(old)?.op,op);replay(old);
 let limited=api.submit(initial,{type:"select",op,repeat:true});let cycles=0;
 while(api.lichJob(limited)?.op===op&&cycles++<150)limited=api.advanceTo(limited,api.lichJob(limited).due);
 assert.notEqual(api.lichJob(limited)?.op,op,"Repeat did not terminate");replay(limited);
}
const j=(op,actor,cost,out,ms,extra={})=>({op,actor,cost,out,start:0,due:ms,scope:"recurring",...extra});
const q={...seed,now:0,jobs:[j("draw","lich",{}, {mana:220},2000,{flow:{}}),...Array.from({length:11},()=>j("refine",1,{mana:2},{},4000)),j("refine",2,{mana:3},{},4000),j("deepenDraw","lich",{mana:999},{},4000,{scope:"once"}),j("circulate","lich",{mana:999},{mana:999},4000,{transfer:{}})]};
assert.equal(g2dCurrentFlows(api,q).mana.net,103.75);
q.jobs=[j("stoke",1,{material:80},{mana:440},3000),j("refine",2,{mana:464},{},4000),j("condenseMana","lich",{mana:24},{crystal:6},4000)];assert(Math.abs(g2dCurrentFlows(api,q).mana.net-24.66666666666667)<1e-9);
q.jobs=[j("draw","lich",{}, {mana:8},4000,{flow:{},outputDelay:2000})];assert.equal(g2dCurrentFlows(api,q).mana.net,0);q.now=2000;assert.equal(g2dCurrentFlows(api,q).mana.net,4);q.jobs=[];assert.equal(g2dCurrentFlows(api,q).mana.net,0);
console.log("PASS G2D R5 repeat/stop/shortage/replay and current rate terms");

// Stage-one progressive paid work. Every operation retains only settled slices.
for(const op of ["deepenDraw","deepenRecovery","developExcavation","developExcavationTools"]){
 let v=supply(seed,op),q=api.status(v,op),n=count(v,op),before=structuredClone(v.stats.spent);
 assert(q.ready,q.missing.join(" · "));assert.equal(q.investmentProgress.paid,0);
 v=api.submit(v,{type:"invoke",op});const first=api.lichJob(v);assert.equal(first.due-first.start,1000);
 v=api.advanceTo(v,first.due);assert.equal(count(v,op),n);assert.equal(api.status(v,op).investmentProgress.paid,1);
 for(const k of Object.keys(first.cost))assert.equal(v.stats.spent[k]-before[k],first.cost[k]);
 v=api.advanceTo(v,v.now+500);v=api.submit(v,{type:"stop"});
 assert.equal(api.status(v,op).investmentProgress.state,"parked");assert.equal(api.status(v,op).investmentProgress.paid,1);
 const parked=v;v=api.advanceTo(v,v.now+2000);assert.equal(api.status(v,op).investmentProgress.paid,1);replay(v);
 v=api.submit(v,{type:"invoke",op});v=finishNext(v,op);assert.equal(count(v,op),n+1);assert(!v.investmentProjects[op]);
 for(const [k,c] of Object.entries(q.investmentProgress.totalCost))assert.equal(v.stats.spent[k]-before[k],c);
 replay(v);
 let a=api.submit(parked,{type:"abandonInvestment",op,level:q.investmentProgress.level,paid:1});
 assert(!a.investmentProjects[op]);assert.equal(count(a,op),n);assert.deepEqual(a.stock,parked.stock);replay(a);
}
console.log("PASS four progressive operations: exact slices, paid retention, explicit abandon, full-cost completion and replay");

// A reachable low-stock project must wait for idle work to finish.
let low=api.start();
low=work(low,"draw",10000);low=work(low,"recover",7500);
low=api.submit(low,{type:"invoke",op:"embody"});low=api.advanceTo(low,api.lichJob(low).due);
low=api.submit(low,{type:"default",op:"draw"});
low=api.submit(low,{type:"invoke",op:"deepenDraw"});
low=api.advanceTo(low,api.lichJob(low).due);
assert.equal(api.status(low,"deepenDraw").investmentProgress.paid,1);
assert.equal(api.status(low,"deepenDraw").investmentProgress.state,"funding-paused");
const idle=api.lichJob(low);assert.equal(idle.op,"draw");
const mid=api.advanceTo(low,low.now+1000);assert.equal(api.lichJob(mid).id,idle.id);
assert.equal(api.status(mid,"deepenDraw").investmentProgress.paid,1);
let resumed=api.advanceTo(mid,idle.due);
assert.equal(api.lichJob(resumed).op,"deepenDraw");
assert.equal(api.lichJob(resumed).start,idle.due);
assert.equal(api.status(resumed,"deepenDraw").investmentProgress.paid,1);
let parkedLow=api.submit(low,{type:"parkInvestment",op:"deepenDraw",level:0,paid:1});
parkedLow=api.advanceTo(parkedLow,parkedLow.now+10000);
assert.equal(api.status(parkedLow,"deepenDraw").investmentProgress.state,"parked");
assert.equal(api.status(parkedLow,"deepenDraw").investmentProgress.paid,1);replay(parkedLow);
const until=low.now+10000;let whole=api.advanceTo(low,until),partitioned=low;
while(partitioned.now<until)partitioned=api.advanceTo(partitioned,Math.min(until,partitioned.now+500));
assert.equal(count(whole,"deepenDraw"),1);assert.deepEqual(partitioned,whole);replay(whole);
console.log("PASS shortage fallback, non-preemptive automatic resumption, manual park and interval partition");

// Real paid workers compete at the same due timestamp. The active slice alone is protected.
let contention=paidEmpowerSeed({stage:"refiners",protectedLich:false});
contention=api.submit(contention,{type:"priority",actor:"refiner",value:2});
let witnessed=false;
for(let i=0;i<1000;i++){
 const q=api.status(contention,"deepenDraw");
 if(q.ready&&contention.stock.mana<30&&contention.jobs.some(j=>j.op==="refine"&&j.due<=contention.now+1000)){
  let unprotected=api.submit(contention,{type:"invoke",op:"deepenDraw"}),j=api.lichJob(unprotected);
  unprotected=api.advanceTo(unprotected,j.due);
  if(unprotected.events.some(ev=>ev.type==="failed"&&ev.jobId===j.id)){
   const u=api.status(unprotected,"deepenDraw").investmentProgress;
   assert.equal(u.paid,0);assert.deepEqual(u.paidCost,{mana:0,remains:0});
   assert.equal(count(unprotected,"deepenDraw"),count(contention,"deepenDraw"));
   let protectedSlice=api.submit(api.submit(contention,{type:"protectLichCommitment"}),{type:"invoke",op:"deepenDraw"});
   const p=api.lichJob(protectedSlice);assert.equal(p.due,j.due);assert.deepEqual(p.cost,j.cost);
   protectedSlice=api.advanceTo(protectedSlice,p.due);
   const z=api.status(protectedSlice,"deepenDraw").investmentProgress;
   assert.equal(z.paid,1);assert.deepEqual(z.paidCost,p.cost);
   assert.equal(z.state,"funding-paused");assert(!api.lichJob(protectedSlice));
   replay(unprotected);replay(protectedSlice);witnessed=true;break;
  }
 }
 contention=api.advanceTo(contention,contention.now+500);
 if(contention.stock.mana<q.cost.mana)break;
}
assert(witnessed,"No paid simultaneous contention witness found");
console.log("PASS simultaneous due contention, unpaid failure and active-slice-only protection");

// A foreign schema is rejected without changing an existing current state.
const original=api.start(),currentSave=api.save(original),foreign=JSON.stringify({...JSON.parse(currentSave),schema:"awakening-conversion-78"});
assert.throws(()=>api.load(foreign),/Incompatible save/);
assert.equal(api.save(original),currentSave);
assert.deepEqual(api.load(currentSave),original);

console.log("PASS current-schema replay and non-destructive foreign-schema rejection");

// Independent small-domain scalar oracles for shared primitives, not historical game trajectories.
const queue=eventQueue([{id:5,due:9},{id:3,due:4},{id:1,due:4},{id:2,due:7}]);
const queued={id:4,due:4};queue.push(queued);queued.due=0;
assert.deepEqual(Array.from({length:5},()=>queue.pop()),[{id:1,due:4},{id:3,due:4},{id:4,due:4},{id:2,due:7},{id:5,due:9}]);
assert.equal(queue.pop(),null);
const phases=[],attempts=new Map();
settlePhases([{id:4},{id:2},{id:3},{id:1}],{
 compare:(a,b)=>a.id-b.id,pure:j=>j.id%2===1,
 attempt:j=>{phases.push("attempt "+j.id);const k=(attempts.get(j.id)??0)+1;attempts.set(j.id,k);return j.id===1&&k===1||j.id===2?j:null},
 fail:j=>phases.push("fail "+j.id)
});
assert.deepEqual(phases,["attempt 1","attempt 3","attempt 2","fail 2","attempt 4","attempt 1"]);
let prefixCases=0;
const caps={mana:6,remains:4},keys=Object.keys(caps);
for(let n=1;n<=4;n++)for(let m=0;m<=6;m++)for(let r=0;r<=4;r++)
for(let cm=0;cm<=2;cm++)for(let cr=0;cr<=2;cr++)for(let om=0;om<=2;om++)for(let or=0;or<=2;or++){
 const stock={mana:m,remains:r},cost={mana:cm,remains:cr},out={mana:om,remains:or},s={...stock};
 let count=0;
 while(count<n&&keys.every(k=>s[k]>=cost[k]&&s[k]-cost[k]+out[k]<=caps[k])){
  for(const k of keys)s[k]+=out[k]-cost[k];count++;
 }
 const total=x=>Object.fromEntries(keys.map(k=>[k,x[k]*n]));
 assert.equal(affordablePrefix(stock,caps,total(cost),total(out),n),count);
 prefixCases++;
}
assert.throws(()=>affordablePrefix({mana:5},{mana:9},{mana:3},{mana:0},2),/Nonuniform/);
const scale=1000000n;
const outputAt=(q,t)=>BigInt(q.count)*(BigInt(q.mana)*scale*BigInt(Math.max(0,t-(q.outputDelay??0)))/BigInt(q.duration-(q.outputDelay??0)));
const drainAt=(q,t)=>BigInt(q.count)*(BigInt(q.drain??0)*scale*BigInt(t)/BigInt(q.duration));
const fuelAt=(q,k,t)=>Number(BigInt(q.count)*((BigInt(q.fuel[k])*BigInt(t)+BigInt(q.duration)-1n)/BigInt(q.duration)));
const quotes=[
 {duration:17,mana:3,count:1,fuel:{remains:3}},
 {duration:19,mana:4,count:3,drain:2,outputDelay:6,fuel:{remains:3,material:2}},
 {duration:23,mana:1,count:2,drain:3,outputDelay:2,fuel:{material:4}},
 {duration:11,mana:0,ritual:true,count:1,drain:2,fuel:{remains:2}}
];
let flowCases=0;
for(const q of quotes)for(let from=0;from<=q.duration;from++){
 const fuelKeys=Object.keys(q.fuel);
 let boundary=Infinity;
 for(let t=from+1;t<=q.duration;t++)if(fuelKeys.some(k=>fuelAt(q,k,t)>fuelAt(q,k,from))){boundary=t;break}
 assert.equal(nextPhysicalBoundary(q,from),boundary);
 for(const fraction of [0,123456,999999]){
  let next=null;
  for(let t=from+1;t<=q.duration;t++)if(outputAt(q,t)-outputAt(q,from)>=scale-BigInt(fraction)){next=t;break}
  assert.equal(nextManaBoundary(q,from,fraction),next);
 }
 for(let to=from;to<=q.duration;to++){
  const d=channelDelta(q,from,to),mid=Math.floor((from+to)/2),a=channelDelta(q,from,mid),b=channelDelta(q,mid,to);
  const mana=x=>manaMicro(x.mana.whole,x.mana.fraction);
  const drain=x=>x.drain?manaMicro(x.drain.whole,x.drain.fraction):0n;
  assert.equal(mana(d),outputAt(q,to)-outputAt(q,from));
  assert.equal(drain(d),drainAt(q,to)-drainAt(q,from));
  assert.equal(mana(d),mana(a)+mana(b));assert.equal(drain(d),drain(a)+drain(b));
  for(const k of fuelKeys){assert.equal(d.fuel[k],fuelAt(q,k,to)-fuelAt(q,k,from));assert.equal(d.fuel[k],a.fuel[k]+b.fuel[k]);}
  const member=channelDelta({...q,count:1},from,to);
  assert.equal(mana(d),mana(member)*BigInt(q.count));
  assert.equal(drain(d),drain(member)*BigInt(q.count));
  for(const k of fuelKeys)assert.equal(d.fuel[k],member.fuel[k]*q.count);
  for(const budget of [0,1,3,7,20]){
   const available=Object.fromEntries(fuelKeys.map(k=>[k,budget]));let last=from;
   for(let t=from;t<=to;t++){if(fuelKeys.every(k=>fuelAt(q,k,t)-fuelAt(q,k,from)<=available[k]))last=t;else break}
   assert.equal(fundedThrough(q,from,to,available),last);
  }
  flowCases++;
 }
}
for(const balance of [0n,100000n,500000n,1000000n,4000000n]){
 const flows=[{q:quotes[1],from:1,length:18},{q:quotes[2],from:2,length:12},{q:quotes[3],from:0,length:11}],span=18;
 let expected=null;
 for(let t=1;t<=span;t++){
  const remaining=balance+flows.reduce((sum,f)=>{const end=f.from+Math.min(t,f.length);return sum+outputAt(f.q,end)-outputAt(f.q,f.from)-drainAt(f.q,end)+drainAt(f.q,f.from)},0n);
  if(remaining<0n){expected=t;break}
 }
 assert.equal(firstManaShortage(balance,flows,span),expected);
}
const partitionSeed=api.submit(seed,{type:"select",op:"draw"}),end=partitionSeed.now+13789;
assert.deepEqual(api.advanceTo(partitionSeed,end),api.advanceTo(api.advanceTo(api.advanceTo(partitionSeed,partitionSeed.now+1111),partitionSeed.now+9001),end));
console.log("PASS scheduler ordering/phases, "+prefixCases+" scalar prefix cases, "+flowCases+" flow partitions, funding/rounding/cohort and live replay invariants");

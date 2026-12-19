import assert from "node:assert/strict";
import {conversionOpening as api} from "./engine.mjs";
import {paidEmpowerSeed} from "./paid-fixture.mjs";
import {g2dCurrentFlows} from "./web/workshop-resource-view-g2d-r5-78.mjs";
const replay=v=>assert.deepEqual(api.load(api.save(v)),v);
const count=(v,op)=>v.events.filter(e=>e.type==="completed"&&e.op===op).length;
const work=(v,op,ms)=>api.submit(api.advanceTo(api.submit(v,{type:"select",op}),v.now+ms),{type:"stop"});
let seed=paidEmpowerSeed({stage:'refiners',protectedLich:false});
for(const kind of ["collector","refiner"])seed=api.submit(seed,{type:"suspend",kind,value:true});
function supply(v,op){
 for(let i=0;i<60;i++){
  const c=api.status(v,op).cost;
  if(v.stock.mana<(c.mana??0)*8+200)v=work(v,"draw",60000);
  else if(v.stock.remains<(c.remains??0)*8+100)v=work(v,"recover",60000);
  else if(v.stock.material<(c.material??0)*8+50){if(v.stock.remains<200)v=work(v,"recover",60000);else v=work(v,"refine",60000)}
  else return v;
 }
 throw Error("Paid supply exhausted");
}
for(const op of ["deepenDraw","developTransmutation"]){
 let v=supply(seed,op),n=count(v,op),initial=v;
 assert(api.status(v,op).ready,api.status(v,op).missing.join(" · "));
 v=api.submit(v,{type:"select",op,repeat:true});const a=api.lichJob(v);assert.equal(a.op,op);assert(g2dCurrentFlows(api,v).mana.input>0);
 v=api.advanceTo(v,a.due);const b=api.lichJob(v);assert.equal(b.op,op);assert.notDeepEqual(b.cost,a.cost);assert.equal(count(v,op),n+1);
 v=api.advanceTo(v,b.due);assert.equal(count(v,op),n+2);v=api.submit(v,{type:"stop"});assert.notEqual(v.selected,op);assert.notEqual(api.lichJob(v)?.op,op);replay(v);
 let old=api.submit(initial,{type:"select",op});old=api.advanceTo(old,api.lichJob(old).due);assert.notEqual(api.lichJob(old)?.op,op);replay(old);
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

// A foreign schema is rejected without changing an existing current state.
const original=api.start(),currentSave=api.save(original),foreign=JSON.stringify({...JSON.parse(currentSave),schema:"awakening-conversion-78"});
assert.throws(()=>api.load(foreign),/Incompatible save/);
assert.equal(api.save(original),currentSave);
assert.deepEqual(api.load(currentSave),original);

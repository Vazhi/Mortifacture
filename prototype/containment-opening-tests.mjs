import assert from "node:assert/strict";
import {conversionOpening as api} from "./conversion-opening.mjs";
import {containmentTrainedRoute} from "./containment-trained-fixtures.mjs";

const cases=[];
function test(name,check){
  try {
    cases.push({name,pass:true,result:check()});
  } catch(error) {
    cases.push({name,pass:false,error:error.stack});
  }
}

const submit=(v,request)=>api.submit(v,request);
const wait=(v,ms)=>api.advanceTo(v,v.now+ms);
const freeze=v=>submit(v,{type:"suspendMask",id:"inventory-test",tag:"all",value:true});
const recipes={mana:"draw",remains:"recover",material:"refine",crystal:"condenseMana",compact:"compactRemains",matrix:"densifyMaterial"};
const oldThresholds={mana:64,remains:64,material:32,crystal:16,compact:16,matrix:8};

function account(v){
  assert.deepEqual(api.load(api.save(v)),v,"exact journal replay");
  for(const k of Object.keys(v.stock)){
    assert.equal(v.stats.lost[k],0,k+" has no general overflow loss");
    if(k!=="mana")assert.equal(v.stock[k],v.stats.produced[k]-v.stats.spent[k],k+" conservation");
  }
  const micro=(whole,fraction)=>BigInt(whole)*1000000n+BigInt(fraction);
  assert.equal(
    micro(v.stock.mana,v.manaFraction),
    micro(v.stats.produced.mana,v.manaProducedFraction)-micro(v.stats.spent.mana,v.manaSpentFraction),
    "whole and fractional mana conservation"
  );
  assert.equal(api.population(v),v.stats.births-v.stats.sacrificed);
}

function perform(v,op){
  let quote=api.status(v,op);
  assert.ok(quote.visible,op+" available");
  for(let i=0;i<8&&!quote.ready;i++){
    const lack=Object.entries(quote.cost).find(([k,amount])=>api.available(v)[k]<amount);
    assert.ok(lack,op+": "+quote.missing.join(", "));
    v=fund(v,...lack);
    quote=api.status(v,op);
  }
  const count=v.civilization.counts[op]??0;
  v=submit(v,{type:"invoke",op});
  v=api.advanceTo(v,api.lichJob(v).due);
  assert.equal(v.civilization.counts[op],count+1,"paid completion "+op);
  return v;
}

function fund(v,resource,amount){
  for(let i=0;i<1000;i++){
    if(api.available(v)[resource]>=amount)return v;
    v=perform(v,recipes[resource]);
  }
  throw Error("Supply did not converge for "+resource);
}

test("six earned stocks exceed former base thresholds and stay intact",()=>{
  let v=freeze(containmentTrainedRoute(api,{sequence:["Thermal","Runic","Runic"]}));
  v=perform(v,"lattice");
  for(const resource of ["crystal","compact","matrix","mana","remains","material"]){
    v=fund(v,resource,oldThresholds[resource]+1);
  }
  v=fund(v,"mana",oldThresholds.mana+1);
  v=fund(v,"remains",oldThresholds.remains+1);
  for(const [k,threshold] of Object.entries(oldThresholds)){
    assert.ok(v.stock[k]>threshold,k+" exceeds "+threshold);
    assert.equal(api.inventoryStatus(v)[k].owned,v.stock[k]);
  }
  for(let i=0;i<4;i++)v=perform(v,"developTransmutation");
  const gross=api.developmentQuote(v,"imprintRefine").cost;
  assert.ok(gross.mana>oldThresholds.mana&&gross.material>oldThresholds.material);
  for(const k of ["material","remains","mana"])v=fund(v,k,gross[k]);
  const spent={...v.stats.spent};
  const beforeSpend=v.stock;
  v=perform(v,"developTransmutation");
  for(const [k,amount] of Object.entries(gross)){
    assert.equal(v.stats.spent[k]-spent[k],amount);
    assert.equal(beforeSpend[k]-v.stock[k],amount);
  }
  for(const resource of ["crystal","compact","matrix","material"]){
    v=fund(v,resource,oldThresholds[resource]+1);
  }
  v=fund(v,"mana",oldThresholds.mana+1);
  v=fund(v,"remains",oldThresholds.remains+1);
  const stock={...v.stock};
  v=submit(v,{type:"beginCapability"});
  const idle=wait(v,120000);
  assert.deepEqual(idle,wait(wait(wait(v,1),31845),88154));
  assert.deepEqual(idle.stock,stock);
  assert.deepEqual(api.capabilityStatus(idle).last.metrics.loss,Object.fromEntries(Object.keys(stock).map(k=>[k,0])));
  assert.equal(api.capabilityStatus(idle).last.success,false,"idle stock is not paid capability");
  assert.equal(idle.events.filter(e=>e.type==="containmentLoss").length,0);
  account(idle);
  return {stock,gross};
});

test("opening fractional mana and idle time partition at irregular boundaries",()=>{
  const start=submit(api.start(),{type:"select",op:"draw"});
  const whole=wait(start,120137);
  const part=[1,999,64001,998,12345,41793].reduce(wait,start);
  assert.deepEqual(part,whole);
  assert.equal(whole.stock.mana,120);
  assert.equal(whole.manaFraction,137000);
  const idle=wait(submit(whole,{type:"stop"}),120000);
  assert.equal(idle.stock.mana,120);
  assert.equal(idle.manaFraction,137000);
  account(idle);
});

test("all storage-only commands fail without payment and schema66 saves are explicit",()=>{
  const v=freeze(containmentTrainedRoute(api,{method:"Runic"}));
  const before=structuredClone(v);
  const retired=["vault","crypt","ossuary","network","inscribeContainer","installWard"];
  for(const op of retired){
    const status=api.status(v,op);
    assert.ok(!status.visible&&!status.ready,op);
    assert.ok(!api.defaultOptions(v).includes(op),op+" is not a default");
    for(const type of ["invoke","select","default","project"]){
      assert.throws(()=>submit(v,{type,op}),undefined,type+" "+op);
    }
  }
  for(const request of [
    {type:"reservoirOrder",priority:"capital"},
    {type:"cancelReservoirOrder"},
    {type:"wardTarget",resource:"mana"},
    {type:"invokeStillness",resource:"mana",id:v.workers.find(w=>w.kind==="channeler").id},
    {type:"chamberRoute",operation:"fabricateReservoir",materialTarget:null}
  ])assert.throws(()=>submit(v,request),undefined,request.type);
  assert.deepEqual(v,before);
  const save=JSON.parse(api.save(v));
  assert.equal(save.schema,"awakening-conversion-67");
  assert.throws(()=>api.load(JSON.stringify({...save,schema:"awakening-conversion-66"})),/Incompatible save/);
  account(v);
});

test("numeric accounting stops at the exact representability boundary",()=>{
  // A synthetic ledger near the technical boundary avoids an infeasible opening duration.
  const v=perform(api.start(),"draw");
  const max=Number.MAX_SAFE_INTEGER;
  v.stats.produced.remains=max-1;
  v.stats.spent.remains=max-2;
  v.stock.remains=1;
  const earned=wait(submit(v,{type:"invoke",op:"recover"}),1500);
  assert.equal(earned.stats.produced.remains,max);
  assert.equal(earned.stock.remains,2);
  assert.equal(api.status(earned,"recover").ready,false);
  assert.throws(()=>submit(earned,{type:"invoke",op:"recover"}),/numeric|accounting/i);
  assert.equal(earned.stats.produced.remains,max);
  assert.equal(earned.stock.remains,2);
});

const result={passed:cases.filter(c=>c.pass).length,total:cases.length,checks:cases};
console.log(JSON.stringify(result,null,2));
if(result.passed!==result.total)process.exitCode=1;

import {conversionOpening as api} from "./conversion-opening.mjs";

// Focused paid schema69 personal draw witness. Reuses the existing paid
// Thermal burn sequence, with explicit highest-power funding/selection for
// the P2 refiner configuration from the owner's playtest.
const ok=(value,message)=>{if(!value)throw Error(message)};
const eq=(a,b,label)=>ok(JSON.stringify(a)===JSON.stringify(b),label+": expected "+JSON.stringify(b)+", got "+JSON.stringify(a));
const req=(v,r)=>api.submit(v,r),wait=(v,t)=>api.advanceTo(v,v.now+t);
const micro=(v,k)=>BigInt(v.stats[k].mana)*1000000n+BigInt(v[k==="produced"?"manaProducedFraction":"manaSpentFraction"]);
const stockMicro=v=>BigInt(v.stock.mana)*1000000n+BigInt(v.manaFraction);
const delta=(a,b,k)=>Number(micro(b,k)-micro(a,k))/1000000;
const replay=v=>{eq(api.load(api.save(v)),v,"journal replay");for(const k of Object.keys(v.stock)){if(k==="mana")ok(stockMicro(v)===micro(v,"produced")-micro(v,"spent")-BigInt(v.stats.lost.mana)*1000000n,"fractional mana conservation");else eq(v.stock[k],v.stats.produced[k]-v.stats.spent[k]-v.stats.lost[k],"stock "+k)}};
function once(v,op){
 const n=v.civilization.counts[op]??0;
 v=req(v,{type:"invoke",op});
 const j=api.lichJob(v);eq(j?.op,op,"admission");
 v=api.advanceTo(v,j.due);ok((v.civilization.counts[op]??0)>n,"paid "+op);return v;
}
function invest(v,op){
 for(let i=0;i<200;i++){
  const q=api.status(v,op);
  if(q.ready){
   const n=v.civilization.counts[op]??0;
   v=req(v,{type:"invoke",op});const j=api.lichJob(v);eq(j?.op,op,"investment admission");
   v=api.advanceTo(v,j.due);
   if((v.civilization.counts[op]??0)>n)return v;
  }else if((q.cost.mana??0)>v.stock.mana)v=once(v,"draw");
  else if((q.cost.remains??0)>v.stock.remains)v=once(v,"recover");
  else if(v.jobs.length)v=api.advanceTo(v,Math.min(...v.jobs.map(j=>j.due)));
  else throw Error(q.missing.join(" · "));
 }
 throw Error("investment loop "+op);
}
let v=api.start();
eq(v.schema,"awakening-conversion-69","schema");
const legacy=JSON.parse(api.save(v));legacy.schema="awakening-conversion-68";
let rejected=false;try{api.load(JSON.stringify(legacy))}catch(e){rejected=/Incompatible save/.test(e.message)}
ok(rejected,"schema68 rejected");
eq(api.status(v,"draw").benefit,"Channel 1 mana/s continuously","pre-T draw");
v=once(v,"draw");v=once(v,"recover");v=invest(v,"embody");
const pre=api.status(v,"deepenDraw").productiveInvestment;
eq([pre.current,pre.next,pre.cost,pre.duration],[2,4,{mana:6,remains:4},4000],"pre-T quote");
const preUp=invest(v,"deepenDraw");
eq(api.status(preUp,"draw").benefit,"Channel 2 mana/s continuously","pre-T paid upgrade");
replay(preUp);
for(let i=0;i<4;i++)v=invest(v,"animate");
v=wait(v,12000);
v=req(v,{type:"modifyTarget",op:"empower",kind:"collector"});
v=req(v,{type:"empowerPolicy",mode:"highest"});
for(let i=0;i<200&&v.stock.mana<28;i++)v=once(v,"draw");
v=invest(v,"empower");v=invest(v,"empower");
ok(v.workers.some(w=>w.kind==="collector"&&w.power===2),"actual P2 collector");
for(let i=0;i<200&&v.stock.mana<48;i++)v=once(v,"draw");
for(let i=0;i<200&&v.stock.remains<12;i++)v=once(v,"recover");
const target=v.workers.find(w=>w.kind==="collector"&&w.power===2&&w.mastery>=1);
ok(target,"experienced P2 collector");
v=req(v,{type:"thermalParticipant",id:target.id});
const beforeT=v;v=req(v,{type:"project",op:"trialTransmutationThermal"});
for(let i=0;i<40&&v.project;i++){const j=api.lichJob(v);ok(j,"active project");v=api.advanceTo(v,j.due)}
eq(v.activeTraits.imprintRefine,"Thermal","actual paid Transmutation");
const t=v;eq(t.civilization.counts.deepenDraw??0,0,"no mandatory upgrade");
ok(t.events.some(e=>e.at>=beforeT.now&&e.type==="thermalConverted"),"paid conversion");
const refiner=t.workers.find(w=>w.kind==="refiner");
eq(refiner.power,2,"converted P2");
const fuel=api.production(refiner,t).cost;
eq([fuel.remains,fuel.mana],[2,4],"unchanged ordinary fuel");
const q=api.status(t,"deepenDraw").productiveInvestment;
eq([q.current,q.next,q.cost,q.duration],[4,6,pre.cost,pre.duration],"post-T same paid increment");
eq(api.status(t,"draw").benefit,"Channel 2 mana/s continuously","post-T draw");
let draw=req(t,{type:"select",op:"draw"});
eq(api.lichJob(draw).out.mana,4,"actual admitted draw output");
const end=wait(draw,12000),split=wait(wait(wait(draw,173),4127),7700);
eq(end,split,"post-T irregular partition");
eq(delta(draw,end,"produced"),24,"actual gross draw in 12s");
eq(delta(draw,end,"spent"),12,"actual refiner fuel in 12s");
eq(Number(stockMicro(end)-stockMicro(draw))/1000000,12,"spendable mana surplus");
ok(end.stats.produced.material>draw.stats.produced.material,"ordinary production continues");
replay(end);
let stopped=req(end,{type:"stop"});
const up=invest(stopped,"deepenDraw");
eq(up.civilization.counts.deepenDraw,1,"paid upgrade");
eq(api.status(up,"draw").benefit,"Channel 3 mana/s continuously","post-T paid upgrade");
eq(api.status(up,"deepenDraw").productiveInvestment.next,8,"next upgrade output");
replay(up);
let interrupted=req(up,{type:"invoke",op:"draw"}),partial=wait(interrupted,173);
eq(delta(interrupted,partial,"produced"),0.519,"actual partial output");
partial=req(partial,{type:"stop"});eq(delta(interrupted,partial,"produced"),0.519,"earned output retained");
replay(partial);
let oldJob=req(partial,{type:"invoke",op:"draw"});
const frozen=api.lichJob(oldJob);eq(frozen.out.mana,6,"frozen retained draw");
const a=api.abandonPreview(oldJob,"imprintRefine");ok(a.ready,"actual retirement available");
let retired=req(oldJob,{type:"abandonArchitecture",stage:a.stage,assetId:a.assetId});
eq(retired.activeTraits.imprintRefine??null,null,"Thermal retired");
if(api.lichJob(retired)?.id===frozen.id){
 eq(api.lichJob(retired).out.mana,6,"no retroactive reprice");
 retired=api.advanceTo(retired,frozen.due);
}
if(api.lichJob(retired))retired=req(retired,{type:"stop"});
eq(api.status(retired,"draw").benefit,"Channel 2 mana/s continuously","bonus removed on new draw");
eq(api.status(retired,"deepenDraw").productiveInvestment.current,4,"retired upgrade quote");
replay(retired);
// Query-only isolated family checks, not evidence of paid family switching.
for(const method of ["Binding","Runic"]){
 const isolated=JSON.parse(JSON.stringify(t));
 isolated.activeTraits.imprintRefine=method;
 isolated.commissionLedger.find(a=>a.stage==="imprintRefine"&&a.retiredAt===null).method=method;
 eq(api.status(isolated,"draw").benefit,"Channel 1 mana/s continuously",method+" does not gain Thermal bonus");
}
console.log(JSON.stringify({schema:v.schema,transmutationAt:t.now,preT:1,postT:2,draw12s:24,refinerFuel12s:12,surplus12s:12,paidUpgrade:3,afterRetirement:2,partition:"pass",replay:"pass",historicalRejection:"pass"}));

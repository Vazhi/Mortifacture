import assert from "node:assert/strict";
import {mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {chromium} from "playwright";
import {conversionOpening as api} from "../conversion-opening.mjs";
function inquirySave(){
 // Existing paid UX-A legal checkpoint journal, preserved engine schema and prices.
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

// Paid recurrent preparation reduces journal length; no direct state or stock edits.
function paidReceiverSeed(){
 let v=api.load(inquirySave());v=api.advanceTo(api.submit(v,{type:"project",op:"trialTransmutationThermal"}),v.now+12000);
 const send=r=>v=api.submit(v,r),at=t=>v=api.advanceTo(v,t);
 const once=op=>{const q=api.status(v,op);if(!q.ready)throw Error(op+": "+q.missing);send({type:"invoke",op});const j=api.lichJob(v);if(j?.op!==op)throw Error("not admitted "+op);at(j.due);if(!v.events.some(e=>e.jobId===j.id&&e.type==="completed"))throw Error("not settled "+op)};
 const supply=cost=>{for(let i=0;i<500;i++){const a=api.available(v),k=Object.keys(cost).find(k=>a[k]<cost[k]);if(!k)return;const op=k==="mana"?"draw":k==="remains"?"recover":api.status(v,"refine").ready?"refine":a.mana<(api.status(v,"refine").cost.mana??0)?"draw":"recover";const resource={draw:"mana",recover:"remains",refine:"material"}[op];send({type:"select",op});const j=api.lichJob(v);if(j?.op!==op||!j.out[resource])throw Error("not admitted "+op);const n=Math.max(1,Math.min(32,Math.ceil((cost[resource]-a[resource])/j.out[resource])||1));at(v.now+n*(j.due-j.start));send({type:"stop"});}throw Error("Supply "+JSON.stringify(cost)+" "+JSON.stringify(api.available(v)))};
 const buy=op=>{const q=api.status(v,op);supply(q.cost);once(op)};
 send({type:"suspend",kind:"refiner",value:true});
 for(let n=0;n<5;n++)buy("deepenRecovery");
 for(let n=0;n<12;n++)buy("deepenDraw");
 for(let n=0;n<4;n++)buy("developExcavation");
 for(let n=0;n<8;n++)buy("developTransmutation");
 while(api.workerStatus(v,"refiner").total<12)buy("forge");
 const op="trialConductionThermal",request=()=>({type:"invokeTrial",op,targets:api.trialOptions(v,op).map(w=>({id:w.id,firstMember:w.firstMember,cohortCount:w.cohortCount,count:w.maximum})),intensity:6});
 supply({mana:1024,remains:1024,material:256});
 send({type:"suspend",kind:"refiner",value:false});at(v.now+12000);
 const q=api.trialPlan(v,request());if(!q.ready||!q.qualified)throw Error(JSON.stringify(q));return v;
}

const clock=({saved,ui})=>{
 let time=0,id=1;const intervals=new Map();
 Object.defineProperty(performance,"now",{value:()=>time});
 window.setInterval=(fn,delay,...args)=>{const k=id++;intervals.set(k,()=>fn(...args));return k};
 window.clearInterval=k=>intervals.delete(k);
 window.w1Advance=ms=>{time+=ms;for(const fn of intervals.values())fn()};
 if(saved)localStorage.setItem("mortifacture-conversion-69",JSON.stringify({save:saved,ui}));
};
const op="trialConductionThermal",source=readFileSync(new URL("./mortifacture-D-R.13-industrial.html",import.meta.url),"utf8"),out=new URL("./test-output/",import.meta.url);
mkdirSync(out,{recursive:true});
const open=api.load(inquirySave()),weak=api.advanceTo(api.submit(open,{type:"project",op:"trialTransmutationThermal"}),open.now+12000);
const request=v=>({type:"invokeTrial",op,targets:api.trialOptions(v,op).map(w=>({id:w.id,firstMember:w.firstMember,cohortCount:w.cohortCount,count:w.maximum})),intensity:6});
const commissioningOnly=process.argv.includes("--commissioning-only");
console.log("W3: preparing paid receiver checkpoint via recurring production");
const ready=paidReceiverSeed(),quote=api.trialPlan(ready,request(ready)),admitted=api.submit(ready,request(ready)),job=api.lichJob(admitted),settled=api.advanceTo(admitted,job.due);
console.log("W3: paid checkpoint",JSON.stringify({commands:ready.journal.length,at:ready.now,delivered:quote.receiver.delivered,load:quote.receiver.load,release:quote.receiver.release}));
assert(quote.ready&&quote.qualified);assert.equal(quote.receiver.delivered,1248);assert.equal(settled.activeTraits.imprintChannel,"Thermal");
// Compare complete journal structure (property order is not a gameplay term), with small failure output.
function assertReplay(actual,expected,label){const a=JSON.parse(api.save(actual)),b=JSON.parse(api.save(expected));const {journal:aj,...ah}=a,{journal:bj,...bh}=b;assert.deepEqual(ah,bh,label+" header");assert.equal(aj.length,bj.length,label+" journal length");for(let i=0;i<aj.length;i++)assert.deepEqual(aj[i],bj[i],label+" journal entry "+i);}
assertReplay(api.load(api.save(settled)),settled,"Paid fixture save replay");

 // Execute the actual bundled scene function against a legally replayed overlap.
 // Only unrelated navigation discovery is stubbed; no DOM or timing emulation.
 function provenanceRegression(source,api,settled,request,assertReplay,assert){
  const op="trialConductionThermal",p=api.abandonPreview(settled,"imprintChannel");
  assert(p.ready);const retired=api.submit(settled,{type:"abandonArchitecture",stage:p.stage,assetId:p.assetId});
  const record=retired.events.findLast(e=>["discovered","architectureChanged"].includes(e.type)&&e.op==="imprintChannel"&&e.method==="Thermal"&&e.proof?.integration?.receiver);
  assert(record);assert.notEqual(retired.activeTraits.imprintChannel,"Thermal");
  const r=request(retired),omitted=r.targets.pop();assert(omitted);
  const q=api.trialPlan(retired,r);assert(q.ready&&q.qualified);
  const admitted=api.submit(retired,r),live=api.load(api.save(admitted)),j=api.lichJob(live);
  assertReplay(live,admitted,"Recommission overlap canonical replay");assert.deepEqual(j,api.lichJob(admitted));
  assert.equal(j.op,op);assert.equal(live.activeTraits.imprintChannel,undefined);
  assert.notDeepEqual(j.participantState,record.proof.participantState);
  assert.notDeepEqual(j.integration.receiver,record.proof.integration.receiver);
  assert.notDeepEqual(j.cost,record.proof.cost);assert.equal(record.proof.integration.participantCount,12);assert.equal(j.integration.participantCount,11);
  assert(record.proof.participantState.some(w=>w.firstMember===omitted.firstMember));
  assert(!j.participantState.some(w=>w.firstMember===omitted.firstMember));
  const start=source.indexOf(" const conductionPortraitArt="),end=source.indexOf(" function thermalTrialAllocation(c)",start);
  const hstart=source.indexOf("esc=x=>String(x??"),hend=source.indexOf(",roles=Object.keys(api.kinds)",hstart);
  assert(start>=0&&end>start&&hstart>=0&&hend>hstart,"Actual bundled renderer and formatting anchors");
  const render=new Function("api","v","card","const "+source.slice(hstart,hend)+";\n"+
   'const broken=false,find=()=>null,goLink=(id,label)=>"<button data-go=\\""+id+"\\">"+label+"</button>";\n'+
   source.slice(start,end)+"\nreturn conductionPortrait(card);");
  const historical={id:"thermal-conduction-record",result:record},current={id:op},receipt=render(api,retired,historical);
  const duringRelease=api.advanceTo(live,j.start+j.integration.reaction.feedDuration);
  const before=JSON.stringify(live),duringBefore=JSON.stringify(duringRelease);
  const num=n=>Number(n).toLocaleString("en-US"),readout=q=>'id="w3-pulse">'+num(q.delivered)+' / '+num(q.load)+'</strong>',
   identity=w=>"Refiner #"+num(w.firstMember??w.id)+" × "+num(w.count??1)+" · power "+num(w.power),
   money=c=>Object.entries(c).filter(([,n])=>n).map(([k,n])=>num(n)+" "+k).join(" + ");
  assert(receipt.includes("Historical settled pulse"));assert(receipt.includes(readout(record.proof.integration.receiver)));
  assert(receipt.includes('id="w3-progress" hidden><progress max="100" value="0">'));
  assert(receipt.includes('id="feedpath" class="route "')&&receipt.includes('id="pulsepath" class="route "'));
  assert(receipt.includes("12 used"));assert(receipt.includes("Paid input</span><b>"+money(record.proof.cost)));
  assert(receipt.includes("Settled surplus</span><b>"+num(record.proof.integration.receiver.surplus)+" mana"));
  for(const w of record.proof.participantState)assert(receipt.includes(identity(w)),"Old participant "+w.firstMember);
  assert(!/id="w3-(cancel|commission)"/.test(receipt));
  // Before the fix, this fails: live progress and identities leak into the paid receipt.
  assert.equal(render(api,live,historical),receipt,"Historical receipt changed during recommission feed");
  assert.equal(render(api,duringRelease,historical),receipt,"Historical receipt changed during recommission release");
  const feed=render(api,live,current),release=render(api,duringRelease,current);
  for(const [markup,phase,route] of [[feed,"Committed · feed interval","feedpath"],[release,"Committed · release interval","pulsepath"]]){
   assert(markup.includes(phase));assert(markup.includes(readout(j.integration.receiver)));
   assert(markup.includes('id="'+route+'" class="route active"'));
   assert(markup.includes('id="w3-progress" ><progress'));assert(markup.includes("11 committed"));
   assert(markup.includes("Committed input</span><b>"+money(j.cost)));
   assert(markup.includes('id="w3-cancel"')&&!markup.includes('id="w3-commission"'));
   for(const w of j.participantState)assert(markup.includes(identity(w)),"Live participant "+w.firstMember);
   assert(!markup.includes(identity(record.proof.participantState.find(w=>w.firstMember===omitted.firstMember))));
  }
  assert.equal(JSON.stringify(live),before,"Feed render did not mutate state");
  assert.equal(JSON.stringify(duringRelease),duringBefore,"Release render did not mutate state");
  assertReplay(api.load(api.save(duringRelease)),duringRelease,"Release overlap canonical replay");
  console.log("W3 provenance PASS: legal settled receipt unchanged during distinct paid recommission feed/release; actual renderer, live identities/terms/progress/stop, schema69 replay. Isolated renderer; no DOM execution.");
  return {old:record.proof.integration.receiver,current:j.integration.receiver,entries:live.journal.length,oldMembers:record.proof.participantState.map(w=>w.firstMember),newMembers:j.participantState.map(w=>w.firstMember)};
 }

provenanceRegression(source,api,settled,request,assertReplay,assert);
if(process.argv.includes("--provenance-only"))process.exit(0);
const browser=await chromium.launch({headless:true,timeout:15000}),contexts=[];let index=0;
const state=p=>p.evaluate(()=>window.w3State),tick=(p,ms)=>p.evaluate(ms=>window.w1Advance(ms),ms),shot=(p,n)=>p.screenshot({path:fileURLToPath(new URL("w3-"+n+".png",out))});
async function setup(v,motion="reduce",ui={}){
 const ctx=await browser.newContext({viewport:{width:360,height:560},hasTouch:true,reducedMotion:motion});contexts.push(ctx);
 const p=await ctx.newPage(),errors=[];p.on("pageerror",e=>errors.push(e.message));await ctx.route(/^https?:/,r=>r.abort());
 await p.addInitScript(clock,{saved:api.save(v),ui:{portraitPage:"inquiry",portraitFamily:"Thermal",choice:op,portraitDetail:true,thermalNoticeEvent:null,...ui}});
 const entry="mountConversionOpening(conversionOpening);",html=source.replace(entry,"{const a=conversionOpening,remember=v=>(window.w3State=v,v);mountConversionOpening({...a,start:()=>remember(a.start()),load:s=>remember(a.load(s)),submit:(v,r)=>remember(a.submit(v,r)),advanceTo:(v,t)=>remember(a.advanceTo(v,t))});}");assert.notEqual(html,source);
 const file=new URL("w3-browser-"+(++index)+".html",out);writeFileSync(file,html);await p.goto(file.href);await p.locator("#w3-conduction").waitFor({state:"visible",timeout:60000});
 assert.equal(await p.locator("#mw-content [data-card]").count(),1);assert.equal(await p.locator("#mw-scene").isVisible(),false);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&document.getElementById("mw-scroll").scrollWidth<=document.getElementById("mw-scroll").clientWidth+2));
 return {p,ctx,errors};
}
const num=n=>Number(n).toLocaleString("en-US");
async function reading(p,q){
 assert.equal(await p.locator("#w3-pulse").textContent(),num(q.receiver.delivered)+" / "+num(q.receiver.load));
 const scale=Math.max(q.receiver.delivered,q.receiver.load),fill=await p.locator("#fillbar").getAttribute("width"),extra=await p.locator("#surplusbar").getAttribute("width");
 assert(Math.abs(Number(fill)-340*Math.min(q.receiver.delivered,q.receiver.load)/scale)<.01);
 assert(Math.abs(Number(extra)-340*Math.max(0,q.receiver.delivered-q.receiver.load)/scale)<.01);
 assert.equal(await p.locator("#w3-conduction svg.ruler").count(),1);
 const r=await p.locator("#w3-instrument").boundingBox();assert(r.width>=280);
}
try{
 if(!commissioningOnly){
 {const {p,ctx,errors}=await setup(weak);await reading(p,api.trialPlan(weak,request(weak)));assert.equal(await p.locator("#w3-commission").isEnabled(),false);await shot(p,"blocked");
  const g=p.locator('details[data-disclosure="conduction-participants"]');await g.locator(":scope > summary").tap();
  const row=g.locator(".conduction-participant-row").first(),input=row.locator("input"),before=api.save(await state(p));await row.locator('[data-conduction-participant-step="-1"]').tap();assert.equal(await input.inputValue(),"0");await input.fill("1");assert.equal(await input.inputValue(),"1");assert(await g.evaluate(e=>e.open));assert.equal(api.save(await state(p)),before);assert.deepEqual(errors,[]);await ctx.close()}
 {let v=weak;const pay=op=>{const q=api.status(v,op);assert(q.ready,op+": "+q.missing);v=api.advanceTo(api.submit(v,{type:"invoke",op}),v.now+q.duration)};
  for(let i=0;i<40&&!api.status(v,"forge").ready;i++){const q=api.status(v,"forge"),a=api.available(v);pay(q.cost.mana>a.mana?"draw":q.cost.remains>a.remains?"recover":"refine")}
  v=api.submit(v,{type:"invoke",op:"forge"});const birth=api.lichJob(v),first=api.trialOptions(v,op)[0];
  const {p,ctx,errors}=await setup(v);const g=p.locator('details[data-disclosure="conduction-participants"]');await g.locator(":scope > summary").tap();
  const row=g.locator('[data-mw-key="conduction-participant-'+first.firstMember+'"]');await row.locator('[data-conduction-participant-step="-1"]').tap();await tick(p,birth.due-v.now);
  const expected=api.advanceTo(v,birth.due),added=api.trialOptions(expected,op).find(w=>w.id!==first.id);assert(added);
  assert.equal(await g.locator('[data-mw-key="conduction-participant-'+added.firstMember+'"] input').inputValue(),String(added.maximum));
  assert.equal(await row.locator("input").inputValue(),"0");await row.locator("input").fill("1");assert.equal(await row.locator("input").inputValue(),"1");assert.equal(api.save(await state(p)),api.save(expected));assert.deepEqual(errors,[]);await ctx.close()}
 console.log("W3: blocked, sole-refiner numeric restore and paid growth PASS");
 }
 {console.log("W3: paid admission and interruption");const {p,ctx,errors}=await setup(ready,"no-preference");await reading(p,quote);assert.equal(await p.locator("#w3-commission").isEnabled(),true);
  await p.locator('[data-conduction-step="1"]').tap();await reading(p,api.trialPlan(ready,{...request(ready),intensity:7}));await p.locator('[data-conduction-step="-1"]').tap();await reading(p,quote);
  const button=p.locator("#w3-commission");await button.tap();const actual=await state(p);assertReplay(actual,admitted,"Paid receiver admission");assert.deepEqual(api.lichJob(actual),job,"Admitted job identity and committed terms");assert.equal(await p.locator("#w3-phase").textContent(),"Committed · feed interval");assert(await p.locator("#feedpath").evaluate(e=>e.classList.contains("active")));
  await tick(p,job.integration.reaction.feedDuration);assert(await p.locator("#pulsepath").evaluate(e=>e.classList.contains("active")));assert.equal(await p.locator("#w3-phase").textContent(),"Committed · release interval");await shot(p,"release");
  const committed=api.advanceTo(admitted,job.start+job.integration.reaction.feedDuration);await p.locator("#w3-cancel").tap();assertReplay(await state(p),api.submit(committed,{type:"stop"}),"Fresh interrupt");assert.match(await p.locator("#w3-conduction").textContent(),/Last attempt: interrupted/);assert.deepEqual(errors,[]);await ctx.close()}
 {console.log("W3: active restore, held Space, settlement and navigation");const {p,ctx,errors}=await setup(admitted);assert.equal(await p.locator("#w3-phase").textContent(),"Committed · feed interval");await reading(p,quote);assert.equal(await p.locator("#feedpath").evaluate(e=>getComputedStyle(e).animationName),"none");
  await p.locator("#w3-cancel").focus();await p.keyboard.down("Space");await tick(p,job.due-job.start);const completed=await state(p);assertReplay(completed,settled,"Actual receiver settlement");await p.keyboard.up("Space");assertReplay(await state(p),settled,"Delayed Space cannot stop a new action");
  await p.locator('[data-nav="journal"]').tap();await p.locator('[data-go="thermal-conduction-record"]').tap();await reading(p,quote);assert.equal(await p.locator("#w3-phase").textContent(),"Settled receiver");assert.match(await p.locator("#w3-status").textContent(),/^Receiver commissioned\./);await shot(p,"retained");
  await p.locator('[data-nav="work"]').tap();assert(await p.locator("#mw-scene").isVisible());assert.deepEqual(errors,[]);await ctx.close()}
 {console.log("W3: retained receipt restore");const {p,ctx,errors}=await setup(settled,"reduce",{portraitPage:"journal",choice:"thermal-conduction-record"});await reading(p,quote);assert.equal(await p.locator("#w3-phase").textContent(),"Settled receiver");assertReplay(await state(p),settled,"Retained save restore");assert.deepEqual(errors,[]);await ctx.close()}
 console.log("W3 native PASS: "+(commissioningOnly?"focused commissioning continuation; ":"legal blocked quote, sole-refiner direct restore, paid growth/exclusion; ")+"real paid admission, feed/release, interrupt, held stale Space, retained proof, save replay, Workshop and portrait geometry.");
}finally{for(const ctx of contexts)await ctx.close().catch(()=>{});await browser.close()}

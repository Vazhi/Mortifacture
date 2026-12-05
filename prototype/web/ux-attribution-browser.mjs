import assert from "node:assert/strict";
import {execFileSync} from "node:child_process";
import {mkdirSync,readFileSync,writeFileSync} from "node:fs";
import {fileURLToPath} from "node:url";
import {chromium} from "playwright";
import {conversionOpening as api} from "../conversion-opening.mjs";
import {isolatedReceiver} from "../ux-instruments-tests.mjs";
import {legalInquirySave} from "../ux-attribution-tests.mjs";

const base="978a43b729b8f5401fb428762af1888b94b15e81",path="prototype/web/mortifacture-D-R.13-industrial.html";
const artifact=new URL("./mortifacture-D-R.13-industrial.html",import.meta.url),source=readFileSync(artifact,"utf8"),out=new URL("./test-output/",import.meta.url);
const key="mortifacture-conversion-69",phone={width:360,height:560},desktop={width:1280,height:800};
mkdirSync(out,{recursive:true});
const clock=({saved,ui})=>{
 const realNow=performance.now.bind(performance);let time=realNow(),id=1;const intervals=new Map();
 Object.defineProperty(performance,"now",{value:()=>time});
 window.setInterval=(fn,delay,...args)=>{const k=id++;intervals.set(k,()=>fn(...args));return k};
 window.clearInterval=k=>intervals.delete(k);
 window.uxAdvance=ms=>{time+=ms;const start=realNow();for(const fn of intervals.values())fn();document.documentElement.getBoundingClientRect();return realNow()-start};
 window.uxRealNow=realNow;
 if(saved)localStorage.setItem("mortifacture-conversion-69",JSON.stringify({save:saved,ui}));
};
const tick=(p,ms)=>p.evaluate(ms=>window.uxAdvance(ms),ms);
const state=p=>p.evaluate(()=>window.uxState);
const workshop=(p,action)=>p.locator((action.startsWith("page:")?"#tabs ":"#workshop ")+ '[data-workshop="'+action+'"]');
const inspector=(p,k)=>p.locator("#resource-"+k);
const info=p=>p.locator("#info-content");
const row=(p,op,role,kind)=>info(p).locator('[data-flow-op="'+op+'"][data-flow-role="'+role+'"][data-flow-category="'+kind+'"]');
const gross=(p,label)=>info(p).locator(".instrument-data > div").filter({has:p.getByText(label,{exact:true})}).locator("dd");
const checkGross=async(p,label,value)=>assert.equal(await gross(p,label).innerText(),value,label);
const details=p=>info(p).getByRole("button",{name:"Detailed resource flows",exact:true});
const refresh=p=>info(p).getByRole("button",{name:"Refresh readings",exact:true});
const reconcile=async(p,k)=>{
 for(const label of ["Unattributed production","Unattributed spending","Unattributed loss","Stock reconciliation residual"])await checkGross(p,label,"0 "+k);
};
const noOverflow=async p=>assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1&&(!document.getElementById("info").open||document.getElementById("info").scrollWidth<=document.getElementById("info").clientWidth+2)),"Horizontal clipping");
const visible=async(l,why)=>assert(await l.isVisible(),why);
const closeInfo=async p=>{await p.locator("#info").press("Escape");assert(!(await p.locator("#info").isVisible()))};
const quiet=v=>api.submit(v,{type:"suspendWorkers",value:true});
const summarize=xs=>{const sorted=xs.slice().sort((a,b)=>a-b);return {n:xs.length,median:(sorted[(xs.length-1)>>1]+sorted[xs.length>>1])/2,p95:sorted[Math.ceil(.95*xs.length)-1]}};
const micro=(x,f=0)=>BigInt(x)*1000000n+BigInt(f);
const unit=(n,k)=>{const a=n<0n?-n:n,f=a%1000000n;return (n<0n?"−":"")+(a/1000000n).toLocaleString("en-US")+(f?"."+String(f).padStart(6,"0").replace(/0+$/,""):"")+" "+k};
const checkpoints=()=>{
 const inquiry=api.load(legalInquirySave());
 const embodied=api.load(JSON.stringify({...JSON.parse(legalInquirySave()),at:10500,journal:JSON.parse(legalInquirySave()).journal.filter(x=>x.at<10500)}));
 return {inquiry,embodied};
};
async function run(browser){
 const failures=[],pageErrors=[];let n=0,passed=0;
 const setup=async({fixture=null,saved=null,viewport=desktop,baseline=false}={})=>{
  const context=await browser.newContext({viewport,hasTouch:viewport===phone,reducedMotion:"reduce"});
  await context.route(/^https?:/,route=>route.abort());
  const page=await context.newPage();page.setDefaultTimeout(3500);page.on("pageerror",e=>pageErrors.push(e.message));
  await page.addInitScript(clock,{saved,ui:{sceneContinued:true}});
  const original=baseline?execFileSync("git",["show",base+":"+path],{encoding:"utf8",maxBuffer:4000000}):source;
  const entry="mountConversionOpening(conversionOpening);";
  assert(original.includes(entry),"Exact standalone entry");
  // Test-only read observation of actual transactions. Forward the optional
  // observer argument unchanged. Isolated fixtures do not purport to replay.
  const replacement="{const original=conversionOpening;const remember=v=>(window.uxState=v,v);"+
    "mountConversionOpening({...original,start:()=>remember("+(fixture?JSON.stringify(fixture):"original.start()")+"),"+
    "load:s=>remember(original.load(s)),submit:(v,r,o)=>{const next=remember(original.submit(v,r,o));if(o)window.uxObservation=o;return next},"+
    "advanceTo:(v,t,o)=>{const next=remember(original.advanceTo(v,t,o));if(o)window.uxObservation=o;return next}});}";
  const html=original.replace(entry,()=>replacement),url=new URL("ux-b-browser-"+(++n)+".html",out);writeFileSync(url,html);
  await page.goto(url.href,{waitUntil:"load"});await visible(inspector(page,"mana"),"Playable resource strip");return page;
 };
 const test=async(label,fn)=>{
  const before=pageErrors.length;let failure=null;
  try{await fn();assert.deepEqual(pageErrors.slice(before),[],"No uncaught page errors")}catch(e){failure=e}
  finally{for(const c of browser.contexts())try{await c.close()}catch(e){failure??=e}}
  if(failure){failures.push({label,error:String(failure.stack??failure)});console.error("FAIL "+label+"\n"+failure.stack)}else{passed++;console.log("PASS "+label)}
 };
 await test("legal fractional Draw, committed vs actual, focus and reload",async()=>{
  const v=checkpoints().embodied,p=await setup({saved:api.save(v),viewport:phone});
  await inspector(p,"mana").tap();
  assert.match(await info(p).innerText(),/Zero elapsed: amounts since baseline, no rate/);
  assert.match(await info(p).innerText(),/No recorded source or sink/);
  await details(p).click();await reconcile(p,"mana");await noOverflow(p);
  await closeInfo(p);assert(await inspector(p,"mana").evaluate(x=>x===document.activeElement));
  const before=await state(p);
  await p.locator('#workshop .workshop-personal [data-op="draw"]').click();await tick(p,137);
  const after=await state(p),expected=micro(after.stats.produced.mana,after.manaProducedFraction)-micro(before.stats.produced.mana,before.manaProducedFraction);
  assert.equal(expected,137000n);
  await inspector(p,"mana").press("Enter");await details(p).click();
  await visible(row(p,"draw","lich","work"),"Actual fractional source");
  assert.match(await row(p,"draw","lich","work").innerText(),/\+0\.137 mana/);
  await checkGross(p,"Gross produced",unit(expected,"mana"));await reconcile(p,"mana");
  await visible(info(p).getByText("Conditional and committed — not actual",{exact:true}),"Separate forecast");
  await refresh(p).click();assert(await refresh(p).evaluate(x=>x===document.activeElement));await noOverflow(p);
  await p.setViewportSize(desktop);await noOverflow(p);await closeInfo(p);
  // UI persisted the legal command; reload reconstructs it but resets observation.
  await p.reload({waitUntil:"load"});await inspector(p,"mana").click();
  assert.match(await info(p).innerText(),/Zero elapsed: amounts since baseline, no rate/);
  assert.equal(await row(p,"draw","lich","work").count(),0);
 });
 await test("isolated immediate research: same-time amount and no fake rate",async()=>{
  const p=await setup({fixture:quiet(isolatedReceiver({yielded:7})),viewport:desktop});
  const before=await state(p);
  await workshop(p,"page:Develop").click();
  const catalog=p.locator('[data-disclosure="workshop-catalog-Develop"]');
  if(!(await catalog.evaluate(e=>e.open)))await catalog.locator("summary").click();
  await catalog.locator('[data-go="research-Thermal"]').click();
  await p.locator('[data-card="research-Thermal"]').getByRole("button",{name:"Purchase",exact:true}).click();
  assert.equal((await state(p)).now,before.now);
  await inspector(p,"mana").click();await details(p).click();
  const r=row(p,"familyResearch","lich","research");await visible(r,"Actual research sink");
  assert.match(await r.innerText(),/−8 mana/);assert(!/\/s/.test(await r.innerText()));
  await checkGross(p,"Gross spent","8 mana");await checkGross(p,"Stock change","−8 mana");await reconcile(p,"mana");
  assert.match(await info(p).innerText(),/Zero elapsed/);
 });
 await test("isolated paid receiver and Cinder, capital principal distinct from conversion",async()=>{
  const p=await setup({fixture:quiet(isolatedReceiver()),viewport:desktop});
  await workshop(p,"prepare").click();await p.getByText("Participants and working charge",{exact:true}).click();
  const member=p.locator("[data-receiver-member]").first();await member.fill("1");await member.press("Tab");
  await workshop(p,"review:receiver").click();await workshop(p,"confirm").click();
  // Use actual committed due; never substitute a projected stock credit.
  const committed=await state(p),job=api.lichJob(committed);
  assert.equal(job.op,"trialConductionThermal");
  await inspector(p,"mana").click();await details(p).click();
  assert.equal(await row(p,"trialConductionThermal","lich","conversion").count(),0);await checkGross(p,"Gross spent","0 mana");
  await closeInfo(p);await tick(p,job.due-committed.now);
  const settled=await state(p),receipt=settled.events.find(e=>e.type==="thermalReceiverCommissioned");
  assert.deepEqual(receipt.stockCost,{mana:198,material:130,remains:98});
  await inspector(p,"material").click();await details(p).click();
  assert.match(await row(p,"trialConductionThermal","lich","capital").innerText(),/−128 material/);
  assert.match(await row(p,"trialConductionThermal","lich","conversion").innerText(),/−2 material/);
  await checkGross(p,"Gross spent","130 material");await reconcile(p,"material");
  await closeInfo(p);await inspector(p,"cinder").click();await details(p).click();
  assert.match(await row(p,"trialConductionThermal","lich","conversion").innerText(),/\+6 Cinder/);
  await checkGross(p,"Gross produced","6 Cinder");await reconcile(p,"Cinder");
  await p.setViewportSize(phone);await noOverflow(p);await closeInfo(p);
 });
 await test("isolated recurring refiner and paid construction within one window",async()=>{
  const fixture=api.submit(isolatedReceiver({yielded:7}),{type:"suspendWorkers",value:false}),p=await setup({fixture});
  // Existing actual paid refiner cycle, followed by explicit UX-A forge review.
  await tick(p,4000);
  await workshop(p,"prepare").click();await workshop(p,"investment:forge").click();await workshop(p,"review:investment").click();await workshop(p,"confirm").click();
  const committed=await state(p),job=api.lichJob(committed);assert.equal(job.op,"forge");
  await tick(p,job.due-committed.now);
  const end=await state(p),paid=end.events.find(e=>e.type==="completed"&&e.jobId===job.id);assert(paid);
  await inspector(p,"mana").click();await details(p).click();
  await visible(row(p,"refine","refiner","work"),"Refiner operating fuel");
  assert.match(await row(p,"forge","lich","capital").innerText(),new RegExp("−"+paid.cost.mana+" mana"));
  await reconcile(p,"mana");await noOverflow(p);
 });
 await test("large idle jump and bounded independent observation",async()=>{
  const p=await setup();
  await p.locator('#scene-actions [data-op="draw"]').click();await tick(p,2000);
  await tick(p,1000000000);
  const metrics=await p.evaluate(()=>{const r=window.uxObservation.read();return {start:r.start,end:r.end,buckets:r.bucketCount,boundaries:r.boundaryCount,detail:r.detailCount,admission:r.admissionCount,evicted:r.evicted,fault:r.fault}});
  assert.equal(metrics.end-metrics.start,60000);assert(metrics.evicted);assert.equal(metrics.fault,null);assert(metrics.buckets<=61&&metrics.boundaries<=61&&metrics.detail+metrics.admission<=32);
  await inspector(p,"mana").click();await details(p).click();
  assert.match(await info(p).innerText(),/older history excluded/);await checkGross(p,"Gross produced","0 mana");await reconcile(p,"mana");
 });
 await test("matched 16-cohort refresh and inspector latency",async()=>{
  const results={};
  for(const baseline of [true,false]){
   const fixture=api.submit(isolatedReceiver({yielded:392,groups:16}),{type:"suspendWorkers",value:false});
   const p=await setup({fixture,baseline});
   const before=await state(p),workload={cohorts:before.workers.length,members:before.workers.reduce((n,w)=>n+w.count,0),jobs:before.jobs.length,now:before.now};
   assert.equal(workload.cohorts,16);
   const timings=await p.evaluate(()=>{
    const refresh=Array.from({length:20},()=>window.uxAdvance(200));
    const inspector=Array.from({length:10},()=>{
     const start=window.uxRealNow();
     document.getElementById("resource-mana").click();
     const detail=document.querySelector('#info-content [data-resource-view="mana"][data-detailed="true"]');
     if(!detail)throw Error("No detail control");detail.click();
     document.getElementById("info").getBoundingClientRect();
     if(!document.getElementById("info").open)throw Error("Inspector not opened");
     document.getElementById("info").close();
     return window.uxRealNow()-start;
    });
    return {refresh,inspector};
   });
   assert.equal((await state(p)).now-before.now,4000);
   results[baseline?"baseline":"candidate"]={workload,refresh:summarize(timings.refresh),inspector:summarize(timings.inspector)};
   if(!baseline){
    const metrics=await p.evaluate(()=>{const r=window.uxObservation.read();return {buckets:r.bucketCount,boundaries:r.boundaryCount,detail:r.detailCount,admission:r.admissionCount}});
    assert(metrics.buckets<=61&&metrics.boundaries<=61&&metrics.detail+metrics.admission<=32);
   }
   await p.context().close();
  }
  assert.deepEqual(results.baseline.workload,results.candidate.workload);
  console.log("Chromium 1280x800 matched workload, 20 refreshes/10 inspector opens (ms): "+JSON.stringify(results));
  assert(results.candidate.refresh.p95<100,"Refresh p95 <100ms");assert(results.candidate.inspector.p95<200,"Inspector p95 <200ms");assert(results.candidate.refresh.p95<=2*results.baseline.refresh.p95,"Refresh <=2x baseline");
 });
 console.log("UX-B Chromium summary: "+JSON.stringify({passed,failed:failures.length,failures,pageErrors}));
 assert.equal(passed+failures.length,6);assert.equal(failures.length,0);
}
assert.equal(process.argv.length,2,"Focused entry point; no suite selectors");
const browser=await chromium.launch({headless:true,timeout:15000});
try{console.log("Local Chromium "+browser.version()+" · "+process.platform+" "+process.arch+" · "+fileURLToPath(artifact));await run(browser)}finally{await browser.close()}

import assert from "node:assert/strict";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {chromium} from "playwright";
import {conversionOpening as api} from "../thermal-opening-polish-78-engine.mjs";
import {paidFurnaceFleet} from "../thermal-opening-g2a-78-test.mjs";
import {paidEmpowerSeed} from "../thermal-opening-s2b-76-test.mjs";
import {money,rate} from "./workshop-presentation.mjs";
import {g2bcRouteIdentity} from "./g2bc-r1-ui-intent-78.mjs";

const standalone=new URL("./mortifacture-thermal-opening-polish-78-g2bc-r1.html",import.meta.url);
const out=new URL("./test-output/",import.meta.url);
const fixture=new URL("schema78-g2bc-r1-instrumented.html",out);
const entry="mountConversionOpening(conversionOpening);";
const key="mortifacture-conversion-78";
const op="trialConductionThermal";
const source=readFileSync(standalone,"utf8");
assert.equal(source.split(entry).length,2);
mkdirSync(out,{recursive:true});
writeFileSync(fixture,source.replace(entry,`{
 const a=conversionOpening, observe=v=>(window.g2bcState=v,v);
 function load(s){
  const v=a.load(s);
  // Defensive fixture only: schema78's reachable opening has no merged cohorts.
  if(window.g2bcExpansion)v.phase="expansion";
  return observe(v);
 }
 function advanceTo(v,t){
  if(window.g2bcExternal){const r=window.g2bcExternal;window.g2bcExternal=null;v=a.submit(v,r)}
  return observe(a.advanceTo(v,t));
 }
 mountConversionOpening({...a,start:()=>observe(a.start()),load,submit:(v,r)=>observe(a.submit(v,r)),advanceTo});
}`));

const browser=await chromium.launch({headless:true,timeout:15000});
async function open(width,{seed=null,ui={},expansion=false}={}){
 const page=await browser.newPage({viewport:{width,height:800}});
 page.setDefaultTimeout(4500);
 const errors=[];
 page.on("pageerror",e=>errors.push(e.message));
 await page.addInitScript(({save,ui,key,expansion})=>{
  let now=0,timer;
  Object.defineProperty(performance,"now",{value:()=>now});
  window.setInterval=f=>(timer=f,1);
  window.g2bcTick=ms=>{now+=ms;timer()};
  window.g2bcExpansion=expansion;
  if(save&&!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({save,ui}));
  localStorage.setItem("mortifacture-conversion-77","historical witness");
 },{save:seed?api.save(seed):null,ui,key,expansion});
 await page.goto(fixture.href);
 return {
  page,nav:page.locator("#mw .nav"),panel:page.locator("#u3-detail"),
  state:()=>page.evaluate(()=>window.g2bcState),
  saved:()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),
  tick:ms=>page.evaluate(ms=>window.g2bcTick(ms),ms),
  external:r=>page.evaluate(r=>{window.g2bcExternal=r;window.g2bcTick(1)},r),
  async close(){assert.deepEqual(errors,[]);await page.close()}
 };
}
const protect=v=>v.lichCommitmentProtection?v:api.submit(v,{type:"protectLichCommitment"});
const invoke=(v,op)=>{
 const q=api.status(v,op);
 assert(q.ready,op+": "+q.missing.join(" · "));
 const active=api.submit(v,{type:"invoke",op});
 return api.advanceTo(active,api.lichJob(active).due);
};
function work(v,op,ms){
 const active=api.submit(v,{type:"select",op});
 return api.submit(api.advanceTo(active,active.now+ms),{type:"stop"});
}
const proofUI=intent=>({uiVersion:"78-g2bc",portraitPage:"inquiry",portraitDetail:true,choice:op,proofIntent:intent});
const proofLabel=page=>page.locator('[data-mw-key="w3-control"]').getByText(/Intended participants:/);
const closeHelp=panel=>panel.locator('[data-close="u3-detail"]').click();
const legibleFocus=loc=>loc.evaluate(el=>document.activeElement===el);
const journalIs=async (ctx,v)=>assert.deepEqual((await ctx.state()).journal,v.journal);
async function exportJSON(page,button){
 const pending=page.waitForEvent("download");
 await page.locator(button).click();
 return JSON.parse(readFileSync(await (await pending).path(),"utf8"));
}

async function bootAndDeficits(){
 const plain=await browser.newPage();
 const errors=[];
 plain.on("pageerror",e=>errors.push(e.message));
 await plain.goto(standalone.href);
 assert(await plain.locator('[data-u3-card="draw"] [data-op="draw"]').isVisible());
 assert.deepEqual(errors,[]);
 await plain.close();

 for(const width of [320,390,430]){
  const ctx=await open(width),{page,nav,tick}=ctx,before=await ctx.state();
  assert.equal(await nav.getByRole("button").count(),4);
  await nav.getByRole("button",{name:"Inquiry"}).click();
  assert(await page.getByText("Restore your body to unlock inquiries.").isVisible());
  await nav.getByRole("button",{name:"Lich"}).click();
  const card=page.locator('[data-u3-card="draw"]');
  await card.locator("[data-u3-collapse]").click();
  assert((await card.locator(".u3-summary").innerText()).length>0);
  const help=card.locator(".u3-help button");
  await help.click();
  assert(await legibleFocus(ctx.panel.locator('[data-close="u3-detail"]')));
  await page.keyboard.press("Escape");
  await page.waitForFunction(()=>document.activeElement?.dataset.u3Detail==="draw");
  await journalIs(ctx,before);
  assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  if(width===390){
   await card.locator('[data-op="draw"]').click();
   await tick(1000);
   assert.equal(await page.locator("#g2bc-rate-mana").getAttribute("data-rate-sign"),"positive");
   await page.locator("#stop").click();
   await page.reload();
   assert.equal(await nav.getByRole("button",{name:"Lich"}).getAttribute("aria-current"),"page");
  }
  await ctx.close();
 }

 const seed=protect(work(work(api.start(),"draw",2000),"recover",1500));
 const ctx=await open(390,{seed}),{page,panel}=ctx;
 const card=page.locator('[data-u3-card="embody"]');
 await card.locator('[data-u3-detail="embody"]').click();
 const shortage=panel.getByRole("button",{name:api.status(seed,"embody").missing[0]});
 await shortage.click();
 const info=page.locator("#info");
 assert(await legibleFocus(info.locator("[data-close]")));
 await info.getByRole("button",{name:api.ops.draw[1],exact:true}).click();
 assert(await page.locator('[data-u3-card="draw"] [data-op="draw"]').isVisible());
 await page.locator('#mw-content [data-deficit-return]').click();
 assert(await panel.isVisible());
 assert(await legibleFocus(shortage));
 await shortage.click();
 await page.keyboard.press("Escape");
 assert(await legibleFocus(shortage));
 await closeHelp(panel);
 await page.waitForFunction(()=>document.activeElement?.dataset.u3Detail==="embody");
 await card.locator(".u1-remedy").click();
 await info.getByRole("button",{name:api.ops.draw[1],exact:true}).click();
 await page.locator('#mw-content [data-deficit-return]').click();
 assert(await legibleFocus(card.locator(".u1-remedy")));
 await journalIs(ctx,seed);
 await ctx.close();
 console.log("PASS plain boot, changed cards at 320/390/430, signed Draw and modal/inline deficit → producer → return with focus");
}

async function automaticEntry(seed){
 const ctx=await open(390,{seed,ui:proofUI(null)}),{page,nav,tick}=ctx;
 assert.match(await proofLabel(page).textContent(),/None selected/);
 await page.reload();
 assert.match(await proofLabel(page).textContent(),/None selected/);
 await nav.getByRole("button",{name:"Inquiry"}).click();
 await page.locator(`[data-go="${op}"]`).first().click();
 const intended=(await ctx.saved()).ui.proofIntent;
 assert.deepEqual(intended.manual,api.conductionDraft(seed,0,"auto").targets);
 assert(intended.manual.length>0);
 await journalIs(ctx,seed);
 await ctx.external({type:"suspend",kind:"refiner",value:true});
 assert.deepEqual(api.conductionDraft(await ctx.state(),0,"auto").targets,[]);
 await tick(100);
 assert.deepEqual((await ctx.saved()).ui.proofIntent,intended);
 await page.reload();
 assert.deepEqual((await ctx.saved()).ui.proofIntent,intended);
 assert.doesNotMatch(await proofLabel(page).textContent(),/None selected/);
 await ctx.close();
 console.log("PASS first live Automatic snapshot, no restore or tick reranking, persisted exact intent");
}

async function pressureAndProof(seed,request){
 let prepared=api.submit(seed,{type:"suspend",kind:"refiner",value:true});
 for(const op of ["expandPressureChamber","installCompression","condenseMana"])prepared=invoke(prepared,op);
 prepared=api.submit(prepared,{type:"suspend",kind:"refiner",value:false});
 prepared=api.submit(prepared,{type:"chamberLaneCharge",charge:2});
 prepared=api.submit(prepared,{type:"compressionBatch",batch:1});
 const q=api.trialPlan(prepared,request);
 assert(q.ready&&q.qualified&&q.route.route==="installed"&&q.route.assigned===0);
 const ctx=await open(390,{seed:prepared,ui:proofUI({mode:"bank",intensity:request.intensity,manual:request.targets,route:"installed",routeIntent:g2bcRouteIdentity(q.route)})});
 const {page,nav,panel,tick}=ctx,begin=page.locator("#w3-commission");
 assert(await begin.isEnabled());
 const original=await proofLabel(page).textContent();
 await page.getByText("Prepare or invest",{exact:true}).click();
 await page.locator('[data-participant-go="forge"]').click();
 await page.getByRole("button",{name:"Return to Conduction draft"}).click();
 assert.equal(await proofLabel(page).textContent(),original);
 await journalIs(ctx,prepared);

 await ctx.external({type:"chamberReserve",quantity:2});
 const changed=await ctx.state();
 assert.equal(api.trialPlan(changed,request).route.assigned,2);
 assert(await begin.isDisabled());
 assert(await page.getByText(/Release route changed/).first().isVisible());
 await begin.dispatchEvent("click"); // Defensive event delivery to the disabled guard.
 await journalIs(ctx,changed);
 await page.locator('[data-proof-route="installed"]').click();
 await page.reload();
 assert.equal(await proofLabel(page).textContent(),original);
 assert(await begin.isEnabled());
 await begin.click();
 const admitted=await ctx.state(),job=api.lichJob(admitted);
 assert.equal(admitted.journal.length,changed.journal.length+1);
 assert.equal(job.op,op);
 assert.deepEqual([job.releaseRoute.assigned,job.releaseRoute.general],[2,2]);

 await nav.getByRole("button",{name:"Architecture"}).click();
 await page.locator('#mw-scene [data-u3-detail="pressure"]').click();
 const allocation=panel.locator('form[data-policy-form="chamberReserve"]'),field=allocation.locator('input[name="quantity"]');
 const ch=api.chamberStatus(admitted);
 assert.equal(ch.locked,2);
 assert.equal(Number(await field.getAttribute("min")),ch.locked);
 await allocation.getByRole("button",{name:"Maximum quantity"}).click();
 const max=Math.min(ch.capacity,admitted.stock.crystal,ch.stored+api.uncommitted(admitted).crystal);
 assert.equal(max,3);
 assert.equal(Number(await field.inputValue()),max);
 await journalIs(ctx,admitted);

 await ctx.external({type:"chamberReserve",quantity:max});
 const concurrent=await ctx.state();
 await allocation.getByRole("button",{name:"Apply allocation"}).click();
 await journalIs(ctx,concurrent);
 assert(await panel.getByRole("status").getByText(/Terms changed/).isVisible());
 await allocation.getByRole("button",{name:"Decrease quantity"}).click();
 const fresh=Number(await field.inputValue());
 assert.equal(fresh,ch.locked);
 await allocation.getByRole("button",{name:"Apply allocation"}).click();
 const applied=await ctx.state();
 assert.equal(applied.journal.length,concurrent.journal.length+1);
 assert.equal(api.chamberStatus(applied).stored,fresh);
 assert.deepEqual(api.lichJob(applied),job);

 await panel.getByText("Advanced Pressure policy",{exact:true}).click();
 const lane=panel.locator('form[data-policy-form="chamberLaneCharge"]');
 await lane.getByRole("button",{name:"Automatic lane charge"}).click();
 assert.equal(await lane.locator('input[name="charge"]').inputValue(),"");
 await journalIs(ctx,applied);
 assert.equal(api.chamberStatus(applied).laneCharge,2);
 await lane.getByRole("button",{name:/Apply exact lane charge/}).click();
 const auto=await ctx.state();
 assert.equal(auto.journal.length,applied.journal.length+1);
 assert.equal(api.chamberStatus(auto).laneCharge,null);
 assert.deepEqual(api.lichJob(auto),job);
 await closeHelp(panel);
 await tick(job.due-auto.now);
 const settled=await ctx.state();
 assert.equal(settled.activeTraits.imprintChannel,"Thermal");
 assert.equal(await page.locator("#g2bc-rate-crystal").getAttribute("data-rate-sign"),"negative");
 const receipt=settled.events.find(e=>e.type==="completed"&&e.jobId===job.id);
 assert.deepEqual(receipt.cost,job.cost);
 assert(!settled.events.some(e=>e.type==="thermalReceiverCommissioned"&&e.jobId===job.id));
 assert(await page.locator("#milestone").isVisible());
 await page.keyboard.press("Escape");
 await page.locator('[data-u3-card="condenseMana"] [data-u3-collapse]').click();
 assert(await page.locator('[data-u3-card="condenseMana"] .u3b-quantity').isVisible());

 await nav.getByRole("button",{name:"Lich"}).click();
 await page.locator("#u1-journal").click();
 await page.locator('[data-mw-key="journal-experiments"] summary').click();
 await page.locator('[data-go="thermal-conduction-record"]').click();
 assert(await page.getByText("Recorded · breakthrough").isVisible());
 await page.locator('[data-portrait-back]').click();
 await page.locator('[data-mw-key="journal-milestones"] summary').click();
 const recovery=page.getByRole("button",{name:"Live recovery · Reliquary"});
 await recovery.click();
 await panel.getByRole("button",{name:"Session · technical details"}).click();
 const session=page.locator("#session");
 assert(await session.locator("[data-g2bc-session-diagnostics]").isVisible());
 const exported=await exportJSON(page,"#export");
 assert.equal(exported.final,api.save(settled));
 assert.deepEqual(exported.state.journal,settled.journal);
 await session.locator('[data-close="session"]').click();
 assert(await panel.isVisible());
 await closeHelp(panel);
 assert(await recovery.isVisible());
 await journalIs(ctx,settled);
 await page.reload();
 assert.equal(api.save(await ctx.state()),api.save(settled));
 assert.equal(await page.evaluate(()=>localStorage.getItem("mortifacture-conversion-77")),"historical witness");
 await ctx.close();
 console.log("PASS stale installed route, explicit refresh, once-only paid proof, active assigned claim, stale/fresh Apply, Max/Auto and Journal/Recovery/Session export");
}

async function intervalReselection(seed){
 const matured=api.advanceTo(seed,seed.now+4000);
 const paused=api.submit(matured,{type:"suspend",kind:"refiner",value:true});
 const group=paused.workers.filter(w=>w.kind==="refiner"&&w.power===0&&w.mastery===1);
 assert(group.length>=3);
 const first=group[0];
 const intended={id:first.id,firstMember:first.firstMember,cohortCount:first.count,count:1};
 const ctx=await open(390,{seed:paused,expansion:true,ui:proofUI({mode:"manual",intensity:0,manual:[intended],routeIntent:null})});
 const {page}=ctx,begin=page.locator("#w3-commission");
 const plus=page.locator(`[data-conduction-participant-step="1"][data-conduction-id="${first.id}"]`);
 const selected=()=>plus.locator("..").locator("b").textContent();
 assert.match(await selected(),/^1 \/ 1$/);
 await ctx.external({type:"priority",actor:"refiner",value:2});
 const merged=await ctx.state(),cohort=merged.workers.find(w=>w.id===first.id);
 assert(cohort.count>1&&cohort.firstMember===first.firstMember);
 assert(await begin.isDisabled());
 assert(await page.getByText(/Stale or unavailable participant interval/).first().isVisible());
 await begin.dispatchEvent("click");
 await journalIs(ctx,merged);
 assert.match(await selected(),/^0 \/ /);
 await plus.click();
 assert.match(await selected(),/^1 \/ /);
 assert.deepEqual((await ctx.saved()).ui.proofIntent.manual,[{...intended,cohortCount:cohort.count}]);

 const splitRequest={type:"invokeTrial",op,targets:[{...intended,cohortCount:cohort.count}],intensity:0};
 await ctx.external({...splitRequest,signature:api.trialPlan(merged,splitRequest).signature});
 const split=await ctx.state(),remainder=split.workers.find(w=>w.id===first.id);
 assert.equal(remainder.firstMember,first.firstMember+1);
 assert.equal(remainder.count,cohort.count-1);
 // Separate pause flags prevent the engine from immediately coalescing the two intervals on abort.
 await ctx.external({type:"suspendCohort",id:remainder.id,firstMember:remainder.firstMember,count:remainder.count,value:true});
 await page.locator("#w3-cancel").click();
 const stale=await ctx.state();
 assert(await begin.isDisabled());
 await begin.dispatchEvent("click");
 await journalIs(ctx,stale);
 assert.match(await selected(),/^0 \/ /);
 await plus.click();
 assert.match(await selected(),/^1 \/ /);
 const reselected={id:remainder.id,firstMember:remainder.firstMember,cohortCount:remainder.count,count:1};
 assert.deepEqual((await ctx.saved()).ui.proofIntent.manual,[reselected]);
 assert(await begin.isEnabled());
 await begin.click();
 const admitted=await ctx.state();
 assert.equal(admitted.journal.length,stale.journal.length+1);
 assert.deepEqual(admitted.journal.at(-1).request.targets,[reselected]);
 await ctx.close();
 console.log("PASS defensive expansion fixture with engine merge and split, stale participant rejection and zero-based reselection");
}

async function empowerAndRestore(){
 // Reuse the pre-78 paid opening commands; native schema78 replays the prefix.
 const prefix=JSON.parse(api.save(paidEmpowerSeed({stage:"exposure",protectedLich:false})));
 const legacy=api.load(JSON.stringify({...prefix,schema:api.start().schema}));
 let seed=protect(legacy);
 seed=api.submit(seed,api.roleEmpowerQuote(seed,"collector","equalize",1).request);
 seed=api.advanceTo(seed,api.lichJob(seed).due);
 const q=api.roleEmpowerQuote(seed,"collector","equalize",1);
 assert(q.ready&&q.recoveryExposure);
 const ctx=await open(390,{seed,ui:{portraitPage:"work",portraitTool:"workers"}}),{page,panel,tick}=ctx;
 const help=page.locator('[data-u3-card="collector"] [data-u3-detail="collector"]').first();
 await help.click();
 await panel.locator('[data-empower-mode="equalize"]').click();
 const forecast=q.forecasts[0];
 const forecastText=await panel.innerText();
 for(const cycle of [forecast.before,forecast.after])for(const terms of [cycle.cost,cycle.out])for(const [resource,n] of Object.entries(terms)){
  assert(forecastText.includes(rate(n*1000/cycle.duration)+" "+resource+"/s"));
 }
 const start=panel.getByRole("button",{name:"Start Empower order"});
 const respond=async accept=>{
  let prompt;
  page.once("dialog",async d=>{prompt=d.message();await (accept?d.accept():d.dismiss())});
  await start.click();
  assert.match(prompt,/Last fuel-independent collector/);
 };
 await respond(false);
 await journalIs(ctx,seed);
 await respond(true);
 let active=await ctx.state();
 assert.equal(active.journal.length,seed.journal.length+1);
 assert.equal(active.journal.at(-1).request.acceptExposure,true);
 assert(api.lichJob(active).recoveryExposure);
 await closeHelp(panel);
 await page.locator("#stop").click();
 const stopped=await ctx.state(),record=stopped.empowerOrders.records.at(-1);
 assert.equal(stopped.empowerOrders.active,null);
 assert.equal(record.receipts.length,0);
 assert.equal(api.recoveryStatus(stopped).state,"protected");
 await help.click();
 await respond(true);
 active=await ctx.state();
 await tick(api.lichJob(active).due-active.now);
 const paid=await ctx.state();
 assert.deepEqual(paid.empowerOrders.records.at(-1).receipts[0].cost,q.steps[0].cost);
 assert.equal(api.recoveryStatus(paid).state,"exposed");
 await ctx.close();

 let inherited=invoke(protect(legacy),"advance");
 inherited=api.submit(inherited,{type:"inheritancePolicy",kind:"collector",generation:1});
 inherited=api.submit(inherited,{type:"priority",actor:"collector",value:2});
 inherited=api.submit(inherited,{type:"productionPolicy",kind:"collector",inputs:{mana:3},output:{resource:"remains",low:7,high:99}});
 const recovery=await open(390,{seed:inherited,ui:{portraitPage:"work",portraitTool:"lich",empowerDrafts:{collector:{mode:"equalize",quantity:1}}}});
 await recovery.page.locator('#mw-scene [data-u3-detail="reliquary"]').click();
 const quote=api.recipe(inherited,"collector",0);
 assert.notDeepEqual(quote,api.recoveryStatus(inherited).refound.paidCost);
 assert(await recovery.panel.getByText("Conditional one-collector formation price at current template with zero inheritance: "+money(quote),{exact:false}).isVisible());
 assert(await recovery.panel.getByText(/Current inheritance generation 1/).isVisible());
 await journalIs(recovery,inherited);
 await closeHelp(recovery.panel);
 await recovery.page.reload();
 assert.equal(api.save(await recovery.state()),api.save(inherited));
 assert.equal(api.inheritanceStatus(await recovery.state(),"collector").selected,1);
 assert.equal((await recovery.state()).priorities.collector,2);
 assert.deepEqual(api.productionPolicyStatus(await recovery.state(),"collector").inputs,{mana:3});
 await recovery.nav.getByRole("button",{name:"Workshop"}).click();
 await recovery.page.locator('[data-u3-card="collector"] [data-u3-detail="collector"]').first().click();
 assert.equal(await recovery.panel.locator('[data-empower-mode="equalize"]').getAttribute("aria-pressed"),"true");
 await recovery.panel.getByRole("button",{name:"Recruitment lineage and production policy"}).click();
 const policies=recovery.page.locator("#policies");
 const lineage=policies.locator('form[data-policy-form="inheritancePolicy"][data-kind="collector"]');
 const production=policies.locator('form[data-policy-form="productionPolicy"][data-kind="collector"]');
 assert.equal(await lineage.locator('[name="mode"]').inputValue(),"explicit");
 assert.equal(await lineage.locator('[name="generation"]').inputValue(),"1");
 assert.equal(await production.locator('[name="reserve-mana"]').inputValue(),"3");
 assert.equal(await production.locator('[name="band"]').inputValue(),"on");
 assert.equal(await production.locator('[name="low"]').inputValue(),"7");
 assert.equal(await production.locator('[name="high"]').inputValue(),"99");
 await policies.locator('[data-close="policies"]').click();
 await recovery.page.locator('#tasks-open').click();
 const tasks=recovery.page.locator("#tasks");
 assert.equal(await tasks.locator('[data-priority="collector"]').inputValue(),"2");
 await tasks.locator('[data-close="tasks"]').click();
 await journalIs(recovery,inherited);
 await recovery.external({type:"inheritancePolicy",kind:"collector",generation:0});
 const zero=await recovery.state();
 assert.deepEqual(api.status(zero,"animate").cost,quote);
 await recovery.page.locator('[data-u3-card="collector"] [data-op="animate"]').click();
 const forming=await recovery.state(),formation=api.lichJob(forming);
 assert.equal(formation.inheritedGeneration,0);
 assert.deepEqual(formation.cost,quote);
 await recovery.tick(formation.due-forming.now);
 const finished=await recovery.state();
 assert.deepEqual(finished.events.find(e=>e.type==="completed"&&e.jobId===formation.id).cost,quote);
 await recovery.close();

 const suspended=api.submit(legacy,{type:"suspendAll",value:true});
 const restored=await open(390,{seed:suspended});
 const normalized=await restored.state();
 assert.deepEqual(normalized.journal.slice(suspended.journal.length).map(e=>e.request),[{type:"protectLichCommitment"},{type:"suspendWorkers",value:true}]);
 await restored.page.reload();
 assert.equal(api.save(await restored.state()),api.save(normalized));
 await restored.close();
 console.log("PASS Empower configured rates, cancel/consent, Stop and paid receipt, conditional recovery quote versus formation, nondefault restore and legacy normalization");
}

const selected=process.argv.slice(2);
const cases=["boot","automatic","pressure","interval","empower"];
assert(selected.every(x=>cases.includes(x)),"Unknown browser witness case");
const run=name=>!selected.length||selected.includes(name);
try{
 if(run("boot"))await bootAndDeficits();
 if(["automatic","pressure","interval"].some(run)){
  // Importing the accepted fixture does not execute its independent G2A suite.
  const saved=JSON.parse(api.save(paidFurnaceFleet()));
  const index=saved.journal.findIndex(e=>e.request.type==="invokeTrial"&&e.request.op===op);
  assert(index>0);
  const {at,request}=saved.journal[index];
  const seed=protect(api.load(JSON.stringify({...saved,at,journal:saved.journal.slice(0,index)})));
  if(run("automatic"))await automaticEntry(seed);
  if(run("pressure"))await pressureAndProof(seed,request);
  if(run("interval"))await intervalReselection(seed);
 }
 if(run("empower"))await empowerAndRestore();
 if(!selected.length)console.log("PASS G2B/C r1 consolidated Chromium witness");
}finally{await browser.close()}

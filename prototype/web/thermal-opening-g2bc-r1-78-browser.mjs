import assert from "node:assert/strict";
import {chromium} from "playwright";
import {readFileSync,writeFileSync,mkdirSync} from "node:fs";
import {conversionOpening as api} from "../thermal-opening-polish-78-engine.mjs";
import {paidFurnaceFleet} from "../thermal-opening-g2a-78-test.mjs";
import {g2bcRouteIdentity} from "./g2bc-r1-ui-intent-78.mjs";
const standalone=new URL("./mortifacture-thermal-opening-polish-78-g2bc-r1.html",import.meta.url),out=new URL("./test-output/",import.meta.url),fixture=new URL("schema78-g2bc-instrumented.html",out),entry="mountConversionOpening(conversionOpening);";
const source=readFileSync(standalone,"utf8");assert.equal(source.split(entry).length,2);mkdirSync(out,{recursive:true});writeFileSync(fixture,source.replace(entry,`{const a=conversionOpening,observe=v=>(window.g2bcState=v,v);mountConversionOpening({...a,start:()=>observe(a.start()),load:s=>observe(a.load(s)),submit:(v,r)=>observe(a.submit(v,r)),advanceTo:(v,t)=>observe(a.advanceTo(v,t))});}`));
const browser=await chromium.launch({headless:true,timeout:15000});
async function open(width,seed=null,ui={}){
 const page=await browser.newPage({viewport:{width,height:800}});page.setDefaultTimeout(6000);const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.addInitScript(({save,ui})=>{let now=0,timer;Object.defineProperty(performance,"now",{value:()=>now});window.setInterval=f=>(timer=f,1);window.g2bcTick=ms=>{now+=ms;timer()};const key="mortifacture-conversion-78";if(save&&!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({save,ui}));localStorage.setItem("mortifacture-conversion-77","historical witness");},{save:seed?api.save(seed):null,ui});
 await page.goto(fixture.href);return {page,errors,state:()=>page.evaluate(()=>window.g2bcState),tick:ms=>page.evaluate(ms=>window.g2bcTick(ms),ms)};
}
try{
 for(const width of [320,390,430]){
  const {page,errors,state,tick}=await open(width),before=await state(),nav=page.locator("#mw .nav");
  assert.equal(await nav.getByRole("button").count(),4);await nav.getByRole("button",{name:"Inquiry"}).click();assert.equal(await nav.getByRole("button",{name:"Inquiry"}).getAttribute("aria-current"),"page");assert(await page.getByText("Restore your body to unlock inquiries.").isVisible());
  await nav.getByRole("button",{name:"Lich"}).click();const card=page.locator('[data-u3-card="draw"]');await card.locator("[data-u3-collapse]").click();assert(await card.locator('[data-op="draw"]').isVisible());assert(await card.locator(".u3-investments .u3-help button").isVisible());assert.deepEqual((await state()).journal,before.journal);assert(await page.locator("#g2bc-rate-mana").isVisible());assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
  await card.locator('[data-op="draw"]').click();assert(await page.locator("#current").getByText(/Draw mana/i).isVisible());await tick(1000);assert.notEqual(await page.locator("#g2bc-rate-mana").textContent(),"—/s");await page.locator("#stop").click();assert(await page.locator("#current").getByText(/Lich idle/i).isVisible());await page.reload();assert.equal(await nav.getByRole("button",{name:"Lich"}).getAttribute("aria-current"),"page");assert.deepEqual(errors,[]);await page.close();
 }
 // Reuse accepted paid preparation by replaying only the prefix before Conduction.
 const saved=JSON.parse(api.save(paidFurnaceFleet())),index=saved.journal.findIndex(e=>e.request.type==="invokeTrial"&&e.request.op==="trialConductionThermal");assert(index>0);
 const request=saved.journal[index].request,seed=api.load(JSON.stringify({...saved,at:saved.journal[index].at,journal:saved.journal.slice(0,index)})),q=api.trialPlan(seed,request);assert(q.ready&&q.qualified&&q.route.route==="installed");
 const proofIntent={mode:"bank",intensity:request.intensity,manual:request.targets,route:"installed",routeIntent:g2bcRouteIdentity(q.route)};
 const ui={uiVersion:"78-g2bc",portraitPage:"inquiry",portraitTool:"workers",portraitDetail:true,choice:"trialConductionThermal",proofIntent};
 const {page,errors,state,tick}=await open(390,seed,ui);const before=await state(),nav=page.locator("#mw .nav");
 assert(await page.locator("#w3-commission").isEnabled());const selection=await page.locator('[data-mw-key="w3-control"]').getByText(/Intended participants:/).textContent();
 await nav.getByRole("button",{name:"Architecture"}).click();await page.locator('#mw-scene [data-u3-detail="pressure"]').click();const panel=page.locator("#u3-detail"),allocation=panel.locator('form[data-policy-form="chamberReserve"]');
 if(await allocation.count()){await allocation.getByRole("button",{name:"Maximum quantity"}).click();const field=allocation.locator('input[name="quantity"]');assert.equal(await field.inputValue(),await field.getAttribute("max"));assert.deepEqual((await state()).journal,before.journal)}
 await panel.getByText("Advanced Pressure policy",{exact:true}).click();const lane=panel.locator('form[data-policy-form="chamberLaneCharge"]');await lane.getByRole("button",{name:"Automatic lane charge"}).click();assert.equal(await lane.locator('input[name="charge"]').inputValue(),"");assert.deepEqual((await state()).journal,before.journal);await page.keyboard.press("Escape");
 await page.reload();await nav.getByRole("button",{name:"Inquiry"}).click();await page.locator('[data-go="trialConductionThermal"]').first().click();assert.equal(await page.locator('[data-mw-key="w3-control"]').getByText(/Intended participants:/).textContent(),selection);assert.deepEqual((await state()).journal,before.journal);
 await page.locator("#w3-commission").click();let active=await state(),job=api.lichJob(active);assert.equal(job.op,"trialConductionThermal");await tick(job.due-active.now);assert.equal((await state()).activeTraits.imprintChannel,"Thermal");assert.deepEqual(errors,[]);assert.equal(await page.evaluate(()=>localStorage.getItem("mortifacture-conversion-77")),"historical witness");await page.close();
 console.log("PASS G2BC focused boot, four tabs, collapsed action, measured stock, Draw/Stop, reload, draft-only pressure and installed Conduction");
}finally{await browser.close()}
// Outstanding before acceptance: stale identity/route and stale Pressure Apply, active claim protection, actual deficit navigation, Empower consent, recovery and nondefault control parity.

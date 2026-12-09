import assert from "node:assert/strict";
import {readFileSync, writeFileSync, mkdirSync} from "node:fs";
import {chromium} from "playwright";
import {conversionOpening as api} from "../thermal-opening-polish-76-engine.mjs";
import {paidEmpowerSeed} from "../thermal-opening-s2b-76-test.mjs";

const source = readFileSync(new URL("./mortifacture-thermal-opening-polish-76.html", import.meta.url), "utf8");
const directory = new URL("./test-output/", import.meta.url);
const fixture = new URL("schema76-empower-instrumented.html", directory);
const entry = "mountConversionOpening(conversionOpening);";
assert.equal(source.split(entry).length,2);
mkdirSync(directory,{recursive:true});
writeFileSync(fixture,source.replace(entry,`{
 const a=conversionOpening,observe=v=>(window.empowerState=v,v);
 mountConversionOpening({...a,start:()=>observe(a.start()),load:s=>observe(a.load(s)),
  submit:(v,r)=>observe(a.submit(v,r)),advanceTo:(v,t)=>observe(a.advanceTo(v,t))});
}`));

const browser = await chromium.launch({headless:true,timeout:15000});
const key = "mortifacture-conversion-76";
async function open(seed, width) {
 const page = await browser.newPage({viewport:{width,height:800}});
 const errors = [];
 page.on("pageerror", error => errors.push(error.message));
 await page.addInitScript(({save,key})=>{
  let clock=0,loop;
  Object.defineProperty(performance,"now",{value:()=>clock});
  window.setInterval=f=>(loop=f,1);
  window.empowerTick=ms=>{clock+=ms;loop()};
  if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({save,ui:{portraitPage:"work",portraitTool:"workers"}}));
 },{save:api.save(seed),key});
 await page.goto(fixture.href);
 const dialog=page.locator("#u3-detail"), state=()=>page.evaluate(()=>window.empowerState);
 const tick=ms=>page.evaluate(ms=>window.empowerTick(ms),ms);
 const card=role=>page.locator('#mw-content [data-u3-card="'+role+'"]');
 const detail=role=>card(role).getByRole("button",{name:"Empower…",exact:true});
 return {page,errors,dialog,state,tick,card,detail};
}

try{
 const standalone=await browser.newPage();
 const startupErrors=[];
 standalone.on("pageerror",error=>startupErrors.push(error.message));
 await standalone.goto(new URL("./mortifacture-thermal-opening-polish-76.html",import.meta.url).href);
 const draw=standalone.locator('[data-u3-card="draw"] [data-op="draw"]');
 assert(await draw.isVisible());
 await draw.click();
 assert(await standalone.locator("#current").getByText(/Draw mana/i).isVisible());
 assert.deepEqual(startupErrors,[]);
 await standalone.close();

 const seed=paidEmpowerSeed({stage:"refiners"});
 const {page,dialog,state,tick,card,detail,errors}=await open(seed,390);
 const initial=await state();
 assert.deepEqual(initial,seed);
 const collectors=detail("collector");
 await collectors.focus();
 await collectors.press("Enter");
 assert(await dialog.isVisible());
 assert.equal(await dialog.getByRole("button",{name:"Highest",exact:true}).getAttribute("aria-pressed"),"true");
 await dialog.getByRole("button",{name:"Equalize",exact:true}).click();
 await dialog.getByRole("button",{name:"More members"}).click();
 const drafted=api.roleEmpowerQuote(seed,"collector","equalize",2);
 assert(drafted.ready && drafted.steps.length===2);
 assert(await dialog.getByText(/Next step/).isVisible());
 assert(await dialog.getByText(/Whole order funded/).isVisible());
 assert.equal(await dialog.getByText(/New-cycle inputs/).count(),2);
 assert.deepEqual(await state(),initial,"draft interactions do not submit");
 await page.keyboard.press("Escape");
 assert(await collectors.evaluate(b=>b===document.activeElement));
 await detail("refiner").click();
 assert.equal(await dialog.getByRole("button",{name:"Highest",exact:true}).getAttribute("aria-pressed"),"true");
 assert(await dialog.getByText(/1 selected/).isVisible());
 await page.keyboard.press("Escape");
 await page.reload();
 await detail("collector").click();
 assert.equal(await dialog.getByRole("button",{name:"Equalize",exact:true}).getAttribute("aria-pressed"),"true");
 assert(await dialog.getByText(/2 selected/).isVisible());
 assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 await dialog.getByRole("button",{name:"Start Empower order"}).click();
 const admitted=await state();
 assert.deepEqual(admitted,api.submit(seed,drafted.request));
 assert(await dialog.getByText(/0\/2 paid/).isVisible());
 const heldStop=dialog.getByRole("button",{name:"Stop order"});
 await heldStop.focus();
 await page.keyboard.down(" ");
 await tick(api.lichJob(admitted).due-admitted.now);
 await page.keyboard.up(" ");
 const next=await state();
 assert.equal(next.empowerOrders.active.receipts.length,1);
 assert.equal(next.journal.length,admitted.journal.length,"held stale stop sent no command");
 assert(await dialog.getByText(/1\/2 paid/).isVisible());
 await page.keyboard.press("Escape");
 const current=next.empowerOrders.active;
 await card("collector").getByRole("button",{name:"Stop order"}).click();
 assert.deepEqual(await state(),api.submit(next,{type:"stop",orderId:current.id,jobId:current.pendingJob}));
 assert.deepEqual(errors,[]);
 await page.close();

 const recovery=paidEmpowerSeed({stage:"exposure"});
 const mobile=await open(recovery,320);
 const p=mobile.page, d=mobile.dialog;
 await mobile.detail("collector").click();
 await d.getByRole("button",{name:"Equalize",exact:true}).click();
 await d.getByRole("button",{name:"More members"}).click();
 assert(await d.getByText(/stops before step 2/).isVisible());
 await d.getByRole("button",{name:"Start Empower order"}).click();
 const first=await mobile.state();
 await mobile.tick(api.lichJob(first).due-first.now);
 const exposed=await mobile.state();
 assert(await d.getByText(/New recovery exposure requires explicit consent/).isVisible());
 assert(await d.getByText(/Choose 1–1 distinct eligible members/).isVisible());
 await d.getByRole("button",{name:"Fewer members"}).click();
 assert(await d.getByText(/Last fuel-independent collector.*explicit consent/).isVisible());
 p.once("dialog", prompt=>prompt.dismiss());
 await d.getByRole("button",{name:"Start Empower order"}).click();
 assert.deepEqual(await mobile.state(),exposed);
 p.once("dialog", prompt=>prompt.accept());
 await d.getByRole("button",{name:"Start Empower order"}).click();
 assert.equal((await mobile.state()).journal.at(-1).request.acceptExposure,true);
 assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1));
 assert.deepEqual(mobile.errors,[]);
 await p.close();
 console.log("S2b Chromium "+browser.version()+": standalone startup, role drafts, guarded activation, progress and consent passed at 320 and 390px.");
}finally{await browser.close()}

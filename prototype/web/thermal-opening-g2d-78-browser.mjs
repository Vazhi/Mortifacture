import assert from "node:assert/strict";
import {chromium} from "playwright";
import {conversionOpening as api} from "../thermal-opening-polish-78-g2d-engine.mjs";
import {paidFurnaceFleet,fleetPolicy} from "../thermal-opening-g2a-78-test.mjs";
import {sampleResourceTotals,projectResourceFlows,g2dMeasuredRate} from "./workshop-resource-view-g2d-78.mjs";
const standalone=new URL("./mortifacture-thermal-opening-polish-78-g2d.html",import.meta.url),key="mortifacture-conversion-78";
const protect=v=>v.lichCommitmentProtection?v:api.submit(v,{type:"protectLichCommitment"});
const work=(v,op,ms)=>api.submit(api.advanceTo(api.submit(v,{type:"select",op}),v.now+ms),{type:"stop"});
const browser=await chromium.launch({headless:true,timeout:15000});
async function open(seed,width){
 const page=await browser.newPage({viewport:{width,height:800}});page.setDefaultTimeout(4500);const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.addInitScript(({save,key})=>{let now=0,timer;Object.defineProperty(performance,"now",{value:()=>now});window.setInterval=f=>(timer=f,1);window.g2dTick=ms=>{now+=ms;timer()};if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({save,ui:{}}))},{save:api.save(seed),key});
 await page.goto(standalone.href);
 return {page,nav:page.locator("#mw .nav"),tick:ms=>page.evaluate(ms=>window.g2dTick(ms),ms),saved:()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key),async close(){assert.deepEqual(errors,[]);await page.close()}};
}
const ids=page=>page.locator("#mw-content [data-u3-card]").evaluateAll(els=>els.map(e=>e.dataset.u3Card));
function adjacent(list,a,b){assert(list.includes(a)&&list.includes(b),list.join(","));assert.equal(list.indexOf(b),list.indexOf(a)+1,list.join(","))}
const unique=async(page,op)=>assert.equal(await page.locator('#mw-content [data-op="'+op+'"]').count(),1,op);
async function reading(page,k,value){
 const loc=page.locator("#g2bc-rate-"+k);assert(await loc.isVisible());assert.equal(await loc.innerText(),value);
 const sign=value.startsWith("+")?"positive":value.startsWith("−")?"negative":"neutral";
 assert.equal(await loc.getAttribute("data-rate-sign"),sign);
 assert.equal(await loc.evaluate(el=>getComputedStyle(el).color),{neutral:"rgb(195, 200, 208)",positive:"rgb(168, 220, 179)",negative:"rgb(243, 170, 155)"}[sign]);
}
const overflow=page=>page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1);
const drawn=protect(work(api.start(),"draw",4000)),fleet=protect(api.load(api.save(paidFurnaceFleet())));
try{
 for(const width of [320,390,430]){
  const a=await open(drawn,width),p=a.page;
  assert(await p.locator('[data-u3-card="draw"]').isVisible());assert(await p.locator('[data-u3-card="recover"]').isVisible());
  assert.equal(await p.locator('[data-mw-key="g2d-group-mana"]').count(),1);
  assert(await overflow(p));await reading(p,"mana","—/s");
  const before=await a.saved();
  await p.locator('[data-u3-card="draw"] [data-u3-collapse]').click();assert.equal(await p.locator('[data-u3-card="draw"] [data-u3-collapse]').getAttribute("aria-expanded"),"false");
  await a.nav.getByRole("button",{name:"Architecture",exact:true}).click();await a.nav.getByRole("button",{name:"Lich",exact:true}).click();
  assert.equal(await p.locator('[data-u3-card="draw"] [data-u3-collapse]').getAttribute("aria-expanded"),"false");assert.equal((await a.saved()).save,before.save);
  await a.tick(1000);await reading(p,"mana","0/s");
  await p.locator('[data-u3-card="recover"] [data-op="recover"]').click();await a.tick(1500);
  await reading(p,"mana","0/s");await reading(p,"remains","0/s");
  if(await p.locator("#stop").isEnabled())await p.locator("#stop").click();
  await p.locator("#resource-mana").click();await p.locator("#info").getByRole("button",{name:"Detailed resource flows",exact:true}).click();
  const info=p.locator("#info");for(const text of ["Actual persistent operation","All paid transactions","Conditional configured capacity","Personal and finite commitments"])assert((await info.innerText()).includes(text),text);
  await p.keyboard.press("Escape");assert(await overflow(p));await a.close();

  const b=await open(fleet,width),q=b.page,initial=(await b.saved()).save;
  let order=await ids(q);adjacent(order,"draw","deepenDraw");adjacent(order,"recover","deepenRecovery");assert(order.indexOf("embody")===-1||order.indexOf("embody")>order.indexOf("deepenRecovery"));
  for(const op of ["draw","deepenDraw","recover","deepenRecovery","refine"])await unique(q,op);
  await b.nav.getByRole("button",{name:"Workshop",exact:true}).click();order=await ids(q);
  adjacent(order,"collector","developExcavation");adjacent(order,"developExcavation","developExcavationTools");
  assert(order.indexOf("refiner")>order.indexOf("developExcavationTools"));assert(order.indexOf("stoker")>order.indexOf("refiner"));
  for(const op of ["animate","forge","developExcavation","developExcavationTools"])await unique(q,op);
  assert(await overflow(q));await b.nav.getByRole("button",{name:"Architecture",exact:true}).click();
  assert(await q.locator('[data-u3-card="mana-furnaces"]').isVisible());assert(await overflow(q));
  await b.nav.getByRole("button",{name:"Lich",exact:true}).click();assert.equal((await b.saved()).save,initial);await b.close();
 }
 const seed=api.submit(api.submit(fleet,fleetPolicy(0)),{type:"suspend",kind:"stoker",value:false}),j=seed.jobs.find(j=>j.op==="stoke");assert(j);
 const first=sampleResourceTotals(api,seed),end=api.advanceTo(seed,j.due),flows=projectResourceFlows(api,end,first);
 assert(flows.actual.mana.net>0&&flows.actual.material.net<0);
 const c=await open(seed,390);await c.tick(j.due-seed.now);
 for(const k of ["mana","material"])await reading(c.page,k,g2dMeasuredRate(flows,k));
 await c.close();
 console.log("PASS G2D sample/sign colors and exclusions; early/unlocked grouping, canonical controls and navigation save, 320/390/430 layouts");
}finally{await browser.close()}

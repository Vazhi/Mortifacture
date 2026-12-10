import assert from "node:assert/strict";
import {chromium} from "playwright";
import {conversionOpening as api} from "../thermal-opening-polish-78-g2d-engine.mjs";
import {paidFurnaceFleet,fleetPolicy} from "../thermal-opening-g2a-78-test.mjs";
import {sampleResourceTotals,projectResourceFlows,g2dMeasuredRate} from "./workshop-resource-view-g2d-78.mjs";
const standalone=new URL("./mortifacture-thermal-opening-polish-78-g2d-r1.html",import.meta.url),key="mortifacture-conversion-78";
const protect=v=>v.lichCommitmentProtection?v:api.submit(v,{type:"protectLichCommitment"});
const work=(v,op,ms)=>api.submit(api.advanceTo(api.submit(v,{type:"select",op}),v.now+ms),{type:"stop"});
const browser=await chromium.launch({headless:true,timeout:15000});
async function open(seed,width,artifact=standalone){
 const page=await browser.newPage({viewport:{width,height:800}});page.setDefaultTimeout(4500);const errors=[];page.on("pageerror",e=>errors.push(e.message));
 await page.addInitScript(({save,key})=>{let now=0,timer;Object.defineProperty(performance,"now",{value:()=>now});window.setInterval=f=>(timer=f,1);window.g2dTick=ms=>{now+=ms;timer()};if(!localStorage.getItem(key))localStorage.setItem(key,JSON.stringify({save,ui:{}}))},{save:api.save(seed),key});
 await page.goto(artifact.href);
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
const oldStandalone=new URL("./mortifacture-thermal-opening-polish-78-g2d.html",import.meta.url);
async function containedHelp(page){
 const results=await page.locator("#mw-content .u3-card").evaluateAll(cards=>cards.flatMap(card=>{
  const help=[...card.querySelectorAll(".u3-help button")].filter(b=>b.getClientRects().length>0);
  if(!help.length)return [];
  const b=help[0],cell=b.closest(".u3-investment"),grid=card.querySelector(".u3-investments"),r=b.getBoundingClientRect(),c=cell?.getBoundingClientRect();
  return [{id:card.dataset.u3Card,count:help.length,width:r.width,height:r.height,
   inFinal:cell?cell===grid.lastElementChild:!grid&&!!b.closest(".u3-intro"),
   right:c?c.right-r.right:null,bottom:c?c.bottom-r.bottom:null,
   overlap:!!cell&&[...cell.querySelectorAll(".u3-deficit-copy button,.u3-deficit-copy span")].some(x=>{const q=x.getBoundingClientRect();return q.left<r.right&&q.right>r.left&&q.top<r.bottom&&q.bottom>r.top}),
   noExtraRow:!grid||[...grid.children].every(x=>x.classList.contains("u3-investment"))}];
 }));
 assert(results.length>0,"No visible card help");
 for(const x of results){
  assert.equal(x.count,1,x.id);assert(x.width<=24.1&&x.height<=24.1,JSON.stringify(x));
  assert(x.inFinal&&x.noExtraRow&&!x.overlap,JSON.stringify(x));
  if(x.right!==null)assert(x.right>=0&&x.right<=9&&x.bottom>=0&&x.bottom<=9,JSON.stringify(x));
 }
 return results;
}
async function drawHelpHeight(page){const card=page.locator('[data-u3-card="draw"]');return (await card.boundingBox()).height}

const drawn=protect(work(api.start(),"draw",4000)),fleet=protect(api.load(api.save(paidFurnaceFleet())));
try{
 for(const width of [320,390,430]){
  const a=await open(drawn,width),p=a.page;
  assert(await p.locator('[data-u3-card="draw"]').isVisible());assert(await p.locator('[data-u3-card="recover"]').isVisible());
  assert.equal(await p.locator('[data-mw-key="g2d-group-mana"]').count(),1);
  assert(await overflow(p));await reading(p,"mana","—/s");
  await containedHelp(p);
  const previous=await open(drawn,width,oldStandalone),oldHeight=await drawHelpHeight(previous.page),newHeight=await drawHelpHeight(p);
  assert(newHeight<=oldHeight-30,"Draw card must remove the separate help row: "+oldHeight+" → "+newHeight+" at "+width);
  await previous.close();
  const help=p.locator('[data-u3-card="draw"] .u3-help button');
  await help.focus();await p.keyboard.press("Enter");assert(await p.locator("#u3-detail").isVisible());
  await p.keyboard.press("Escape");await p.waitForFunction(()=>document.activeElement?.dataset.u3Detail==="draw");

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
  await containedHelp(q);let order=await ids(q);adjacent(order,"draw","deepenDraw");adjacent(order,"recover","deepenRecovery");assert(order.indexOf("embody")===-1||order.indexOf("embody")>order.indexOf("deepenRecovery"));
  for(const op of ["draw","deepenDraw","recover","deepenRecovery","refine"])await unique(q,op);
  await b.nav.getByRole("button",{name:"Workshop",exact:true}).click();order=await ids(q);
  adjacent(order,"collector","developExcavation");adjacent(order,"developExcavation","developExcavationTools");
  assert(order.indexOf("refiner")>order.indexOf("developExcavationTools"));assert(order.indexOf("stoker")>order.indexOf("refiner"));
  for(const op of ["animate","forge","developExcavation","developExcavationTools"])await unique(q,op);
  await containedHelp(q);assert(await overflow(q));await b.nav.getByRole("button",{name:"Architecture",exact:true}).click();
  assert(await q.locator('[data-u3-card="mana-furnaces"]').isVisible());await containedHelp(q);assert(await overflow(q));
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

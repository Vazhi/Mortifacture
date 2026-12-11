import assert from "node:assert/strict";
import {chromium} from "playwright";
import {conversionOpening as api} from "../thermal-opening-polish-78-g2d-engine.mjs";
import {paidFurnaceFleet,fleetPolicy} from "../thermal-opening-g2a-78-test.mjs";
import {sampleResourceTotals,projectResourceFlows,g2dMeasuredRate} from "./workshop-resource-view-g2d-78.mjs";
const standalone=new URL("./mortifacture-thermal-opening-polish-78-g2d-r4.html",import.meta.url),key="mortifacture-conversion-78";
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
async function compactCards(page){
 const rows=await page.locator("#mw-content .u3-card").evaluateAll(cards=>cards.flatMap(card=>{
  if(!card.getClientRects().length)return [];
  const help=[...card.querySelectorAll(".u3-heading .u3-help button")].filter(x=>x.getClientRects().length);
  const investments=[...card.querySelectorAll(".u3-investment")].filter(x=>x.getClientRects().length);
  const buttons=investments.flatMap(i=>[...i.querySelectorAll(".u3-action-buttons>button")].map(b=>{
   const r=b.getBoundingClientRect(),c=i.getBoundingClientRect(),style=getComputedStyle(b);
   return {active:i.dataset.u3Active==="true",disabled:b.disabled,background:style.backgroundColor,width:r.width,height:r.height,contained:r.left>=c.left-1&&r.right<=c.right+1&&r.top>=c.top-1&&r.bottom<=c.bottom+1};
  }));
  return [{id:card.dataset.u3Card,help:help.length,helpSize:help[0]?.getBoundingClientRect().width,committed:!!card.querySelector(".u3-committed"),buttons}];
 }));
 assert(rows.length>0);
 for(const x of rows){assert(x.help<=1&&!x.committed,JSON.stringify(x));if(x.help)assert(x.helpSize<=24.1,JSON.stringify(x));for(const b of x.buttons){assert(b.contained&&b.height>=29.9&&b.width>0,JSON.stringify({id:x.id,...b}));assert.equal(b.background,b.active?"rgb(23, 75, 67)":b.disabled?"rgb(37, 46, 55)":"rgb(88, 67, 41)",x.id);}}
 return rows.flatMap(x=>x.buttons);
}
async function resourceHeight(page){
 const resource=page.locator("#resources");
 const hidden=await resource.locator("small[hidden]").evaluateAll(els=>els.every(e=>getComputedStyle(e).display==="none"));
 // The current candidate must not reserve invisible legacy rows.
 return {height:(await resource.boundingBox()).height,hidden};
}
const r2Standalone=new URL("./mortifacture-thermal-opening-polish-78-g2d-r2.html",import.meta.url);
async function compactSurface(page){
 return page.evaluate(()=>{
  const h=s=>document.querySelector(s).getBoundingClientRect().height;
  const cards=[...document.querySelectorAll("#mw-content .u3-card")].filter(c=>c.getClientRects().length);
  const box=e=>{
   if(!e)return null;
   const r=e.getBoundingClientRect(),s=getComputedStyle(e),range=document.createRange();
   range.selectNodeContents(e);
   return {width:r.width,height:r.height,display:s.display,fontSize:s.fontSize,lineHeight:s.lineHeight,marginTop:s.marginTop,marginBottom:s.marginBottom,textRects:[...range.getClientRects()].map(t=>({width:t.width,height:t.height,top:t.top-r.top}))};
  };
  const cardDetails=cards.map(c=>({id:c.dataset.u3Card,height:c.getBoundingClientRect().height,width:c.getBoundingClientRect().width,heading:box(c.querySelector(".u3-heading")),body:box(c.querySelector(".u3-body")),intro:box(c.querySelector(".u3-intro")),summary:box(c.querySelector(".u3-summary")),benefit:box(c.querySelector(".u3-intro p")),investments:box(c.querySelector(".u3-investments"))}));
  return {header:h("#mw .header"),activity:h("#activity"),nav:h("#mw .nav"),resources:h("#resources"),scroll:h("#mw-scroll"),cards:cards.reduce((n,c)=>n+c.getBoundingClientRect().height,0),cardCount:cards.length,cardDetails,
   actionOpacity:[...document.querySelectorAll(".u3-action-buttons>button:disabled")].every(b=>getComputedStyle(b).opacity==="1"),
   overflow:document.documentElement.scrollWidth<=innerWidth+1};
 });
}
async function drawHelpHeight(page){const card=page.locator('[data-u3-card="draw"]');return (await card.boundingBox()).height}

const drawn=protect(work(api.start(),"draw",4000)),fleet=protect(api.load(api.save(paidFurnaceFleet())));
try{
 for(const width of [320,390,430]){
  const a=await open(drawn,width),p=a.page;
  assert(await p.locator('[data-u3-card="draw"]').isVisible());assert(await p.locator('[data-u3-card="recover"]').isVisible());
  assert.equal(await p.locator('[data-mw-key="g2d-group-mana"]').count(),1);
  assert(await overflow(p));await reading(p,"mana","—/s");
  const early=await compactCards(p);assert(early.some(b=>!b.active&&!b.disabled),"Available action");
  const r2=await open(drawn,width,r2Standalone);
  const oldSurface=await compactSurface(r2.page),newSurface=await compactSurface(p);
  assert.equal(newSurface.cardCount,oldSurface.cardCount);
  assert(newSurface.header<=oldSurface.header-8&&newSurface.activity<=oldSurface.activity-8&&newSurface.nav<=oldSurface.nav-8,JSON.stringify({width,oldSurface,newSurface}));
  assert(newSurface.scroll>=oldSurface.scroll+24&&newSurface.resources<=oldSurface.resources+1&&newSurface.cards<=oldSurface.cards&&newSurface.overflow&&newSurface.actionOpacity,JSON.stringify({width,oldSurface,newSurface}));
  const {cardDetails:oldDetails,...oldTotals}=oldSurface,{cardDetails:newDetails,...newTotals}=newSurface;
  console.log("R4 actual viewport geometry "+width+"px: "+JSON.stringify({oldSurface:oldTotals,newSurface:newTotals}));
  await r2.close();

  const previous=await open(drawn,width,oldStandalone),oldHeight=await drawHelpHeight(previous.page),newHeight=await drawHelpHeight(p);
  assert(newHeight<=oldHeight-45,"Draw card compactness: "+oldHeight+" → "+newHeight+" at "+width);
  const oldStrip=await resourceHeight(previous.page),newStrip=await resourceHeight(p);
  assert(newStrip.hidden&&newStrip.height<=oldStrip.height-12,"Resource strip compactness: "+JSON.stringify({oldStrip,newStrip,width}));
  console.log("Compact geometry "+width+"px: Draw "+oldHeight+" → "+newHeight+"px; resource strip "+oldStrip.height+" → "+newStrip.height+"px");
  await previous.close();
  const help=p.locator('[data-u3-card="draw"] .u3-help button');
  await help.focus();await p.keyboard.press("Enter");assert(await p.locator("#u3-detail").isVisible());
  await p.keyboard.press("Escape");await p.waitForFunction(()=>document.activeElement?.dataset.u3Detail==="draw");

  const before=await a.saved();
  await p.locator('[data-u3-card="draw"] [data-u3-collapse]').click();assert.equal(await p.locator('[data-u3-card="draw"] [data-u3-collapse]').getAttribute("aria-expanded"),"false");
  await a.nav.getByRole("button",{name:"Architecture",exact:true}).click();await a.nav.getByRole("button",{name:"Lich",exact:true}).click();
  assert.equal(await p.locator('[data-u3-card="draw"] [data-u3-collapse]').getAttribute("aria-expanded"),"false");assert.equal((await a.saved()).save,before.save);
  await a.tick(1000);await reading(p,"mana","0/s");
  await p.locator('[data-u3-card="recover"] [data-op="recover"]').click();
  const active=p.locator('[data-u3-card="recover"] [data-u3-active="true"] .u3-action-buttons>button');
  assert(await active.isVisible());assert.equal(await active.evaluate(b=>getComputedStyle(b).backgroundColor),"rgb(23, 75, 67)");
  await compactCards(p);assert.equal(await active.evaluate(b=>getComputedStyle(b).opacity),"1");await a.tick(1500);
  await reading(p,"mana","0/s");await reading(p,"remains","0/s");
  if(await p.locator("#stop").isEnabled())await p.locator("#stop").click();
  await p.locator("#resource-mana").click();await p.locator("#info").getByRole("button",{name:"Detailed resource flows",exact:true}).click();
  const info=p.locator("#info");for(const text of ["Actual persistent operation","All paid transactions","Conditional configured capacity","Personal and finite commitments"])assert((await info.innerText()).includes(text),text);
  await p.keyboard.press("Escape");assert(await overflow(p));await a.close();

  // Exhaust four mana through real personal recovery; the discovered action remains visible but unaffordable.
  let empty=drawn;for(let i=0;i<4;i++)empty=work(empty,"recover",1500);
  assert(!api.status(empty,"recover").ready&&api.status(empty,"recover").visible);
  const unavailable=await open(empty,width),disabled=unavailable.page.locator('[data-u3-card="recover"] [data-op="recover"]');
  assert(await disabled.isDisabled());assert.equal(await disabled.evaluate(b=>getComputedStyle(b).backgroundColor),"rgb(37, 46, 55)");
  await compactCards(unavailable.page);assert((await compactSurface(unavailable.page)).actionOpacity,"Disabled state must show approved color without opacity blending");await unavailable.close();

  const b=await open(fleet,width),q=b.page,initial=(await b.saved()).save;
  await compactCards(q);let order=await ids(q);adjacent(order,"draw","deepenDraw");adjacent(order,"recover","deepenRecovery");assert(order.indexOf("embody")===-1||order.indexOf("embody")>order.indexOf("deepenRecovery"));
  for(const op of ["draw","deepenDraw","recover","deepenRecovery","refine"])await unique(q,op);
  await b.nav.getByRole("button",{name:"Workshop",exact:true}).click();order=await ids(q);
  adjacent(order,"collector","developExcavation");adjacent(order,"developExcavation","developExcavationTools");
  assert(order.indexOf("refiner")>order.indexOf("developExcavationTools"));assert(order.indexOf("stoker")>order.indexOf("refiner"));
  for(const op of ["animate","forge","developExcavation","developExcavationTools"])await unique(q,op);
  await compactCards(q);assert(await overflow(q));await b.nav.getByRole("button",{name:"Architecture",exact:true}).click();
  assert(await q.locator('[data-u3-card="mana-furnaces"]').isVisible());await compactCards(q);assert(await overflow(q));
  await b.nav.getByRole("button",{name:"Lich",exact:true}).click();assert.equal((await b.saved()).save,initial);await b.close();
 }
 const seed=api.submit(api.submit(fleet,fleetPolicy(0)),{type:"suspend",kind:"stoker",value:false}),j=seed.jobs.find(j=>j.op==="stoke");assert(j);
 const first=sampleResourceTotals(api,seed),end=api.advanceTo(seed,j.due),flows=projectResourceFlows(api,end,first);
 assert(flows.actual.mana.net>0&&flows.actual.material.net<0);
 const c=await open(seed,390);await c.tick(j.due-seed.now);
 for(const k of ["mana","material"])await reading(c.page,k,g2dMeasuredRate(flows,k));
 await c.close();
 console.log("PASS G2D r4 compact geometry, action state colors, resource strip, canonical controls, original G2D rates/grouping/navigation, 320/390/430 layouts");
}finally{await browser.close()}
